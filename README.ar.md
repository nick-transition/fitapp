# FitApp

[English](README.md) | العربية

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

منصة تدريب بدني تربط الرياضيين بالمدربين من خلال برامج تمرين منظمة وتتبع للجلسات ومراجع فيديو مضمنة. تم بناؤها بـ Flutter و Firebase كمشروع مفتوح المصدر بأسلوب البروتوكول، حيث يكسب المساهمون من مجمع الإيرادات.

**[التطبيق المباشر](https://fitapp.web.app)** | **[المساهمة](CONTRIBUTING.md)** | **[نموذج المصدر المفتوح](https://fitapp.web.app/open-source)**

---

## لقطات الشاشة

| الرئيسية | البرامج | التمارين |
|---------|----------|----------|
| ![الرئيسية](screenshots/01_landing.png) | ![البرامج](screenshots/02_programs.png) | ![التمارين](screenshots/03_workouts.png) |

| تفاصيل التمرين + YouTube | التقويم | عرض المدرب |
|--------------------------|----------|------------|
| ![تفاصيل التمرين](screenshots/04_workout_expanded.png) | ![التقويم](screenshots/06_calendar.png) | ![المدرب](screenshots/08_coach_athletes.png) |

## الميزات

**للرياضيين**
- تصفح برامج التمرين متعددة الأيام واتبعها مع تمارين منظمة
- سجّل الجلسات مع تتبع لكل مجموعة (التكرارات والوزن والملاحظات)
- عرض تقويمي للتمارين المجدولة والمكتملة
- فيديوهات مرجعية من YouTube مضمنة لشكل التمارين

**للمدربين**
- عرض برامج الرياضيين المتصلين وتمارينهم وسجل جلساتهم
- مشاركة برامج التمرين مع الرياضيين عبر رموز الدعوة
- متابعة تقدم الرياضي عبر الجلسات

**المنصة**
- متعدد المنصات: الويب و iOS و Android من قاعدة كود Flutter واحدة
- مزامنة فورية عبر Firebase Firestore
- المصادقة عبر Google والبريد الإلكتروني/كلمة المرور
- اشتراكات مدعومة بـ Stripe
- أدوات MCP لسير عمل التدريب بمساعدة الذكاء الاصطناعي (Claude وChatGPT وغيرهما)

## البدء السريع

```bash
# Clone and install
git clone https://github.com/nick-transition/fitapp.git
cd fitapp
flutter pub get
npm install --prefix functions

# Start Firebase emulators and seed test data
firebase emulators:start &
node scripts/seed_emulator.js

# Run the app
flutter run -d chrome --dart-define=USE_EMULATORS=true
```

### حسابات الاختبار (المحاكي فقط)

| الدور    | البريد الإلكتروني                | كلمة المرور      |
|---------|----------------------|---------------|
| رياضي | testuser@gmail.com   | testpass123   |
| مدرب   | coach@gmail.com      | coachpass123  |

## البنية

```
fitapp/
├── lib/
│   ├── models/          # Exercise, Workout, Program, Session, CoachConnection
│   ├── screens/         # All app screens (home, detail, edit, calendar, coach)
│   ├── services/        # Firebase auth, Firestore, Stripe billing
│   ├── widgets/         # VideoLinkTile, WorkoutCard, SessionCard, etc.
│   └── utils/           # YouTube URL parsing, helpers
├── functions/           # Firebase Cloud Functions (TypeScript)
│   └── src/             # Stripe webhooks, MCP tools, OAuth
├── e2e/                 # Playwright e2e tests with video + screenshot capture
├── scripts/
│   ├── seed_emulator.js # Seed Firebase emulators with test data
│   └── run_e2e.sh       # One-command e2e: emulators + seed + build + Playwright
└── .github/workflows/
    ├── deploy.yml       # Auto-deploy to Firebase Hosting on merge to main
    ├── pr-check.yml     # Build + analyze on PRs
    └── e2e.yml          # Playwright e2e tests + screenshot artifacts on PRs
```

**الحزمة التقنية:** Flutter 3.41 · Firebase (Auth, Firestore, Hosting, Functions) · Stripe · Playwright · GitHub Actions

## الاختبار

```bash
# Run everything with one command (starts emulators, seeds, builds, runs Playwright)
./scripts/run_e2e.sh

# Or run Playwright tests individually (requires built web app + running emulators)
flutter build web --dart-define=USE_EMULATORS=true
npx playwright test e2e/ --reporter=list

# Firestore security-rules tests (starts its own emulator)
npm run test:rules
```

تسجل اختبارات E2E فيديو لكل تشغيل اختبار وتلتقط لقطات شاشة لكل شاشة رئيسية. يتم رفع الفيديوهات ولقطات الشاشة كمنتجات CI في كل PR.

## المساهمة

يكسب المساهمون من مجمع إيرادات FitApp، حيث يتم توزيع 25% من إيرادات الاشتراكات شهريًا بناءً على نقاط المساهمة.

لبعض عناصر خريطة الطريق أيضًا **مكافآت** بمبالغ ثابتة تُدفع عبر رعاية واحدة من [GitHub Sponsors](https://github.com/sponsors) عند دمج PR، وتُضاف إلى نقاط مجمع الإيرادات. راجع [BOUNTIES.md](BOUNTIES.md).

راجع [CONTRIBUTING.md](CONTRIBUTING.md) للاطلاع على نموذج تسجيل نقاط المساهمين ومعايير استخدام الذكاء الاصطناعي وإرشادات الكود.

## الترخيص

AGPL-3.0 — راجع [LICENSE](LICENSE).
