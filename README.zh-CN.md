# FitApp

**[English](README.md)** | **[简体中文](README.zh-CN.md)**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

一款连接训练者与教练的健身指导平台，提供结构化训练计划、训练记录追踪和内嵌参考视频等功能。项目基于 Flutter 与 Firebase 构建，采用协议化开源模式，贡献者可从收益池中获得分成。

**[在线体验](https://fitapp.web.app)** | **[贡献指南](CONTRIBUTING.md)** | **[开源模式](https://fitapp.web.app/open-source)**

---

## 界面截图

| 首页 | 训练计划 | 训练列表 |
|------|----------|----------|
| ![首页](screenshots/01_landing.png) | ![训练计划](screenshots/02_programs.png) | ![训练列表](screenshots/03_workouts.png) |

| 训练详情 + YouTube | 训练日历 | 教练视图 |
|--------------------|----------|----------|
| ![训练详情](screenshots/04_workout_expanded.png) | ![训练日历](screenshots/06_calendar.png) | ![教练视图](screenshots/08_coach_athletes.png) |

## 功能特性

**面向训练者**
- 浏览并跟练包含结构化动作安排的多日训练计划
- 逐组记录训练数据（次数、重量、备注）
- 通过日历视图查看已排期和已完成的训练
- 内嵌 YouTube 动作示范视频，方便参考标准动作

**面向教练**
- 查看已关联训练者的训练计划、训练内容与历史记录
- 通过邀请码向训练者分享训练计划
- 持续追踪训练者在不同周期的训练进展

**平台能力**
- 跨平台支持：基于单一 Flutter 代码库，同时覆盖 Web、iOS 与 Android
- 基于 Firebase Firestore 实现数据实时同步
- 支持 Google 登录及邮箱/密码认证
- 集成 Stripe 订阅支付
- 提供 MCP 工具，支持 AI 辅助指导工作流（如 Claude、ChatGPT 等）

## 快速开始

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

### 测试账号（仅限模拟器环境）

| 角色   | 邮箱                 | 密码          |
|--------|----------------------|---------------|
| 训练者 | testuser@gmail.com   | testpass123   |
| 教练   | coach@gmail.com      | coachpass123  |

## 项目架构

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

**技术栈：** Flutter 3.41 · Firebase (Auth, Firestore, Hosting, Functions) · Stripe · Playwright · GitHub Actions

## 测试

```bash
# Run everything with one command (starts emulators, seeds, builds, runs Playwright)
./scripts/run_e2e.sh

# Or run Playwright tests individually (requires built web app + running emulators)
flutter build web --dart-define=USE_EMULATORS=true
npx playwright test e2e/ --reporter=list

# Firestore security-rules tests (starts its own emulator)
npm run test:rules
```

端到端测试（E2E）会录制每次测试运行的完整视频，并对所有核心页面进行截图。每次提交 PR 时，测试视频与截图都会作为 CI 构建产物自动上传。

## 参与贡献

贡献者可从 FitApp 的收益池中获得分成——订阅收入的 25% 会按月根据贡献积分进行分配。

部分路线图任务还设有固定金额的**赏金**，PR 合并后通过 [GitHub Sponsors](https://github.com/sponsors) 一次性赞助发放，并与收益池积分累加计算。详情请参阅 [BOUNTIES.md](BOUNTIES.md)。

关于贡献者积分模型、AI 使用规范及代码指南，请参阅 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 开源协议

本项目基于 AGPL-3.0 协议开源，详见 [LICENSE](LICENSE)。
