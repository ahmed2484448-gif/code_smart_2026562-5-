/* ==================================================
   build-single.js — يبني نسخة ملف واحد من التطبيق
   يدمج CSS + كل ملفات JS (بالترتيب) + الصور (data URI)
   في: الكود-الوسيط-نسخة-واحدة.html
   التشغيل:  node build-single.js
================================================== */

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const OUT = path.join(ROOT, "الكود-الوسيط-نسخة-واحدة.html");

const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const dataUri = f => {
    const buf = fs.readFileSync(path.join(ROOT, f));
    const ext = path.extname(f).slice(1).toLowerCase();
    const mime = ext === "svg" ? "image/svg+xml" : "image/" + (ext === "jpg" ? "jpeg" : ext);
    return "data:" + mime + ";base64," + buf.toString("base64");
};

let html = read("index.html");

/* -- ترتيب ملفات JS من وسوم <script src> -- */
const jsFiles = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);

/* -- جسم الصفحة بين <body> و </body> بدون وسوم <script src> -- */
let body = html.slice(html.indexOf("<body>") + "<body>".length, html.indexOf("</body>"));
body = body.replace(/\s*<script src="[^"]+"><\/script>/g, "");

/* -- استبدال مسارات الصور بـ data URI -- */
const imgMap = {
    "images/1.png": dataUri("images/1.png"),
    "images/2.png": dataUri("images/2.png"),
    "images/3.png": dataUri("images/3.png"),
    "apple-touch-icon.png": dataUri("apple-touch-icon.png"),
};
for (const [p, uri] of Object.entries(imgMap)) {
    body = body.split('"' + p + '"').join('"' + uri + '"');
}

/* -- دمج CSS -- */
const css = read("style.css");

/* -- دمج JS بالترتيب (حقل logo في data.js غير مستخدَم، فلا نُضخّمه) -- */
let js = jsFiles.map(f => "/* ===== " + f + " ===== */\n" + read(f)).join("\n\n");

const out =
`<title>الكود الوسيط</title>
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="الكود الوسيط">
<style>
${css}
</style>
<script>document.documentElement.setAttribute("dir","rtl");document.documentElement.setAttribute("lang","ar");</script>
${body}
<script>
${js}
</script>
`;

fs.writeFileSync(OUT, out, "utf8");
const kb = (Buffer.byteLength(out) / 1024).toFixed(0);
console.log("بُني: " + path.basename(OUT) + " — " + kb + " كيلوبايت، " + jsFiles.length + " ملف JS");
