# GEMINI.md

本文件是本仓面向 Gemini / Antigravity 的协作入口，与 [AGENTS.md](./AGENTS.md) 和 [CLAUDE.md](./CLAUDE.md) 保持单一事实来源一致，不再保留已过时的路径或固定流程仪式。

## 核心入口
- 治理总入口：[AGENTS.md](./AGENTS.md)、[CLAUDE.md](./CLAUDE.md)
- 文档总览：[开发文档/00_index/DOC_INDEX.md](开发文档/00_index/DOC_INDEX.md)
- 代码导航：[开发文档/00_index/CODE_INDEX.md](开发文档/00_index/CODE_INDEX.md)
- 进展与台账：[BACKLOG.md](BACKLOG.md)、[PROGRESS.md](PROGRESS.md)、[开发文档/00_index/PROGRESS_INDEX.md](开发文档/00_index/PROGRESS_INDEX.md)
- 关键实现与规范（按需查阅）：
  - 核心 KPI 公式与实现：[开发文档/03_technical_design/core_calculations.md](开发文档/03_technical_design/core_calculations.md)、[src/domain/rules/kpi-calculator-enhanced.ts](src/domain/rules/kpi-calculator-enhanced.ts)
  - 数据架构与 Zod 校验：[开发文档/03_technical_design/data_architecture.md](开发文档/03_technical_design/data_architecture.md)、[src/lib/validations/insurance-schema.ts](src/lib/validations/insurance-schema.ts)
  - 主页路由：[src/app/page.tsx](src/app/page.tsx)
  - 代码修复与验证准则：[开发文档/00_standards/conventions.md](开发文档/00_standards/conventions.md)
  - 分层架构规范：[开发文档/04_refactoring/ARCHITECTURE_RULES.md](开发文档/04_refactoring/ARCHITECTURE_RULES.md)
  - 知识库索引工具：`pnpm docs:index`（涉及 `开发文档/**` 改动时运行，保持 `开发文档/KNOWLEDGE_INDEX.md` 同步）
- 入口缺失或与代码不一致时：直接以仓库实际代码和 git 历史核实，如实指出缺口，不按旧文档臆测。

## 必须遵守的边界
- **保护口径与数据安全**：`core_calculations.md`、`data_architecture.md` 仅可在明确授权且附证据时追加，禁止改写已有口径；严禁读取、输出或提交 `.env`、凭据或原始业务明细数据。
- **架构与代码修复底线**：依赖方向保持 `infrastructure/app -> application -> domain`，Domain 层不依赖 React/UI/外部 API，KPI 数学计算集中在 `src/domain/rules/kpi-calculator-enhanced.ts`。修复 ESLint 时禁止给实际使用的变量加 `_` 前缀规避告警（细则见 `开发文档/00_standards/conventions.md`）。
- **任务判断与授权**：纯讨论/查询直接回答，不改动文件或台账；明确授权的改动直接推进并验证；业务口径未决、合并/直推/强推 `main`、生产发布或跨范围改动先停下请用户裁决，暂停或状态查询不等于新授权。
- **治理与真实验证**：跟踪任务按 `BACKLOG.md` 状态机推进并在 `PROGRESS.md` 留痕；触达核心目录时同步对应 `INDEX.md`。提交前必须运行 `node scripts/check-governance.mjs`；改动 `src/` 代码时按适用范围运行 `pnpm lint && pnpm tsc --noEmit && pnpm build` 与 `pnpm test`，如实报告通过、失败或未执行项，禁止伪造通过。
- **沟通与注释**：使用中文沟通与编写文档，代码注释保持清晰中文。
