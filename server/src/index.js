import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { CATALOG, COUPONS, getCatalogItem, getPublicCatalog } from "./catalog.js";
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
const DATA_DIR = path.resolve(__dirname, "../data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const INQUIRIES_FILE = path.join(DATA_DIR, "inquiries.json");

const app = express();
app.disable("x-powered-by");
const PORT = Number(process.env.PORT || 4000);

// Persist orders cleanly to disk for local/VM resilience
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
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(Object.fromEntries(orders), null, 2));
  } catch (err) {
    console.error("Failed persisting orders:", err);
  }
}

function buildUnlockedBundle(order) {
  const token = createDownloadToken({
    orderId: order.id,
    itemIds: order.itemIds,
    email: order.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });

  const unlockedItems = order.itemIds
    .map((id) => getCatalogItem(id))
    .filter(Boolean)
    .map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type,
      pdfUrl: `/api/downloads/${encodeURIComponent(item.id)}?token=${encodeURIComponent(token)}`,
      prompts: item.unlockedPrompts || [],
    }));

  return { token, unlockedItems };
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
    coupons: Object.values(COUPONS).map(({ code, discountPercent, label }) => ({ code, discountPercent, label })),
  });
});

app.post("/api/orders/create", async (req, res) => {
  try {
    const { itemIds, couponCode, name, email } = req.body || {};
    if (!Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({ ok: false, error: "Cart is empty." });
    }
    const cleanEmail = String(email || "").trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return res.status(400).json({ ok: false, error: "Valid email is required for digital delivery." });
    }

    const uniqueIds = [...new Set(itemIds.map(String))];
    const items = uniqueIds.map((id) => getCatalogItem(id)).filter(Boolean);
    if (items.length === 0) {
      return res.status(400).json({ ok: false, error: "No valid catalog items found." });
    }

    // Server-authoritative pricing (never trust client totals)
    const subtotalInr = items.reduce((sum, item) => sum + item.priceInr, 0);
    const coupon = couponCode ? COUPONS[String(couponCode).trim().toUpperCase()] : null;
    const discountInr = coupon ? Math.round((subtotalInr * coupon.discountPercent) / 100) : 0;
    const totalInr = Math.max(0, subtotalInr - discountInr);
    const totalPaise = totalInr * 100;

    const orderId = `dcgi_${crypto.randomUUID().slice(0, 12)}`;
    const order = {
      id: orderId,
      itemIds: items.map((i) => i.id),
      name: String(name || "Creator").trim().slice(0, 80),
      email: cleanEmail,
      couponCode: coupon ? coupon.code : null,
      subtotalInr,
      discountInr,
      totalInr,
      totalPaise,
      status: totalPaise === 0 ? "paid" : "pending",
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
        orderId: order.id,
        totalInr: 0,
        ...buildUnlockedBundle(order),
      });
    }

    const rzp = getRazorpayConfig();
    if (rzp.enabled) {
      const rzpOrder = await createRazorpayOrder({
        amountPaise: totalPaise,
        receipt: order.id,
        notes: {
          email: order.email,
          items: order.itemIds.join(","),
        },
      });
      order.razorpayOrderId = rzpOrder.id;
      orders.set(order.id, order);
      saveOrders();
      return res.json({
        ok: true,
        mode: "razorpay",
        orderId: order.id,
        razorpayOrderId: rzpOrder.id,
        razorpayKeyId: rzp.keyId,
        amountPaise: totalPaise,
        currency: "INR",
        totalInr,
        discountInr,
      });
    }

    // Preview mode when Razorpay keys are not yet configured in .env
    orders.set(order.id, order);
    saveOrders();
    return res.json({
      ok: true,
      mode: "preview",
      orderId: order.id,
      totalInr,
      discountInr,
      message: "Razorpay keys are not set in .env yet; preview unlock available for testing.",
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/orders/verify", async (req, res) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const order = orders.get(String(orderId || ""));
    if (!order) {
      return res.status(404).json({ ok: false, error: "Order not found." });
    }
    if (order.status === "paid") {
      return res.json({ ok: true, orderId: order.id, ...buildUnlockedBundle(order) });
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
    order.razorpayPaymentId = razorpay_payment_id;
    order.paidAt = new Date().toISOString();
    saveOrders();

    return res.json({ ok: true, orderId: order.id, ...buildUnlockedBundle(order) });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Safe preview unlock ONLY allowed when live Razorpay keys are absent
app.post("/api/orders/preview-unlock", (req, res) => {
  if (getRazorpayConfig().enabled) {
    return res.status(403).json({ ok: false, error: "Preview unlock is disabled when Razorpay is configured." });
  }
  const { orderId } = req.body || {};
  const order = orders.get(String(orderId || ""));
  if (!order) {
    return res.status(404).json({ ok: false, error: "Order not found." });
  }
  order.status = "paid";
  order.previewUnlocked = true;
  order.paidAt = new Date().toISOString();
  saveOrders();
  return res.json({ ok: true, preview: true, orderId: order.id, ...buildUnlockedBundle(order) });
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

  const pdfBuffer = generateProductPdfBuffer(item, tokenData.email);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${item.slug}.pdf"`);
  res.setHeader("Cache-Control", "no-store");
  return res.send(pdfBuffer);
});

app.post("/api/orders/lookup", (req, res) => {
  const { orderId, email } = req.body || {};
  const order = orders.get(String(orderId || "").trim());
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!order || order.status !== "paid" || order.email.toLowerCase() !== cleanEmail) {
    return res.status(404).json({ ok: false, error: "No paid order matched that Order ID and email." });
  }
  return res.json({ ok: true, orderId: order.id, email: order.email, paidAt: order.paidAt, ...buildUnlockedBundle(order) });
});

app.post("/api/inquiries", (req, res) => {
  const { name, email, projectType, budget, message } = req.body || {};
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim();
  const cleanMessage = String(message || "").trim();
  if (!cleanName || !cleanEmail.includes("@") || cleanMessage.length < 10) {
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
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const existing = fs.existsSync(INQUIRIES_FILE) ? JSON.parse(fs.readFileSync(INQUIRIES_FILE, "utf8")) : [];
    existing.push(entry);
    fs.writeFileSync(INQUIRIES_FILE, JSON.stringify(existing, null, 2));
  } catch (err) {
    console.error("Failed saving inquiry:", err);
  }
  return res.json({ ok: true, ticketId, message: "Studio inquiry received! We will respond within 24 hours." });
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

app.listen(PORT, () => {
  const rzp = getRazorpayConfig();
  console.log(`Dream CGI server running on http://localhost:${PORT} (Razorpay: ${rzp.enabled ? "LIVE/CONFIGURED" : "PREVIEW MODE"})`);
});
