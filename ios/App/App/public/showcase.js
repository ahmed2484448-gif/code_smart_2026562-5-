/* ==================================================
   showcase.js — «واجهات 2026» (من تصميم Stitch: Cybernetic Obsidian Glass)
   شاشات عرض ثابتة فقط — كل الأرقام والأرصدة والمفاتيح هنا أمثلة توضيحية،
   لا شيء منها مربوط ببيانات المستخدم ولا ينفّذ أي عملية أو يغيّر أي إعداد.
   الصفحة #showcasePage شقيقة مباشرة لـ<body> (overlay-page) — راجع DEV.md.
================================================== */

window.Showcase = (function () {

    const TABS = [
        { id: "wallets",  label: "المحافظ" },
        { id: "security", label: "الأمان" },
        { id: "vault",    label: "الخزنة" },
        { id: "split",    label: "تقسيم فاتورة" },
        { id: "receipt",  label: "إيصال رقمي" },
    ];

    let current = "wallets";

    const toggle = (on) =>
        `<button type="button" class="sc-switch${on ? " on" : ""}" role="switch" aria-checked="${on}"><i></i></button>`;

    const SCREENS = {

        /* ---------- المحافظ والقنوات المرتبطة (Stitch _7) ---------- */
        wallets: () => `
            <div class="sc-card sc-hero">
                <div class="sc-row">
                    <span class="sc-ico sc-ico-primary">⌬</span>
                    <div class="sc-grow">
                        <div class="sc-title">منسق الدفع الوطني الموحد</div>
                        <div class="sc-sub">بروتوكول NPC • شبكة فلسطين 2026</div>
                    </div>
                    <button type="button" class="sc-ico sc-eye" data-sc-eye aria-label="إخفاء الرصيد">👁</button>
                </div>
                <div class="sc-sub" style="margin-top:14px">إجمالي السيولة المجمعة عبر القنوات</div>
                <div class="sc-amount-row">
                    <span class="sc-big" data-sc-bal="14,850.00">14,850.00</span><span class="sc-cur">₪</span>
                    <span class="sc-pill sc-pill-cyan">ILS متاح فورياً</span>
                </div>
                <div class="sc-strip"><span class="sc-dot"></span>التوجيه الذكي: الأقل رسوماً ومطابقة تلقائية</div>
            </div>

            <div class="sc-head"><h3>🏛 القنوات والمحافظ المرتبطة</h3><span class="sc-pill">3 نشطة • 1 معلقة</span></div>

            ${[
                ["jawwal", "جوال باي • Jawwal Pay", "افتراضي", "معرف الحساب: +970 59 ****210", "3,240.00", "تحويل سريع نشط", "✓ ربط الهاتف المحمول المباشر (NFC جاهز)"],
                ["palpay", "بال باي • PalPay", "محفظة فورية", "رمز المحفظة: PLP-8841-09", "1,500.00", "جاهز للسداد الميداني", "🏪 شحن نقاط البيع وتسديد الفواتير"],
                ["bank", "بنك فلسطين • BoP", "Open Banking", "حساب جاري: PS91 PALS ****0418", "9,800.00", "تأكيد حي ومباشر", "⇄ واجهة بنكية موثوقة (API 2.4)"],
            ].map(([k, name, tag, id, bal, st, foot]) => `
                <div class="sc-card sc-rail sc-rail-${k}">
                    <div class="sc-row">
                        <span class="sc-ico sc-ico-${k}">${k === "bank" ? "🏦" : k === "palpay" ? "▭" : "◉"}</span>
                        <div class="sc-grow">
                            <div class="sc-title">${name} <span class="sc-pill sc-pill-primary">${tag}</span></div>
                            <div class="sc-sub">${id.replace(/: (.+)$/, ": <bdi class=\"sc-nowrap\" dir=\"ltr\">$1</bdi>")}</div>
                        </div>
                        <div class="sc-end">
                            <div class="sc-money">${bal} ₪</div>
                            <div class="sc-sub">${st}</div>
                        </div>
                    </div>
                    <div class="sc-row sc-foot"><span class="sc-sub">${foot}</span><button type="button" class="sc-link" data-sc-demo>إدارة</button></div>
                </div>`).join("")}

            <div class="sc-card sc-ghost">
                <div class="sc-row">
                    <span class="sc-ico">📱</span>
                    <div class="sc-grow"><div class="sc-title">أوريدو موني • Ooredoo Money</div>
                    <div class="sc-sub">رقم الهاتف متوفر وجاهز للاقتران الفوري</div></div>
                    <button type="button" class="sc-pill sc-pill-primary" data-sc-demo>ربط فوري</button>
                </div>
            </div>

            <div class="sc-card">
                <div class="sc-head in"><h3>⚙ أولويات التوجيه والخصم الذكي</h3></div>
                ${[
                    ["٪", "تجنب رسوم السحب البنكي أولاً (الأوفر)", "استهلاك رصيد المحافظ الرقمية قبل فتح القناة البنكية", true],
                    ["▣", "محفظة جوال باي أولاً", "الأولوية لرقم الجوال المعرف كقناة خروج أساسية", false],
                    ["↗", "الأعلى رصيداً متاحاً أولاً", "تقسيم وتنفيذ الحوالات الضخمة من المصدر الأكثر سيولة", false],
                ].map(([i, t, d, on]) => `
                    <label class="sc-option${on ? " on" : ""}">
                        <span class="sc-ico sc-ico-sm">${i}</span>
                        <span class="sc-grow"><span class="sc-title">${t}</span><span class="sc-sub">${d}</span></span>
                        <input type="radio" name="scRoute" ${on ? "checked" : ""}>
                    </label>`).join("")}
                <div class="sc-option sc-block">
                    <span class="sc-grow"><span class="sc-title">↯ التحويل المتسلسل الذكي (Failover Mesh)</span>
                    <span class="sc-sub">إذا لم يكفِ رصيد المحفظة الأولى لإتمام الدفع، يتم سحب الفارق تلقائياً من الحساب المتاح التالي.</span></span>
                    ${toggle(false)}
                </div>
            </div>

            <button type="button" class="sc-cta" data-sc-demo>⊕ ربط محفظة أو حساب بنكي جديد</button>
            <button type="button" class="sc-ghost-btn" data-sc-demo>🛡 فحص سلامة اتصال المحافظ (Health Check)</button>`,

        /* ---------- الدرع الأمني (Stitch _8) ---------- */
        security: () => `
            <div class="sc-card sc-hero sc-center">
                <div class="sc-ring" style="--p:99.8"><div><span class="sc-ring-ico">🛡</span><b>99.8%</b><small>ZERO-TRUST ACTIVE</small></div></div>
                <div class="sc-title sc-lg"><span class="sc-dot"></span> الدرع السيبراني السيادي يعمل بنشاط</div>
                <div class="sc-sub">آخر فحص أمني: قبل 4 دقائق • خلو تام من برمجيات الروت والاعتراض المشفر</div>
                <div class="sc-grid2">
                    <div class="sc-tile"><span class="sc-sub">الشريحة الآمنة</span><b>Secure Enclave V4</b></div>
                    <div class="sc-tile"><span class="sc-sub">مفتاح الحماية</span><b>Ed25519 مشفر</b></div>
                </div>
            </div>

            <div class="sc-head"><h3>🔐 المصادقة والمفاتيح الذاتية</h3><span class="sc-sub">إلزامية الحزم البنكية</span></div>
            <div class="sc-card">
                ${[
                    ["☺", "البصمة والتعرف الوجهي", "تأكيد إجباري للعمليات فوق 100 ₪"],
                    ["▦", "القفل الفوري عند الخروج", "حجب الشاشة فور التنقل لتطبيق آخر"],
                    ["▣", "منع التقاط الشاشة المباشر", "تشويش لقطات الشاشة والتسجيل"],
                ].map(([i, t, d]) => `
                    <div class="sc-option">
                        <span class="sc-ico sc-ico-sm sc-ico-primary">${i}</span>
                        <span class="sc-grow"><span class="sc-title">${t}</span><span class="sc-sub">${d}</span></span>
                        ${toggle(true)}
                    </div>`).join("")}
            </div>

            <div class="sc-head"><h3>📶 سقوف العمليات دون اتصال (Offline USSD)</h3><span class="sc-sub sc-cyan">حماية رصيد 2026</span></div>
            <div class="sc-card">
                <div class="sc-row"><span class="sc-sub sc-grow">الحد الأقصى اليومي دون شبكة:</span>
                    <span class="sc-money sc-lg"><b data-sc-limit>500</b> <small>₪ / يومياً</small></span></div>
                <input type="range" class="sc-range" min="100" max="2500" step="50" value="500" data-sc-range>
                <div class="sc-row sc-sub"><span>100 ₪</span><span class="sc-grow" style="text-align:center">1,000 ₪</span><span>2,500 ₪ (الحد الأقصى)</span></div>
                <div class="sc-tile sc-row" style="margin-top:12px">
                    <span class="sc-grow"><span class="sc-title">سقف العملية المفردة دون بصمة</span><span class="sc-sub">للعمليات السريعة الصغرى</span></span>
                    <span class="sc-pill sc-pill-cyan">50 ₪</span>
                </div>
            </div>

            <div class="sc-card">
                <div class="sc-head in"><h3>⌨ التشفير العسكري والشهادة السيادية</h3><span class="sc-pill">FIPS 140-3</span></div>
                <div class="sc-term">
                    <div><span>خوارزمية التخزين المحلي:</span><b>AES-256-GCM + Argon2id</b></div>
                    <div><span>معرف الجلسة المحمية:</span><b>0x7F21•••9C04-PAL</b></div>
                    <div><span>حالة المفاتيح الخاصة:</span><b>● غير قابلة للتصدير (Hardware-bound)</b></div>
                </div>
            </div>

            <div class="sc-card sc-danger-card">
                <div class="sc-title">⚠ بروتوكول الطوارئ والاستجابة للتهديد</div>
                <div class="sc-sub">إجراءات جذرية لحالات سرقة الهاتف أو التفتيش الجبري</div>
                <button type="button" class="sc-panic" data-sc-demo>ⓘ التجميد الفوري للأكواد والعمليات (Panic Lock)</button>
                <button type="button" class="sc-ghost-btn sc-danger-text" data-sc-demo>🗑 تطهير الذاكرة المؤقتة المشفرة دون اتصال</button>
            </div>`,

        /* ---------- الخزنة غير المتصلة (Stitch _6) ---------- */
        vault: () => `
            <div class="sc-card sc-hero">
                <div class="sc-row">
                    <div class="sc-grow"><div class="sc-title sc-lg sc-primary"><span class="sc-dot"></span> وضع الخزنة غير المتصلة (Air-Gapped)</div>
                    <div class="sc-sub">بروتوكول التشفير العسكري المستقل 2026</div></div>
                    <span class="sc-pill">📡 USSD / SIM Direct</span>
                </div>
                <div class="sc-grid2">
                    <div class="sc-tile"><span class="sc-sub">🔒 خوارزمية التشفير</span><b class="sc-mono">AES-256-GCM</b><span class="sc-sub">مفتاح الحماية مشتق محلياً</span></div>
                    <div class="sc-tile"><span class="sc-sub">📋 العمليات بانتظار المزامنة</span><b><span class="sc-cyan">3</span> عمليات معلقة</b><span class="sc-sub sc-primary">محمية برقم تسلسلي مانع للتكرار</span></div>
                </div>
            </div>

            <div class="sc-card">
                <div class="sc-head in"><h3>⊕ إصدار كود حوالة دون إنترنت فوري</h3><span class="sc-pill">Secure Local Seed</span></div>
                <div class="sc-grid2">
                    <label class="sc-field"><span>رقم هاتف المستفيد / المعرّف</span><input type="text" placeholder="059XXXXXXX" disabled></label>
                    <label class="sc-field"><span>المبلغ (شيكل ₪)</span><input type="text" placeholder="50.00" disabled></label>
                </div>
                <button type="button" class="sc-cta" data-sc-demo>🔒 توليد وتوقيع الكود الوسيط محلياً</button>
            </div>

            <div class="sc-head"><h3>⏳ سجل طابور الخزنة المحلية</h3><span class="sc-sub">مشفر برقم المعاملة (Nonce)</span></div>
            ${[
                ["⇆", "أحمد خليل", "كود محلي موقّع", "USSD Tunnel • حوالة محفظة فورية", "100.00", "محجوز محلياً", "*700*1*0599123456*100*8492#", "USSD Code", "اتصال مباشر USSD", "إعادة توليد الرمز"],
                ["🏪", "سداد متجر القدس", "موقت", "نقطة بيع دون شبكة • كود QR وسيط", "45.00", "صالح: 12:41 د", "*700*9*884210*45*5519#", "POS Offline", "سداد USSD", "تحديث المهلة"],
                ["↙", "استلام دفعة نقدية", "سند إيداع رقمي", "كود قيد التحصيل التلقائي", "+150.00", "قسيمة معتمدة", "*700*4*910294104#", "Voucher Claim", "تحصيل عبر USSD", "فحص صلاحية الكود"],
            ].map(([i, t, tag, d, amt, st, code, codeTag, a1, a2]) => `
                <div class="sc-card">
                    <div class="sc-row">
                        <span class="sc-ico">${i}</span>
                        <div class="sc-grow"><div class="sc-title">${t} <span class="sc-pill sc-pill-primary">${tag}</span></div><div class="sc-sub">${d}</div></div>
                        <div class="sc-end"><div class="sc-money">₪ ${amt}</div><div class="sc-sub">${st}</div></div>
                    </div>
                    <div class="sc-code"><span class="sc-mono">${code}</span><span class="sc-pill">${codeTag}</span></div>
                    <div class="sc-grid2">
                        <button type="button" class="sc-cyan-btn" data-sc-demo>☎ ${a1}</button>
                        <button type="button" class="sc-ghost-btn" data-sc-demo>${a2}</button>
                    </div>
                </div>`).join("")}

            <button type="button" class="sc-cta sc-cta-soft" data-sc-demo>✣ مزامنة العمليات فور توفر الشبكة (Auto-Mesh Sync)</button>
            <button type="button" class="sc-ghost-btn sc-danger-text" data-sc-demo>! تفريغ الذاكرة المؤقتة الحساسة وتدمير الأكواد المنتهية</button>`,

        /* ---------- تقسيم فاتورة (Stitch _5) ---------- */
        split: () => `
            <div class="sc-seg"><button type="button" class="on">⚇ تقسيم فاتورة (Split)</button><button type="button" data-sc-demo>▣ طلب مخصص</button></div>
            <div class="sc-strip"><span class="sc-dot"></span>بروتوكول المقاصة اللحظية السيادي 2026<span class="sc-grow"></span>🛡 E2E مشفر</div>

            <div class="sc-card sc-hero">
                <div class="sc-sub sc-center">◎ إجمالي الفاتورة المطلوبة</div>
                <div class="sc-row sc-center-row"><span class="sc-cur sc-primary">₪</span><span class="sc-big" data-sc-total>250.00</span><span class="sc-sub">ILS</span></div>
                <div class="sc-chips">${[20, 50, 100, 200].map(v => `<button type="button" data-sc-add="${v}">+${v} ₪</button>`).join("")}</div>

                <div class="sc-card sc-inner">
                    <div class="sc-row">
                        <span class="sc-ico sc-ico-sm">☰</span>
                        <div class="sc-grow"><div class="sc-title">عدد المشاركين</div><div class="sc-sub">توزيع الحصص بالتساوي</div></div>
                        <div class="sc-stepper"><button type="button" data-sc-n="-1">−</button><b data-sc-count>5</b><button type="button" class="on" data-sc-n="1">+</button></div>
                    </div>
                    <div class="sc-tile sc-row"><span class="sc-grow sc-sub">حصة الفرد الواحدة:</span><span class="sc-money sc-lg" data-sc-share>50.00 ₪</span></div>
                    <div class="sc-sub" style="margin-top:10px">رموز المقاصة للمشاركين (هويات رقمية مشفرة):</div>
                    <div class="sc-people" data-sc-people></div>
                </div>
            </div>

            <div class="sc-card sc-center">
                <div class="sc-head in"><h3><span class="sc-dot"></span> كود الاستجابة والتحصيل الوسيط</h3><span class="sc-pill sc-mono">EXP: 14:59</span></div>
                <div class="sc-qr" aria-hidden="true">${Array.from({ length: 49 }, (_, i) => `<i class="${[0, 6, 42].includes(i) ? "f" : i === 24 ? "logo" : [1,5,7,13,35,41,43,48].includes(i) ? "" : (i * 7 + 3) % 6 === 0 ? "c" : (i * 5) % 7 < 2 ? "g" : (i * 11) % 9 === 0 ? "d" : ""}">${i === 24 ? "‹/›" : ""}</i>`).join("")}</div>
                <div class="sc-sub">يقبل الدفع الفوري من: Jawwal Pay، PalPay، بنوك فلسطين عبر مفتاح الوسيط</div>
                <div class="sc-code"><span class="sc-mono">*700*2*0599123456*50#</span><button type="button" class="sc-pill" data-sc-demo>نسخ</button></div>
            </div>

            <button type="button" class="sc-cta" data-sc-demo>📲 مشاركة رابط وكود الطلب عبر واتساب</button>
            <button type="button" class="sc-ghost-btn" data-sc-demo>⬇ حفظ رمز الاستجابة للطباعة أو العرض المباشر</button>`,

        /* ---------- الإيصال الرقمي الرسمي (Stitch _4) ---------- */
        receipt: () => `
            <div class="sc-card sc-hero sc-center">
                <div class="sc-check">✓</div>
                <span class="sc-pill sc-pill-primary">● معاملة موثقة ولحظية</span>
                <div class="sc-title sc-lg" style="margin-top:10px">تم تنفيذ التحويل بنجاح!</div>
                <div class="sc-sub" style="margin-top:12px">المبلغ الصافي المحول</div>
                <div class="sc-big sc-primary">100.00 ₪</div>
                <div class="sc-sub">✓ بدون عمولة (0.00 ₪) • بروتوكول USSD السيادي</div>
            </div>

            <div class="sc-card sc-gold">
                <div class="sc-row">
                    <span class="sc-ico sc-ico-gold">★</span>
                    <div class="sc-grow"><div class="sc-title">+15 نقطة وسيط تلقائية</div><div class="sc-sub">مكافأة السرعة والتحويل عبر الكود الذكي</div></div>
                    <span class="sc-pill sc-pill-gold">مكتسبة الآن</span>
                </div>
            </div>

            <div class="sc-card">
                <div class="sc-head in"><h3>🧾 تفاصيل الإيصال الرقمي</h3><span class="sc-pill">إيصال رسمي</span></div>
                <div class="sc-code"><span><span class="sc-sub">الرقم المرجعي الموثق</span><br><b class="sc-mono sc-cyan">#TXN-2026-94821-PAL</b></span><button type="button" class="sc-pill" data-sc-demo>⧉ نسخ</button></div>
                ${[
                    ["👤", "المستفيد", "أحمد خليل النجار", "059-9123456", "تم التحقق"],
                    ["▣", "المحفظة المستلمة", "Jawwal Pay", "", "محفظة نشطة"],
                    ["▭", "المحفظة المصدر", "محفظتي الرئيسية (Jawwal Pay)", "رصيد كافٍ", ""],
                    ["◷", "وقت التنفيذ الفعلي", "اليوم، 02:45 م", "", "خلال 0.8 ثانية"],
                ].map(([i, l, v, x, tag]) => `
                    <div class="sc-tile sc-row">
                        <span class="sc-ico sc-ico-sm">${i}</span>
                        <span class="sc-grow"><span class="sc-sub">${l}</span><b class="sc-block-b">${v}</b></span>
                        <span class="sc-end">${x ? `<span class="sc-sub">${x}</span>` : ""}${tag ? `<span class="sc-pill sc-pill-primary">${tag}</span>` : ""}</span>
                    </div>`).join("")}
                <div class="sc-term">
                    <div><span>أمر الوسيط المنفذ عبر بروتوكول USSD</span><b>📡 دون إنترنت</b></div>
                    <div class="sc-code sc-center-row"><span class="sc-mono">*700*1*0599123456#100</span></div>
                    <div><span>🔒 تشفير محلي متطابق مع شبكة المقاصة الوطنية الفلسطينية 2026 (AES-256)</span></div>
                </div>
            </div>

            <button type="button" class="sc-cta" data-sc-demo>⤴ حفظ ومشاركة الإيصال (PDF / صورة)</button>`,
    };

    function renderTabs() {
        const bar = document.getElementById("showcaseTabs");
        bar.innerHTML = TABS.map(t =>
            `<button type="button" class="${t.id === current ? "on" : ""}" data-sc-tab="${t.id}">${t.label}</button>`
        ).join("");
    }

    /* شاشة تقسيم الفاتورة — الحسبة نفسها تعمل (قسمة بسيطة محليًا) للعرض فقط */
    const split = { total: 250, n: 5 };
    function renderSplit(body) {
        const share = split.total / split.n;
        const $ = (s) => body.querySelector(s);
        if (!$("[data-sc-total]")) return;
        $("[data-sc-total]").textContent = split.total.toFixed(2);
        $("[data-sc-count]").textContent = split.n;
        $("[data-sc-share]").textContent = share.toFixed(2) + " ₪";
        const shapes = ["⬡", "△", "□", "○", "⬠", "◇", "☆", "⬢"];
        $("[data-sc-people]").innerHTML = Array.from({ length: split.n }, (_, i) => `
            <div class="sc-person${i === 0 ? " me" : ""}"><span>${shapes[i % shapes.length]}</span>
            <small>${i === 0 ? "حسابك" : "محفظة #" + i}</small><b>${share.toFixed(0)} ₪</b></div>`).join("");
    }

    function render() {
        const body = document.getElementById("showcaseBody");
        body.innerHTML = SCREENS[current]();
        renderTabs();
        if (current === "split") renderSplit(body);
        body.scrollTop = 0;
    }

    function demo() {
        App.toast("واجهة تجريبية من تصميم 2026 — غير مفعّلة بعد");
    }

    function init() {
        const page = document.getElementById("showcasePage");
        if (!page) return;

        const entry = document.getElementById("showcaseBtn");
        if (entry) entry.addEventListener("click", () => open());

        document.getElementById("showcaseBackBtn")
            .addEventListener("click", () => window.switchPage("aboutPage"));

        page.addEventListener("click", (e) => {
            const tab = e.target.closest("[data-sc-tab]");
            if (tab) { current = tab.dataset.scTab; render(); page.scrollTop = 0; return; }

            const sw = e.target.closest(".sc-switch");
            if (sw) {
                const on = !sw.classList.contains("on");
                sw.classList.toggle("on", on);
                sw.setAttribute("aria-checked", on);
                return;
            }
            const eye = e.target.closest("[data-sc-eye]");
            if (eye) {
                const bal = page.querySelector("[data-sc-bal]");
                const hidden = bal.textContent.includes("•");
                bal.textContent = hidden ? bal.dataset.scBal : "•••••••";
                return;
            }
            const add = e.target.closest("[data-sc-add]");
            if (add) { split.total += Number(add.dataset.scAdd); renderSplit(page); return; }
            const n = e.target.closest("[data-sc-n]");
            if (n) { split.n = Math.min(8, Math.max(2, split.n + Number(n.dataset.scN))); renderSplit(page); return; }

            if (e.target.closest("[data-sc-demo]")) demo();
        });

        page.addEventListener("change", (e) => {
            const opt = e.target.closest(".sc-option");
            if (opt && e.target.type === "radio") {
                page.querySelectorAll('input[name="scRoute"]').forEach(r => r.closest(".sc-option").classList.toggle("on", r.checked));
            }
        });
        page.addEventListener("input", (e) => {
            if (e.target.matches("[data-sc-range]")) {
                page.querySelector("[data-sc-limit]").textContent = Number(e.target.value).toLocaleString("en-US");
            }
        });
    }

    function open(tab) {
        if (tab && SCREENS[tab]) current = tab;
        render();
        window.switchPage("showcasePage");
    }

    init();
    return { open, render };
})();
