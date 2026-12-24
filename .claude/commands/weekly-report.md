---
description: 生成麦肯锡风格的车险周报董事会PPT
---

# 周报生成命令 (/weekly-report)

从周度车险数据生成麦肯锡风格的董事会汇报 PPT。

## 用法

```
/weekly-report [文件路径] [选项]
```

## 参数

- `文件路径` - Excel/CSV 数据文件路径（使用本地或合成测试路径；严禁将真实业务明细提交到仓库）
- `--week=N` - 指定周次（可选，默认从文件名提取）
- `--compare` - 启用周环比分析（需要上周数据）
- `--output=路径` - 指定本地输出路径（默认写入当前工作区指定输出目录，不假定容器路径 `/mnt/user-data/outputs/` 存在）

## 生成的 PPT 结构（7 页核心版）

1. **封面** - 标题、日期范围、汇报人
2. **执行摘要** - 核心指标 + 3 个关键发现/风险
3. **保费分析** - 收入趋势、业务结构、同比变化
4. **盈利能力分析** - 综合成本率分解、分客群成本率
5. **新能源业务聚焦** - NEV 渗透率、与传统车对比
6. **风险管理** - 出险频率热力图、高风险业务清单
7. **行动项** - 基于数据生成的建议

> 如需 12-13 页完整分机构/分客群四象限版周报，可按需使用 `.claude/skills/insurance-weekly-report/SKILL.md`。

## 设计原则与配置

- 结论先行标题、极简留白、左对齐结构
- 主色深红 `#a02724`，警告亮红 `#c00000`
- 阈值配置：`.claude/skills/weekly-kpi-report/config.json`

## 关联技能与参考

- 7 页核心版技能：`.claude/skills/weekly-kpi-report/SKILL.md`
- 风格与配置参考：`.claude/skills/weekly-kpi-report/references/mckinsey-style-guide.md`、`.claude/skills/weekly-kpi-report/references/config-guide.md`
- 指标口径事实源：`开发文档/03_technical_design/core_calculations.md`
