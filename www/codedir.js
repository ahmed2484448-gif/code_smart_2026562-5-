/* ==================================================
   codedir.js — دليل أكواد USSD السريعة (قابل للإضافة من المستخدم)
================================================== */

window.CodeDir = (function () {

    const listEl = document.getElementById("codeDirList");
    const esc = App.esc;

    if (!listEl) return { render() {}, renderTransfer() {} };

    function render() {
        const list = Store.getCodeDirectory().slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        if (!list.length) {
            listEl.innerHTML = `<p class="about-text" style="text-align:center;">لا أكواد بعد.</p>`;
            return;
        }
        listEl.innerHTML = list.map(e => `
            <div class="codedir-item" data-id="${e.id}">
                <span class="codedir-icon">📞</span>
                <span class="codedir-name">${esc(e.name)}</span>
                <a class="codedir-code" href="${Store.telHref(e.code)}" data-call>${esc(e.code)}</a>
                ${e.builtin ? "" : '<button type="button" class="codedir-del" aria-label="حذف">🗑</button>'}
            </div>`).join("");

        listEl.querySelectorAll("[data-call]").forEach(a => a.addEventListener("click", e => e.stopPropagation()));
        listEl.querySelectorAll(".codedir-del").forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                const id = btn.closest(".codedir-item").dataset.id;
                const snap = Store.deleteCodeEntryUndoable(id);
                render();
                App.toastAction("حُذف من الدليل", "تراجع", () => { Store.restoreCodeEntry(snap); render(); App.toast("تمت الاستعادة"); });
            });
        });
    }

    function addSheet() {
        App.openSheet(`
            <div class="sheet-title">إضافة كود جديد للدليل</div>
            <div class="sheet-sub">أدخل كودًا تحقّقت منه بنفسك — التطبيق لا يخمّن أكواد الأرصدة أو الخدمات.</div>
            <div class="input-group">
                <label>الاسم</label>
                <input id="cdName" type="text" placeholder="مثال: فحص رصيد جوال">
            </div>
            <div class="input-group">
                <label>الكود</label>
                <input id="cdCode" type="text" dir="ltr" placeholder="مثال: *100#">
            </div>
            <button class="main-button" id="cdSave" type="button">حفظ</button>
        `);
        document.getElementById("cdSave").addEventListener("click", () => {
            const name = document.getElementById("cdName").value.trim();
            const code = document.getElementById("cdCode").value.trim();
            if (!name) { App.toast("أدخل اسمًا"); return; }
            if (!/^[*#0-9]+$/.test(code)) { App.toast("الكود يجب أن يتكوّن من أرقام و* و# فقط"); return; }
            Store.saveCodeEntry({ name, code });
            App.closeSheet();
            App.toast("أُضيف للدليل");
            render();
        });
    }

    /* ==================================================
       أكواد التحويل — تعديل تفصيلي يُطبَّق على شاشة التحويل الرئيسية
    ================================================== */
    const transferEl = document.getElementById("codeDirTransfer");

    function renderTransfer() {
        if (!transferEl) return;
        const T = Store.getUssdTemplates();
        transferEl.innerHTML = Object.keys(Store.USSD_FIELDS).map(svc => {
            const info = Store.SERVICES[svc] || {};
            const codes = Store.USSD_FIELDS[svc].map(([k, label]) =>
                `<bdi dir="ltr" title="${esc(label)}">${esc(T[svc][k] || "")}</bdi>`).join("");
            return `
            <div class="codedir-item codedir-edit-item" data-svc="${svc}" role="button" tabindex="0">
                ${info.logo ? `<img src="${info.logo}" alt="" class="codedir-icon" style="width:26px;height:26px;object-fit:contain;">` : '<span class="codedir-icon">📞</span>'}
                <span class="codedir-name">${esc(info.name || svc)}</span>
                <span class="codedir-codes">${codes}</span>
                <button type="button" class="codedir-edit-btn" aria-label="تعديل">✎</button>
            </div>`;
        }).join("");
        transferEl.querySelectorAll(".codedir-edit-item").forEach(el => {
            el.addEventListener("click", () => editSheet(el.dataset.svc));
        });
    }

    function editSheet(svc) {
        const info = Store.SERVICES[svc] || {};
        const T = Store.getUssdTemplates()[svc];
        const fields = Store.USSD_FIELDS[svc];
        const usesVars = k => k === "friend" || k === "merchant";

        App.openSheet(`
            <div class="sheet-title">تعديل أكواد ${esc(info.name || svc)}</div>
            <div class="sheet-sub">استخدم زر «+ الرقم» لإدراج <b dir="ltr">${esc(Store.PH_NUM)}</b> (رقم المستلم) و«+ المبلغ» لإدراج <b dir="ltr">${esc(Store.PH_AMT)}</b> (المبلغ). التعديل يُطبَّق فورًا على شاشة التحويل.</div>
            ${fields.map(([k, label]) => `
            <div class="input-group">
                <label for="tpl_${k}">${esc(label)}</label>
                <input id="tpl_${k}" data-key="${k}" type="text" dir="ltr" autocomplete="off" value="${esc(T[k] || "")}">
                ${usesVars(k) ? `
                <div class="tpl-chips">
                    <button type="button" class="mini-btn" data-ins="${esc(Store.PH_NUM)}" data-for="tpl_${k}">+ الرقم</button>
                    <button type="button" class="mini-btn" data-ins="${esc(Store.PH_AMT)}" data-for="tpl_${k}">+ المبلغ</button>
                </div>` : ""}
                <div class="tpl-preview"><span class="tpl-pv-lbl" id="pvl_${k}"></span> <bdi dir="ltr" id="pv_${k}"></bdi></div>
            </div>`).join("")}
            <button class="main-button" id="tplSave" type="button">حفظ</button>
            <button class="sheet-menu-btn" id="tplReset" type="button">↺ استعادة الأكواد الأصلية</button>
        `);

        function preview(k) {
            const v = document.getElementById("tpl_" + k).value.trim();
            const pv = document.getElementById("pv_" + k), lbl = document.getElementById("pvl_" + k);
            if (!pv) return;
            if (!v) { pv.textContent = ""; lbl.textContent = ""; return; }
            lbl.textContent = Store.isValidTemplate(v) ? "مثال:" : "⚠ صيغة غير صحيحة:";
            pv.textContent = Store.fillTemplate(v, "0591234567", "50");
        }

        fields.forEach(([k]) => {
            const inp = document.getElementById("tpl_" + k);
            inp.addEventListener("input", () => preview(k));
            preview(k);
        });

        document.querySelectorAll(".tpl-chips [data-ins]").forEach(b => {
            b.addEventListener("click", () => {
                const inp = document.getElementById(b.dataset.for);
                const ins = b.dataset.ins;
                const st = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
                const en = inp.selectionEnd == null ? st : inp.selectionEnd;
                inp.value = inp.value.slice(0, st) + ins + inp.value.slice(en);
                inp.focus();
                try { inp.setSelectionRange(st + ins.length, st + ins.length); } catch (e) {}
                preview(inp.dataset.key);
            });
        });

        document.getElementById("tplSave").addEventListener("click", () => {
            const patch = {};
            for (const [k, label] of fields) {
                const v = Store.normTemplate(document.getElementById("tpl_" + k).value);
                if (!Store.isValidTemplate(v)) { App.toast("كود «" + label + "» غير صحيح — أرقام و* و# فقط"); return; }
                if (usesVars(k) && v.indexOf(Store.PH_NUM) === -1) { App.toast("كود «" + label + "» لازم يحتوي " + Store.PH_NUM); return; }
                patch[k] = v;
            }
            Store.saveUssdTemplates(svc, patch);
            App.closeSheet();
            App.toast("تم حفظ أكواد " + (info.name || ""));
            renderTransfer();
            document.dispatchEvent(new Event("ussd-templates-changed"));
        });

        document.getElementById("tplReset").addEventListener("click", () => {
            Store.resetUssdTemplates(svc);
            App.closeSheet();
            App.toast("رجعت الأكواد الأصلية");
            renderTransfer();
            document.dispatchEvent(new Event("ussd-templates-changed"));
        });
    }

    renderTransfer();

    const addBtn = document.getElementById("codeDirAddBtn");
    if (addBtn) addBtn.addEventListener("click", addSheet);

    render();
    return { render, renderTransfer };

})();
