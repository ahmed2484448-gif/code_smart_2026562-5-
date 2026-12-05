> **تحديث البنية (1.7):** `www/` صار المصدر الوحيد لملفات التطبيق — عدّل فيه مباشرة، ولم يعد هناك `sync-www.js`.
> الاختبارات في `tests/`، أدوات البناء في `tools/`، والمخرجات (APK والنسخة الواحدة) في `dist/`. المساعد الذكي والبطاقات أُزيلا.

# تطوير الكود الوسيط

## البنية

- **الجذر** = مصدر التطوير: فيه `test/`، `android/` (مشروع Capacitor)، `package.json`.
- **`www/`** = ما يُنشر: PWA على الويب، و`webDir` لـ Capacitor.
- بعد أي تعديل على ملفات التشغيل: `npm run sync` (ينسخ الجذر → `www/`).
- الاختبارات: `npm test` (تعمل على `data.js` في الجذر، Node فقط بلا حزم).

الملفات المشتركة: القائمة الكاملة والمرجعية دومًا هي `FILES` بأعلى `sync-www.js` — هذا الملف نفسه ينسخها،
فلا داعي لتكرارها هون ويصير القسم قديمًا كل ما تضاف ميزة (صار بيشمل حاليًا `idb data lock script
contacts history stats debts ai codedir sound prayer fx native qrgen qr
report` وملفات HTML/CSS/manifest/الأيقونات و`images/`).
ملفات خاصة بـ `www/` (مثل `logo.svg`) لا يلمسها `sync-www.js`.

## الأمان (نسخة 2026)

- **الرقم السري لجوال بي لا يُخزَّن ولا يُصدَّر أبدًا** — يُقنّع عبر `Store.redactCode` عند العرض/الحفظ،
  و`Store.addOp` يقنّعه داخليًا أيضًا. ترحيل مرة واحدة ينظّف السجلات القديمة (`kw_pin_redacted`).
- PIN: PBKDF2-SHA256 ‏150k + ملح لكل جهاز (`pbkdf2$iter$salt$hash`). الصيغ الأقدم تُقبل مرة وتُرقَّى.
- النسخة الاحتياطية: عادية (بلا `pinHash`، أكواد مقنّعة) أو مشفّرة AES-GCM بمفتاح PBKDF2 ‏200k.
- **رمز القفل = 6 أرقام** (`PIN_LEN` في `lock.js`). تأخير تصاعدي بعد 3 محاولات خاطئة.
- **تلميح الرمز** (`pinHint`، لا يُصدَّر): يُحرَّر من «حول ‹ الأمان»، ويظهر عبر «نسيت الرمز؟» في شاشة القفل —
  الزر نفسه لا يظهر إلا بعد أكثر من 3 محاولات خاطئة متتالية (`HINT_AFTER_TRIES`).
  «نسيت الرمز؟» يعرض التلميح + خيار حذف بيانات الجهاز والبدء من جديد (النسخة الاحتياطية تبقى سليمة).
- **اسم المستخدم** (`userName` بالإعدادات، يُحرَّر من «حول ‹ الأمان»): تجميلي فقط (ليس توثيقًا حقيقيًا) —
  يخصّص نص الترحيب بشاشة القفل («أهلًا بعودتك، {الاسم}»).
- قفل تلقائي بعد الخروج — إعداد `lockAfter` (ثوانٍ، ‎-1 = أبدًا).
- **الفتح الحيوي** (بصمة/وجه) في `native.js` `Bio`: مساران —
  (1) جسر أندرويد `window.KWNative` (BiometricPrompt، يشمل الوجه)،
  (2) **WebAuthn منصّة** (`navigator.credentials`) — Face ID على iOS PWA، Windows Hello، بصمة/وجه أندرويد على الويب.
  التفعيل `Bio.enroll()` يسجّل اعتمادًا محليًا (`webauthnCred` — لا يُصدَّر)، والتحقق `Bio.verify()`.
  `Bio.supported()` متزامن (مخبّأ)، `Bio.onReady(cb)` للفحص غير المتزامن.
  يظهر صف الإعداد وزر شاشة القفل فقط عند توفّر مُوثِّق منصّة.

## الميزات الجديدة

- **روابط التحويل** (`qr.js`): `#t=<service>,<payment>,<phone>,<amount>` يفتح شاشة التحويل معبّأة.
  `App.buildTransferLink` / `App.shareTransfer` / `App.receiveSheet`.
- **توليد QR** (`qrgen.js` — مُرمِّز مضغوط، نمط بايت، تصحيح خطأ L، الإصدارات 1–9، بلا اعتماديات).
  `QRGen.encode(text)` / `QRGen.toCanvas(text, px)` / `App.showQR(text, title, sub)`.
  مُتحقَّق منه بفكّ ترميز عكسي في `test/qr.js` (7 حالات).
- **مسح QR** (`App.scanQR`): يستخدم `BarcodeDetector` الأصلي — WebView أندرويد و Chrome،
  غير مدعوم على Safari iOS (رسالة واضحة).
- **تقرير شهري** (`report.js` → `Report.share()`): صورة PNG عبر canvas، `navigator.share` أو حفظ.
- **وضع كبار السن**: `body.large-text` (إعداد `largeText`)، خط أكبر وأزرار أكبر — CSS فقط.
- **كشف حساب شهري**: `#printSheet` overlay + `@media print` (يُخفي كل شي عداه)، `window.print()` → حفظ PDF. من لوحة الإحصائيات.
- **إشعار الأذان** (`prayer.js` `adhan`): `setTimeout` لكل صلاة قادمة والتطبيق مفتوح + `Notification`. إعداد `adhanEnabled`. الخلفية الكاملة تحتاج Capacitor.
- **مشاركة التطبيق**: `shareApp()` / `App.showQR(appUrl())` في «حول ‹ انشر الصدقة».
- **«ما الجديد»**: `APP_VERSION` + `CHANGELOG` في script.js؛ يظهر تلقائيًا عند تغيّر الإصدار (`kw_seen_version`)، وزر يدوي.
- **أوضاع الألوان**: زر الهيدر (شعار التطبيق) يفتح منتقي المظهر (`openThemePicker`)، الاختيار يُحفظ في localStorage ويبقى حتى يُغيَّر، «وضع X» يظهر في `#modeChip`، سكربت مبكّر في `<body>` يمنع الوميض، الإعداد القديم `light`→`mint`, `dark`→`glass`. التفاصيل الكاملة (15 ثيمًا وكل الخصائص) بقسم «محرك الثيمات» تحت.
- **تأكيد صوتي** (`speechSynthesis`، `voiceConfirm` إعداد، افتراضي مُفعّل): يقرأ العملية قبل التنفيذ في نافذة التأكيد + زر «استمع مجددًا». يُلغى عند الإغلاق/Escape.
- **دفتر الديون والسلف** (`debts.js` + `Store.getDebts/saveDebt/settleDebt/deleteDebtUndoable/restoreDebt/debtSummary`): تبويب سادس، ملخّص (لك/عليك/الصافي)، فلاتر، تاريخ استحقاق مع تمييز المتأخّر، تسديد، تراجع عن الحذف. مضمّن في النسخة الاحتياطية (`_payload` v4).
- **بحث عام** (`Store.search` + زر 🔍 في الهيدر): جهات + عمليات في ورقة واحدة.
- **تراجع عن الحذف**: `Store.deleteContactUndoable`/`restoreContact` و`deleteOpUndoable`/`restoreOp`،
  و`App.toastAction(msg, label, fn)` (toast بزر، 6 ث).
- **مواقيت الصلاة + القبلة** (`prayer.js` — حساب فلكي محلي، بلا إنترنت):
  `Prayer.times(date,lat,lng,opts)` / `Prayer.next()` / `Prayer.qibla(lat,lng)`.
  UI: بطاقة في صفحة الأذكار (`Prayer.mountCard`) + بوصلة (`Prayer.openQibla`، `deviceorientation`).
  الطرق: MWL / أم القرى / مصر / كراتشي / ISNA، والعصر: الجمهور أو الحنفي.
  مُتحقَّق منه في `test/prayer.js` (اتّساق المواقيت + قبلة القدس ≈ 157° المرجعية).
- **الأصوات** (`sound.js` — Web Audio API، بلا ملفات صوت): نغمات قصيرة مولَّدة (نقر/تنفيذ/نجاح/فشل/تنقّل)،
  تُكتم عبر `soundEnabled` بالإعدادات وزر 🔊 بأعلى الصفحة الرئيسية.
- **محرك الثيمات** (`script.js` — 15 ثيمًا في `THEMES`): كل ثيم كتلة توكنز كاملة بـ`style.css`
  (`body[data-theme="x"]`)؛ الخصائص المادية (زجاج/توهّج/تدرّج الأزرار) تُشتق تلقائيًا من الألوان الأساسية
  عبر `color-mix()` — **لكن فقط عند كتابة `color-mix()` مباشرة داخل الخاصية الحقيقية (`box-shadow`/`background`)،
  وليس داخل متغيّر CSS يُستهلك لاحقًا عبر `var()` من متغيّر آخر** (تسلسل مزدوج) — بعض محركات WebView لا
  تُعيد تقييم النتيجة عند تبديل الثيم فتبقى عالقة على قيمة `:root` الافتراضية. كل مواضع الاستخدام الفعلية
  بالكود تتبع هذه القاعدة (راجع تعليق `--glow-sm/md/lg` بأعلى `style.css`)؛ تذكَّرها عند إضافة أي تدرّج/توهّج جديد.
  - **تخصيص** (زر «المظهر» ‹ تخصيص): سلايدرين — شفافية الزجاج (`--glass-opacity`) وقوة التوهّج
    (`--glow-alpha`، توكن جديد يُغذّي كل صيغ `color-mix(var(--primary) var(--glow-alpha,45%)…)`) —
    يُكتبان كـ inline style على `body` (تجاوز آمن، قيمة حرفية وليست color-mix مخزّنة).
  - **مزج الثيمات**: `THEME_COLORS` بـ`script.js` (نسخة JS من ألوان كل ثيم) + `lerpHex()` — يمزج
    الثيم النشط مع ثيم آخر بنسبة مختارة، ويكتب `--bg/--card/--primary/--primary-hover/--text` حرفيًا كـ inline style.
  - **الوضع التلقائي** (`autoThemeMode`: off/time/battery): حسب الوقت يبدّل نهار/ليل حسب ساعة الجهاز
    (`applyAutoTheme`، فحص كل 5 دقائق + عند العودة للتطبيق)؛ حسب البطارية يستخدم `navigator.getBattery()`
    (يُكتشف دعمه، ويُعلم المستخدم بوضوح إن كان غير مدعوم) للتحوّل لثيم `titanium` الموفّر عند شحن ≤20٪ بلا شاحن.
  - **خلفية حيّة معزّزة** (`enhancedWallpaper`): صنف `body.wallpaper-enhanced` يسرّع حركة كتل `#bgFX`.
  - **لغة الاهتزاز** (`App.haptic(kind)`): أنماط `navigator.vibrate` مختلفة لكل حدث (نقر/تنقّل/نجاح/تحذير/خطأ)،
    تُكتم عبر `hapticsEnabled`.
  - **تحوّل الزر** (`App.morphButton(el, kind)`): شارة ✓/✕ مؤقتة فوق الزر عبر `::before` + `@keyframes btnMorph`.
  - **الكبسولة العائمة** (`App.island(text, icon, kind)`): إشعار قصير أعلى الشاشة (Dynamic Island)،
    يُنشئ عنصره بذاته عند أول استدعاء.
- **خانة «ألعاب»** (تبويب سابع، `gamesPage` — بديل خانة «الطوارئ» المزالة): صفحة اختيار فقط، تعرض
  `.games-grid` من `.game-tile` (كل بطاقة `data-game="<pageId>"`). كل لعبة صفحة `.page` مستقلة بملء الشاشة
  (شقيقة مباشرة لـ`<body>` بعد `</main>` — **وليس** داخل `<main class="main-content">`، لأن الأخيرة عندها
  `stacking context` خاص [z-index:1] بتحجب أي `position:fixed` بداخلها عن الظهور فوق `.bottom-nav`)، تُفتح
  فقط من بطاقتها أو (للرجوع) زر `.ai-back-btn` الخاص فيها الذي يستدعي `App.go("gamesPage")`. التنقّل الفعلي
  عبر `switchPage(target)` بـ`script.js` (مُصدَّرة `window.switchPage`، تفوّض للعرض/الإيقاف الخاص بكل لعبة)
  — لأن `App.go(pageId)` يعمل فقط لصفحات لها زر تنقّل حقيقي، وهاي الصفحات ما إلها. `updateGameTiles()`
  (مُصدَّرة أيضًا) تُحدِّث إحصائية كل بطاقة (أفضل نتيجة/عملة/فوز) عند فتح `gamesPage`.
  - **الدودة** (`game.js`/`window.Game`، `#gamePage`): كانفاس، توجيه باللمس/الماوس المستمر (بلا أسهم على
    الشاشة)، الحواف تُلفّ (Pac-Man) بدل القتل عند الاصطدام، تسريع تدريجي، أفضل نتيجة بـ`kw_snake_best`.
  - **المزرعة السعيدة** (`farm.js`/`window.Farm`، `#farmPage`): شبكة أراضٍ 5×4 تُزرع/تُحصد بالوقت الحقيقي
    المنقضي (`Date.now() - plantedAt`)، بقرة تعطي حليبًا دوريًا، مستوى/خبرة، الحالة كاملة بـ`kw_farm_state`.
  - **إكس أو** (`xo.js`/`window.XO`، `#xoPage`): نمطان — ضد الجهاز (ذكاء اصطناعي minimax لا يُقهر) أو لاعبان
    على نفس الجهاز بالتبادل. نتيجة كل نمط بمفتاح `localStorage` منفصل (`kw_xo_score_ai`/`kw_xo_score_two`).
  - **لعبة الذاكرة** (`memory.js`/`window.Memory`، `#memoryPage`): قلب بطاقتين لإيجاد أزواج متطابقة (4×4،
    8 أزواج إيموجي)، قلب ثلاثي الأبعاد CSS حقيقي، أفضل نتيجة = أقل عدد حركات بـ`kw_memory_best`.
  - جميع الألعاب المربّعة (إكس أو/الذاكرة) تُحجَّم عبر JS (قياس حاوية اللوحة وضبط أكبر مربّع يملأها) وليس
    CSS فقط — `width:100%` لا يعرف الارتفاع المتاح، فتحديد سقف `max-width` ثابت يترك فراغًا على شاشات أعرض.
  - عناصر الديكور (طاحونة/حظيرة المزرعة) وخلفية الحقل تتبع الثيم النشط (`var(--primary)`/`var(--card)`)
    بدل ألوان ثابتة؛ التربة/المحاصيل تبقى ألوانها الطبيعية (تراب/أخضر) عمدًا، ورموز X/O تبقى أحمر/أزرق
    (العُرف العالمي للعبة) — هذول استثناءات مقصودة وليست سهوًا.

## Capacitor / أندرويد

أضِف إلى `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

- مسح QR: `BarcodeDetector` + `getUserMedia` — يحتاج WebView حديث وإذن الكاميرا.
- مواقيت الصلاة: `navigator.geolocation` (إذن الموقع)، أو يختار المستخدم مدينة من القائمة (بلا إذن).
- البوصلة: `DeviceOrientationEvent` — على أندرويد يعمل مباشرة؛ على iOS يطلب إذنًا صريحًا.
- `navigator.share` بالملفات (التقرير) يعمل على WebView أندرويد الحديث.
- تذكيرات الأذكار: تعمل والتطبيق مفتوح (Notification API + شريط تذكير)، وتذكّر عند أول فتح بعد
  الوقت إن لم يُنجَز الورد. للتذكير في الخلفية الكامل (التطبيق مغلق): أضِف `@capacitor/local-notifications`.

## التحميل الكسول

`athkar-data.js` (نصوص الصباح/المساء) و`hisn.js` (~58KB معًا) لا تُحمَّل مع الصفحة —
يحقنها `athkar.js` (`loadAthkarData`) عند أول فتح لتبويب الأذكار. مُدرَجة في `ASSETS` بالـSW
فيبقى العمل أوفلاين. تبويب المسبحة لا يحتاجها. `Athkar.open()` (من التنقّل) يحمّلها ثم يعرض.

## Service Worker

`VERSION` في `service-worker.js` — غيّره عند كل نشر. الواجهة تعرض شريط «نسخة جديدة جاهزة → تحديث الآن».
التنقّل: شبكة أولًا. الملفات: كاش أولًا + تحديث صامت.

## نسخة ملف واحد

`npm run build:single` (`node build-single.js`) → `الكود-الوسيط-نسخة-واحدة.html`:
يدمج CSS + كل ملفات JS (بترتيب وسوم `<script src>` في `index.html`) + صور الخدمات والأيقونة
كـ data URI في ملف واحد يعمل بلا خادم. أعِد البناء بعد أي تعديل.

## المشاركة

`APP_SHARE_URL` في `script.js` = رابط GitHub Pages الثابت — تعتمده `appUrl()` وروابط
التحويل في `qr.js` (`shareBase()`). بطاقة المشاركة في «حول» فيها زر الأيفون فقط.
الدفع عبر الباركود مربوط بجوال بي: `DEFAULT_SERVICE = "jawwal"` في `qr.js`.

## بناء APK

```bash
export JAVA_HOME="/c/Program Files/Android/Android Studio/jbr"   # JDK 21+
export ANDROID_HOME="$HOME/AppData/Local/Android/Sdk"
node node_modules/@capacitor/cli/bin/capacitor copy android      # ينسخ www/ إلى assets
cd android && ./gradlew assembleDebug -x lint
# الناتج: android/app/build/outputs/apk/debug/app-debug.apk
```
الأذونات (كاميرا/موقع/إشعارات/اهتزاز) مضافة في `android/app/src/main/AndroidManifest.xml`.
هذا APK **تصحيح (debug)** موقّع بمفتاح تطوير — للنشر على Play يلزم توقيع release.

## نسخة iOS أصلية (App Store)

مجلد `ios/` جاهز بمشروع Capacitor كامل (`npx cap add ios` نُفِّذ بالفعل)، والأذونات
(`NSCameraUsageDescription`/`NSLocationWhenInUseUsageDescription`/`NSFaceIDUsageDescription`)
مضافة في `ios/App/App/Info.plist`. **البناء والتوقيع والتشغيل يحتاجون جهاز Mac فعليًا مع Xcode —
لا يمكن إنجازهم على ويندوز**، فهذا الجزء لم يُختبَر فعليًا (بخلاف نسخة أندرويد المبنية والمُتحقَّق منها).

خطوات البناء على Mac:
```bash
npm install
node node_modules/@capacitor/cli/bin/capacitor copy ios   # بعد أي تعديل على www/
cd ios/App && pod install                                  # يحتاج CocoaPods
npx cap open ios                                            # يفتح Xcode
```
ثم من Xcode: اختر جهازًا/محاكيًا وشغّل (▶)، أو Product → Archive للتوزيع عبر App Store
(يلزم حساب Apple Developer، 99$/سنة).

**قيود معروفة على iOS حاليًا:**
- الفتح الحيوي (Face ID) **لا يحتاج كودًا أصليًا إضافيًا** — يعمل عبر WebAuthn (`native.js` `Bio`) تلقائيًا،
  هذا مسار وُثِّق ويعمل على الويب أيضًا لمن يضيف التطبيق للشاشة الرئيسية بلا نسخة App Store إطلاقًا.
- الإشعارات المجدولة تعمل والتطبيق مفتوح فقط، متل أندرويد بالضبط — للخلفية الكاملة
  يلزم `@capacitor/local-notifications`.

## أيقونة iOS (Add to Home Screen)

iOS يتجاهل أيقونات manifest ويستخدم `<link rel="apple-touch-icon">` في الـ`<head>`.
`apple-touch-icon.png` (180×180، خلفية حمراء معتمة، بلا شفافية) + وسوم `apple-mobile-web-app-*` مضافة في `index.html`.
`icon-512.png` = نسخة معتمة للـmanifest (maskable). صُنعا من `icon.png` عبر GDI+.

## المساعد الذكي (`ai.js` — يحتاج إنترنت)

`Store.settings.ai = { provider, key, model, endpoint }` (المفتاح لا يُصدَّر). إذا ما حدَّد المستخدم مفتاحه
الخاص، `cfg()` تستخدم `DEFAULT_GEMINI_KEY` (ثابت بأعلى `ai.js`) تلقائيًا لمزوّد `gemini` — يعمل المساعد
من أول استخدام بلا إعداد. **تنبيه أمني**: هذا مفتاح مُضمَّن بكود جهة العميل (client-side فقط، لا خادم
للتطبيق) — أي شخص يفتح أدوات المطوّر بالمتصفح أو يفكّك ملف الـAPK يقدر يستخرجه ويستهلك حصّته/فاتورته.
مقبول لمشروع شخصي/توزيع محدود بموافقة صاحب المفتاح، لكن لو التطبيق انتشر على نطاق واسع الأفضل عمل خادم
وسيط بسيط يُخفي المفتاح، أو تدوير المفتاح دوريًا. المستخدم ما زال يقدر يضيف مفتاحه الخاص من «حول ‹ المساعد
الذكي» فيتجاوز الافتراضي.
مزوّدان: `gemini` (طبقة مجانية، `generativelanguage.googleapis.com`) و `openai` (متوافق: OpenAI/OpenRouter/Groq).
يُستدعى مباشرة من المتصفح (CORS مسموح، لا خادم). زر عائم `#aiFab` يفتح `AI.open()` — نافذة محادثة كاملة، السجل في `kw_ai_history` (آخر 40).
نظام موجّه يعرف صيغ أكواد USSD وميزات التطبيق.

## كود بال بي — صيغة معدَّلة (2026)

`buildCode` في `data.js` صارت تفرّق فعليًا بين الدفع لصديق والدفع لتاجر لخدمة بال بي:
- لصديق: `*370*1*1*<رقم المستلم>*<المبلغ>#` (كانت `*370*1*<رقم>*<مبلغ>#` — نقص قطعة `1`).
- لتاجر: `*370*2*<رقم المستلم>*<المبلغ>#` (لم تتغيّر).
اختبارات `test/run.js` محدَّثة على الصيغة الجديدة. وصف صيغ الأكواد بموجّه `ai.js` صُحِّح ليطابق.

## حذف الأذكار والألعاب (2026)

بناءً على طلب المستخدم، حُذفت صفحة "الأذكار" (مواقيت الصلاة/الورد اليومي/أذكار الصباح والمساء/حصن
المسلم/المسبحة) وصفحة "ألعاب" (الدودة/المزرعة السعيدة/إكس أو/الذاكرة) بالكامل — تبويبا شريط
التنقّل، الأقسام في `index.html`، وملفات `athkar.js`/`athkar-data.js`/`hisn.js`/`game.js`/`farm.js`/
`xo.js`/`memory.js` حُذفت من الجذر و`sync-www.js`/`service-worker.js` (VERSION → v35). شريط
التنقّل السفلي صار 5 أزرار بدل 7 (`grid-template-columns: repeat(5, 1fr)`).

`prayer.js` **أُبقي** رغم عدم استخدامه حاليًا (كان يُستدعى فقط من `athkar.js` عبر `Prayer.mountCard`) —
فيه دوال هندسية عامة (`bearing`/`distanceKm`) مخطَّط لإعادة استخدامها لاحقًا في ميزة "الطوارئ" (نقطة
اللقاء العائلية)، راجع خطة `toasty-seeking-mist`.

ودجت الشاشة الرئيسية (`AlwasitWidget.java`) واختصارات التطبيق (`shortcuts.xml`) كانت تفتح صفحة الأذكار/
المسبحة — عُدِّلت لتفتح السجل بدلًا منها (`widget_history` بدل `widget_athkar`).

**ميزة "ذكر عند الفتح" لم تُمَس** — مستقلة تمامًا عن صفحة الأذكار المحذوفة: IIFE منفصلة باسم
`dhikrBanner` في `script.js` (سطر ~647) فيها مصفوفة أذكار قصيرة ذاتية الاكتفاء، وتعرض ذكرًا مختلفًا
في `#dhikrBanner` (أعلى الصفحة، فوق "تحويل جديد" مباشرة) عند كل فتح للتطبيق، وتختفي تلقائيًا بعد 7
ثوانٍ أو بالضغط على ×. هذا بالضبط ما طلب المستخدم إبقاءه.

## تصميم Stitch 2026 — «Cybernetic Obsidian Glass» (2026-09-26)

المصدر: `E:\برمجة\الكود الوسيط - ستيتش\` (9 شاشات + `cybernetic_obsidian_glass/DESIGN.md` بالألوان والقواعد).
- **ثيم `obsidian`** («أوبسيديان 2026») = **الافتراضي الجديد** (بدل `gold`) للمستخدمين بلا ثيم محفوظ:
  توكنز بـ`style.css` + `THEMES`/`THEME_COLORS` بـ`script.js` + السكربت المبكّر بـ`index.html`.
  لمسات التصميم (زجاج بإضاءة حافة علوية، أزرار كبسولة بتوهّج، تركيز الحقول، ألوان الخدمات الثلاث)
  بقسم «أوبسيديان 2026» بآخر `style.css` — كلها ألوان حرفية (لا color-mix مخزّن بمتغيّر).
  أُضيف `:not([data-theme="obsidian"])` لقوائم استثناء الأوضاع الفاتحة.
  الخط `IBM Plex Sans Arabic` مذكور بالسلسلة لكنه **غير مضمَّن** (التطبيق أوفلاين) — يرجع لـTahoma إن لم يكن مثبّتًا.
- **«واجهات 2026»** (`showcase.js` + `#showcasePage` overlay + زر `#showcaseBtn` بـ«حول»): شاشات Stitch
  لميزات **غير موجودة فعليًا** (المحافظ/الأرصدة، الدرع الأمني، الخزنة، تقسيم فاتورة، إيصال رسمي) —
  **عرض ثابت فقط**، أرقام توضيحية، أي زر فعل يعطي toast «واجهة تجريبية». لا تقرأ ولا تكتب أي بيانات/إعدادات.
  CSS بادئة `.sc-*` بآخر `style.css`. شاشتا النجاح وQR الخاصّين بي موجودتان فعلًا (receipt.js / receiveSheet) وتأخذان الثيم تلقائيًا.
