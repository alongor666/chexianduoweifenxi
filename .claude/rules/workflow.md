# 工作流规则

按任务性质选择执行路径，用可观察的目标、边界和验收条件替代固定仪式。

## 按任务类型分流

### 1. 纯讨论与只读查询
- 直接基于仓库实际代码、文档和工具输出给出判断或可行方案。
- 不修改文件，不写入 `BACKLOG.md`/`PROGRESS.md`，不执行 git 写操作。

### 2. 范围明确、已获授权的低风险改动
- 直接在独立分支执行修改，不必强制走 `/plan` 或创建额外检查点文件。
- 完成后运行适用验证（至少包含 `node scripts/check-governance.mjs`，涉代码则运行对应 lint/tsc/build/test），如实回报结果。

### 3. 核心目录、跨模块或正式跟踪任务
- **登记**：先在 `BACKLOG.md` 登记并维护状态机（`PROPOSED → TRIAGED → IN_PROGRESS → DONE`）。
- **实现**：遵守分层架构（详见 `开发文档/04_refactoring/ARCHITECTURE_RULES.md`）与口径保护护栏；新增或调整入口时同步更新对应 `INDEX.md`、`DOC_INDEX.md` 或 `CODE_INDEX.md`。
- **验证**：运行适用检查（`node scripts/check-governance.mjs`、`pnpm lint && pnpm tsc --noEmit && pnpm build`、`pnpm test`；如改动 `开发文档/**` 同步检查 `pnpm docs:index`；如改动 `README.md`/`package.json` 检查 `node scripts/sync_readme.js --check`）。
- **收尾**：补齐 `BACKLOG.md` 的关联文档、关联代码（或 `N/A`）与验收证据，并在 `PROGRESS.md` 记录里程碑。

### 4. 未决问题与高风险边界
- 遇到未决业务口径、需求冲突、范围扩大，或需要执行主干合并/直推/强推、生产发布、外部写入、删除非本次创建资产时，先停下提供事实依据与选项，等待明确授权；暂停后的状态查询不自动恢复写入授权。

## Git 与分支约定

- 使用独立分支开发（推荐前缀：`feature/`、`fix/`、`refactor/`、`docs/`、`chore/`），禁止未经明确授权直接向 `main` 推送、合并或强推。
- 提交信息推荐 Conventional Commits（`feat:`、`fix:`、`refactor:`、`docs:`、`chore:`）。
- 提交前必须确认 `node scripts/check-governance.mjs` 通过，并如实说明未执行的检查及原因。

## 按需命令与技能入口

- 快捷命令定义在 `.claude/commands/`（如 `/plan`、`/verify`、`/code-review`、`/governance`、`/kpi`、`/weekly-report`、`/checkpoint`、`/learn`），仅在任务确有需要或用户显式调用时使用，不强制串联。
- 领域技能定义在 `.claude/skills/`，按任务按需读取。
- 若上述入口文件缺失或命令不可用，直接调用底层脚本（如 `node scripts/check-governance.mjs`、`pnpm test`）并报告入口缺口。
