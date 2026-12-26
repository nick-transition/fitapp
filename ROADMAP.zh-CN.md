> 语言说明：此文件为 [ROADMAP.md](../ROADMAP.md) 的简体中文翻译，若有冲突，以英文原版为准。

# FitApp 路线图

最后更新：2026年4月

## 现在 — 安全与稳定

在扩展用户之前加固基础设施。

- [ ] **对 Firebase API 密钥的 HTTP 引用来源限制** ([#30](https://github.com/nick-transition/fitapp/issues/30))
- [ ] **OAuth redirect_uri 验证** ([#6](https://github.com/nick-transition/fitapp/issues/6))
- [ ] **访问令牌过期** ([#7](https://github.com/nick-transition/fitapp/issues/7))
- [ ] **计时安全的密钥比较** ([#8](https://github.com/nick-transition/fitapp/issues/8))
- [ ] **从生产构建中移除 MCP 调试工具包** ([#9](https://github.com/nick-transition/fitapp/issues/9))
- [x] Stripe 测试/生产环境分离，使用实时 webhook 端点
- [x] 在运动员详情页内嵌 YouTube 视频 ([#2](https://github.com/nick-transition/fitapp/issues/2))
- [x] 使用 Playwright + 截图的端到端测试框架
- [x] CI/CD：构建、端到端测试、合并后部署

## 接下来 — 教练体验

让教练端成为一流产品。

- [ ] **教练视图在计划和课程上与运动员视图保持一致** ([#3](https://github.com/nick-transition/fitapp/issues/3))
- [ ] 教练可以为运动员创建/编辑训练计划
- [ ] 教练可以将计划分配给运动员
- [ ] 教练仪表盘显示运动员合规指标
- [ ] 课程完成时的推送通知

## 稍后 — 变现与市场

开启收入并开放平台。

- [ ] **将 MCP 工具访问权限设为订阅层级** ([#20](https://github.com/nick-transition/fitapp/issues/20))
- [ ] **使用 Stripe Connect 的教练项目市场** ([#21](https://github.com/nick-transition/fitapp/issues/21))
- [ ] **设计开源收入协议** ([#22](https://github.com/nick-transition/fitapp/issues/22))
- [ ] 免费层级限制（每月计划、课程数量）
- [ ] 通过 Stripe Connect 的教练付款仪表盘

## 未来 — 平台增长

- [ ] 通过 App Store 与 Play Store 发布移动应用（iOS/Android）
- [ ] 包含社区贡献视频的练习库
- [ ] 进度照片与体成分追踪
- [ ] 社交功能（分享训练、关注教练）
- [ ] 通过视频分析的 AI 体态检查
