# Frontend Design Workflow · 前端设计工作流

把成熟产品研究、视觉取舍、核心页面样板和浏览器复验放进一次开发。项目保留自己的审美和技术栈。Skill 使用通用 Markdown 指令，可直接用中文提需求。

[English](README.md) · [查看完整指令](skills/frontend-design-workflow/SKILL.md) · [测试方法](evals/README.md)

**v0.1.0** · [试用说明](evals/v0.1.0.md) · [下载离线交互对照](https://github.com/Linteresting/frontend-design-workflow/releases/download/v0.1.0/frontend-workflow-demo.html)

## 安装与试用

在希望试用的项目中执行以下命令。默认按项目安装，建议先在隔离目录试用。

```sh
npx skills add Linteresting/frontend-design-workflow --skill frontend-design-workflow -a codex
```

也可以把 [完整目录](skills/frontend-design-workflow) 复制到项目的 `.agents/skills/` 下。Claude Code 可使用 `.claude/skills/`。CLI 也支持用 `claude-code`、`cursor` 或 `hermes-agent` 替代 `codex`。不同宿主对技能发现、联网、图片查看和浏览器的支持可能不同。第三方 CLI 的安装统计可通过 `DISABLE_TELEMETRY=1` 关闭。Skill 自身不采集数据。

### 三个可以直接使用的任务

> $frontend-design-workflow 给社区图书馆做一个借阅页。先研究同类产品如何展示到期与续借，用容易混淆的中文书名做样板，检查桌面和手机，再交付。

> $frontend-design-workflow 这个页面看起来像 Demo。只做评审，列出三个最影响使用的具体问题，附证据和最小修法。先不要改代码。

> $frontend-design-workflow 只修手机上被挤掉的保存按钮，保留桌面视觉和行为。复测原宽度、相邻宽度和桌面。

### 为什么需要它

两家供应商的区别可能恰好藏在省略号后面。三种布局都没有页面横向滚动，只有把实际内容放在一起才能发现差别。

| 单行省略 | 自然换行 | 有结构化数据时前置分公司 |
|---|---|---|
| ![省略](research/probe/ellipsis.png) | ![换行](research/probe/wrap.png) | ![分公司优先](research/probe/branch.png) |

上图是手工构造的[中文排版实验](docs/04-pilots.md)，与模型生成效果对照分开。没有浏览器或视觉工具时，明确标注未验证项。初版尚未完成真人盲评。

## 设计资料

[方法调研](docs/01-research.md) · [工作流设计](docs/02-design.md) · [实施与验收](docs/03-delivery.md) · [合成试点](docs/04-pilots.md) · [上游来源](docs/05-sources.md)

遵循 MIT 许可证。提交问题时仅使用脱敏或合成材料，不要附带真实客户信息、私人记录、令牌或生产地址。
