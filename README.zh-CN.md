# Frontend Design Workflow · 前端设计工作流

把成熟产品研究、视觉取舍、核心页面样板和浏览器复验放进一次开发。项目保留自己的审美和技术栈。Skill 使用通用 Markdown 指令，可直接用中文提需求。

[English](README.md) · [查看完整指令](skills/frontend-design-workflow/SKILL.md) · [测试方法](evals/README.md)

**v0.2.2** · [验证记录与边界](evals/v0.2.2.md) · [离线样板](https://github.com/Linteresting/frontend-design-workflow/releases/download/v0.2.0/design-study.html) · [上一版](evals/v0.1.0.md)

## 这版增加了什么

- [交互与布局检查](skills/frontend-design-workflow/references/contracts.md)增加了弹窗内的选择器和分页控件。可选探针能测相邻控件的间距和短文本的实际行数。
- [复验流程](skills/frontend-design-workflow/references/review.md)对比首次和再次进入，检查关联记录是否打开，以及查看旧记录后新建时是否夹带旧值。

- 明确区分亲自操作、看过截图、读过说明和本地材料。根据同一批内容比较两种真正不同的结构，并保留弃选理由。
- 收录 [11 类页面方法](skills/frontend-design-workflow/references/patterns.md)，涵盖高密度表格、表单、详情、移动端和创意页面。小修复走短路径。
- [本地工具](skills/frontend-design-workflow/references/tools.md)支持灰阶、对齐网格、原尺寸和放大检查。浏览器探针检查容器、点击命中、筛选范围以及从详情返回时的列表位置和焦点。
- [经验库](skills/frontend-design-workflow/references/cases.md)可用中英文关键词查询，支持显式指定项目私有案例。不会自动扫描、上传或修改项目。

上述脚本均为可选项。基础工作流只需读取 Markdown。没有浏览器或图片时应如实说明证据限制。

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

上图是手工构造的[中文排版实验](docs/04-pilots.md)，与模型生成效果对照分开。没有浏览器或视觉工具时，明确标注未验证项。尚未完成跨产品真人盲评。

## 设计资料

[方法调研](docs/01-research.md) · [工作流设计](docs/02-design.md) · [实施与验收](docs/03-delivery.md) · [合成试点](docs/04-pilots.md) · [上游来源](docs/05-sources.md)

遵循 MIT 许可证。提交问题时仅使用脱敏或合成材料，不要附带真实客户信息、私人记录、令牌或生产地址。
