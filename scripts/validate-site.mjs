import { readFileSync, readdirSync } from "node:fs";

// Retain the original bundle and manual content checks. test-v3 separately checks
// every generated document, its destinations, assets and current release data.
const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("manual/index.html", root), "utf8");
const data = JSON.parse(readFileSync(new URL("features.json", root), "utf8"));

let corpus = html;
const generatedHome = readFileSync(new URL("index.html", root), "utf8");
for (const name of readdirSync(new URL("assets/", root))) {
  if (name.endsWith(".js") || name.endsWith(".css")) {
    corpus += "\n" + readFileSync(new URL(`assets/${name}`, root), "utf8");
  }
}

// React 构建产物里 id 以 id:"x" / id:`x` 形式出现，静态壳里是 id="x"。
const ids = [...corpus.matchAll(/\bid\s*[:=]\s*["'`]([^"'`]+)["'`]/g)].map((match) => match[1]);
const internalTargets = [...corpus.matchAll(/href\s*[:=]\s*["'`]#([^"'`]+)["'`]/g)].map((match) => match[1]);
const missingTargets = [...new Set(internalTargets.filter((target) => !ids.includes(target)))];
const requiredFields = [
  "purpose", "conditions", "entry", "steps", "expected",
  "confirm", "failures", "restore", "risk", "verification",
];
const missingFeatureFields = data.features
  .map((feature) => ({
    title: feature.title,
    missing: requiredFields.filter((field) => !String(feature[field] ?? "").trim()),
  }))
  .filter((item) => item.missing.length > 0);
const featureIds = data.features.map((feature) => feature.id);
const duplicateFeatureIds = featureIds.filter((id, index) => featureIds.indexOf(id) !== index);
const requiredSections = ["features", "guide", "help", "signing", "download-section"];
const missingSections = requiredSections.filter((section) => !ids.includes(section));
const duplicateSections = requiredSections.filter(
  (section) => ids.filter((id) => id === section).length > 1,
);

const errors = [];
if (data.count !== data.features.length) {
  errors.push(`Feature count mismatch; metadata says ${data.count}, array has ${data.features.length}.`);
}
if (duplicateSections.length) errors.push(`Duplicate section IDs: ${[...new Set(duplicateSections)].join(", ")}`);
if (missingTargets.length) errors.push(`Broken in-page anchors: ${missingTargets.join(", ")}`);
if (duplicateFeatureIds.length) errors.push(`Duplicate feature IDs: ${[...new Set(duplicateFeatureIds)].join(", ")}`);
if (missingFeatureFields.length) errors.push(`Features missing required guide fields: ${missingFeatureFields.map((item) => item.title).join(", ")}`);
if (missingSections.length) errors.push(`Missing required sections: ${missingSections.join(", ")}`);
if (!corpus.includes("./features.json")) errors.push("The homepage does not load the searchable feature data.");
if (!corpus.includes("releases/latest")) errors.push("The homepage does not link to the latest stable release fallback.");
if (!corpus.includes("https://t.me/LilaShiftUpdates")) errors.push("Telegram update channel link is missing.");
if (!generatedHome.includes("https://t.me/steam8871")) errors.push("Developer Telegram contact link is missing.");
if (!corpus.includes("Apple ID 密码")) errors.push("Signing security warning is missing.");
if (!corpus.includes("自备证书") || !corpus.includes("电脑和自己的 Apple ID")) errors.push("Both documented signing methods must be present.");

if (errors.length) {
  console.error("Site validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Site validation passed: ${data.features.length} feature records, all required guide fields present, unique section IDs, valid in-page anchors, and required sections found. Guide source version: ${data.sourceVersion}.`);

await import('./test-v3.mjs');
