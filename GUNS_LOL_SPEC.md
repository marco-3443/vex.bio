# المواصفات الهندسية والبصرية المرجعية 1:1 (`GUNS_LOL_SPEC.md`)

تم استخراج هذه القياسات مباشرةً من الفحص الحي لصفحات `https://guns.lol/en`، `https://guns.lol/leaderboard`، `https://guns.lol/scriptviper`، `https://guns.lol/stripesvr`، `https://guns.lol/777pb_`, `https://guns.lol/$`، و`https://guns.lol/koraz` عبر المتصفح الحقيقي.

---

## 1. شاشة النقر للدخول (`Click to enter` Splash Overlay)
تُعرض عند وجود ملف صوتي أو شاشة دخول مفعّلة في الملف الشخصي:
- **الحاوية (`.click-to-enter`):**
  - `position: fixed; top: 0; left: 0; width: 100%; height: 100%;`
  - `display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 14px;`
  - `background-color: rgba(0, 0, 0, 0.775);`
  - `backdrop-filter: blur(15px); -webkit-backdrop-filter: blur(15px);`
  - `z-index: 9999; user-select: none; transition: 0.75s ease;`
- **حالة الإخفاء بعد النقر:**
  - `opacity: 0; pointer-events: none;` مع بدء تشغيل الصوت تلقائياً.
- **النص الداخلي:**
  - `width: calc(100% - 40px); max-width: 1200px; color: #fafafa; text-align: center; padding: 0 10px;`
  - `font-weight: 700; font-size: 30px;`

---

## 2. الخلفية الكاملة (`Full-Screen Background & Effects`)
- **طبقة الوسائط (صورة / GIF / فيديو):**
  - `position: fixed; width: 112%; height: 112%; left: -6%; top: -6%; object-fit: cover; z-index: 0;`
- **طبقة التدرج السفلية:**
  - `position: fixed; left: 0; right: 0; bottom: 0; height: 175px; pointer-events: none;`
  - `background: linear-gradient(0deg, rgba(0, 0, 0, 0.87), rgba(0, 0, 0, 0.5) 70%, transparent);`
- **تأثيرات الخلفية (`Rain` / `Snow` / `Particles`):**
  - طبقة Canvas تغطي الشاشة فوق التعتيم وتحت البطاقة الوسطية (`z-index: 1; pointer-events: none;`).

---

## 3. البطاقة الزجاجية الوسطية (`Profile Glass Card` + `3D Tilt`)
- **الأبعاد والحشو:**
  - `width: 100%; max-width: 40rem;` (`640px`)
  - `border-radius: 20px;`
  - `padding: 35px 15px;` (مع `44px` أسفل البطاقة لإفساح المجال لعداد المشاهدات)
- **الشفافية والضبابية:**
  - `background-color: rgba(20, 22, 28, var(--profile-opacity));` (الافتراضي `0.5`)
  - `backdrop-filter: blur(var(--profile-blur)); -webkit-backdrop-filter: blur(var(--profile-blur));` (الافتراضي `10px`)
- **تأثير الإمالة ثلاثية الأبعاد (`3D Tilt`):**
  - في وضع السكون: `will-change: transform; transition: 700ms cubic-bezier(0.03, 0.98, 0.52, 0.99); transform: perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1);`
  - عند تحريك المؤشر فوق البطاقة: تحديث ديناميكي لزاوية `rotateX` و`rotateY` حتى `±10deg` تقريباً.

---

## 4. الأفاتار الدائري وزخرفة Discord
- **الصورة الدائرية (`Avatar`):**
  - `width: 118px; height: 118px; border-radius: 50%; object-fit: cover;`
- **إطار الزخرفة (`Avatar Decoration`):**
  - `position: absolute; pointer-events: none; width: 116%; height: 116%; left: -8%; top: -8%;`

---

## 5. الاسم، الوصف، والموقع الجغرافي
- **اسم العرض (`Display Name`):**
  - `font-size: 39.5px;` (`32px` على الشاشات الصغيرة)، `font-weight: 900` (بخط `Cairo`)، `margin-top: 7px; max-width: 27rem;`
  - توهج الاسم: `text-shadow: 0px 0px 16.5px <glow-color>`، مع دعم تأثير `Typewriter`.
- **النبذة (`Bio`):**
  - `font-size: 19px; margin-top: 5px; max-width: 27rem;`
- **الموقع الجغرافي (`Location`):**
  - `font-size: 15px; margin-top: 20px; display: inline-flex; align-items: center; gap: 5px;`
  - أيقونة دبوس الموقع SVG بحجم `15px × 15px` مع `filter: drop-shadow(0 0 5px currentColor)`.

---

## 6. بطاقة حالة Discord (`Discord Presence Box`)
- `width: 100%; max-width: 28rem; margin-top: 20px; border-radius: 25px; padding: 15px;`
- `background: rgba(255, 255, 255, 0.06); border: 2px solid rgba(255, 255, 255, 0.1);`
- يعرض حالة Discord ومؤشر الاتصال أو رسالة التوجيه للربط.

---

## 7. صف أيقونات التواصل الاجتماعي (`Social Icons Row`)
- `margin-top: 30px; margin-bottom: 7px; padding: 0 15px;`
- `display: flex; flex-wrap: wrap; justify-content: center; align-items: center; column-gap: 9px; row-gap: 11px;`
- حجم كل أيقونة: **`35px × 35px`**، بدون صناديق أو أزرار طويلة أسفلها.
- التوهج: `filter: drop-shadow(<color> 1px 0 7px)` عند تفعيل التوهج، و`transform: scale(1.15)` عند التمرير.

---

## 8. عداد المشاهدات (`Views Counter`)
- `position: absolute; bottom: 12px; left: 15px;`
- `display: inline-flex; align-items: center; font-size: 14px;`
- أيقونة العين SVG بحجم **`19px × 19px`** مع مسافة `5px` قبل الرقم.

---

## 9. لوحة التحكم والمنصة (`vex.bio` Free-for-All Architecture)
- شريط جانبي أيمن ثابت (`270px`) في `admin.html` يضم بحث `Ctrl+K` وقائمة الحساب (`overview`, `analytics`, `badges`, `settings` مع ربط Google وDiscord) وتبويبات `customize` (4 مربعات رفع، منزلقات الشفافية والتمويه، التوهج، 5 منتقيات ألوان، 25 ثيماً)، `links` (شبكة منصات مربعة ملونة + منتقي 3,476 أيقونة SVG محلية)، `perks`، `image-host`، و`templates` — جميعها مفتوحة مجاناً 100% للجميع.
