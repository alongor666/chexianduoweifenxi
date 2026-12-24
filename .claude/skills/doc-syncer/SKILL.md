---
name: doc-syncer
description: 代码变更后同步维护开发文档，支持功能卡片、技术设计与决策记录的增量对齐，同时严格遵守受保护业务口径文档的授权与证据红线。当用户明确要求同步/更新开发文档，或代码结构、接口与功能发生实质性变更需要对齐文档时使用。
version: 2.3.0
allowed-tools: Read, Edit, Write, Grep, Glob
---

# 文档同步助手 V2.3

依据“代码为事实基准 + 保护核心业务口径”原则，在代码发生实质变更或用户明确要求同步文档时，精准更新对应开发文档并验证一致性。

## 核心红线（必须先于同步规则生效）

1. **受保护业务口径文档禁止自动改写**：`开发文档/03_technical_design/core_calculations.md` 与 `开发文档/03_technical_design/data_architecture.md` 仅允许在**明确授权且附证据**的前提下追加，禁止无确认自动修改既有公式或字段含义。
2. **代码优先，拒绝臆测**：只根据已读取的实际代码更新文档，不根据过时映射表或记忆补写实现细节。
3. **修改优于新建，局部优于全局**：优先精准更新已有文档，避免制造孤立或重复文档；历史内容归档至 `开发文档/archive/`，不随意修改功能编号（如 `F001`）。

## 工作流程

### 1. 识别受影响文档
- 读取本次实际代码变更范围（或用户指定的变更点）。
- 参考 [`reference/sync-rules.md`](./reference/sync-rules.md) 与 [`reference/doc-registry.md`](./reference/doc-registry.md) 定位候选文档，并核实对应代码与文档路径真实存在；若映射表中的路径已过时，以实际仓库路径为准并指出漂移。
- 若变更涉及受保护核心业务文档或超出当前授权范围，先列出拟改范围与依据请用户确认；普通功能卡片或明确授权的文档同步可直接执行。

### 2. 最小化读取上下文
- 只读取待更新文档的相关章节及对应源码片段，避免整库无关扫描。

### 3. 精准执行更新
- 使用中文编写与注释，代码示例与真实代码保持一致，保持现有 Markdown 结构与有效相对链接。
- 涉及核心文档目录新增入口时，按 `CLAUDE.md` / `AGENTS.md` 同步对应 `INDEX.md` 及 `开发文档/00_index/DOC_INDEX.md`。

### 4. 验证与收尾
- 核对内部链接有效、术语与代码一致（参考 [`reference/quality-check.md`](./reference/quality-check.md)）。
- 涉及 `开发文档/**` 改动时运行 `pnpm docs:index`（或 `python3 scripts/generate_docs_index.py 开发文档`）保持 `开发文档/KNOWLEDGE_INDEX.md` 最新，并运行 `node scripts/check-governance.mjs` 验证治理合规。

## 参考资料
- [同步规则](./reference/sync-rules.md)
- [文档注册表](./reference/doc-registry.md)
- [质量检查清单](./reference/quality-check.md)
- [文档模板](./reference/templates.md)
- [项目参考手册](./reference/reference.md)
- [项目协作总入口](../../../CLAUDE.md)
