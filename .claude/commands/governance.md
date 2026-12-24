---
description: 运行项目治理校验脚本并核对脚本未覆盖的护栏项
---

# 治理检查命令 (/governance)

运行仓库治理校验脚本，并补充核对脚本未自动覆盖的 git 变更护栏。

## 实际执行命令

```bash
node scripts/check-governance.mjs
```

> 说明：`scripts/check-governance.mjs` 当前不接受 `--fix`、`--verbose` 或 `--report` 等参数；运行结果以终端实际退出码和输出为准。

## 自动校验覆盖范围（由脚本执行）
1. 必备治理文件存在：`CLAUDE.md`、`AGENTS.md`、`BACKLOG.md`、`PROGRESS.md`
2. 导航索引存在：`开发文档/00_index/DOC_INDEX.md`、`CODE_INDEX.md`、`PROGRESS_INDEX.md`
3. 核心目录（`src/domain`、`src/application`、`src/app`、`开发文档/03_technical_design`、`开发文档/01_features`、`开发文档/00_standards`）具备 `INDEX.md` 或已在索引登记
4. `BACKLOG.md` 中状态为 `DONE` 的记录具备关联文档、关联代码（或 `N/A`）与验收/证据
5. Agent 指令一致性检查（如脚本已集成 `scripts/check-agent-instructions.mjs`）

## 需结合 git diff 人工/命令复核的项（脚本不检查 diff 语义）
- `git diff -- 开发文档/03_technical_design/core_calculations.md 开发文档/03_technical_design/data_architecture.md`：确认未擅自改写既有业务口径
- 若修改了 `src/domain/`、`src/application/` 或 `src/app/`：确认已在 `BACKLOG.md` 登记，新增入口已同步到对应 `INDEX.md`
- 若修改了 `开发文档/**`：按需运行 `pnpm docs:index` 校验 `开发文档/KNOWLEDGE_INDEX.md` 同步状态

## CI 集成与参考
- CI 工作流：`.github/workflows/governance-check.yml`（PR/Push 自动执行 `node scripts/check-governance.mjs`）
- 治理入口：`AGENTS.md`、`CLAUDE.md`、`scripts/check-governance.mjs`
