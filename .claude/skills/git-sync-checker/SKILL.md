---
name: git-sync-checker
description: 只读检查本地仓库与 GitHub 远端的同步状态，识别未提交更改、领先/落后提交与分叉冲突，并给出符合独立分支与 PR 规范的安全操作建议。当需要核对 git 同步状态、排查分支分叉或在多机切换前确认仓库状态时使用。
allowed-tools: Bash, Read, Grep
---

# Git 同步状态检查器

只读检查本地工作树、当前分支与远端仓库的同步状态，识别未提交改动、未推送提交、远端新增提交和潜在冲突，并给出可逆、合规的操作建议。

## 核心原则

- **只读诊断优先**：仅执行只读 git 查询（如 `git status`、`git branch -vv`、`git fetch`、`git log`、`git diff`），不擅自执行提交、推送、合并、rebase 或 stash。
- **保护主分支红线**：严禁建议或执行未经明确授权的 `git push origin main`、直接向 `main` 强推（`--force` / `--force-with-lease`）或盲目 `git add .` 提交敏感/未审查文件。
- **按真实状态判断**：依据实际分支、工作树与远端提交对比结果给出建议，不按固定话术猜测意图。

## 检查步骤

### 1. 检查本地分支与工作区

```bash
git status -sb
git branch -vv
git remote -v
```

确认：当前所在工作树、分支名称、是否存在未暂存/未提交/未跟踪文件，以及目标远端是否正确。

### 2. 对比远端状态（只获取，不合并）

```bash
git fetch origin
git log --oneline origin/main..HEAD
git log --oneline HEAD..origin/main
```

识别：本地领先、远端领先、已同步或分叉（diverged）。

### 3. 检查潜在冲突面（存在分叉或远端更新时）

```bash
BASE=$(git merge-base HEAD origin/main)
git diff --name-only "$BASE"..HEAD
git diff --name-only "$BASE"..origin/main
```

列出双方共同触及的文件路径，提前暴露潜在合并冲突。

## 安全操作建议边界

- **有未提交改动**：先核对 `git diff` 与 `git status`，按实际改动范围精准 `git add <files>`，切勿盲目 `git add .` 带入 `.env`、凭据或原始业务数据。
- **开发改动推送**：在独立开发分支推送并发起可评审 PR（例如 `git push -u origin <feature-branch>`），推送前运行 `node scripts/check-governance.mjs`；合并至 `main` 须先获明确授权。
- **拉取远端更新**：仅在工作区干净或明确处理未提交变更后同步远端（`git pull --ff-only` 或在独立分支按需 rebase/merge）。
- **分支分叉**：先保留当前 SHA 或备份分支（`git branch backup-<date>`），向用户说明本地与远端提交差异和冲突文件，由用户确认采用 merge 或 rebase；禁止未经授权改写共享分支历史。

## 输出要点

1. 当前工作树路径、分支名、HEAD SHA 与远端 URL
2. 工作区未提交/未跟踪文件摘要
3. 与 `origin/main`（及上游跟踪分支）的领先/落后提交清单与潜在冲突文件
4. 明确、可逆的下一步建议及验证命令（明确标出需要用户授权的推送/合并动作）
