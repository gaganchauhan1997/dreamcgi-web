import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const CLIENT_DIR = path.join(ROOT_DIR, "client");

function loadEsbuild() {
  const vitePkgRealPath = fs.realpathSync(path.join(CLIENT_DIR, "node_modules/vite/package.json"));
  const req = createRequire(vitePkgRealPath);
  return req("esbuild");
}

let tempDir;
let ssrBundle;

before(async () => {
  const esbuild = loadEsbuild();
  tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "dreamcgi-ssr-test-"));
  const outFile = path.join(tempDir, "storefront-ssr.mjs");

  const entrySource = `
    import React from "react";
    import { renderToStaticMarkup } from "react-dom/server";
    import { MemoryRouter } from "react-router-dom";
    import {
      StudioProvider,
      getBundleOverlapIds,
      calculatePricingBreakdown,
    } from "./src/context/StudioContext";
    import { StudioShell } from "./src/App";
    import { CheckoutModal } from "./src/components/CheckoutModal";
    import { FALLBACK_CATALOG, FALLBACK_COUPONS } from "./src/data/catalog";

    export {
      FALLBACK_CATALOG,
      FALLBACK_COUPONS,
      getBundleOverlapIds,
      calculatePricingBreakdown,
    };

    export function renderRoute(initialPath) {
      return renderToStaticMarkup(
        React.createElement(
          MemoryRouter,
          { initialEntries: [initialPath] },
          React.createElement(
            StudioProvider,
            null,
            React.createElement(StudioShell, null)
          )
        )
      );
    }

    export function renderCheckoutModal(props) {
      return renderToStaticMarkup(
        React.createElement(
          MemoryRouter,
          { initialEntries: ["/store"] },
          React.createElement(
            StudioProvider,
            null,
            React.createElement(CheckoutModal, {
              open: true,
              items: props.items,
              couponCode: props.couponCode || "",
              onClose: () => {},
              onClearCart: () => {},
              ...(props.isCartCheckout !== undefined ? { isCartCheckout: props.isCartCheckout } : {}),
            })
          )
        )
      );
    }
  `;

  await esbuild.build({
    stdin: {
      contents: entrySource,
      resolveDir: CLIENT_DIR,
      loader: "tsx",
    },
    bundle: true,
    platform: "node",
    format: "esm",
    outfile: outFile,
    jsx: "automatic",
    logLevel: "silent",
    nodePaths: [path.join(CLIENT_DIR, "node_modules")],
    banner: {
      js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
    },
  });

  ssrBundle = await import(pathToFileURL(outFile).href);
});

after(() => {
  if (tempDir) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test("Catalog filtering across course, pdf, prompt-pack, bundle, plus search and sorting", () => {
  const catalog = ssrBundle.FALLBACK_CATALOG;
  assert.ok(catalog.length >= 8, "Expected at least 8 catalog products including bundles");

  const filterCatalog = (typeFilter, query = "", sort = "featured") => {
    const q = query.trim().toLowerCase();
    const list = catalog.filter((item) => {
      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        (item.categoryLabel || "").toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.priceInr - b.priceInr);
    if (sort === "price-desc") sorted.sort((a, b) => b.priceInr - a.priceInr);
    if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating || b.students - a.students);
    return sorted;
  };

  assert.equal(filterCatalog("course").length >= 1, true);
  assert.equal(filterCatalog("pdf").length >= 3, true);
  assert.equal(filterCatalog("prompt-pack").length >= 2, true);
  assert.equal(filterCatalog("bundle").length >= 2, true);

  assert.ok(filterCatalog("all", "skincare").length >= 1);
  assert.ok(filterCatalog("all", "scenebuilder").length >= 1);
  assert.equal(filterCatalog("pdf", "volumetric").length, 1);

  const asc = filterCatalog("all", "", "price-asc");
  assert.equal(asc[0].priceInr, 0);
  for (let i = 1; i < asc.length; i++) {
    assert.ok(asc[i].priceInr >= asc[i - 1].priceInr);
  }

  const desc = filterCatalog("all", "", "price-desc");
  assert.equal(desc[0].id, "director-complete-bundle");
  for (let i = 1; i < desc.length; i++) {
    assert.ok(desc[i].priceInr <= desc[i - 1].priceInr);
  }
});

test("Cart bundle overlap detection and coupon pricing math (DREAM20, FLOW10, invalid)", () => {
  const catalog = ssrBundle.FALLBACK_CATALOG;
  const coupons = ssrBundle.FALLBACK_COUPONS;

  const bundle = catalog.find((i) => i.id === "director-complete-bundle");
  const vault = catalog.find((i) => i.id === "flow-cinema-vault-v3");
  const pdf = catalog.find((i) => i.id === "lighting-luts-pdf-manual");
  const freeKit = catalog.find((i) => i.id === "starter-flow-blueprint-free");

  assert.ok(bundle && vault && pdf && freeKit);

  const overlaps = ssrBundle.getBundleOverlapIds([bundle, vault, pdf, freeKit]);
  assert.deepEqual(overlaps, ["flow-cinema-vault-v3", "lighting-luts-pdf-manual"]);
  assert.deepEqual(ssrBundle.getBundleOverlapIds([vault, freeKit]), []);

  const dream20 = ssrBundle.calculatePricingBreakdown([bundle], coupons, "dream20");
  assert.equal(dream20.subtotalInr, 4999);
  assert.equal(dream20.discountInr, Math.round((4999 * 20) / 100));
  assert.equal(dream20.totalInr, 4999 - Math.round((4999 * 20) / 100));
  assert.equal(dream20.appliedCoupon?.code, "DREAM20");

  const flow10 = ssrBundle.calculatePricingBreakdown([vault, pdf], coupons, "FLOW10");
  assert.equal(flow10.subtotalInr, 1499 + 499);
  assert.equal(flow10.discountInr, Math.round(((1499 + 499) * 10) / 100));
  assert.equal(flow10.totalInr, 1499 + 499 - Math.round(((1499 + 499) * 10) / 100));
  assert.equal(flow10.appliedCoupon?.code, "FLOW10");

  const invalid = ssrBundle.calculatePricingBreakdown([vault], coupons, "NOTACOUPON");
  assert.equal(invalid.subtotalInr, 1499);
  assert.equal(invalid.discountInr, 0);
  assert.equal(invalid.totalInr, 1499);
  assert.equal(invalid.appliedCoupon, null);
});

test("SSR renders every R1 route and 404 fallback cleanly with zero hackknow/stripe leaks", () => {
  const routes = [
    { path: "/", expectText: /Dream CGI/i },
    { path: "/store", expectText: /STOREFRONT/i },
    { path: "/product/google-flow-cinema-vault-v3", expectText: /Google Flow Cinema Prompt Vault/i },
    { path: "/store/director-complete-bundle", expectText: /Complete AI Film Director Studio Bundle/i },
    { path: "/academy", expectText: /Academy/i },
    { path: "/playbooks", expectText: /Playbook/i },
    { path: "/prompts", expectText: /Prompt/i },
    { path: "/pricing", expectText: /Bundle|Pricing/i },
    { path: "/bundles", expectText: /Bundle|Pricing/i },
    { path: "/cart", expectText: /Bag|Cart/i },
    { path: "/checkout", expectText: /Checkout|Razorpay/i },
    { path: "/order/dcgi_test", expectText: /Order|dcgi_test/i },
    { path: "/library", expectText: /Library/i },
    { path: "/account", expectText: /Library|Order/i },
    { path: "/orders", expectText: /Library|Order/i },
    { path: "/showcase", expectText: /Showcase|Pipeline/i },
    { path: "/about", expectText: /About|Dream CGI/i },
    { path: "/faq", expectText: /FAQ|Questions/i },
    { path: "/contact", expectText: /Inquir|Contact/i },
    { path: "/legal", expectText: /Terms|Legal/i },
    { path: "/legal/terms", expectText: /Terms/i },
    { path: "/legal/privacy", expectText: /Privacy/i },
    { path: "/legal/refunds", expectText: /Refund/i },
    { path: "/legal/licenses", expectText: /License|Poly Haven|Commercial/i },
    { path: "/unknown-route", expectText: /404|does not exist/i },
  ];

  for (const route of routes) {
    const html = ssrBundle.renderRoute(route.path);
    assert.ok(typeof html === "string" && html.length > 500, `Route ${route.path} rendered empty/short HTML`);
    assert.match(html, route.expectText, `Route ${route.path} missing expected content`);
    assert.equal(/hackknow/i.test(html), false, `Route ${route.path} leaked forbidden reference`);
    assert.equal(/\bstripe\b/i.test(html), false, `Route ${route.path} leaked stripe reference`);
  }
});

test("Regression (Gate 2): StorePage ?type=bundle filtering and resetting to full catalog when ?type= is dropped", () => {
  const bundleHtml = ssrBundle.renderRoute("/store?type=bundle");
  assert.match(bundleHtml, /Complete AI Film Director Studio Bundle/i);
  assert.match(bundleHtml, /Commercial Brand &amp; Ad Producer Kit/i);
  assert.equal(
    /Google Flow Quickstart &amp; 10 Signature Cinema Prompts/i.test(bundleHtml),
    false,
    "/store?type=bundle should not render non-bundle PDF items"
  );
  assert.match(
    bundleHtml,
    /role="tab" aria-selected="true"[^>]*><span>Studio Bundles<\/span>/,
    "Studio Bundles tab should be active on /store?type=bundle"
  );

  const allHtml = ssrBundle.renderRoute("/store");
  assert.match(allHtml, /Complete AI Film Director Studio Bundle/i);
  assert.match(allHtml, /Google Flow Quickstart &amp; 10 Signature Cinema Prompts/i);
  assert.match(allHtml, /AI Filmmaking &amp; Commercial CGI Studio Masterclass/i);
  assert.match(
    allHtml,
    /role="tab" aria-selected="true"[^>]*><span>All<\/span>/,
    "All tab should be active on /store"
  );

  // Verify StorePage.tsx resets filter unconditionally via searchParams effect when ?type= is removed
  const storeSource = fs.readFileSync(path.join(CLIENT_DIR, "src/pages/StorePage.tsx"), "utf8");
  assert.match(
    storeSource,
    /const paramType = searchParams\.get\("type"\);\s*const nextType: FilterValue = isValidFilter\(paramType\) \? paramType : "all";\s*setFilter\(nextType\);/,
    "StorePage must reset filter to 'all' when searchParams omits ?type="
  );
});

test("Regression (Gate 2): CheckoutModal preserves unrelated cart when isCartCheckout is false/omitted and StudioShell wires checkoutIsCart", () => {
  const freeKit = ssrBundle.FALLBACK_CATALOG.find((i) => i.priceInr === 0);
  const paidItem = ssrBundle.FALLBACK_CATALOG.find((i) => i.id === "flow-cinema-vault-v3");
  assert.ok(freeKit && paidItem);

  const quickCheckoutHtml = ssrBundle.renderCheckoutModal({ items: [freeKit] });
  assert.match(quickCheckoutHtml, /Unlock Free Starter PDF Instantly/i);

  const cartCheckoutHtml = ssrBundle.renderCheckoutModal({
    items: [paidItem],
    couponCode: "DREAM20",
    isCartCheckout: true,
  });
  assert.match(cartCheckoutHtml, /Complete Your Studio Order/i);
  assert.match(cartCheckoutHtml, /Continue to Razorpay \/ Instant Unlock/i);

  const checkoutSource = fs.readFileSync(
    path.join(CLIENT_DIR, "src/components/CheckoutModal.tsx"),
    "utf8"
  );
  assert.match(checkoutSource, /isCartCheckout\s*\?\s*:\s*boolean/);
  assert.match(checkoutSource, /isCartCheckout\s*=\s*false/);
  assert.match(
    checkoutSource,
    /if\s*\(isCartCheckout\)\s*\{\s*onClearCart\?\.\(\);\s*\}/,
    "CheckoutModal must only clear cart when isCartCheckout is true"
  );

  const appSource = fs.readFileSync(path.join(CLIENT_DIR, "src/App.tsx"), "utf8");
  assert.match(appSource, /const \[checkoutIsCart, setCheckoutIsCart\] = useState\(false\);/);
  assert.match(appSource, /isCartCheckout=\{checkoutIsCart\}/);
  assert.match(
    appSource,
    /onQuickCheckout=\{\(item\)\s*=>\s*\{\s*setCheckoutIsCart\(false\);\s*setCheckoutItems\(\[item\]\);\s*\}\}/
  );
  assert.match(
    appSource,
    /onProceedCheckout=\{\(\)\s*=>\s*\{\s*setCartOpen\(false\);\s*setCheckoutIsCart\(true\);\s*setCheckoutItems\(cart\);\s*\}\}/
  );
});
