---
description: 按实际改动范围运行本仓适用验证命令并如实报告结果
---

# 验证命令 (/verify)

按本次改动实际影响面执行对应的仓库检查，只依据真实终端输出报告结论。

## 本仓实际验证命令

1. **治理与指令一致性（每次改动必跑）**
   ```bash
   node scripts/check-governance.mjs
   ```
2. **代码静态与构建检查（触及 `src/` 或构建配置时运行）**
   ```bash
   pnpm lint && pnpm tsc --noEmit && pnpm build
   ```
   （等价于 `pnpm validate`）
3. **单元测试（触及逻辑、脚本或测试时运行）**
   ```bash
   pnpm test
   # 纯指令/治理改动时可运行零依赖隔离测试：
   node scripts/test-agent-instructions.mjs
   ```
4. **文档与 README 同步（按改动范围按需运行）**
   - 改动 `开发文档/**`：`python3 scripts/generate_docs_index.py 开发文档` 后核对 `git diff -- 开发文档/KNOWLEDGE_INDEX.md`
   - 改动 `README.md` / `package.json` / `scripts/sync_readme.js`：`node scripts/sync_readme.js --check`
5. **工作区状态复核**
   ```bash
   git status -sb
   ```

## 参数约定
- `/verify quick`：仅运行治理检查与 `git status -sb`
- `/verify full`（默认）：按本次实际改动范围运行上述适用检查
- `/verify pre-commit` / `/verify pre-pr`：提交或开 PR 前的适用全量校验

## 报告底线
- 必须列出实际执行的命令、退出状态与关键结果。
- 明确区分 **已通过 / 失败 / 未执行（及原因，如当前工作树未安装 `node_modules`）**；禁止将未执行记为通过，或在失败后声称就绪。
