# FitApp

[English](README.md) | 简体中文

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)
[![Deploy](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/deploy.yml)
[![E2E Tests](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml/badge.svg)](https://github.com/nick-transition/fitapp/actions/workflows/e2e.yml)

一个健身教练平台，通过结构化的健身计划、训练记录和内嵌视频参考连接运动员与教练。基于 Flutter 和 Firebase 构建，采用协议式开源模式，贡献者可以从收入池中获得收益。

**[在线应用](https://fitapp.web.app)** | **[参与贡献](CONTRIBUTING.md)** | **[开源模式](https://fitapp.web.app/open-source)**

---

## 截图

| 首页 | 计划 | 训练 |
|---------|----------|----------|
| ![首页](screenshots/01_landing.png) | ![计划](screenshots/02_programs.png) | ![训练](screenshots/03_workouts.png) |

| 训练详情 + YouTube | 日历 | 教练视图 |
|--------------------------|----------|------------|
| ![训练详情](screenshots/04_workout_expanded.png) | ![日历](screenshots/06_calendar.png) | ![教练](screenshots/08_coach_athletes.png) |

## 功能

**面向运动员**
- 浏览并跟随多日健身计划，包含结构化的动作安排
- 记录训练，每组都有详细追踪（次数、重量、备注）
- 日历视图展示已安排和已完成的训练
- 内嵌 YouTube 参考视频，展示动作形式

**面向教练**
- 查看所连接运动员的计划、训练和训练记录
- 通过邀请码与运动员分享健身计划
- 跨训练课次监控运动员的进步

**平台**
- 跨平台：单一 Flutter 代码库同时支持 Web、iOS、Android
- 通过 Firebase Firestore 实时同步
- Google 和邮箱/密码登录认证
- Stripe 驱动的订阅功能
- 支持 AI 辅助教练工作流的 MCP 工具（Claude、ChatGPT 等）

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

### 测试账户（仅模拟器）

| 角色    | 邮箱                | 密码      |
|---------|----------------------|---------------|
| Athlete | testuser@gmail.com   | testpass123   |
| Coach   | coach@gmail.com      | coachpass123  |

## 架构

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

E2E 测试会为每次测试运行录制视频，并截取每个主要界面的截图。视频和截图会在每个 PR 上作为 CI 构建产物上传。

## 参与贡献

贡献者从 FitApp 的收入池中获得收益：25% 的订阅收入按贡献积分每月分配。

部分路线图条目还设有固定金额的**悬赏**，在 PR 合并时通过一次性 [GitHub Sponsors](https://github.com/sponsors) 赞助支付，并与收入池积分叠加。详见 [BOUNTIES.md](BOUNTIES.md)。

贡献者计分模型、AI 使用规范和代码指南见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

AGPL-3.0 — 见 [LICENSE](LICENSE)。
