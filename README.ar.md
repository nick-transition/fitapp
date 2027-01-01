# FitApp

[English](README.md) | **العربية**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

منصة لتدريب اللياقة البدنية تربط الرياضيين بالمدربين من خلال برامج تمارين منظمة، وتتبع الجلسات، ومراجع الفيديو المضمنة. مبنية باستخدام Flutter وFirebase، وهي مشروع مفتوح المصدر بنموذج بروتوكولي يكافئ المساهمين من مجموعة الإيرادات.

**[التطبيق المباشر](https://fitapp.web.app)** | **[دليل المساهمة](CONTRIBUTING.md)** | **[نموذج المصدر المفتوح](https://fitapp.web.app/open-source)**

---

## لقطات الشاشة

| الصفحة الرئيسية | البرامج | التمارين |
|---|---|---|
| ![الصفحة الرئيسية](screenshots/01_landing.png) | ![البرامج](screenshots/02_programs.png) | ![التمارين](screenshots/03_workouts.png) |

| تفاصيل التمرين وYouTube | التقويم | واجهة المدرب |
|---|---|---|
| ![تفاصيل التمرين](screenshots/04_workout_expanded.png) | ![التقويم](screenshots/06_calendar.png) | ![المدرب](screenshots/08_coach_athletes.png) |

## الميزات

**للرياضيين**
- تصفح برامج تمارين متعددة الأيام والاشتراك فيها.
- تسجيل الجلسات مع تتبع كل مجموعة: التكرارات والأوزان والملاحظات.
- عرض تقويم الجلسات المجدولة والمكتملة.
- مشاهدة فيديوهات YouTube المرجعية لطريقة أداء التمارين.

**للمدربين**
- عرض برامج الرياضيين المتصلين وسجل التمارين والجلسات.
- مشاركة البرامج مع الرياضيين باستخدام رموز الدعوة.
- متابعة تقدم الرياضيين عبر الجلسات.

**المنصة**
- متعددة المنصات: الويب وiOS وAndroid من قاعدة Flutter واحدة.
- مزامنة فورية باستخدام Firebase Firestore.
- المصادقة عبر Google أو البريد الإلكتروني وكلمة المرور.
- اشتراكات مدعومة بواسطة Stripe.
- أدوات MCP لسير عمل التدريب المدعوم بالذكاء الاصطناعي.

## البدء السريع

```bash
# استنساخ المشروع وتثبيت الاعتماديات
git clone https://github.com/nick-transition/fitapp.git
cd fitapp
flutter pub get
npm install --prefix functions

# تشغيل محاكيات Firebase وإضافة بيانات الاختبار
firebase emulators:start &
node scripts/seed_emulator.js

# تشغيل التطبيق
flutter run -d chrome --dart-define=USE_EMULATORS=true
```

### حسابات الاختبار (للمحاكي فقط)

| الدور | البريد الإلكتروني | كلمة المرور |
|---|---|---|
| رياضي | testuser@gmail.com | testpass123 |
| مدرب | coach@gmail.com | coachpass123 |

## البنية المعمارية

```text
fitapp/
├── lib/
│   ├── models/          # التمارين والتدريبات والبرامج والجلسات
│   ├── screens/         # الشاشات الرئيسية والتفاصيل والتحرير والتقويم
│   ├── services/        # المصادقة وFirestore والفوترة
│   ├── widgets/         # عناصر الواجهة والبطاقات
│   └── utils/           # تحليل روابط YouTube والأدوات المساعدة
├── functions/           # وظائف Firebase السحابية
│   └── src/             # Webhooks الخاصة بـ Stripe وأدوات MCP وOAuth
├── e2e/                 # اختبارات Playwright الشاملة
├── scripts/
│   ├── seed_emulator.js # إنشاء بيانات الاختبار للمحاكي
│   └── run_e2e.sh       # تشغيل المحاكيات والاختبارات
└── .github/workflows/
    ├── deploy.yml       # النشر التلقائي إلى Firebase Hosting
    ├── pr-check.yml     # البناء والتحليل عند فتح PR
    └── e2e.yml          # اختبارات Playwright ولقطات الشاشة
```

**التقنيات:** Flutter 3.41 · Firebase (Auth وFirestore وHosting وFunctions) · Stripe · Playwright · GitHub Actions.

## الاختبارات

```bash
# تشغيل جميع الاختبارات الشاملة
./scripts/run_e2e.sh

# أو تشغيل اختبارات Playwright منفردة
flutter build web --dart-define=USE_EMULATORS=true
npx playwright test e2e/ --reporter=list

# اختبارات قواعد أمان Firestore
npm run test:rules
```

تسجل اختبارات E2E فيديو لكل تشغيل وتلتقط صورًا للشاشات الرئيسية. تُرفع مقاطع الفيديو ولقطات الشاشة كملفات CI عند كل PR.

## المساهمة

يحصل المساهمون على حصة من مجموعة إيرادات FitApp؛ إذ يتم توزيع 25% من إيرادات الاشتراكات شهريًا وفق نقاط المساهمة.

تتضمن عناصر محددة من خارطة الطريق **مكافآت مالية ثابتة** تُدفع مرة واحدة عبر [GitHub Sponsors](https://github.com/sponsors) عند دمج PR، وهي إضافة إلى نقاط مجموعة الإيرادات.

راجع [CONTRIBUTING.md](CONTRIBUTING.md) للاطلاع على نموذج تقييم المساهمات ومعايير استخدام الذكاء الاصطناعي وإرشادات البرمجة.

## الترخيص

AGPL-3.0 — راجع ملف [LICENSE](LICENSE).
