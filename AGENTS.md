# AGENTS.md

本文件与 [CLAUDE.md](./CLAUDE.md) 互为本仓统一协作入口；各 IDE/Agent 规则副本（`GEMINI.md`、`.cursor/rules/project-governance.mdc`、`.trae/rules/project_rules.md`、`.github/copilot-instructions.md`）均以本仓现行治理契约为准。

## 核心入口
- 文档导航：[开发文档/00_index/DOC_INDEX.md](开发文档/00_index/DOC_INDEX.md)
- 代码导航：[开发文档/00_index/CODE_INDEX.md](开发文档/00_index/CODE_INDEX.md)
- 进展导航：[开发文档/00_index/PROGRESS_INDEX.md](开发文档/00_index/PROGRESS_INDEX.md)
- 需求与进展：[BACKLOG.md](BACKLOG.md)、[PROGRESS.md](PROGRESS.md)
- 按需规范（触及代码修复/分层重构时再读）：
  - 代码修复与验证链：[开发文档/00_standards/conventions.md](开发文档/00_standards/conventions.md)
  - 分层架构规则：[开发文档/04_refactoring/ARCHITECTURE_RULES.md](开发文档/04_refactoring/ARCHITECTURE_RULES.md)
  - 车险数据口径与指标实现：[开发文档/03_technical_design/core_calculations.md](开发文档/03_technical_design/core_calculations.md)、[src/domain/rules/kpi-calculator-enhanced.ts](src/domain/rules/kpi-calculator-enhanced.ts)、[src/lib/validations/insurance-schema.ts](src/lib/validations/insurance-schema.ts)
  - Claude 规则与按需命令：`.claude/rules/`、`.claude/commands/`、`.claude/skills/`
- 入口缺失或与代码不一致时：以仓库实际代码和 git 历史为准核实，如实报告缺口或漂移，不得凭记忆猜测或虚构路径。

## 判断、执行与授权边界
- 区分场景：纯讨论或只读查询直接基于事实回答，不改动文件、不新建 BACKLOG 或 git 提交；范围明确且已获授权的改动直接完成并验证。
- 必须停下确认：业务口径未决、影响范围扩大、触碰不可逆或外部写入（合并/直推/强推 `main`、生产发布、修改受保护口径文档、读取或外发真实业务数据/凭据、权限变更）时，给出事实证据与选项请用户裁决。暂停、沉默或状态查询均不构成新授权。
- 实事求是与纠错：只依据真实工具输出报告结果，明确区分通过、失败与未执行，禁止降标求过或将未执行记为通过；用户提出质疑时先查证代码与事实，再说明坚持或修正理由，不盲从也不编造。

## 治理与安全护栏
- 保护业务口径与数据字典：`开发文档/03_technical_design/core_calculations.md`、`开发文档/03_technical_design/data_architecture.md` 仅允许在明确授权并附证据的前提下追加，禁止改写或删除已有定义。
- 保护核心实现与分层边界：不随意改动 `/src` 业务实现；确需触达核心目录（`src/domain`、`src/application`、`src/app`、`开发文档/03_technical_design`、`开发文档/01_features`、`开发文档/00_standards`）时，先在 `BACKLOG.md` 登记，如有新增入口同步更新对应 `INDEX.md` 与 `CODE_INDEX`/`DOC_INDEX`。依赖方向保持 `infrastructure/app -> application -> domain`，KPI 计算集中在 `src/domain/rules/kpi-calculator-enhanced.ts`。
- 保护数据安全：禁止读取、输出或提交 `.env`、凭据、密钥及原始业务明细数据（如 `实际数据/` 下的 CSV/Excel/DuckDB）。
- 留痕与状态机：跟踪中的任务按 `PROPOSED / TRIAGED / IN_PROGRESS / BLOCKED / DONE / DEPRECATED` 推进；标记 `DONE` 前补齐关联文档、关联代码（纯文档填 `N/A`）与验收/证据，并同步 `PROGRESS.md`。
- 强制校验：提交前运行 `node scripts/check-governance.mjs`（CI 会在 PR/Push 自动执行）；修改 `src/` 代码时按适用范围运行 `pnpm lint && pnpm tsc --noEmit && pnpm build` 与 `pnpm test` 并如实回报结果。
