import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";

import { CATALOG, COUPONS } from "../server/src/catalog.js";
import { createApp } from "../server/src/index.js";
import { generateProductPdfBuffer } from "../server/src/pdf-generator.js";
import { createDownloadToken } from "../server/src/razorpay.js";

const ROOT_DIR = path.resolve(import.meta.dirname, "..");

async function startServer(dataDir) {
  const { app, orders } = createApp({ dataDir });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, baseUrl, orders };
}

async function stopServer(server) {
  if (!server) return;
  await new Promise((resolve) => server.close(resolve));
}

async function apiJson(baseUrl, route, options = {}) {
  const resp = await fetch(`${baseUrl}${route}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const text = await resp.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = null;
  }
  return { status: resp.status, headers: resp.headers, json, text };
}

/**
 * Validates raw PDF 1.4 structure, xref offsets, stream lengths, page count,
 * and ensures every `(...) Tj` text literal has properly escaped parens/backslashes.
 */
function assertValidPdfBuffer(buf, label) {
  assert.ok(Buffer.isBuffer(buf), `${label}: expected Buffer`);
  assert.ok(buf.length > 300, `${label}: PDF buffer unexpectedly tiny (${buf.length} bytes)`);

  const raw = buf.toString("latin1");
  assert.ok(raw.startsWith("%PDF-1.4\n"), `${label}: missing %PDF-1.4 header`);
  assert.ok(raw.trimEnd().endsWith("%%EOF"), `${label}: missing %%EOF trailer`);

  const startXrefMatch = raw.match(/startxref\s+(\d+)\s+%%EOF\s*$/);
  assert.ok(startXrefMatch, `${label}: missing startxref offset`);
  const xrefOffset = Number(startXrefMatch[1]);
  assert.ok(raw.slice(xrefOffset).startsWith("xref\n"), `${label}: startxref offset ${xrefOffset} does not point to xref`);

  // Parse xref entries and verify every active object offset matches `<id> 0 obj`
  const xrefSection = raw.slice(xrefOffset).split("trailer")[0];
  const xrefLines = xrefSection.trim().split(/\r?\n/);
  assert.ok(xrefLines.length >= 3, `${label}: invalid xref table`);
  const [, countStr] = xrefLines[1].trim().split(/\s+/);
  const declaredSize = Number(countStr);
  assert.ok(declaredSize >= 6, `${label}: too few PDF objects (${declaredSize})`);

  for (let objId = 1; objId < declaredSize; objId++) {
    const entry = xrefLines[2 + objId];
    assert.ok(entry, `${label}: missing xref line for obj ${objId}`);
    const offset = Number(entry.slice(0, 10));
    const sliceAtOffset = buf.subarray(offset, offset + 24).toString("latin1");
    assert.ok(
      sliceAtOffset.startsWith(`${objId} 0 obj\n`),
      `${label}: xref offset ${offset} for obj ${objId} points to ${JSON.stringify(sliceAtOffset)}`
    );
  }

  // Verify Pages count >= 1
  const pagesMatch = raw.match(/\/Type \/Pages \/Kids \[([^\]]+)\] \/Count (\d+)/);
  assert.ok(pagesMatch, `${label}: missing /Type /Pages dictionary`);
  const pageCount = Number(pagesMatch[2]);
  assert.ok(pageCount >= 1, `${label}: expected >= 1 PDF page, got ${pageCount}`);

  // Verify every stream /Length matches exact byte length and validate text strings inside BT..ET
  const streamRegex = /<< \/Length (\d+) >>\nstream\n([\s\S]*?)\nendstream/g;
  let streamMatches = 0;
  let match;
  while ((match = streamRegex.exec(raw)) !== null) {
    streamMatches++;
    const declaredLen = Number(match[1]);
    const content = match[2];
    const actualLen = Buffer.byteLength(content, "latin1");
    assert.equal(actualLen, declaredLen, `${label}: stream /Length mismatch (${declaredLen} vs ${actualLen})`);
    assert.ok(content.includes("BT ") && content.includes(" Tj ET"), `${label}: stream missing BT..Tj ET commands`);

    // State-machine scan of each line's `(...) Tj` literal to catch unescaped (, ), \, or non-ASCII
    for (const line of content.split("\n")) {
      const tdIdx = line.indexOf(" Td (");
      assert.ok(tdIdx !== -1 && line.endsWith(") Tj ET"), `${label}: unexpected PDF command line: ${line}`);
      const literal = line.slice(tdIdx + 5, -7);
      let i = 0;
      while (i < literal.length) {
        const ch = literal[i];
        const code = ch.charCodeAt(0);
        assert.ok(code >= 0x20 && code <= 0x7e, `${label}: non-ASCII byte 0x${code.toString(16)} inside PDF string`);
        if (ch === "\\") {
          const next = literal[i + 1];
          assert.ok(
            next === "\\" || next === "(" || next === ")",
            `${label}: invalid escape sequence \\${next ?? "<EOF>"} in PDF string`
          );
          i += 2;
          continue;
        }
        assert.ok(ch !== "(" && ch !== ")", `${label}: unescaped parenthesis ${JSON.stringify(ch)} in PDF literal`);
        i++;
      }
    }
  }
  assert.equal(streamMatches, pageCount, `${label}: stream count (${streamMatches}) !== pageCount (${pageCount})`);
}

describe("Dream CGI — Adversarial Challenger Probes", () => {
  let tmpRoot;

  before(() => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "dreamcgi-challenger-"));
  });

  after(() => {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  describe("1. Checkout & Token Security Probes", () => {
    it("rejects tampered, malformed, expired, and wrong-itemId download tokens (401/403)", async () => {
      const dataDir = path.join(tmpRoot, "tokens");
      const { server, baseUrl } = await startServer(dataDir);
      try {
        const freeRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["starter-flow-blueprint-free"],
            name: "Token Tester",
            email: "token@dreamcgi.com",
          }),
        });
        assert.equal(freeRes.status, 200);
        assert.ok(freeRes.json.token);

        const validToken = freeRes.json.token;

        // 1a. Tampered signature
        const tamperedSig = `${validToken.slice(0, -4)}XXXX`;
        const r1 = await fetch(`${baseUrl}/api/downloads/starter-flow-blueprint-free?token=${encodeURIComponent(tamperedSig)}`);
        assert.equal(r1.status, 401);

        // 1b. Tampered payload with original signature
        const [rawPayload, rawSig] = validToken.split(".");
        const decoded = JSON.parse(Buffer.from(rawPayload, "base64url").toString("utf8"));
        decoded.itemIds.push("dreamcgi-masterclass-cohort");
        const forgedToken = `${Buffer.from(JSON.stringify(decoded)).toString("base64url")}.${rawSig}`;
        const r2 = await fetch(`${baseUrl}/api/downloads/dreamcgi-masterclass-cohort?token=${encodeURIComponent(forgedToken)}`);
        assert.equal(r2.status, 401);

        // 1c. Expired token
        const expiredToken = createDownloadToken({
          orderId: freeRes.json.orderId,
          itemIds: ["starter-flow-blueprint-free"],
          email: "token@dreamcgi.com",
          exp: Date.now() - 10_000,
        });
        const r3 = await fetch(`${baseUrl}/api/downloads/starter-flow-blueprint-free?token=${encodeURIComponent(expiredToken)}`);
        assert.equal(r3.status, 401);
        const r3Json = await fetch(`${baseUrl}/api/downloads/starter-flow-blueprint-free/prompts.json?token=${encodeURIComponent(expiredToken)}`);
        assert.equal(r3Json.status, 401);

        // 1d. Valid token for free kit used against paid item -> 403
        const r4 = await fetch(`${baseUrl}/api/downloads/flow-cinema-vault-v3?token=${encodeURIComponent(validToken)}`);
        assert.equal(r4.status, 403);
        const r4Json = await fetch(`${baseUrl}/api/downloads/flow-cinema-vault-v3/prompts.json?token=${encodeURIComponent(validToken)}`);
        assert.equal(r4Json.status, 403);

        // 1e. Valid token used against nonexistent itemId -> 403
        const r5 = await fetch(`${baseUrl}/api/downloads/does-not-exist?token=${encodeURIComponent(validToken)}`);
        assert.equal(r5.status, 403);

        // 1f. GET /api/orders/:orderId authorization checks
        const r6NoAuth = await apiJson(baseUrl, `/api/orders/${freeRes.json.orderId}`);
        assert.equal(r6NoAuth.status, 401);
        const r6WrongEmail = await apiJson(baseUrl, `/api/orders/${freeRes.json.orderId}?email=attacker@dreamcgi.com`);
        assert.equal(r6WrongEmail.status, 403);
        const r6OtherToken = createDownloadToken({
          orderId: "dcgi_other_order",
          itemIds: ["starter-flow-blueprint-free"],
          email: "token@dreamcgi.com",
          exp: Date.now() + 60_000,
        });
        const r6WrongOrderTok = await apiJson(baseUrl, `/api/orders/${freeRes.json.orderId}?token=${encodeURIComponent(r6OtherToken)}`);
        assert.equal(r6WrongOrderTok.status, 403);

        // 1g. Public catalog endpoints must never leak paid unlockedPrompts
        const catRes = await apiJson(baseUrl, "/api/catalog");
        assert.equal(catRes.status, 200);
        for (const pubItem of catRes.json.items) {
          assert.equal("unlockedPrompts" in pubItem, false, `unlockedPrompts leaked in /api/catalog for ${pubItem.id}`);
          const singleRes = await apiJson(baseUrl, `/api/catalog/${encodeURIComponent(pubItem.slug)}`);
          assert.equal(singleRes.status, 200);
          assert.equal("unlockedPrompts" in singleRes.json.item, false, `unlockedPrompts leaked in /api/catalog/:slug for ${pubItem.slug}`);
        }

        // 1h. Unpaid pending order must NOT be exposed via GET /api/orders/:orderId or POST /api/orders/lookup
        const pendingOrder = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["flow-cinema-vault-v3"],
            name: "Pending Buyer",
            email: "pending@dreamcgi.com",
          }),
        });
        assert.equal(pendingOrder.status, 200);
        const pendingGet = await apiJson(baseUrl, `/api/orders/${pendingOrder.json.orderId}?email=pending@dreamcgi.com`);
        assert.equal(pendingGet.status, 404);
        const pendingLookup = await apiJson(baseUrl, "/api/orders/lookup", {
          method: "POST",
          body: JSON.stringify({ orderId: pendingOrder.json.orderId, email: "pending@dreamcgi.com" }),
        });
        assert.equal(pendingLookup.status, 404);
      } finally {
        await stopServer(server);
      }
    });

    it("rejects preview-unlock on unknown orders (404), when Razorpay is mocked enabled (403), and on already-paid orders", async () => {
      const dataDir = path.join(tmpRoot, "preview-unlock");
      const { server, baseUrl, orders } = await startServer(dataDir);
      const prevKeyId = process.env.RAZORPAY_KEY_ID;
      const prevKeySecret = process.env.RAZORPAY_KEY_SECRET;

      try {
        // Unknown orderId -> 404
        const unknownRes = await apiJson(baseUrl, "/api/orders/preview-unlock", {
          method: "POST",
          body: JSON.stringify({ orderId: "dcgi_unknown_999" }),
        });
        assert.equal(unknownRes.status, 404);

        // Pending paid order -> create before mocking Razorpay
        const pendingRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["lighting-luts-pdf-manual"],
            name: "Preview Guard",
            email: "guard@dreamcgi.com",
            paymentMethod: "upi",
          }),
        });
        assert.equal(pendingRes.status, 200);
        const pendingOrderId = pendingRes.json.orderId;

        // Mock Razorpay enabled -> preview-unlock MUST return 403 and keep order pending
        process.env.RAZORPAY_KEY_ID = "rzp_test_challenger";
        process.env.RAZORPAY_KEY_SECRET = "secret_challenger";
        const blockedRes = await apiJson(baseUrl, "/api/orders/preview-unlock", {
          method: "POST",
          body: JSON.stringify({ orderId: pendingOrderId, paymentMethod: "card" }),
        });
        assert.equal(blockedRes.status, 403);
        assert.equal(orders.get(pendingOrderId).status, "pending");

        delete process.env.RAZORPAY_KEY_ID;
        delete process.env.RAZORPAY_KEY_SECRET;

        // Create a FREE already-paid order
        const freeOrderRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["starter-flow-blueprint-free"],
            name: "Free Buyer",
            email: "freebuyer@dreamcgi.com",
          }),
        });
        assert.equal(freeOrderRes.status, 200);
        assert.equal(freeOrderRes.json.paymentMode, "free");
        assert.equal(freeOrderRes.json.paymentMethod, "free");

        // Calling preview-unlock on an already-paid free order must NOT overwrite paymentMode/paymentMethod
        const doubleFreeUnlock = await apiJson(baseUrl, "/api/orders/preview-unlock", {
          method: "POST",
          body: JSON.stringify({ orderId: freeOrderRes.json.orderId, paymentMethod: "card" }),
        });
        assert.ok(
          doubleFreeUnlock.status === 403 || doubleFreeUnlock.status === 409,
          `Expected 403/409 when calling preview-unlock on already-paid free order, got ${doubleFreeUnlock.status} (mutated paymentMode=${doubleFreeUnlock.json?.paymentMode}, paymentMethod=${doubleFreeUnlock.json?.paymentMethod})`
        );
        assert.equal(orders.get(freeOrderRes.json.orderId).paymentMode, "free");
        assert.equal(orders.get(freeOrderRes.json.orderId).paymentMethod, "free");

        // Unlock pending order once cleanly, then reject second preview-unlock attempt with different method
        const firstUnlock = await apiJson(baseUrl, "/api/orders/preview-unlock", {
          method: "POST",
          body: JSON.stringify({ orderId: pendingOrderId, paymentMethod: "upi" }),
        });
        assert.equal(firstUnlock.status, 200);
        assert.equal(firstUnlock.json.paymentMethod, "upi");

        const secondUnlock = await apiJson(baseUrl, "/api/orders/preview-unlock", {
          method: "POST",
          body: JSON.stringify({ orderId: pendingOrderId, paymentMethod: "netbanking" }),
        });
        assert.ok(
          secondUnlock.status === 403 || secondUnlock.status === 409,
          `Expected 403/409 on already-paid preview order, got ${secondUnlock.status} (paymentMethod became ${secondUnlock.json?.paymentMethod})`
        );
      } finally {
        if (prevKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
        else process.env.RAZORPAY_KEY_ID = prevKeyId;
        if (prevKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
        else process.env.RAZORPAY_KEY_SECRET = prevKeySecret;
        await stopServer(server);
      }
    });

    it("enforces pricing integrity on duplicate itemIds, id+slug aliases, bundle overlaps, forged client totals, and invalid coupons", async () => {
      const dataDir = path.join(tmpRoot, "pricing-integrity");
      const { server, baseUrl } = await startServer(dataDir);
      try {
        // 1. Exact duplicate IDs + forged client totals + invalid coupon
        const dupRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["flow-cinema-vault-v3", "flow-cinema-vault-v3", "flow-cinema-vault-v3"],
            couponCode: "HACK99",
            subtotalInr: 1,
            discountInr: 99999,
            totalInr: 0,
            name: "Price Tamperer",
            email: "pricing@dreamcgi.com",
          }),
        });
        assert.equal(dupRes.status, 200);
        assert.equal(dupRes.json.purchasedItems.length, 1);
        assert.equal(dupRes.json.subtotalInr, 1499);
        assert.equal(dupRes.json.discountInr, 0);
        assert.equal(dupRes.json.totalInr, 1499);
        assert.equal(dupRes.json.couponCode, null);

        // 2. Prototype-key coupon probes (constructor / __proto__ / toString) -> 0 discount
        for (const badCode of ["constructor", "__proto__", "toString", "FREE100", "   "]) {
          const badCouponRes = await apiJson(baseUrl, "/api/orders/create", {
            method: "POST",
            body: JSON.stringify({
              itemIds: ["lighting-luts-pdf-manual"],
              couponCode: badCode,
              name: "Coupon Tester",
              email: "coupon@dreamcgi.com",
            }),
          });
          assert.equal(badCouponRes.status, 200);
          assert.equal(badCouponRes.json.discountInr, 0, `Coupon ${JSON.stringify(badCode)} yielded non-zero discount`);
          assert.equal(badCouponRes.json.totalInr, 499);
          assert.equal(badCouponRes.json.couponCode, null);
        }

        // 3. Same catalog item passed as BOTH id and slug alias must NOT double-charge!
        const aliasRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["flow-cinema-vault-v3", "google-flow-cinema-vault-v3"],
            name: "Alias Tester",
            email: "alias@dreamcgi.com",
          }),
        });
        assert.equal(aliasRes.status, 200);
        assert.equal(
          aliasRes.json.purchasedItems.length,
          1,
          `Expected 1 canonical item when id + slug alias submitted, got ${aliasRes.json.purchasedItems.length}`
        );
        assert.equal(
          aliasRes.json.subtotalInr,
          1499,
          `Expected subtotalInr=1499 (no double-charge on id+slug alias), got ${aliasRes.json.subtotalInr}`
        );

        // 4. Bundle + child overlap: server deduplicates unlockedItems cleanly
        const bundleOverlap = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["director-complete-bundle", "flow-cinema-vault-v3"],
            couponCode: "DREAM20",
            name: "Bundle Buyer",
            email: "bundle@dreamcgi.com",
          }),
        });
        assert.equal(bundleOverlap.status, 200);
        assert.equal(bundleOverlap.json.subtotalInr, 4999 + 1499);
        assert.equal(bundleOverlap.json.discountInr, Math.round(((4999 + 1499) * COUPONS.DREAM20.discountPercent) / 100));
        const unlockRes = await apiJson(baseUrl, "/api/orders/preview-unlock", {
          method: "POST",
          body: JSON.stringify({ orderId: bundleOverlap.json.orderId }),
        });
        assert.equal(unlockRes.status, 200);
        const unlockedIds = unlockRes.json.unlockedItems.map((i) => i.id);
        assert.equal(new Set(unlockedIds).size, unlockedIds.length, "unlockedItems must be deduplicated");
        assert.equal(unlockedIds.length, 5);
      } finally {
        await stopServer(server);
      }
    });

    it("rejects Razorpay signature mismatches (400), order mismatches (400), amount mismatches (400), and invalid webhook signatures (401)", async () => {
      const dataDir = path.join(tmpRoot, "razorpay-verify");
      const { server, baseUrl } = await startServer(dataDir);
      const prevKeyId = process.env.RAZORPAY_KEY_ID;
      const prevKeySecret = process.env.RAZORPAY_KEY_SECRET;
      const prevWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
      const origFetch = globalThis.fetch;

      try {
        process.env.RAZORPAY_KEY_ID = "rzp_test_key";
        process.env.RAZORPAY_KEY_SECRET = "rzp_test_secret_123";
        process.env.RAZORPAY_WEBHOOK_SECRET = "whsec_test_123";

        globalThis.fetch = async (url, init) => {
          const s = String(url);
          if (s === "https://api.razorpay.com/v1/orders") {
            return new Response(JSON.stringify({ id: "order_rzp_mock_001", status: "created" }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }
          if (s.startsWith("https://api.razorpay.com/v1/payments/")) {
            return new Response(
              JSON.stringify({ id: "pay_rzp_mock_001", status: "captured", amount: 100, currency: "INR" }),
              { status: 200, headers: { "Content-Type": "application/json" } }
            );
          }
          return origFetch(url, init);
        };

        const createRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["flow-cinema-vault-v3"],
            name: "Rzp Tester",
            email: "rzp@dreamcgi.com",
          }),
        });
        assert.equal(createRes.status, 200);
        assert.equal(createRes.json.mode, "razorpay");
        assert.equal(createRes.json.razorpayOrderId, "order_rzp_mock_001");

        // Order ID mismatch -> 400
        const mismatchOrder = await apiJson(baseUrl, "/api/orders/verify", {
          method: "POST",
          body: JSON.stringify({
            orderId: createRes.json.orderId,
            razorpay_order_id: "order_wrong_id",
            razorpay_payment_id: "pay_rzp_mock_001",
            razorpay_signature: "deadbeef",
          }),
        });
        assert.equal(mismatchOrder.status, 400);

        // Signature mismatch -> 400
        const badSig = await apiJson(baseUrl, "/api/orders/verify", {
          method: "POST",
          body: JSON.stringify({
            orderId: createRes.json.orderId,
            razorpay_order_id: "order_rzp_mock_001",
            razorpay_payment_id: "pay_rzp_mock_001",
            razorpay_signature: "0".repeat(64),
          }),
        });
        assert.equal(badSig.status, 400);

        // Valid signature but payment amount mismatch (100 paise vs 149900 paise) -> 400
        const validSig = crypto
          .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
          .update("order_rzp_mock_001|pay_rzp_mock_001")
          .digest("hex");
        const amountMismatch = await apiJson(baseUrl, "/api/orders/verify", {
          method: "POST",
          body: JSON.stringify({
            orderId: createRes.json.orderId,
            razorpay_order_id: "order_rzp_mock_001",
            razorpay_payment_id: "pay_rzp_mock_001",
            razorpay_signature: validSig,
          }),
        });
        assert.equal(amountMismatch.status, 400);

        // Webhook with invalid signature -> 401
        const badWebhook = await fetch(`${baseUrl}/api/razorpay/webhook`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": "invalid_sig",
          },
          body: JSON.stringify({ event: "payment.captured" }),
        });
        assert.equal(badWebhook.status, 401);
      } finally {
        globalThis.fetch = origFetch;
        if (prevKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
        else process.env.RAZORPAY_KEY_ID = prevKeyId;
        if (prevKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
        else process.env.RAZORPAY_KEY_SECRET = prevKeySecret;
        if (prevWebhookSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
        else process.env.RAZORPAY_WEBHOOK_SECRET = prevWebhookSecret;
        await stopServer(server);
      }
    });
  });

  describe("2. Concurrency & Persistence Probes", () => {
    it("persists parallel concurrent orders + preview-unlocks + inquiries atomically without JSON corruption", async () => {
      const dataDir = path.join(tmpRoot, "concurrency");
      const { server, baseUrl } = await startServer(dataDir);

      const paidCount = 20;
      const freeCount = 5;
      const inquiryCount = 10;
      let createdPaidOrders = [];
      let createdFreeOrders = [];

      try {
        const createPromises = [
          ...Array.from({ length: paidCount }, (_, i) =>
            apiJson(baseUrl, "/api/orders/create", {
              method: "POST",
              body: JSON.stringify({
                itemIds: [i % 2 === 0 ? "flow-cinema-vault-v3" : "commercial-ad-kit-bundle"],
                couponCode: i % 3 === 0 ? "DREAM20" : undefined,
                name: `Concurrent Buyer ${i}`,
                email: `concurrent${i}@dreamcgi.com`,
                paymentMethod: i % 2 === 0 ? "upi" : "card",
              }),
            })
          ),
          ...Array.from({ length: freeCount }, (_, i) =>
            apiJson(baseUrl, "/api/orders/create", {
              method: "POST",
              body: JSON.stringify({
                itemIds: ["starter-flow-blueprint-free"],
                name: `Free Concurrent ${i}`,
                email: `free_concurrent${i}@dreamcgi.com`,
              }),
            })
          ),
          ...Array.from({ length: inquiryCount }, (_, i) =>
            apiJson(baseUrl, "/api/inquiries", {
              method: "POST",
              body: JSON.stringify({
                name: `Agency ${i}`,
                email: `agency${i}@dreamcgi.com`,
                projectType: "Brand Commercial",
                budget: "INR 2L+",
                message: `Concurrent production inquiry number ${i} for Google Flow.`,
              }),
            })
          ),
        ];

        const createResults = await Promise.all(createPromises);
        for (const r of createResults) {
          assert.equal(r.status, 200);
          assert.equal(r.json.ok, true);
        }

        createdPaidOrders = createResults.slice(0, paidCount).map((r) => r.json);
        createdFreeOrders = createResults.slice(paidCount, paidCount + freeCount).map((r) => r.json);

        // Unlock all 20 paid pending orders in parallel
        const unlockResults = await Promise.all(
          createdPaidOrders.map((ord, idx) =>
            apiJson(baseUrl, "/api/orders/preview-unlock", {
              method: "POST",
              body: JSON.stringify({
                orderId: ord.orderId,
                paymentMethod: idx % 2 === 0 ? "upi" : "netbanking",
              }),
            })
          )
        );
        for (const u of unlockResults) {
          assert.equal(u.status, 200);
          assert.equal(u.json.ok, true);
          assert.ok(u.json.token);
        }

        // Verify orders.json and inquiries.json on disk are valid JSON with zero leftover .tmp files
        const filesInDir = fs.readdirSync(dataDir);
        assert.equal(filesInDir.filter((f) => f.endsWith(".tmp")).length, 0, `Leftover .tmp files found: ${filesInDir.join(", ")}`);

        const parsedOrders = JSON.parse(fs.readFileSync(path.join(dataDir, "orders.json"), "utf8"));
        assert.equal(Object.keys(parsedOrders).length, paidCount + freeCount);

        const parsedInquiries = JSON.parse(fs.readFileSync(path.join(dataDir, "inquiries.json"), "utf8"));
        assert.equal(parsedInquiries.length, inquiryCount);

        // Lookup all 25 paid orders on live server
        const lookupAllLive = await Promise.all([
          ...createdPaidOrders.map((ord, i) =>
            apiJson(baseUrl, "/api/orders/lookup", {
              method: "POST",
              body: JSON.stringify({ orderId: ord.orderId, email: `concurrent${i}@dreamcgi.com` }),
            })
          ),
          ...createdFreeOrders.map((ord, i) =>
            apiJson(baseUrl, "/api/orders/lookup", {
              method: "POST",
              body: JSON.stringify({ orderId: ord.orderId, email: `free_concurrent${i}@dreamcgi.com` }),
            })
          ),
        ]);
        for (const res of lookupAllLive) {
          assert.equal(res.status, 200);
          assert.equal(res.json.ok, true);
        }
      } finally {
        await stopServer(server);
      }

      // Spin up a brand-new createApp({ dataDir }) simulating server restart and verify all 25 orders survive
      const restarted = await startServer(dataDir);
      try {
        const lookupAfterRestart = await Promise.all(
          createdPaidOrders.map((ord, i) =>
            apiJson(restarted.baseUrl, "/api/orders/lookup", {
              method: "POST",
              body: JSON.stringify({ orderId: ord.orderId, email: `concurrent${i}@dreamcgi.com` }),
            })
          )
        );
        for (const res of lookupAfterRestart) {
          assert.equal(res.status, 200);
          assert.equal(res.json.ok, true);
          assert.ok(res.json.unlockedItems.length >= 1);
        }
      } finally {
        await stopServer(restarted.server);
      }
    });
  });

  describe("3. PDF & JSON Output Integrity", () => {
    it("generates structurally valid PDF 1.4 buffers and clean JSON exports for every catalog item (including bundles)", async () => {
      const dataDir = path.join(tmpRoot, "pdf-json");
      const { server, baseUrl } = await startServer(dataDir);
      try {
        // 3a. Direct generator check for every single catalog item with tricky buyerEmail chars
        const trickyEmail = 'director+(qa)\\"test"@dreamcgi.com';
        for (const item of CATALOG) {
          const childItems =
            item.type === "bundle" && Array.isArray(item.bundleItemIds)
              ? item.bundleItemIds.map((id) => CATALOG.find((c) => c.id === id)).filter(Boolean)
              : [];
          const pdfBuf = generateProductPdfBuffer(item, trickyEmail, { childItems });
          assertValidPdfBuffer(pdfBuf, `direct:${item.id}`);
        }

        // 3b. HTTP download check for every catalog item (PDF + prompts.json)
        const allIdsToken = createDownloadToken({
          orderId: "dcgi_all_items_probe",
          itemIds: CATALOG.map((i) => i.id),
          email: "qa+verify@dreamcgi.com",
          exp: Date.now() + 60_000,
        });

        for (const item of CATALOG) {
          const pdfResp = await fetch(
            `${baseUrl}/api/downloads/${encodeURIComponent(item.id)}?token=${encodeURIComponent(allIdsToken)}`
          );
          assert.equal(pdfResp.status, 200, `PDF download failed for ${item.id}`);
          assert.equal(pdfResp.headers.get("content-type"), "application/pdf");
          const pdfBuf = Buffer.from(await pdfResp.arrayBuffer());
          assertValidPdfBuffer(pdfBuf, `http:${item.id}`);

          const jsonResp = await fetch(
            `${baseUrl}/api/downloads/${encodeURIComponent(item.id)}/prompts.json?token=${encodeURIComponent(allIdsToken)}`
          );
          assert.equal(jsonResp.status, 200, `JSON download failed for ${item.id}`);
          assert.match(jsonResp.headers.get("content-type") || "", /application\/json/);
          const exported = JSON.parse(await jsonResp.text());
          assert.equal(exported.brand, "Dream CGI");
          assert.equal(exported.domain, "www.dreamcgi.com");
          assert.equal(exported.item.id, item.id);
          assert.ok(Array.isArray(exported.prompts) && exported.prompts.length >= 1);

          if (item.type === "bundle") {
            const childSources = new Set(exported.prompts.map((p) => p.sourceItemId).filter(Boolean));
            for (const childId of item.bundleItemIds || []) {
              assert.ok(childSources.has(childId), `Bundle ${item.id} prompts.json missing child prompts for ${childId}`);
            }
          }
        }
      } finally {
        await stopServer(server);
      }
    });
  });

  describe("4. Input / XSS / SSR Boundary Probes", () => {
    let ssrBundlePath;
    let ssrDir;

    before(async () => {
      ssrDir = path.join(tmpRoot, "ssr-bundle");
      fs.mkdirSync(ssrDir, { recursive: true });

      const clientRequire = createRequire(path.join(ROOT_DIR, "client/package.json"));
      const viteRequire = createRequire(clientRequire.resolve("vite"));
      const esbuild = viteRequire("esbuild");

      const entryFile = path.join(ssrDir, "entry.tsx");
      ssrBundlePath = path.join(ssrDir, "entry.cjs");

      fs.writeFileSync(
        entryFile,
        `
        import React from "react";
        import { renderToStaticMarkup } from "react-dom/server";
        import { MemoryRouter } from "react-router-dom";
        import { AppRoutes } from ${JSON.stringify(path.join(ROOT_DIR, "client/src/App.tsx"))};
        import { StudioProvider, calculatePricingBreakdown, getBundleOverlapIds } from ${JSON.stringify(path.join(ROOT_DIR, "client/src/context/StudioContext.tsx"))};

        export { calculatePricingBreakdown, getBundleOverlapIds };

        export function renderRoute(initialEntry: string): string {
          return renderToStaticMarkup(
            <MemoryRouter initialEntries={[initialEntry]}>
              <StudioProvider>
                <AppRoutes />
              </StudioProvider>
            </MemoryRouter>
          );
        }
        `,
        "utf8"
      );

      await esbuild.build({
        entryPoints: [entryFile],
        outfile: ssrBundlePath,
        bundle: true,
        platform: "node",
        format: "cjs",
        jsx: "automatic",
        nodePaths: [
          path.join(ROOT_DIR, "client/node_modules"),
          path.join(ROOT_DIR, "node_modules"),
        ],
        logLevel: "silent",
      });
    });

    it("handles XSS payloads & special characters in buyer name, search queries, inquiry fields, and /order/:orderId SSR rendering", async () => {
      const dataDir = path.join(tmpRoot, "xss-api");
      const { server, baseUrl } = await startServer(dataDir);
      const xssPayload = '<script>alert("xss")</script><img src=x onerror=alert(1)>';

      try {
        // 4a. Buyer name with <script> + special chars in /api/orders/create
        const orderRes = await apiJson(baseUrl, "/api/orders/create", {
          method: "POST",
          body: JSON.stringify({
            itemIds: ["starter-flow-blueprint-free"],
            name: `${xssPayload} — Director's (Test) & ₹`,
            email: "xss-buyer@dreamcgi.com",
          }),
        });
        assert.equal(orderRes.status, 200);
        assert.equal(orderRes.json.ok, true);

        // 4b. Inquiry fields with <script> payloads
        const inqRes = await apiJson(baseUrl, "/api/inquiries", {
          method: "POST",
          body: JSON.stringify({
            name: xssPayload,
            email: "xss-agency@dreamcgi.com",
            projectType: '<script>alert("type")</script>',
            budget: '"><svg onload=alert(1)>',
            message: `Inquiry body containing ${xssPayload} and normal details.`,
          }),
        });
        assert.equal(inqRes.status, 200);
        assert.equal(inqRes.json.ok, true);
      } finally {
        await stopServer(server);
      }

      // 4c. SSR boundary & XSS escaping checks
      const req = createRequire(import.meta.url);
      const { renderRoute, calculatePricingBreakdown, getBundleOverlapIds } = req(ssrBundlePath);

      const xssRoutes = [
        `/order/${encodeURIComponent('<script>alert(1)</script>')}`,
        `/order/${encodeURIComponent('<img src=x onerror=alert(1)>')}`,
        `/store?q=${encodeURIComponent('<script>alert(1)</script>')}&type=${encodeURIComponent('<svg onload=alert(1)>')}`,
        `/product/${encodeURIComponent('<script>alert(1)</script>')}`,
        `/legal/${encodeURIComponent('<script>alert(1)</script>')}`,
        "/",
        "/store",
        "/cart",
        "/checkout",
        "/library",
        "/pricing",
        "/about",
        "/faq",
        "/contact",
        "/legal/licenses",
      ];

      for (const route of xssRoutes) {
        const html = renderRoute(route);
        assert.ok(html.length > 200, `SSR output unexpectedly empty for ${route}`);
        assert.ok(!/<(script|iframe)\b/i.test(html), `Raw <script>/<iframe> tag leaked into SSR HTML for route ${route}`);
        assert.ok(!/<[^>]*\bon(error|load)\s*=/i.test(html), `Raw inline event handler attribute leaked into SSR HTML for route ${route}`);
      }

      // Verify /order/:orderId and /store?q=... explicitly contain HTML-escaped payloads
      const orderScriptHtml = renderRoute(`/order/${encodeURIComponent('<script>alert(1)</script>')}`);
      assert.ok(orderScriptHtml.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "Expected HTML-escaped script orderId in SSR HTML");

      const orderImgHtml = renderRoute(`/order/${encodeURIComponent('<img src=x onerror=alert(1)>')}`);
      assert.ok(orderImgHtml.includes("&lt;img src=x onerror=alert(1)&gt;"), "Expected HTML-escaped img orderId in SSR HTML");

      const storeHtml = renderRoute(`/store?q=${encodeURIComponent('<script>alert(1)</script>')}`);
      assert.ok(storeHtml.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), "Expected HTML-escaped search query in SSR HTML");

      // 4d. Client-side pricing & overlap helper boundary checks
      const invalidPricing = calculatePricingBreakdown(
        [CATALOG[0]],
        Object.values(COUPONS),
        "INVALID_COUPON"
      );
      assert.equal(invalidPricing.discountInr, 0);
      assert.equal(invalidPricing.appliedCoupon, null);
      assert.equal(invalidPricing.totalInr, CATALOG[0].priceInr);

      const bundleItem = CATALOG.find((i) => i.id === "director-complete-bundle");
      const childItem = CATALOG.find((i) => i.id === "flow-cinema-vault-v3");
      const freeItem = CATALOG.find((i) => i.id === "starter-flow-blueprint-free");
      assert.deepEqual(getBundleOverlapIds([bundleItem, childItem, freeItem]), ["flow-cinema-vault-v3"]);
    });
  });
});
