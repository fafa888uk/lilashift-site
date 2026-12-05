import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const data = JSON.parse(readFileSync(new URL("../features.json", import.meta.url), "utf8"));

const ids = [...html.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
const internalTargets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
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

const errors = [];
if (data.count !== 91 || data.features.length !== 91) {
  errors.push(`Expected 91 features; metadata says ${data.count}, array has ${data.features.length}.`);
}
if (duplicateIds.length) errors.push(`Duplicate HTML IDs: ${[...new Set(duplicateIds)].join(", ")}`);
if (missingTargets.length) errors.push(`Broken in-page anchors: ${missingTargets.join(", ")}`);
if (duplicateFeatureIds.length) errors.push(`Duplicate feature IDs: ${[...new Set(duplicateFeatureIds)].join(", ")}`);
if (missingFeatureFields.length) errors.push(`Features missing required guide fields: ${missingFeatureFields.map((item) => item.title).join(", ")}`);
if (missingSections.length) errors.push(`Missing required sections: ${missingSections.join(", ")}`);
if (!html.includes('fetch("./features.json")')) errors.push("The homepage does not load the searchable feature data.");
if (!html.includes("https://github.com/fafa888uk/LilaShift-3.0/releases")) errors.push("The homepage does not link to Aurora release history.");
if (html.includes("releases/latest")) errors.push("The global latest release can point to a non-Aurora app identity.");
if (!html.includes("https://t.me/LilaShiftUpdates")) errors.push("Telegram update channel link is missing.");
if (!html.includes("https://t.me/steam8871")) errors.push("Developer contact link is missing.");
if (!html.includes("Apple ID 密码")) errors.push("Signing security warning is missing.");
if (!html.includes("自备证书") || !html.includes("电脑和自己的 Apple ID")) errors.push("Both documented signing methods must be present.");

if (errors.length) {
  console.error("Site validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Site validation passed: ${data.features.length} feature records, all required guide fields present, unique IDs, valid in-page anchors, and required sections found. Guide source version: ${data.sourceVersion}.`);
