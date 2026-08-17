const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const packageJson = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);
const failures = [];
const fail = (message) => failures.push(message);

const expected = {
  name: "scaling-law",
  productName: "Scaling Law",
  homepage: "https://github.com/phiark/scaling-law",
  appId: "io.github.phiark.scalinglaw",
  artifactName: "scaling-law-${version}-mac.${ext}",
};
for (const [key, value] of Object.entries(expected)) {
  const actual =
    key in packageJson ? packageJson[key] : packageJson.build?.[key];
  if (actual !== value) fail(`${key} must be ${value}`);
}
if (
  packageJson.build?.publish?.owner !== "phiark" ||
  packageJson.build?.publish?.repo !== "scaling-law"
) {
  fail("publish target must be phiark/scaling-law");
}

for (const file of [
  "mas.json",
  "mas-dev.json",
  "resources/entitlements.mas.plist",
  "resources/entitlements.mas-dev.plist",
  "resources/entitlements.mas.inherit.plist",
]) {
  if (fs.existsSync(path.join(root, file)))
    fail(`removed MAS file returned: ${file}`);
}

const allowedAttributionFiles = new Set([
  "common/pipelines/ncnn-manifest.ts",
  "electron/utils/get-resource-paths.ts",
  "renderer/atoms/user-settings-atom.ts",
  "renderer/components/footer.tsx",
  "renderer/components/sidebar/settings-tab/credits-dialog.tsx",
  "renderer/components/sidebar/settings-tab/select-custom-models-folder.tsx",
]);
const extensions = new Set([".js", ".jsx", ".json", ".ts", ".tsx"]);
const visit = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if ([".next", "out", "node_modules"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(absolute);
    else if (extensions.has(path.extname(entry.name))) {
      const relative = path.relative(root, absolute);
      const source = fs.readFileSync(absolute, "utf8");
      if (/org\.upscayl|W2T4W74X87|APP_STORE_BUILD|masDev/.test(source)) {
        fail(`legacy product/distribution identifier: ${relative}`);
      }
      if (/upscayl/i.test(source) && !allowedAttributionFiles.has(relative)) {
        fail(
          `old brand outside an attribution/provenance boundary: ${relative}`,
        );
      }
    }
  }
};
for (const sourceRoot of ["common", "electron", "renderer"]) {
  visit(path.join(root, sourceRoot));
}

const actionCopyPaths = [
  "SETTINGS.IMAGE_SCALE.DESCRIPTION",
  "APP.BATCH_MODE.TITLE",
  "APP.BATCH_MODE.DESCRIPTION",
  "APP.SCALE_SELECTION.FROM_TITLE",
  "APP.SCALE_SELECTION.START_BUTTON_TITLE",
  "APP.SCALE_SELECTION.IN_PROGRESS_BUTTON_TITLE",
  "APP.MORE_OPTIONS_DRAWER.TOTAL_ENHANCEMENTS",
  "APP.MORE_OPTIONS_DRAWER.TOTAL_BATCH_ENHANCEMENTS",
  "APP.MORE_OPTIONS_DRAWER.TOTAL_IMAGE_ENHANCEMENTS",
  "APP.MORE_OPTIONS_DRAWER.TOTAL_TWO_PASS_ENHANCEMENTS",
  "APP.MORE_OPTIONS_DRAWER.AVERAGE_ENHANCEMENT_TIME",
  "APP.MORE_OPTIONS_DRAWER.LAST_ENHANCEMENT_DURATION",
  "APP.PROGRESS.SUCCESS_TITLE",
  "APP.PROGRESS.BATCH.OPEN_OUTPUT_FOLDER_TITLE",
  "APP.SLIDER.ENHANCED_TITLE",
  "APP.TWO_PASS.TITLE",
  "APP.RIGHT_PANE_INFO.SELECT_FOLDER",
  "APP.RIGHT_PANE_INFO.SELECT_IMAGE",
  "ERRORS.NO_IMAGE_ERROR.DESCRIPTION",
];
const valueAt = (object, keyPath) =>
  keyPath.split(".").reduce((current, key) => current?.[key], object);
for (const localeFile of fs.readdirSync(path.join(root, "renderer/locales"))) {
  if (!localeFile.endsWith(".json")) continue;
  const locale = JSON.parse(
    fs.readFileSync(path.join(root, "renderer/locales", localeFile), "utf8"),
  );
  for (const keyPath of actionCopyPaths) {
    const value = valueAt(locale, keyPath);
    if (typeof value === "string" && /Scaling Law/i.test(value)) {
      fail(`product name used as an action: ${localeFile}:${keyPath}`);
    }
  }
}

if (failures.length) {
  console.error("Branding check failed:\n- " + failures.join("\n- "));
  process.exit(1);
}
console.log("Branding and macOS distribution check passed.");
