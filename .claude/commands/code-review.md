---
description: 对未提交或指定范围的变更进行基于证据的安全、护栏与质量审查
---

# 代码审查命令 (/code-review)

对未提交更改或指定文件执行以事实和风险为导向的审查，不以机械行数或格式仪式替代真实缺陷分析。

## 用法
- `/code-review`：审查当前工作区全部未提交改动（`git diff HEAD`）
- `/code-review staged`：仅审查已暂存改动（`git diff --cached`）
- `/code-review <file>`：审查指定文件

## 重点审查维度

### 1. 严重：安全与数据红线
- 硬编码凭据、API 密钥、令牌或 `.env` 泄漏
- 原始业务明细数据进入仓库或日志输出
- 注入（SQL/命令/路径遍历）、XSS、缺失输入校验或扩大危险权限

### 2. 严重：项目护栏与口径一致性
- 是否未经明确授权修改 `开发文档/03_technical_design/core_calculations.md` 或 `data_architecture.md` 既有定义
- 触达 `src/domain/`、`src/application/`、`src/app/` 的实质性变更是否在 `BACKLOG.md` 登记、是否同步对应 `INDEX.md`
- 是否破坏分层依赖（`infrastructure/app -> application -> domain`）或在组件/Hook 中重复实现 KPI 数学计算（应集中在 `src/domain/rules/kpi-calculator-enhanced.ts`）

### 3. 高：正确性与可维护性
- 边界条件、空值/除零处理、错误处理是否静默吞异常
- 是否存在规避式 lint 修复（给仍在使用的变量加 `_` 前缀）
- 是否职责混杂、存在明显重复或与改动风险不匹配的测试缺失
- 应用运行时代码是否遗留调试 `console.log`（CLI 脚本正常输出除外）

## 汇报要求
- 按严重度（严重 / 高 / 中）列出真实发现，每条必须附带具体 `file:line`、实际影响与修复建议。
- 明确说明已检查范围与未验证项（例如未跑测试或未看运行时行为）；发现严重级安全或护栏违规时明确标出阻断提交。
