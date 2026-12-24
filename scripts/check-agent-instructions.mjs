#!/usr/bin/env node
/**
 * Agent 指令一致性与生效链校验脚本（零外部依赖）。
 * 检查多端协作入口、有效路径引用、钩子配置语法及护栏冲突。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ENTRY_FILES = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.trae/rules/project_rules.md',
  '.github/copilot-instructions.md',
  '.cursor/rules/project-governance.mdc',
];

export const ACTIVE_INSTRUCTION_FILES = [
  ...ENTRY_FILES,
  '.claude/rules/guardrails.md',
  '.claude/rules/workflow.md',
  '.claude/rules/data-handling.md',
  '.claude/prompt.md',
  '.claude/commands/checkpoint.md',
  '.claude/commands/code-review.md',
  '.claude/commands/governance.md',
  '.claude/commands/kpi.md',
  '.claude/commands/learn.md',
  '.claude/commands/plan.md',
  '.claude/commands/verify.md',
  '.claude/commands/weekly-report.md',
  '.claude/skills/kpi-calculator/SKILL.md',
  '.claude/skills/git-sync-checker/SKILL.md',
  '.claude/skills/doc-syncer/SKILL.md',
  '.claude/skills/doc-syncer/reference/reference.md',
  '.claude/skills/doc-syncer/reference/sync-rules.md',
  '.claude/skills/doc-syncer/reference/doc-registry.md',
  '.claude/skills/doc-syncer/reference/quality-check.md',
  '.claude/skills/data-validator/SKILL.md',
  '.claude/skills/data-analysis/SKILL.md',
];

const REQUIRED_GOVERNANCE_POINTERS = [
  'DOC_INDEX.md',
  'CODE_INDEX.md',
  'BACKLOG.md',
  'PROGRESS.md',
  'core_calculations.md',
  'data_architecture.md',
  'check-governance.mjs',
];

const STALE_REFERENCES = [
  'prisma/schema.prisma',
  'src/lib/schema/insurance.ts',
  'src/app/api/kpi/route.ts',
  'src/components/data-table.tsx',
  '开发文档/ARCHITECTURE_RULES.md',
  'src/domain/rules/kpi-calculator.ts',
  'src/lib/calculations/kpi-engine.ts',
  'src/lib/calculations/kpi-formulas.ts',
  'pnpm run validate-data',
];

function checkRelativeLinks(rootDir, relFile, content, errors) {
  const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;
  const baseDir = path.dirname(path.join(rootDir, relFile));
  let match;

  while ((match = linkRegex.exec(content)) !== null) {
    const rawTarget = match[1].trim();
    if (
      !rawTarget ||
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('#') ||
      rawTarget.startsWith('mailto:')
    ) {
      continue;
    }

    const cleanTarget = rawTarget.split('#')[0].split('?')[0];
    if (!cleanTarget) continue;

    const resolved = path.resolve(baseDir, cleanTarget);
    if (!fs.existsSync(resolved)) {
      errors.push(`断链引用：${relFile} -> ${rawTarget}`);
    }
  }
}

function checkHookConfig(rootDir, relFile, errors) {
  const fullPath = path.join(rootDir, relFile);
  if (!fs.existsSync(fullPath)) {
    errors.push(`缺失钩子配置：${relFile}`);
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    errors.push(`钩子配置 JSON 无效：${relFile} (${err.message})`);
    return null;
  }

  const hooks = parsed?.hooks;
  if (!hooks || typeof hooks !== 'object') {
    errors.push(`钩子配置缺少 hooks 字段：${relFile}`);
    return null;
  }

  for (const [eventName, entries] of Object.entries(hooks)) {
    if (!Array.isArray(entries)) {
      errors.push(`钩子事件 ${eventName} 应为数组：${relFile}`);
      continue;
    }
    for (const entry of entries) {
      const matcher = String(entry?.matcher ?? '');
      if (matcher.includes('tool ==') || matcher.includes('tool_input.')) {
        errors.push(`钩子 matcher 使用了无效表达式语法（应为工具名正则）：${relFile} [${eventName}] -> ${matcher}`);
      } else {
        try {
          new RegExp(matcher);
        } catch (err) {
          errors.push(`钩子 matcher 正则无效：${relFile} [${eventName}] -> ${matcher} (${err.message})`);
        }
      }

      const hookList = Array.isArray(entry?.hooks) ? entry.hooks : [];
      for (const h of hookList) {
        const cmd = String(h?.command || '');
        if (cmd.includes('scripts/claude-hook-guard.mjs')) {
          const scriptPath = path.join(rootDir, 'scripts/claude-hook-guard.mjs');
          if (!fs.existsSync(scriptPath)) {
            errors.push(`钩子引用脚本不存在：scripts/claude-hook-guard.mjs (${relFile})`);
          }
        }
      }
    }
  }

  return parsed;
}

export function validateAgentInstructions(rootDir = process.cwd()) {
  const errors = [];

  // 1. .cursor/rules 必须是目录，避免回退为无效普通文件
  const cursorRulesPath = path.join(rootDir, '.cursor/rules');
  if (!fs.existsSync(cursorRulesPath) || !fs.statSync(cursorRulesPath).isDirectory()) {
    errors.push('.cursor/rules 必须是目录并包含 .mdc 规则文件，不能为普通文件');
  }

  // 2. 所有多端入口必须存在、具备核心治理指向且无断链
  for (const relFile of ENTRY_FILES) {
    const fullPath = path.join(rootDir, relFile);
    if (!fs.existsSync(fullPath)) {
      errors.push(`缺失 Agent 入口文件：${relFile}`);
      continue;
    }
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const token of REQUIRED_GOVERNANCE_POINTERS) {
      if (!content.includes(token)) {
        errors.push(`入口漂移：${relFile} 缺少核心治理锚点 ${token}`);
      }
    }
    checkRelativeLinks(rootDir, relFile, content, errors);
  }

  // 3. 所有活跃指令文件中不得回流已知不存在的历史路径
  for (const relFile of ACTIVE_INSTRUCTION_FILES) {
    const fullPath = path.join(rootDir, relFile);
    if (!fs.existsSync(fullPath)) continue;
    const content = fs.readFileSync(fullPath, 'utf8');
    for (const stale of STALE_REFERENCES) {
      if (content.includes(stale)) {
        errors.push(`失效路径引用：${relFile} 仍包含不存在的路径或命令 "${stale}"`);
      }
    }
    if (/(?:^|[^/\w])PROJECT_STATUS\.md\b/.test(content) && !content.includes('开发文档/archive/PROJECT_STATUS.md')) {
      errors.push(`失效路径引用：${relFile} 引用了已归档的根目录 PROJECT_STATUS.md`);
    }
  }

  // 4. 校验 Claude Code 钩子配置与同步状态
  const settingsJson = checkHookConfig(rootDir, '.claude/settings.json', errors);
  const hooksJson = checkHookConfig(rootDir, '.claude/hooks/hooks.json', errors);
  if (settingsJson && hooksJson) {
    if (JSON.stringify(settingsJson.hooks) !== JSON.stringify(hooksJson.hooks)) {
      errors.push('.claude/settings.json 与 .claude/hooks/hooks.json 的 hooks 定义不一致');
    }
  }

  // 5. 校验护栏冲突（受保护口径文档不可无确认自动改写；技能不得建议直推 main）
  const syncRulesPath = path.join(rootDir, '.claude/skills/doc-syncer/reference/sync-rules.md');
  if (fs.existsSync(syncRulesPath)) {
    const syncRules = fs.readFileSync(syncRulesPath, 'utf8');
    const autoSyncBlocks = [...syncRules.matchAll(/auto_sync:[\s\S]*?```/g)].map((m) => m[0]);
    const hasConflict = autoSyncBlocks.some(
      (block) =>
        (block.includes('data_architecture.md') || block.includes('core_calculations.md')) &&
        block.includes('approval: false')
    );
    if (hasConflict) {
      errors.push('护栏冲突：.claude/skills/doc-syncer/reference/sync-rules.md 允许无确认自动改写受保护业务文档');
    }
  }

  const dataAnalysisSkill = path.join(rootDir, '.claude/skills/data-analysis/SKILL.md');
  if (fs.existsSync(dataAnalysisSkill)) {
    const content = fs.readFileSync(dataAnalysisSkill, 'utf8');
    if (content.includes('./push.sh')) {
      errors.push('安全冲突：.claude/skills/data-analysis/SKILL.md 仍推荐使用直推 main 的 ./push.sh');
    }
  }

  const gitSyncSkill = path.join(rootDir, '.claude/skills/git-sync-checker/SKILL.md');
  if (fs.existsSync(gitSyncSkill)) {
    const content = fs.readFileSync(gitSyncSkill, 'utf8');
    if (/```bash[\s\S]*?git push origin main[\s\S]*?```/.test(content)) {
      errors.push('安全冲突：.claude/skills/git-sync-checker/SKILL.md 的示例命令仍建议直接 git push origin main');
    }
  }

  return errors;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const errs = validateAgentInstructions(process.cwd());
  if (errs.length > 0) {
    console.error('Agent 指令一致性检查失败：');
    errs.forEach((err) => console.error(`- ${err}`));
    process.exit(1);
  }
  console.log('Agent 指令一致性检查通过：多端入口、路径引用、钩子配置与护栏均一致。');
}
