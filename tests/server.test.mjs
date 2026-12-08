import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApp } from "../server/src/index.js";

async function withServer(fn) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "dreamcgi-server-test-"));
  const { app } = createApp({ dataDir });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  try {
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    const baseUrl = `http://127.0.0.1:${addr.port}`;
    await fn(baseUrl, dataDir);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
}

test("GET /api/health, /api/config, /api/catalog, /api/catalog/:slugOrId, and JSON 404 for unknown /api/*", async () => {
  await withServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.service, "dreamcgi-api");
    assert.ok(health.catalogCount >= 6);

    const configRes = await fetch(`${baseUrl}/api/config`);
    assert.equal(configRes.status, 200);
    const configText = await configRes.text();
    assert.equal(/stripe/i.test(configText), false);
    const config = JSON.parse(configText);
    assert.equal(config.brand, "Dream CGI");
    assert.equal(config.domain, "www.dreamcgi.com");
    assert.equal(config.currency, "INR");

    const catalogRes = await fetch(`${baseUrl}/api/catalog`);
    assert.equal(catalogRes.status, 200);
    const catalog = await catalogRes.json();
    assert.ok(Array.isArray(catalog.items));
    assert.ok(catalog.items.some((item) => item.type === "bundle"));
    assert.ok(Array.isArray(catalog.coupons));

    const itemBySlugRes = await fetch(`${baseUrl}/api/catalog/google-flow-cinema-vault-v3`);
    assert.equal(itemBySlugRes.status, 200);
    const itemBySlug = await itemBySlugRes.json();
    assert.equal(itemBySlug.ok, true);
    assert.equal(itemBySlug.item.id, "flow-cinema-vault-v3");

    const missingItemRes = await fetch(`${baseUrl}/api/catalog/does-not-exist-xyz`);
    assert.equal(missingItemRes.status, 404);
    const missingItem = await missingItemRes.json();
    assert.equal(missingItem.ok, false);

    const unknownApiRes = await fetch(`${baseUrl}/api/nonexistent`);
    assert.equal(unknownApiRes.status, 404);
    const contentType = unknownApiRes.headers.get("content-type") || "";
    assert.match(contentType, /application\/json/i);
    const unknownApiBody = await unknownApiRes.json();
    assert.equal(unknownApiBody.ok, false);
    assert.match(unknownApiBody.error, /not found/i);
  });
});

test("Validation errors (400) for empty cart, invalid emails, and 404 on unmatched order lookup", async () => {
  await withServer(async (baseUrl) => {
    const emptyCartRes = await fetch(`${baseUrl}/api/orders/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemIds: [],
        name: "Aarav",
        email: "aarav@example.com",
      }),
    });
    assert.equal(emptyCartRes.status, 400);
    const emptyCartJson = await emptyCartRes.json();
    assert.equal(emptyCartJson.ok, false);

    const badEmailRes = await fetch(`${baseUrl}/api/orders/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemIds: ["starter-flow-blueprint-free"],
        name: "Aarav",
        email: "not-a-valid-email",
      }),
    });
    assert.equal(badEmailRes.status, 400);
    const badEmailJson = await badEmailRes.json();
    assert.equal(badEmailJson.ok, false);

    const badLookupEmailRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "invalid-email" }),
    });
    assert.equal(badLookupEmailRes.status, 400);

    const missingLookupRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: "dcgi_missing_999",
        email: "nobody@dreamcgi.com",
      }),
    });
    assert.equal(missingLookupRes.status, 404);
    const missingLookupJson = await missingLookupRes.json();
    assert.equal(missingLookupJson.ok, false);

    const emailOnlyMissingRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nobody@dreamcgi.com" }),
    });
    assert.equal(emailOnlyMissingRes.status, 404);
  });
});

test("Free starter kit unlock returns paymentMode=free, signed token, valid PDF 1.4, and prompts.json", async () => {
  await withServer(async (baseUrl) => {
    const createRes = await fetch(`${baseUrl}/api/orders/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemIds: ["starter-flow-blueprint-free"],
        name: "Riya Director",
        email: "riya@example.com",
      }),
    });
    assert.equal(createRes.status, 200);
    const order = await createRes.json();
    assert.equal(order.ok, true);
    assert.equal(order.freeUnlock, true);
    assert.equal(order.paymentMode, "free");
    assert.equal(order.paymentMethod, "free");
    assert.equal(order.totalInr, 0);
    assert.ok(order.token);
    assert.equal(order.unlockedItems.length, 1);
    assert.equal(order.unlockedItems[0].id, "starter-flow-blueprint-free");

    const pdfRes = await fetch(
      `${baseUrl}/api/downloads/starter-flow-blueprint-free?token=${encodeURIComponent(order.token)}`
    );
    assert.equal(pdfRes.status, 200);
    assert.match(pdfRes.headers.get("content-type") || "", /application\/pdf/i);
    const pdfBuf = Buffer.from(await pdfRes.arrayBuffer());
    const pdfText = pdfBuf.toString("utf8");
    assert.ok(pdfText.startsWith("%PDF-1.4"), "PDF should start with %PDF-1.4 header");
    assert.ok(pdfText.trimEnd().endsWith("%%EOF"), "PDF should end with %%EOF trailer");

    const jsonRes = await fetch(
      `${baseUrl}/api/downloads/starter-flow-blueprint-free/prompts.json?token=${encodeURIComponent(order.token)}`
    );
    assert.equal(jsonRes.status, 200);
    assert.match(jsonRes.headers.get("content-type") || "", /application\/json/i);
    const vaultJson = await jsonRes.json();
    assert.equal(vaultJson.brand, "Dream CGI");
    assert.equal(vaultJson.licensedTo, "riya@example.com");
    assert.ok(Array.isArray(vaultJson.prompts) && vaultJson.prompts.length >= 2);
  });
});

test("Bundle checkout + DREAM20 + preview-unlock expands 5 child items, authorizes downloads, and supports lookup", async () => {
  await withServer(async (baseUrl) => {
    const email = "kabir.director@example.com";

    // Create bundle order via /api/checkout/order alias with DREAM20 (20% off 4999 = 3999)
    const createRes = await fetch(`${baseUrl}/api/checkout/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemIds: ["director-complete-bundle"],
        couponCode: "DREAM20",
        name: "Kabir Malhotra",
        email,
        paymentMethod: "upi",
      }),
    });
    assert.equal(createRes.status, 200);
    const created = await createRes.json();
    assert.equal(created.ok, true);
    assert.equal(created.paymentMode, "preview");
    assert.equal(created.subtotalInr, 4999);
    assert.equal(created.discountInr, Math.round((4999 * 20) / 100));
    assert.equal(created.totalInr, 4999 - Math.round((4999 * 20) / 100));
    assert.equal(created.couponCode, "DREAM20");
    assert.equal(created.purchasedItems.length, 1);
    assert.equal(created.purchasedItems[0].id, "director-complete-bundle");

    // Unpaid order should not be returned on GET /api/orders/:orderId
    const unpaidFetchRes = await fetch(
      `${baseUrl}/api/orders/${encodeURIComponent(created.orderId)}?email=${encodeURIComponent(email)}`
    );
    assert.equal(unpaidFetchRes.status, 404);

    // Complete via preview-unlock
    const unlockRes = await fetch(`${baseUrl}/api/orders/preview-unlock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: created.orderId,
        paymentMethod: "upi",
      }),
    });
    assert.equal(unlockRes.status, 200);
    const unlocked = await unlockRes.json();
    assert.equal(unlocked.ok, true);
    assert.equal(unlocked.preview, true);
    assert.equal(unlocked.paymentMode, "preview");
    assert.equal(unlocked.paymentMethod, "upi");
    assert.equal(unlocked.purchasedItems.length, 1);
    assert.equal(unlocked.unlockedItems.length, 5);
    assert.ok(unlocked.token);

    // GET /api/orders/:orderId?email=... returns purchasedItems (1) + unlockedItems (5)
    const orderGetRes = await fetch(
      `${baseUrl}/api/orders/${encodeURIComponent(created.orderId)}?email=${encodeURIComponent(email)}`
    );
    assert.equal(orderGetRes.status, 200);
    const fetchedOrder = await orderGetRes.json();
    assert.equal(fetchedOrder.ok, true);
    assert.equal(fetchedOrder.orderId, created.orderId);
    assert.equal(fetchedOrder.purchasedItems.length, 1);
    assert.equal(fetchedOrder.unlockedItems.length, 5);

    const expectedChildren = [
      "dreamcgi-masterclass-cohort",
      "flow-cinema-vault-v3",
      "google-flow-director-bible-pdf",
      "flow-ads-commercial-pack",
      "lighting-luts-pdf-manual",
    ];
    assert.deepEqual(
      fetchedOrder.unlockedItems.map((i) => i.id),
      expectedChildren
    );

    // Verify child item downloads (PDF + prompts.json) work with the bundle order token
    for (const childId of ["flow-cinema-vault-v3", "lighting-luts-pdf-manual"]) {
      const childPdfRes = await fetch(
        `${baseUrl}/api/downloads/${childId}?token=${encodeURIComponent(fetchedOrder.token)}`
      );
      assert.equal(childPdfRes.status, 200);
      const pdfBytes = Buffer.from(await childPdfRes.arrayBuffer()).toString("utf8");
      assert.ok(pdfBytes.startsWith("%PDF-1.4"));
      assert.ok(pdfBytes.trimEnd().endsWith("%%EOF"));

      const childJsonRes = await fetch(
        `${baseUrl}/api/downloads/${childId}/prompts.json?token=${encodeURIComponent(fetchedOrder.token)}`
      );
      assert.equal(childJsonRes.status, 200);
      const childJson = await childJsonRes.json();
      assert.equal(childJson.item.id, childId);
      assert.ok(Array.isArray(childJson.prompts) && childJson.prompts.length >= 1);
    }

    // Lookup by orderId + email
    const lookupByIdRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: created.orderId, email }),
    });
    assert.equal(lookupByIdRes.status, 200);
    const lookupById = await lookupByIdRes.json();
    assert.equal(lookupById.ok, true);
    assert.equal(lookupById.orderId, created.orderId);
    assert.equal(lookupById.unlockedItems.length, 5);

    // Lookup by email-only
    const lookupByEmailRes = await fetch(`${baseUrl}/api/orders/lookup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    assert.equal(lookupByEmailRes.status, 200);
    const lookupByEmail = await lookupByEmailRes.json();
    assert.equal(lookupByEmail.ok, true);
    assert.ok(Array.isArray(lookupByEmail.orders) && lookupByEmail.orders.length === 1);
    assert.equal(lookupByEmail.orders[0].orderId, created.orderId);
  });
});

test("POST /api/inquiries validates email/fields (400) and issues ticketId on valid inquiry", async () => {
  await withServer(async (baseUrl) => {
    const invalidRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Studio Client",
        email: "bad-email",
        projectType: "Commercial AI Film",
        budget: "₹2,00,000+",
        message: "Looking for a 30s luxury watch film.",
      }),
    });
    assert.equal(invalidRes.status, 400);
    const invalidJson = await invalidRes.json();
    assert.equal(invalidJson.ok, false);

    const validRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Aarav Studio",
        email: "aarav@agency.example.com",
        projectType: "Commercial AI Film",
        budget: "₹3,00,000+",
        message: "Need a 45-second Google Flow commercial spot for our launch.",
      }),
    });
    assert.ok(validRes.status === 200 || validRes.status === 201);
    const validJson = await validRes.json();
    assert.equal(validJson.ok, true);
    assert.match(validJson.ticketId, /^inq_/);
  });
});
