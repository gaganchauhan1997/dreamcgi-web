import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express from "express";
import {
  CATALOG,
  COUPONS,
  expandBundleItemIds,
  getCatalogItem,
  getPublicCatalog,
  getPublicCatalogItem,
} from "./catalog.js";
import { generateProductPdfBuffer } from "./pdf-generator.js";
import {
  createDownloadToken,
  createRazorpayOrder,
  fetchRazorpayPayment,
  getRazorpayConfig,
  verifyDownloadToken,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from "./razorpay.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");
const CLIENT_DIST = path.join(ROOT_DIR, "client/dist");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_PAID_METHODS = new Set(["upi", "card", "netbanking"]);

function normalizePaymentMethod(method) {
  const clean = String(method || "").trim().toLowerCase();
  return VALID_PAID_METHODS.has(clean) ? clean : undefined;
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

export function createApp({ dataDir } = {}) {
  const resolvedDataDir = path.resolve(
    dataDir || process.env.DATA_DIR || path.resolve(__dirname, "../data")
  );
  const ORDERS_FILE = path.join(resolvedDataDir, "orders.json");
  const INQUIRIES_FILE = path.join(resolvedDataDir, "inquiries.json");

  const app = express();
  app.disable("x-powered-by");

  function loadOrders() {
    try {
      if (fs.existsSync(ORDERS_FILE)) {
        return new Map(Object.entries(JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"))));
      }
    } catch (err) {
      console.error("Failed loading orders:", err);
    }
    return new Map();
  }

  const orders = loadOrders();

  function saveOrders() {
    try {
      writeJsonAtomic(ORDERS_FILE, Object.fromEntries(orders));
    } catch (err) {
      console.error("Failed persisting orders:", err);
    }
  }

  function getOrderPurchasedIds(order) {
    if (Array.isArray(order.purchasedItemIds) && order.purchasedItemIds.length > 0) {
      return order.purchasedItemIds;
    }
    return Array.isArray(order.itemIds) ? order.itemIds : [];
  }

  function getOrderUnlockedIds(order) {
    if (Array.isArray(order.unlockedItemIds) && order.unlockedItemIds.length > 0) {
      return order.unlockedItemIds;
    }
    return expandBundleItemIds(getOrderPurchasedIds(order));
  }

  function buildPurchasedLineItems(order) {
    return getOrderPurchasedIds(order)
      .map((id) => getCatalogItem(id))
      .filter(Boolean)
      .map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        priceInr: item.priceInr,
        originalPriceInr: item.originalPriceInr,
      }));
  }

  function buildUnlockedBundle(order) {
    const unlockedIds = getOrderUnlockedIds(order);
    const token = createDownloadToken({
      orderId: order.id,
      itemIds: unlockedIds,
      email: order.email,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
    });

    const unlockedItems = unlockedIds
      .map((id) => getCatalogItem(id))
      .filter(Boolean)
      .map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        pdfUrl: `/api/downloads/${encodeURIComponent(item.id)}?token=${encodeURIComponent(token)}`,
        jsonUrl: `/api/downloads/${encodeURIComponent(item.id)}/prompts.json?token=${encodeURIComponent(token)}`,
        prompts: item.unlockedPrompts || [],
      }));

    return {
      token,
      unlockedItems,
      purchasedItems: buildPurchasedLineItems(order),
    };
  }

  function serializePaidOrder(order) {
    const bundle = buildUnlockedBundle(order);
    return {
      orderId: order.id,
      email: order.email,
      name: order.name,
      status: order.status,
      paidAt: order.paidAt || order.createdAt,
      unlockedAt: order.paidAt || order.createdAt,
      subtotalInr: order.subtotalInr,
      discountInr: order.discountInr,
      totalInr: order.totalInr,
      couponCode: order.couponCode || null,
      paymentMode: order.paymentMode || (order.totalPaise === 0 ? "free" : order.previewUnlocked ? "preview" : "razorpay"),
      paymentMethod: order.paymentMethod || (order.totalPaise === 0 ? "free" : order.previewUnlocked ? "upi" : "razorpay"),
      ...bundle,
    };
  }

  // Raw body needed only for Razorpay webhook signature verification
  app.post("/api/razorpay/webhook", express.raw({ type: "application/json" }), (req, res) => {
    const sig = req.headers["x-razorpay-signature"];
    if (!verifyWebhookSignature(req.body, sig)) {
      return res.status(401).json({ ok: false, error: "Invalid webhook signature" });
    }
    try {
      const event = JSON.parse(req.body.toString("utf8"));
      if (event.event === "payment.captured") {
        const entity = event.payload?.payment?.entity;
        const rzpOrderId = entity?.order_id;
        for (const order of orders.values()) {
          if (order.razorpayOrderId === rzpOrderId && order.status !== "paid") {
            order.status = "paid";
            order.paymentMode = "razorpay";
            order.paymentMethod = order.paymentMethod || "razorpay";
            order.razorpayPaymentId = entity.id;
            order.paidAt = new Date().toISOString();
            saveOrders();
          }
        }
      }
      return res.json({ ok: true });
    } catch (err) {
      return res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const rzp = getRazorpayConfig();
    res.json({
      ok: true,
      service: "dreamcgi-api",
      razorpayConfigured: rzp.enabled,
      catalogCount: CATALOG.length,
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/config", (_req, res) => {
    const rzp = getRazorpayConfig();
    res.json({
      brand: "Dream CGI",
      domain: "www.dreamcgi.com",
      razorpayConfigured: rzp.enabled,
      razorpayKeyId: rzp.enabled ? rzp.keyId : null,
      currency: "INR",
    });
  });

  app.get("/api/catalog", (_req, res) => {
    res.json({
      items: getPublicCatalog(),
      coupons: Object.values(COUPONS).map(({ code, discountPercent, label }) => ({
        code,
        discountPercent,
        label,
      })),
    });
  });

  app.get("/api/catalog/:slugOrId", (req, res) => {
    const item = getCatalogItem(req.params.slugOrId);
    if (!item) {
      return res.status(404).json({ ok: false, error: "Catalog product not found." });
    }
    return res.json({ ok: true, item: getPublicCatalogItem(item) });
  });

  async function handleCreateOrder(req, res) {
    try {
      const { itemIds, couponCode, name, email, paymentMethod } = req.body || {};
      if (!Array.isArray(itemIds) || itemIds.length === 0) {
        return res.status(400).json({ ok: false, error: "Cart is empty." });
      }
      const cleanEmail = String(email || "").trim();
      if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ ok: false, error: "Valid email is required for digital delivery." });
      }

      const rawIds = itemIds.map((id) => String(id).trim()).filter(Boolean);
      const seenItemIds = new Set();
      const items = [];
      for (const rawId of rawIds) {
        const resolved = getCatalogItem(rawId);
        if (!resolved) {
          return res.status(400).json({ ok: false, error: `Invalid catalog item: ${rawId}` });
        }
        if (!seenItemIds.has(resolved.id)) {
          seenItemIds.add(resolved.id);
          items.push(resolved);
        }
      }
      if (items.length === 0) {
        return res.status(400).json({ ok: false, error: "No valid catalog items found." });
      }

      const purchasedItemIds = items.map((i) => i.id);
      const unlockedItemIds = expandBundleItemIds(purchasedItemIds);

      // Server-authoritative pricing (never trust client totals)
      const subtotalInr = items.reduce((sum, item) => sum + item.priceInr, 0);
      const coupon = couponCode ? COUPONS[String(couponCode).trim().toUpperCase()] : null;
      const discountInr = coupon ? Math.round((subtotalInr * coupon.discountPercent) / 100) : 0;
      const totalInr = Math.max(0, subtotalInr - discountInr);
      const totalPaise = totalInr * 100;

      const requestedMethod = normalizePaymentMethod(paymentMethod);
      const orderId = `dcgi_${crypto.randomUUID().slice(0, 12)}`;
      const order = {
        id: orderId,
        itemIds: unlockedItemIds,
        purchasedItemIds,
        unlockedItemIds,
        name: String(name || "Creator").trim().slice(0, 80) || "Creator",
        email: cleanEmail,
        couponCode: coupon ? coupon.code : null,
        subtotalInr,
        discountInr,
        totalInr,
        totalPaise,
        status: totalPaise === 0 ? "paid" : "pending",
        paymentMode: totalPaise === 0 ? "free" : "preview",
        paymentMethod: totalPaise === 0 ? "free" : requestedMethod || "upi",
        createdAt: new Date().toISOString(),
      };

      // Free items / 100% discounted orders unlock immediately without Razorpay
      if (totalPaise === 0) {
        order.paidAt = new Date().toISOString();
        orders.set(order.id, order);
        saveOrders();
        return res.json({
          ok: true,
          freeUnlock: true,
          ...serializePaidOrder(order),
          totalInr: 0,
        });
      }

      const rzp = getRazorpayConfig();
      if (rzp.enabled) {
        const rzpOrder = await createRazorpayOrder({
          amountPaise: totalPaise,
          receipt: order.id,
          notes: {
            email: order.email,
            items: purchasedItemIds.join(","),
          },
        });
        order.razorpayOrderId = rzpOrder.id;
        order.paymentMode = "razorpay";
        order.paymentMethod = "razorpay";
        orders.set(order.id, order);
        saveOrders();
        return res.json({
          ok: true,
          mode: "razorpay",
          paymentMode: "razorpay",
          paymentMethod: "razorpay",
          orderId: order.id,
          razorpayOrderId: rzpOrder.id,
          razorpayKeyId: rzp.keyId,
          amountPaise: totalPaise,
          currency: "INR",
          subtotalInr,
          discountInr,
          totalInr,
          couponCode: order.couponCode,
          purchasedItems: buildPurchasedLineItems(order),
        });
      }

      // Preview mode when Razorpay keys are not yet configured in .env
      orders.set(order.id, order);
      saveOrders();
      return res.json({
        ok: true,
        mode: "preview",
        paymentMode: "preview",
        paymentMethod: order.paymentMethod,
        orderId: order.id,
        subtotalInr,
        discountInr,
        totalInr,
        couponCode: order.couponCode,
        purchasedItems: buildPurchasedLineItems(order),
        message: "Razorpay keys are not set in .env yet; preview unlock available for testing.",
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  app.post("/api/orders/create", handleCreateOrder);
  app.post("/api/checkout/order", handleCreateOrder);

  async function handleVerifyOrder(req, res) {
    try {
      const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
      const order = orders.get(String(orderId || "").trim());
      if (!order) {
        return res.status(404).json({ ok: false, error: "Order not found." });
      }
      if (order.status === "paid") {
        return res.json({ ok: true, ...serializePaidOrder(order) });
      }
      if (order.razorpayOrderId !== razorpay_order_id) {
        return res.status(400).json({ ok: false, error: "Razorpay order mismatch." });
      }

      const validSig = verifyRazorpaySignature({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
      });
      if (!validSig) {
        return res.status(400).json({ ok: false, error: "Invalid Razorpay payment signature." });
      }

      // Cross-check captured payment & exact amount directly with Razorpay REST API
      const payment = await fetchRazorpayPayment(razorpay_payment_id);
      if (!["captured", "authorized"].includes(payment.status)) {
        return res.status(400).json({ ok: false, error: `Unexpected payment status: ${payment.status}` });
      }
      if (Number(payment.amount) !== order.totalPaise || payment.currency !== "INR") {
        return res.status(400).json({ ok: false, error: "Payment amount or currency mismatch." });
      }

      order.status = "paid";
      order.paymentMode = "razorpay";
      order.paymentMethod = "razorpay";
      order.razorpayPaymentId = razorpay_payment_id;
      order.paidAt = new Date().toISOString();
      saveOrders();

      return res.json({ ok: true, ...serializePaidOrder(order) });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }

  app.post("/api/orders/verify", handleVerifyOrder);
  app.post("/api/checkout/verify", handleVerifyOrder);

  // Safe preview unlock ONLY allowed when live Razorpay keys are absent
  app.post("/api/orders/preview-unlock", (req, res) => {
    if (getRazorpayConfig().enabled) {
      return res.status(403).json({ ok: false, error: "Preview unlock is disabled when Razorpay is configured." });
    }
    const { orderId, paymentMethod } = req.body || {};
    const order = orders.get(String(orderId || "").trim());
    if (!order) {
      return res.status(404).json({ ok: false, error: "Order not found." });
    }
    if (order.status === "paid") {
      return res.status(409).json({ ok: false, error: "Order has already been paid and unlocked." });
    }
    const requestedMethod = normalizePaymentMethod(paymentMethod);
    order.status = "paid";
    order.paymentMode = "preview";
    order.paymentMethod = requestedMethod || order.paymentMethod || "upi";
    order.previewUnlocked = true;
    order.simulatedPaymentId = order.simulatedPaymentId || `pay_sim_${crypto.randomUUID().slice(0, 12)}`;
    order.paidAt = order.paidAt || new Date().toISOString();
    saveOrders();
    return res.json({ ok: true, preview: true, ...serializePaidOrder(order) });
  });

  app.get("/api/downloads/:itemId/prompts.json", (req, res) => {
    const tokenData = verifyDownloadToken(String(req.query.token || ""));
    if (!tokenData) {
      return res.status(401).json({ ok: false, error: "Invalid or expired download token." });
    }
    const item = getCatalogItem(req.params.itemId);
    if (!item || !Array.isArray(tokenData.itemIds) || !tokenData.itemIds.includes(item.id)) {
      return res.status(403).json({ ok: false, error: "Item not authorized for this download token." });
    }

    const prompts = [...(item.unlockedPrompts || [])];
    if (item.type === "bundle" && Array.isArray(item.bundleItemIds)) {
      for (const childId of item.bundleItemIds) {
        const child = getCatalogItem(childId);
        if (child && Array.isArray(child.unlockedPrompts)) {
          for (const entry of child.unlockedPrompts) {
            prompts.push({
              ...entry,
              sourceItemId: child.id,
              sourceTitle: child.title,
            });
          }
        }
      }
    }

    const payload = {
      brand: "Dream CGI",
      domain: "www.dreamcgi.com",
      exportedAt: new Date().toISOString(),
      licensedTo: tokenData.email,
      orderId: tokenData.orderId,
      item: {
        id: item.id,
        slug: item.slug,
        title: item.title,
        type: item.type,
        format: item.format,
      },
      prompts,
    };

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${item.slug}-prompts.json"`);
    res.setHeader("Cache-Control", "no-store");
    return res.send(JSON.stringify(payload, null, 2));
  });

  app.get("/api/downloads/:itemId", (req, res) => {
    const tokenData = verifyDownloadToken(String(req.query.token || ""));
    if (!tokenData) {
      return res.status(401).json({ ok: false, error: "Invalid or expired download token." });
    }
    const item = getCatalogItem(req.params.itemId);
    if (!item || !Array.isArray(tokenData.itemIds) || !tokenData.itemIds.includes(item.id)) {
      return res.status(403).json({ ok: false, error: "Item not authorized for this download token." });
    }

    const childItems =
      item.type === "bundle" && Array.isArray(item.bundleItemIds)
        ? item.bundleItemIds.map((id) => getCatalogItem(id)).filter(Boolean)
        : [];

    const pdfBuffer = generateProductPdfBuffer(item, tokenData.email, { childItems });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${item.slug}.pdf"`);
    res.setHeader("Cache-Control", "no-store");
    return res.send(pdfBuffer);
  });

  app.post("/api/orders/lookup", (req, res) => {
    const { orderId, email } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: "Valid email is required for order lookup." });
    }

    const cleanOrderId = String(orderId || "").trim();
    let matchedOrders = [];

    if (cleanOrderId) {
      const order = orders.get(cleanOrderId);
      if (order && order.status === "paid" && order.email.toLowerCase() === cleanEmail) {
        matchedOrders = [order];
      }
    } else {
      matchedOrders = Array.from(orders.values())
        .filter((order) => order.status === "paid" && order.email.toLowerCase() === cleanEmail)
        .sort((a, b) => String(b.paidAt || b.createdAt).localeCompare(String(a.paidAt || a.createdAt)));
    }

    if (matchedOrders.length === 0) {
      return res.status(404).json({
        ok: false,
        error: cleanOrderId
          ? "No paid order matched that Order ID and email."
          : "No paid orders matched that email address.",
      });
    }

    const serializedOrders = matchedOrders.map((order) => serializePaidOrder(order));
    const primary = serializedOrders[0];
    return res.json({
      ok: true,
      ...primary,
      orders: serializedOrders,
    });
  });

  app.get("/api/orders/:orderId", (req, res) => {
    const cleanOrderId = String(req.params.orderId || "").trim();
    const queryEmail = String(req.query.email || "").trim().toLowerCase();
    const queryToken = String(req.query.token || "").trim();

    if (!queryEmail && !queryToken) {
      return res.status(401).json({ ok: false, error: "Email or download token is required to view this order." });
    }

    let tokenData = null;
    if (queryToken) {
      tokenData = verifyDownloadToken(queryToken);
      if (!tokenData) {
        return res.status(401).json({ ok: false, error: "Invalid or expired order token." });
      }
    }

    const order = orders.get(cleanOrderId);
    if (!order || order.status !== "paid") {
      return res.status(404).json({ ok: false, error: "Paid order not found." });
    }

    const emailAuthorized = Boolean(queryEmail && order.email.toLowerCase() === queryEmail);
    const tokenAuthorized = Boolean(tokenData && tokenData.orderId === order.id);

    if (!emailAuthorized && !tokenAuthorized) {
      return res.status(403).json({ ok: false, error: "Not authorized to access this order." });
    }

    return res.json({ ok: true, ...serializePaidOrder(order) });
  });

  app.post("/api/inquiries", (req, res) => {
    const { name, email, projectType, budget, message } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim();
    const cleanMessage = String(message || "").trim();
    if (!cleanName || !EMAIL_REGEX.test(cleanEmail) || cleanMessage.length < 10) {
      return res.status(400).json({ ok: false, error: "Please enter name, valid email, and project details (10+ chars)." });
    }
    const ticketId = `inq_${crypto.randomUUID().slice(0, 10)}`;
    const entry = {
      ticketId,
      name: cleanName.slice(0, 80),
      email: cleanEmail.slice(0, 120),
      projectType: String(projectType || "Commercial AI Film").slice(0, 60),
      budget: String(budget || "Undecided").slice(0, 40),
      message: cleanMessage.slice(0, 2000),
      createdAt: new Date().toISOString(),
    };
    try {
      const existing = fs.existsSync(INQUIRIES_FILE)
        ? JSON.parse(fs.readFileSync(INQUIRIES_FILE, "utf8"))
        : [];
      existing.push(entry);
      writeJsonAtomic(INQUIRIES_FILE, existing);
    } catch (err) {
      console.error("Failed saving inquiry:", err);
      return res.status(500).json({ ok: false, error: "Failed saving studio inquiry." });
    }
    return res.json({ ok: true, ticketId, message: "Studio inquiry received! We will respond within 24 hours." });
  });

  // Return JSON 404 for unknown /api/* routes before SPA fallback
  app.use("/api", (_req, res) => {
    res.status(404).json({ ok: false, error: "API endpoint not found." });
  });

  // Serve built React frontend when available
  if (fs.existsSync(CLIENT_DIST)) {
    app.use(
      "/assets",
      express.static(path.join(CLIENT_DIST, "assets"), {
        maxAge: "1y",
        immutable: true,
      })
    );
    app.use(express.static(CLIENT_DIST, { maxAge: 0 }));
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      res.sendFile(path.join(CLIENT_DIST, "index.html"));
    });
  }

  return { app, orders };
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const { app } = createApp();
  const PORT = Number(process.env.PORT || 4000);
  app.listen(PORT, () => {
    const rzp = getRazorpayConfig();
    console.log(
      `Dream CGI server running on http://localhost:${PORT} (Razorpay: ${rzp.enabled ? "LIVE/CONFIGURED" : "PREVIEW MODE"})`
    );
  });
}
