import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const JS_BUDGET_KB = Number(process.env.MAX_ENTRY_JS_KB ?? 700);
const CSS_BUDGET_KB = Number(process.env.MAX_ENTRY_CSS_KB ?? 60);
const TOTAL_BUDGET_KB = Number(process.env.MAX_ENTRY_TOTAL_KB ?? 760);

const BUILD_MANIFEST_PATH = path.join(ROOT, ".next", "build-manifest.json");
const APP_BUILD_MANIFEST_PATH = path.join(ROOT, ".next", "app-build-manifest.json");

const CRITICAL_ROUTES = ["/layout", "/[locale]/layout", "/[locale]/page"];

function readJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing build artifact: ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function toKilobytes(bytes) {
  return bytes / 1024;
}

function formatKilobytes(bytes) {
  return `${toKilobytes(bytes).toFixed(2)} KB`;
}

function getAssetSizeBytes(assetPath) {
  const absolutePath = path.join(ROOT, ".next", assetPath);

  if (!fs.existsSync(absolutePath)) {
    return 0;
  }

  return fs.statSync(absolutePath).size;
}

function collectTrackedAssets(buildManifest, appBuildManifest) {
  const assets = new Set();

  for (const filePath of buildManifest.rootMainFiles ?? []) {
    assets.add(filePath);
  }

  for (const route of CRITICAL_ROUTES) {
    for (const filePath of appBuildManifest.pages?.[route] ?? []) {
      assets.add(filePath);
    }
  }

  return Array.from(assets)
    .filter((filePath) => filePath.startsWith("static/") && (filePath.endsWith(".js") || filePath.endsWith(".css")))
    .map((filePath) => ({ filePath, sizeBytes: getAssetSizeBytes(filePath) }))
    .filter((entry) => entry.sizeBytes > 0)
    .sort((a, b) => b.sizeBytes - a.sizeBytes);
}

function validateBudgets({ jsBytes, cssBytes, totalBytes }) {
  const failures = [];

  if (jsBytes > JS_BUDGET_KB * 1024) {
    failures.push(`JS budget exceeded: ${formatKilobytes(jsBytes)} > ${JS_BUDGET_KB} KB`);
  }

  if (cssBytes > CSS_BUDGET_KB * 1024) {
    failures.push(`CSS budget exceeded: ${formatKilobytes(cssBytes)} > ${CSS_BUDGET_KB} KB`);
  }

  if (totalBytes > TOTAL_BUDGET_KB * 1024) {
    failures.push(`Total budget exceeded: ${formatKilobytes(totalBytes)} > ${TOTAL_BUDGET_KB} KB`);
  }

  return failures;
}

const buildManifest = readJson(BUILD_MANIFEST_PATH);
const appBuildManifest = readJson(APP_BUILD_MANIFEST_PATH);

const trackedAssets = collectTrackedAssets(buildManifest, appBuildManifest);

const jsBytes = trackedAssets
  .filter((entry) => entry.filePath.endsWith(".js"))
  .reduce((sum, entry) => sum + entry.sizeBytes, 0);

const cssBytes = trackedAssets
  .filter((entry) => entry.filePath.endsWith(".css"))
  .reduce((sum, entry) => sum + entry.sizeBytes, 0);

const totalBytes = jsBytes + cssBytes;

console.log(`[metrics] tracked assets: ${trackedAssets.length}`);
console.log(`[metrics] js: ${formatKilobytes(jsBytes)} (budget ${JS_BUDGET_KB} KB)`);
console.log(`[metrics] css: ${formatKilobytes(cssBytes)} (budget ${CSS_BUDGET_KB} KB)`);
console.log(`[metrics] total: ${formatKilobytes(totalBytes)} (budget ${TOTAL_BUDGET_KB} KB)`);

for (const entry of trackedAssets.slice(0, 10)) {
  console.log(`[metrics] asset ${entry.filePath} -> ${formatKilobytes(entry.sizeBytes)}`);
}

const failures = validateBudgets({ jsBytes, cssBytes, totalBytes });

if (failures.length > 0) {
  console.error("[metrics] build budget check failed:");

  for (const failure of failures) {
    console.error(`[metrics] - ${failure}`);
  }

  process.exit(1);
}

console.log("[metrics] build budget check passed.");