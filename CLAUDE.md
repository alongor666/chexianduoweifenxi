# AI 协作导航 (CLAUDE.md)

本文件与 [AGENTS.md](./AGENTS.md) 保持一致，作为本仓统一入口；详细规则按需下沉到 `.claude/rules/`、`开发文档/00_standards/conventions.md` 与 `开发文档/04_refactoring/ARCHITECTURE_RULES.md`。

## 核心入口
- 文档总览：[开发文档/00_index/DOC_INDEX.md](开发文档/00_index/DOC_INDEX.md)
- 代码入口：[开发文档/00_index/CODE_INDEX.md](开发文档/00_index/CODE_INDEX.md)
- 进展入口：[开发文档/00_index/PROGRESS_INDEX.md](开发文档/00_index/PROGRESS_INDEX.md)
- 需求台账：[BACKLOG.md](BACKLOG.md)
- 进展记录：[PROGRESS.md](PROGRESS.md)
- 按需入口：
  - 代码修复与验证链：[开发文档/00_standards/conventions.md](开发文档/00_standards/conventions.md)
  - 分层架构与依赖方向：[开发文档/04_refactoring/ARCHITECTURE_RULES.md](开发文档/04_refactoring/ARCHITECTURE_RULES.md)
  - 规则、命令与技能：`.claude/rules/`、`.claude/commands/`、`.claude/skills/`
- 入口缺失或与代码不一致时：以仓库实际代码和 git 状态为准核实并如实说明缺口，不猜测路径或虚构实现。

## 判断与执行边界
- 纯讨论或只读查询直接回答，不修改文件、不记 BACKLOG、不触发额外流程仪式；范围明确且已授权的任务直接推进并验证。
- 业务口径未决、扩大任务范围，或涉及合并/直推/强推 `main`、部署发布、修改受保护口径文档、接触真实业务数据与凭据时，先停下说明依据与选项并等待明确授权；状态查询与暂停均不构成新授权。
- 所有验证结果以真实命令输出为准，明确区分通过、失败与未执行；遇到用户质疑时以代码与工具证据复核，不无条件迎合。

## 护栏与交付协议
- 保护业务口径与数据字典：`开发文档/03_technical_design/core_calculations.md`、`开发文档/03_technical_design/data_architecture.md` 仅可在明确授权且附证据时追加，禁止改写已有口径。
- 保护核心目录与数据安全：不随意改动 `/src` 业务实现；确需触达核心目录（`src/domain`、`src/application`、`src/app`、`开发文档/03_technical_design`、`开发文档/01_features`、`开发文档/00_standards`）时，先在 `BACKLOG.md` 登记并同步对应 `INDEX.md` 及 `DOC_INDEX`/`CODE_INDEX`。严禁提交或输出 `.env`、凭据及原始业务数据。
- 状态机与留痕：跟踪中的研发或治理任务先入 `BACKLOG.md`，按 `PROPOSED / TRIAGED / IN_PROGRESS / BLOCKED / DONE / DEPRECATED` 推进；标记 `DONE` 前补齐关联文档、关联代码（或 `N/A`）与验收证据，并在 `PROGRESS.md` 留痕。
- 提交前校验：运行 `node scripts/check-governance.mjs`（CI 会在 PR/Push 自动执行）；修改 `src/` 代码时按适用范围运行 `pnpm lint && pnpm tsc --noEmit && pnpm build` 与 `pnpm test`。
