# 参考资料与规则

> **作用**: doc-syncer skill 的核心参考资料,包含变更映射表和项目特定注意事项

**版本**: 2.3.0 (与 doc-syncer skill 同步)
**最后更新**: 2026-12-24
**状态**: ✅ 活跃使用
**关联文档**:

- [SKILL.md](../SKILL.md) - 文档同步智能助手主文档
- [sync-rules.md](./sync-rules.md) - 详细的同步规则
- [doc-registry.md](./doc-registry.md) - 文档注册表

---

## 变更影响范围映射表

根据代码变更类型，确定需要更新的文档：

| 变更类型         | 相关文档                                                   |
| ---------------- | ---------------------------------------------------------- |
| CSV 数据结构变更 | `开发文档/03_technical_design/data_architecture.md`        |
| KPI 计算逻辑变更 | `开发文档/03_technical_design/core_calculations.md`        |
| 新增/修改功能    | `开发文档/01_features/FXXX_功能名/` 对应功能文档           |
| 技术栈更新       | `开发文档/03_technical_design/tech_stack.md`               |
| 架构调整         | `开发文档/03_technical_design/architecture_refactoring.md` |
| 维度字典更新     | `开发文档/03_technical_design/dimensions_dictionary.md`    |
| 重大决策         | `开发文档/02_decisions/` 对应决策文档                      |
| 阶段性总结       | `开发文档/03_technical_design/PHASE*_COMPLETION_REPORT.md` |

## 项目特定注意事项

### 文档目录结构

```
开发文档/
├── 00_index/                   # 文档、代码与进展导航索引
├── 00_standards/               # 协作约定（conventions.md）与元数据模板
├── 01_features/                # 功能文档（F001-F016）
│   ├── F001_data_import/
│   ├── F002_kpi_dashboard/
│   └── ...
├── 02_decisions/               # 重大决策记录（ADR）
├── 03_technical_design/        # 技术设计文档
│   ├── data_architecture.md    # 26字段CSV数据结构（受保护，仅可授权追加）
│   ├── core_calculations.md    # 16个KPI计算公式（受保护，仅可授权追加）
│   ├── tech_stack.md           # 技术栈
│   ├── dimensions_dictionary.md # 维度字典
│   └── architecture_refactoring.md
├── logs/                       # 开发记录表（开发记录表.md）
├── archive/                    # 历史归档文档
├── KNOWLEDGE_INDEX.md          # 自动生成的知识库索引
└── README.md                   # 总览文档
```

### 核心原则

1. **遵循 CLAUDE.md / AGENTS.md 现行治理护栏**
   - `core_calculations.md` 与 `data_architecture.md` 仅可在明确授权且附证据时追加，禁止改写已有定义
   - 触达核心目录时先在 `BACKLOG.md` 登记并同步对应 `INDEX.md`，完成后留痕 `PROGRESS.md`
   - 提交前运行 `node scripts/check-governance.mjs`；改动 `开发文档/**` 时运行 `pnpm docs:index`
   - 优先修改而非新建，保持中文沟通与代码注释一致

2. **数据架构优先**
   - CSV 数据结构（26字段）是唯一真实来源
   - 不存在 Prisma 或数据库层
   - 使用 LocalStorage 持久化

3. **KPI 计算核心**
   - 所有 KPI 计算逻辑必须与 `core_calculations.md` 一致
   - 16个KPI采用4x4网格布局
   - 支持50周工作制

4. **功能文档编号**
   - 使用 FXXX 格式（F001, F002, ...）
   - 每个功能独立目录
   - 包含 README.md 和测试记录

5. **版本标注**
   - 技术文档需标注版本号和状态
   - 状态标识: ✅ 现行标准 / 📝 草稿 / 🗄️ 已归档
   - 更新历史必须记录
