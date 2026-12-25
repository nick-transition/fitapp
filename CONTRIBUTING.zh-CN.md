# 为 FitApp 做贡献

[English](CONTRIBUTING.md) | 简体中文

感谢你对为 FitApp 做贡献感兴趣！这个项目采用协议式开源公司的模式构建，贡献者可以从收入池中获得收益。

## 悬赏

部分路线图条目设有固定金额悬赏，在 PR 合并时通过一次性 [GitHub Sponsors](https://github.com/sponsors) 赞助支付。悬赏与下文的收入池积分**叠加发放**，一个悬赏 PR 两者都能赚取。工作流程（认领、验收标准、规模分档）见 [BOUNTIES.md](BOUNTIES.md)。

浏览开放悬赏：[带有 `bounty` 标签的 issue](https://github.com/nick-transition/fitapp/issues?q=is%3Aissue+label%3Abounty)。

## 贡献者如何获得收益

FitApp 将订阅收入的 25% 分配给贡献者池。贡献按以下方式计分：

| 贡献 | 积分 |
|---|---|
| 小型 PR（< 50 行） | 1 |
| 中型 PR（50-200 行） | 3 |
| 大型 PR（200+ 行） | 5 |
| 解决问题（issue） | 2 |
| 代码审查 | 1 |
| 文档 | 2 |

付款按月计算，依据你在总积分中的占比。

## 开始上手

1. Fork 本仓库
2. 克隆你的 fork：`git clone https://github.com/YOUR_USERNAME/fitapp.git`
3. 安装依赖：`flutter pub get && cd functions && npm install`
4. 启动 Firebase 模拟器：`firebase emulators:start`
5. 运行应用：`flutter run -d chrome`

## 开发流程

1. 从 `main` 创建分支：`git checkout -b feat/your-feature`
2. 进行你的修改
3. 运行测试：`flutter test`
4. 推送并针对 `main` 开 PR
5. CI 将自动运行构建检查
6. 获取审查并合并

## AI 使用规范

我们支持 AI 辅助开发。使用 AI 工具时：

- **务必披露**：在 PR 中按模板披露 AI 工具的使用情况
- **审查全部 AI 输出** — 你对提交的代码负责
- **不要盲目提交** AI 生成的代码而不理解它
- **安全敏感代码**（身份验证、支付、数据访问）必须经过人工审查
- **测试** 应独立验证 AI 生成的代码

推荐工具：Claude Code、GitHub Copilot、Cursor

## 代码规范

- Dart：遵循 [Effective Dart](https://dart.dev/effective-dart) 指南
- TypeScript（Functions）：使用严格模式，不使用 `any` 类型
- 提交：使用约定式提交（`feat:`、`fix:`、`docs:`、`test:`）
- PR：每个 PR 只做一个功能/修复，使用 PR 模板

## 许可证

参与贡献即表示你同意你的贡献将按 AGPL-3.0 许可证授权。
