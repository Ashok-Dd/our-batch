// Builds the Android app: the website as static files (out/), copied into the Android project.
//   node scripts/build-app.mjs          -> build + copy into android/
//   node scripts/build-app.mjs --apk    -> also build android/app/build/outputs/apk/debug/app-debug.apk
//   node scripts/build-app.mjs --release -> also build the signed android/app/build/outputs/apk/release/app-release.apk
//     (signed with the key in android/keystore.properties, kept outside git; keep that key safe: updates must use the same one)
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const run = (command, args, env = {}, cwd = root) => {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: true, env: { ...process.env, ...env } });
  if (result.status !== 0) { console.error(`\nStopped: "${command} ${args.join(" ")}" failed.`); process.exit(result.status ?? 1); }
};

run("node", ["scripts/make-pwa.mjs"]);
fs.rmSync(path.join(root, "out"), { recursive: true, force: true });
run("npx", ["next", "build"], { CAPACITOR_BUILD: "1" });
// the offline worker is only for the website; inside the app every file is already there
fs.rmSync(path.join(root, "out", "sw.js"), { force: true });
run("npx", ["cap", "sync", "android"]);

if (process.argv.includes("--apk") || process.argv.includes("--release")) {
  const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(process.env.LOCALAPPDATA || "", "Android", "Sdk");
  const studio = "C:/Program Files/Android/Android Studio/jbr";
  const env = { ANDROID_HOME: sdk, ANDROID_SDK_ROOT: sdk, ...(fs.existsSync(studio) ? { JAVA_HOME: studio } : {}) };
  run(process.platform === "win32" ? ".\gradlew.bat" : "./gradlew", [process.argv.includes("--release") ? "assembleRelease" : "assembleDebug"], env, path.join(root, "android"));
  console.log("\nAPK: android/app/build/outputs/apk/debug/app-debug.apk");
}
