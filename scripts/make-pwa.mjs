// Writes public/sw.js (the offline worker) from scripts/sw.template.js:
// a version that changes with every build, and the list of every file in public/ so the app can keep them all.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");
const skip = new Set(["sw.js", "README.txt"]);

function walk(dir, base = "") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const relative = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return walk(path.join(dir, entry.name), relative);
    return skip.has(relative) ? [] : [relative];
  });
}

const files = walk(publicDir).map((file) => "/" + file.split("/").map(encodeURIComponent).join("/")).sort();
const version = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
const template = fs.readFileSync(path.join(root, "scripts", "sw.template.js"), "utf8");
fs.writeFileSync(path.join(publicDir, "sw.js"), template.replace("__VERSION__", version).replace("__FILES__", JSON.stringify(files, null, 1)));
const megabytes = files.reduce((total, file) => total + fs.statSync(path.join(publicDir, decodeURIComponent(file))).size, 0) / 1e6;
console.log(`sw.js: version ${version}, ${files.length} files (${megabytes.toFixed(1)} MB) kept for offline use`);
