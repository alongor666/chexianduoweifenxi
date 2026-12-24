# Trae 项目协作规则

本文件为 Trae IDE 适配入口，遵循 [AGENTS.md](../../AGENTS.md) 与 [CLAUDE.md](../../CLAUDE.md) 定义的统一治理契约。

## 核心入口
- 治理入口：[AGENTS.md](../../AGENTS.md)、[CLAUDE.md](../../CLAUDE.md)
- 文档与代码索引：[开发文档/00_index/DOC_INDEX.md](../../开发文档/00_index/DOC_INDEX.md)、[开发文档/00_index/CODE_INDEX.md](../../开发文档/00_index/CODE_INDEX.md)、[开发文档/00_index/PROGRESS_INDEX.md](../../开发文档/00_index/PROGRESS_INDEX.md)
- 台账与进展：[BACKLOG.md](../../BACKLOG.md)、[PROGRESS.md](../../PROGRESS.md)
- 按需规范与实现：
  - 代码修复与验证链：[开发文档/00_standards/conventions.md](../../开发文档/00_standards/conventions.md)
  - 分层架构规范：[开发文档/04_refactoring/ARCHITECTURE_RULES.md](../../开发文档/04_refactoring/ARCHITECTURE_RULES.md)
  - KPI 计算与数据校验：[src/domain/rules/kpi-calculator-enhanced.ts](../../src/domain/rules/kpi-calculator-enhanced.ts)、[src/lib/validations/insurance-schema.ts](../../src/lib/validations/insurance-schema.ts)
- 若引用入口缺失或与代码不一致，以实际代码核实并报告缺口。

## 核心边界与验收
- **业务口径与数据安全**：`开发文档/03_technical_design/core_calculations.md` 与 `开发文档/03_technical_design/data_architecture.md` 仅可在明确授权且附证据时追加；禁止读取、输出或提交 `.env`、凭据及原始业务明细数据。
- **分层与代码质量**：保持 `infrastructure/app -> application -> domain` 依赖方向，Domain 层不导入 React/UI/外部 API，KPI 计算统一在 `src/domain/rules/kpi-calculator-enhanced.ts`；修复 lint 时禁止给仍在使用的变量加 `_` 前缀。
- **意图与授权**：纯讨论或只读查询不改文件与台账；口径未决、合并/直推 `main`、部署发布等高影响操作须先确认；暂停或查询进度不代表新授权。
- **治理与验证**：跟踪任务登记 `BACKLOG.md` 并在 `PROGRESS.md` 留痕，触达核心目录时同步 `INDEX.md`。提交前运行 `node scripts/check-governance.mjs`；涉及 `src/` 改动时按适用范围运行 `pnpm lint && pnpm tsc --noEmit && pnpm build` 与 `pnpm test`，如实报告通过、失败与未执行项。
- **语言**：使用中文沟通、编写文档与代码注释。
