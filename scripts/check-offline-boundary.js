const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const packageJson = JSON.parse(
  fs.readFileSync(path.join(root, "package.json"), "utf8"),
);
const failures = [];
const fail = (message) => failures.push(message);

for (const dependency of ["firebase", "posthog-js"]) {
  if (
    packageJson.dependencies?.[dependency] ||
    packageJson.devDependencies?.[dependency]
  ) {
    fail(`forbidden network dependency: ${dependency}`);
  }
}

for (const file of [
  "renderer/firebase.ts",
  "renderer/components/posthog-provider-wrapper.tsx",
  "renderer/components/news-modal.tsx",
  "renderer/components/upscayl-cloud-modal.tsx",
]) {
  if (fs.existsSync(path.join(root, file)))
    fail(`forbidden source file: ${file}`);
}

const sourceRoots = ["common", "electron", "renderer"];
const extensions = new Set([".js", ".jsx", ".ts", ".tsx"]);
const forbiddenPatterns = [
  [/from\s+["']firebase/, "Firebase import"],
  [/posthog-js|PostHogProvider|posthog\.capture/i, "PostHog integration"],
  [
    /firebasestorage\.googleapis\.com|us\.i\.posthog\.com/i,
    "telemetry/cloud endpoint",
  ],
];

const visit = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if ([".next", "out", "node_modules"].includes(entry.name)) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) visit(absolute);
    else if (extensions.has(path.extname(entry.name))) {
      const source = fs.readFileSync(absolute, "utf8");
      for (const [pattern, label] of forbiddenPatterns) {
        if (pattern.test(source)) {
          fail(`${label}: ${path.relative(root, absolute)}`);
        }
      }
    }
  }
};
for (const sourceRoot of sourceRoots) visit(path.join(root, sourceRoot));

const main = fs.readFileSync(path.join(root, "electron/index.ts"), "utf8");
if (!main.includes("autoUpdater.autoDownload = false")) {
  fail("automatic update downloads must remain disabled");
}
if (!main.includes("ipcMain.handle(ELECTRON_COMMANDS.CHECK_FOR_UPDATES")) {
  fail("update checks must remain behind explicit IPC");
}
if ((main.match(/checkForUpdates\s*\(/g) || []).length !== 1) {
  fail("exactly one explicit update-check call is expected");
}

if (failures.length) {
  console.error("Offline boundary check failed:\n- " + failures.join("\n- "));
  process.exit(1);
}
console.log("Offline boundary check passed.");
