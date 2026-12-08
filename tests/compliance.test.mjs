import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".css",
  ".html",
  ".json",
  ".md",
  ".txt",
  ".xml",
  ".svg",
  ".sh",
  ".conf",
  ".service",
]);

function walkFiles(dirPath) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist" || entry.name === ".git") continue;
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

test("Zero forbidden references (hackknow / stripe) across client, server, deploy, CREDITS.md, README.md", () => {
  const targets = [
    ...walkFiles(path.join(ROOT_DIR, "client/src")),
    path.join(ROOT_DIR, "client/index.html"),
    ...walkFiles(path.join(ROOT_DIR, "client/public")),
    ...walkFiles(path.join(ROOT_DIR, "server")),
    ...walkFiles(path.join(ROOT_DIR, "deploy")),
    path.join(ROOT_DIR, "CREDITS.md"),
    path.join(ROOT_DIR, "README.md"),
  ];

  const violations = [];
  for (const filePath of targets) {
    if (!fs.existsSync(filePath)) continue;
    const ext = path.extname(filePath).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    if (/hackknow|stripe/i.test(content)) {
      violations.push(path.relative(ROOT_DIR, filePath));
    }
  }

  assert.deepEqual(violations, [], `Found forbidden references in: ${violations.join(", ")}`);
});

test("All referenced /images/ and /assets/ paths exist under client/public/ with valid PNG/JPEG magic bytes", () => {
  const sourceFiles = [
    ...walkFiles(path.join(ROOT_DIR, "client/src")),
    path.join(ROOT_DIR, "server/src/catalog.js"),
  ];

  const referencedPaths = new Set();
  const pathRegex = /["'`](\/(?:images|assets)\/[A-Za-z0-9_./-]+\.(?:png|jpe?g|webp|svg))["'`]/g;

  for (const filePath of sourceFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    let match;
    while ((match = pathRegex.exec(content)) !== null) {
      referencedPaths.add(match[1]);
    }
  }

  assert.ok(referencedPaths.size >= 10, `Expected at least 10 local asset references, found ${referencedPaths.size}`);

  for (const webPath of referencedPaths) {
    const diskPath = path.join(ROOT_DIR, "client/public", webPath.slice(1));
    assert.ok(fs.existsSync(diskPath), `Missing referenced asset on disk: ${diskPath}`);
    const buf = fs.readFileSync(diskPath);
    assert.ok(buf.length > 0, `Asset file is empty: ${diskPath}`);

    const ext = path.extname(diskPath).toLowerCase();
    if (ext === ".png") {
      assert.equal(buf[0], 0x89, `${webPath} invalid PNG byte 0`);
      assert.equal(buf[1], 0x50, `${webPath} invalid PNG byte 1`);
      assert.equal(buf[2], 0x4e, `${webPath} invalid PNG byte 2`);
      assert.equal(buf[3], 0x47, `${webPath} invalid PNG byte 3`);
    } else if (ext === ".jpg" || ext === ".jpeg") {
      assert.equal(buf[0], 0xff, `${webPath} invalid JPEG byte 0`);
      assert.equal(buf[1], 0xd8, `${webPath} invalid JPEG byte 1`);
      assert.equal(buf[2], 0xff, `${webPath} invalid JPEG byte 2`);
    }
  }
});

test("All core R1 routes exist in sitemap.xml and are navigable from Navbar or Footer", () => {
  const sitemap = fs.readFileSync(path.join(ROOT_DIR, "client/public/sitemap.xml"), "utf8");
  const navbar = fs.readFileSync(path.join(ROOT_DIR, "client/src/components/Navbar.tsx"), "utf8");
  const footer = fs.readFileSync(path.join(ROOT_DIR, "client/src/components/Footer.tsx"), "utf8");
  const navAndFooter = `${navbar}\n${footer}`;

  const coreR1Routes = [
    "/",
    "/store",
    "/academy",
    "/playbooks",
    "/prompts",
    "/pricing",
    "/bundles",
    "/cart",
    "/checkout",
    "/library",
    "/account",
    "/showcase",
    "/about",
    "/faq",
    "/contact",
    "/legal/terms",
    "/legal/privacy",
    "/legal/refunds",
    "/legal/licenses",
  ];

  for (const route of coreR1Routes) {
    const expectedLoc = `<loc>https://www.dreamcgi.com${route}</loc>`;
    assert.ok(sitemap.includes(expectedLoc), `sitemap.xml missing ${expectedLoc}`);
    assert.ok(
      navAndFooter.includes(`"${route}"`) || navAndFooter.includes(`'${route}'`),
      `Route ${route} not linked from Navbar or Footer`
    );
  }
});

test("ThreeCinemaStage.tsx and useStudioMotion.ts enforce reduced-motion, WebGL fallback, and GPU disposal", () => {
  const threeStage = fs.readFileSync(path.join(ROOT_DIR, "client/src/components/ThreeCinemaStage.tsx"), "utf8");
  const studioMotion = fs.readFileSync(path.join(ROOT_DIR, "client/src/hooks/useStudioMotion.ts"), "utf8");

  assert.match(threeStage, /prefers-reduced-motion:\s*reduce/);
  assert.match(threeStage, /CinemaViewport/);
  assert.match(threeStage, /cancelAnimationFrame/);
  assert.match(threeStage, /geometry\??\.dispose\(\)/);
  assert.match(threeStage, /dispose\(\)/);
  assert.match(threeStage, /ResizeObserver/);

  assert.match(studioMotion, /prefers-reduced-motion:\s*reduce/);
  assert.match(studioMotion, /gsap\.matchMedia/);
  assert.match(studioMotion, /ScrollTrigger/);
  assert.match(studioMotion, /useGSAP/);
});

test("CREDITS.md documents all 8 Poly Haven CC0 assets", () => {
  const credits = fs.readFileSync(path.join(ROOT_DIR, "CREDITS.md"), "utf8");
  const mediaAssets = [
    "colorful-studio.png",
    "neon-photostudio.png",
    "cinema-hall.png",
    "cinema-lobby.png",
    "shanghai-bund-night.png",
    "vintage-cinema-camera.png",
    "studio-flood-lights.png",
    "filmstrip-projector.png",
  ];

  for (const filename of mediaAssets) {
    assert.ok(credits.includes(filename), `CREDITS.md missing attribution for ${filename}`);
    const assetPath = path.join(ROOT_DIR, "client/public/assets/media", filename);
    assert.ok(fs.existsSync(assetPath), `Missing Poly Haven asset file: ${assetPath}`);
  }
  assert.match(credits, /CC0 1\.0/i);
  assert.match(credits, /polyhaven\.com\/license/i);
});
