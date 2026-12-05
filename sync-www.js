/* ==================================================
   sync-www.js — ينسخ ملفات التشغيل من الجذر إلى www/
   الجذر = مصدر التطوير (فيه test/ و android/ ومشروع Capacitor).
   www/  = ما يُنشر (PWA) وما يغلّفه Capacitor (webDir: "www").
   شغّله بعد أي تعديل:  node sync-www.js   (أو npm run sync)
================================================== */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const WWW = path.join(ROOT, "www");

// ملفات التشغيل المشتركة (www/ قد يحوي ملفات خاصة به مثل logo.svg — لا تُلمَس)
const FILES = [
    "index.html", "style.css", "manifest.json", "service-worker.js", "icon.png", "icon-512.png", "apple-touch-icon.png",
    "idb.js", "data.js", "lock.js", "script.js", "contacts.js",
    "history.js", "debts.js", "stats.js", "fx.js", "native.js",
    "qrgen.js", "qr.js", "report.js", "prayer.js",
    "codedir.js", "sound.js", "receipt.js", "showcase.js",
];
const DIRS = ["images"];

let copied = 0, skipped = 0;

function copyFile(rel) {
    const src = path.join(ROOT, rel);
    if (!fs.existsSync(src)) { skipped++; return; }
    const dst = path.join(WWW, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const a = fs.readFileSync(src);
    let changed = true;
    try { changed = !fs.readFileSync(dst).equals(a); } catch (_) {}
    if (changed) { fs.writeFileSync(dst, a); copied++; console.log("  ↳ " + rel); }
}

for (const f of FILES) copyFile(f);
for (const d of DIRS) {
    const dir = path.join(ROOT, d);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) copyFile(path.join(d, name));
}

console.log(`\nsync-www: ${copied} ملف محدَّث، ${skipped} غير موجود (تخطّي).`);
