# 悬赏

[English](BOUNTIES.md) | 简体中文

FitApp 试点推行一项**固定金额悬赏计划**，面向精选的路线图条目。悬赏在 PR 合并时以一次性 [GitHub Sponsors](https://github.com/sponsors) 赞助形式支付。悬赏与[收入池贡献积分](CONTRIBUTING.md)叠加发放，认领悬赏不会减少你每月的收入池份额。

> **基于信任，无托管。** 没有平台持有资金。维护者在 issue 中公开承诺合并后付款；付款在合并后 48 小时内完成。如果这对你来说是障碍，请不要认领，请先开 issue 讨论。

## 工作方式

1. 维护者创建一个带有 [`bounty`](https://github.com/nick-transition/fitapp/issues?q=is%3Aissue+label%3Abounty) 标签的 issue，其中写明范围、验收标准和金额（美元）。
2. 你在 issue 下评论表示你正在着手处理（说一句 "I'd like to work on this" 即可，这不是斜杠命令驱动的流程）。维护者回复批准后，该悬赏即被标记为已认领，避免其他人重复劳动。
3. 你提交一个写明 `Closes #N` 的 PR，遵循 PR 模板（含 AI 使用披露），并满足验收标准。
4. 合并后，维护者按声明金额向你发送一次性 GitHub Sponsors 赞助。

## 收款方式

推荐方式：在你的账户上启用 [GitHub Sponsors](https://github.com/sponsors)，以便接收一次性赞助。开通免费，大约需要 10 分钟。

如果无法使用 GitHub Sponsors（你所在地区不可用、或你不想为 $100 专门去开通等），请在 PR 中说明，我们会改用 PayPal、Wise 或直接 Stripe 发票付款。

## 悬赏 issue 的样子

每个悬赏 issue 都包含：

- **范围** — 必须交付内容的编号列表
- **不在范围内** — 明确的非目标，防止范围蔓延
- **验收标准** — PR 必须满足的核对清单
- **规模** — S / M / L（决定悬赏金额）
- 一条维护者评论，声明金额和付款承诺

## 规模分档

| 规模 | 行数 | 范围提示 | 建议金额 |
|------|-------|------------|-------------|
| S    | <50   | 配置、单个组件、文档修复 | $100–$200 |
| M    | 50–200 | 涉及 2–4 个文件的功能，含测试 | $300–$600 |
| L    | 200+  | 新界面、新服务或迁移 | $800–$2000 |

## 与收入池的关系

悬赏与 [CONTRIBUTING.md](CONTRIBUTING.md) 和
[docs/proposals/stripe-monetization/open-source-strategy.md](docs/proposals/stripe-monetization/open-source-strategy.md)
所述的 25% 收入池相互独立、叠加发放。

一个已合并的悬赏 PR：
- 在 48 小时内触发 GitHub Sponsors 悬赏付款
- 仍会为你赢得 PR 积分（S=1，M=3，L=5），计入每月收入池分配

## 提议新的悬赏

路线图条目只有在范围收敛、验收标准明确之后才会成为悬赏。要提议一条，请创建一个 [Bounty Proposal](.github/ISSUE_TEMPLATE/bounty_proposal.md) issue。维护者会将获批准的提案转化为正式的悬赏 issue。

## 礼仪

- 在合并前一个悬赏之前，不要同时认领多个悬赏。
- 已认领的悬赏若 14 天以上没有动静且未提交 PR，维护者会将它放回队列。
- 范围不明确时，先在 issue 中提问再动手。澄清不收费。

## 为什么用 GitHub Sponsors（而不是悬赏平台）？

截至 2026 年 4 月，两个主流悬赏平台（Algora 和 Polar）都已放弃自助式 issue 悬赏：Algora 转向招聘，Polar 转向 SaaS 计费。与其为一个小型试点纠结平台问题，不如直接通过 GitHub Sponsors 在合并时付款。如果试点规模扩大，我们会重新考虑 OpenCollective 或自建托管。

## 历史

_首个悬赏待完成 — 试点运行后，本节将记录已完成的悬赏、合并耗时以及范围调整。_
