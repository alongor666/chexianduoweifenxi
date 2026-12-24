# GitHub Copilot Instructions - 车险多维分析平台

本文件为 GitHub Copilot 适配入口，统一对齐 [AGENTS.md](../AGENTS.md) 与 [CLAUDE.md](../CLAUDE.md)。

## 权威入口（按需查阅）
- 治理与台账：[AGENTS.md](../AGENTS.md)、[CLAUDE.md](../CLAUDE.md)、[BACKLOG.md](../BACKLOG.md)、[PROGRESS.md](../PROGRESS.md)
- 文档与代码索引：[开发文档/00_index/DOC_INDEX.md](../开发文档/00_index/DOC_INDEX.md)、[开发文档/00_index/CODE_INDEX.md](../开发文档/00_index/CODE_INDEX.md)
- 分层架构规范：[开发文档/04_refactoring/ARCHITECTURE_RULES.md](../开发文档/04_refactoring/ARCHITECTURE_RULES.md)
- 代码修复与验证准则：[开发文档/00_standards/conventions.md](../开发文档/00_standards/conventions.md)
- 核心 KPI 与校验实现：[src/domain/rules/kpi-calculator-enhanced.ts](../src/domain/rules/kpi-calculator-enhanced.ts)、[src/lib/validations/insurance-schema.ts](../src/lib/validations/insurance-schema.ts)
- 若引用的文档路径不存在或与代码不一致，以实际代码为准核实并指出差异。

## 核心规则
- **依赖方向**：`infrastructure / app -> application -> domain`。
  - Domain 层（`src/domain/`）保持纯逻辑，不导入 React、UI 组件或外部 API 客户端。
  - Application 层（`src/application/`）编排用例与端口接口，不直接依赖具体 UI 组件或基础设施实现。
  - KPI 数学计算集中在 `src/domain/rules/kpi-calculator-enhanced.ts`，不在组件或 Hook 中重复手写公式。
- **保护口径与安全**：`开发文档/03_technical_design/core_calculations.md` 与 `开发文档/03_technical_design/data_architecture.md` 仅在明确授权且附证据时追加，不改写已有定义；不输出或提交 `.env`、凭据及原始业务数据。
- **命名与可读性**：文件 `kebab-case.ts`、组件 `PascalCase.tsx`、函数 `camelCase()`；保持职责清晰与可维护，修复 lint 时不对仍在使用的变量加 `_` 前缀；注释与沟通使用中文。
- **治理与验证**：触达核心目录（`src/domain`、`src/application`、`src/app`）需在 `BACKLOG.md` 登记并同步对应 `INDEX.md`。提交前运行 `node scripts/check-governance.mjs`；修改 `src/` 代码时按适用范围运行 `pnpm lint && pnpm tsc --noEmit && pnpm build` 与 `pnpm test`，如实报告结果。
