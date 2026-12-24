---
description: 按需查看当前 Git 基准快照与变更对比，不自动改写历史或生成未跟踪日志
---

# 检查点命令 (/checkpoint)

仅在用户明确需要记录阶段对照或核对阶段 diff 时使用，直接复用标准 Git 引用，不强制写入未跟踪日志文件，也不自动执行 `git stash` 或提交。

## 常用只读对照
- 记录当前基准 SHA：
  ```bash
  git rev-parse --short HEAD
  ```
- 对比当前工作区与指定提交/分支的变更摘要：
  ```bash
  git diff --stat <base-sha>
  git status -sb
  ```
- 配合治理校验确认阶段状态：
  ```bash
  node scripts/check-governance.mjs
  ```

## 边界说明
- 如确需创建阶段提交或轻量标签，应先确认目标分支与提交授权，禁止在未授权时自动创建 `git stash`、修改提交历史或往仓库写入 `.claude/checkpoints.log` 等未跟踪文件。
