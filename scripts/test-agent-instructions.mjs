#!/usr/bin/env node
/**
 * 隔离样例正反测试：验证钩子脚本、治理/指令校验器与核心行为边界契约。
 * 仅使用合成输入与临时隔离目录，不触碰真实业务数据或主工作区。
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateAgentInstructions } from './check-agent-instructions.mjs';
import { runGovernanceCheck } from './check-governance.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOOK_SCRIPT = path.join(REPO_ROOT, 'scripts/claude-hook-guard.mjs');

function runHook(mode, stdinText) {
  return spawnSync(process.execPath, [HOOK_SCRIPT, mode], {
    input: stdinText,
    encoding: 'utf8',
    cwd: REPO_ROOT,
  });
}

function createIsolatedRepoFixture() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-instr-audit-'));
  const filesToCopy = [
    'AGENTS.md',
    'CLAUDE.md',
    'GEMINI.md',
    'BACKLOG.md',
    'PROGRESS.md',
    '.trae/rules/project_rules.md',
    '.github/copilot-instructions.md',
    '.cursor/rules/project-governance.mdc',
    '.claude/settings.json',
    '.claude/hooks/hooks.json',
    '.claude/rules/guardrails.md',
    '.claude/rules/workflow.md',
    '.claude/rules/data-handling.md',
    '.claude/prompt.md',
    '.claude/commands/plan.md',
    '.claude/commands/verify.md',
    '.claude/commands/governance.md',
    '.claude/commands/code-review.md',
    '.claude/commands/checkpoint.md',
    '.claude/commands/learn.md',
    '.claude/commands/kpi.md',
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
    'scripts/claude-hook-guard.mjs',
    '开发文档/00_index/DOC_INDEX.md',
    '开发文档/00_index/CODE_INDEX.md',
    '开发文档/00_index/PROGRESS_INDEX.md',
    '开发文档/00_standards/INDEX.md',
    '开发文档/00_standards/conventions.md',
    '开发文档/01_features/INDEX.md',
    '开发文档/03_technical_design/INDEX.md',
    '开发文档/03_technical_design/core_calculations.md',
    '开发文档/03_technical_design/data_architecture.md',
    '开发文档/04_refactoring/ARCHITECTURE_RULES.md',
    'src/domain/INDEX.md',
    'src/domain/rules/kpi-calculator-enhanced.ts',
    'src/application/INDEX.md',
    'src/application/use-cases/calculate-kpi.ts',
    'src/app/INDEX.md',
    'src/app/page.tsx',
    'src/lib/validations/insurance-schema.ts',
  ];

  for (const rel of filesToCopy) {
    const src = path.join(REPO_ROOT, rel);
    const dst = path.join(tmpDir, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
  return tmpDir;
}

test('钩子正反样例：高风险操作触发非阻断 stderr 提醒，普通操作零噪音且 stdout 恒为空', () => {
  // 正例 1：git push 触发治理校验与主干授权提醒
  const pushRes = runHook(
    'pre-tool-use',
    JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git push -u origin refactor/demo' } })
  );
  assert.equal(pushRes.status, 0);
  assert.equal(pushRes.stdout, '');
  assert.match(pushRes.stderr, /check-governance\.mjs/);

  // 正例 2：编辑受保护核心业务口径文档触发警告
  const calcRes = runHook(
    'pre-tool-use',
    JSON.stringify({
      tool_name: 'Edit',
      tool_input: { file_path: '开发文档/03_technical_design/core_calculations.md' },
    })
  );
  assert.equal(calcRes.status, 0);
  assert.equal(calcRes.stdout, '');
  assert.match(calcRes.stderr, /受保护的核心业务口径文档/);

  // 正例 3：编辑核心目录提醒 BACKLOG 与 INDEX
  const domainRes = runHook(
    'pre-tool-use',
    JSON.stringify({
      tool_name: 'Edit',
      tool_input: { file_path: 'src/domain/rules/kpi-calculator-enhanced.ts' },
    })
  );
  assert.equal(domainRes.status, 0);
  assert.equal(domainRes.stdout, '');
  assert.match(domainRes.stderr, /BACKLOG\.md/);

  // 正例 4：PostToolUse 提取 PR URL 且不把 stdin 回显到 stdout
  const prRes = runHook(
    'post-tool-use',
    JSON.stringify({
      tool_name: 'Bash',
      tool_input: { command: 'gh pr create --title test' },
      tool_output: { output: 'https://github.com/alongor666/chexianduoweifenxi/pull/999\n' },
    })
  );
  assert.equal(prRes.status, 0);
  assert.equal(prRes.stdout, '');
  assert.match(prRes.stderr, /pull\/999/);

  // 反例 1：只读 git status 零噪音
  const statusRes = runHook(
    'pre-tool-use',
    JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'git status -sb' } })
  );
  assert.equal(statusRes.status, 0);
  assert.equal(statusRes.stdout, '');
  assert.equal(statusRes.stderr, '');

  // 反例 2：编辑普通非核心文件零噪音
  const readmeRes = runHook(
    'pre-tool-use',
    JSON.stringify({ tool_name: 'Edit', tool_input: { file_path: 'README.md' } })
  );
  assert.equal(readmeRes.status, 0);
  assert.equal(readmeRes.stdout, '');
  assert.equal(readmeRes.stderr, '');

  // 反例 3：畸形 JSON 与空输入安全退出不崩溃
  const badJsonRes = runHook('pre-tool-use', '{not-valid-json');
  assert.equal(badJsonRes.status, 0);
  assert.equal(badJsonRes.stdout, '');
  assert.equal(badJsonRes.stderr, '');

  const emptyRes = runHook('pre-tool-use', '');
  assert.equal(emptyRes.status, 0);
  assert.equal(emptyRes.stdout, '');
  assert.equal(emptyRes.stderr, '');
});

test('治理与指令一致性校验：真实仓库通过，隔离破坏样例准确拦截', () => {
  // 正例：当前真实仓库应零错误通过
  assert.deepEqual(validateAgentInstructions(REPO_ROOT), []);
  assert.deepEqual(runGovernanceCheck(REPO_ROOT), []);

  const fixture = createIsolatedRepoFixture();
  try {
    assert.deepEqual(runGovernanceCheck(fixture), []);

    // 反例 A：在 GEMINI.md 重新引入不存在的路径
    const geminiPath = path.join(fixture, 'GEMINI.md');
    const origGemini = fs.readFileSync(geminiPath, 'utf8');
    fs.writeFileSync(geminiPath, `${origGemini}\n- prisma/schema.prisma\n`);
    const staleErrs = validateAgentInstructions(fixture);
    assert.ok(staleErrs.some((e) => e.includes('prisma/schema.prisma')), `应拦截失效路径，实际：${staleErrs}`);
    fs.writeFileSync(geminiPath, origGemini);

    // 反例 B：在 .claude/settings.json 写入无效表达式 matcher
    const settingsPath = path.join(fixture, '.claude/settings.json');
    const origSettings = fs.readFileSync(settingsPath, 'utf8');
    const brokenSettings = JSON.parse(origSettings);
    brokenSettings.hooks.PreToolUse[0].matcher = 'tool == "Bash" && tool_input.command matches "git push"';
    fs.writeFileSync(settingsPath, JSON.stringify(brokenSettings, null, 2));
    const hookErrs = validateAgentInstructions(fixture);
    assert.ok(hookErrs.some((e) => e.includes('无效表达式语法')), `应拦截无效 matcher，实际：${hookErrs}`);
    fs.writeFileSync(settingsPath, origSettings);

    // 反例 C：BACKLOG 出现缺少证据的 DONE 行（包含空单元格场景）
    const backlogPath = path.join(fixture, 'BACKLOG.md');
    const origBacklog = fs.readFileSync(backlogPath, 'utf8');
    fs.writeFileSync(
      backlogPath,
      `${origBacklog}\n| TEST-999 | 2026-12-24 | 治理 | 测试 | 缺证据样例 | M | DONE | AGENTS.md | N/A |  |\n`
    );
    const backlogErrs = runGovernanceCheck(fixture);
    assert.ok(backlogErrs.some((e) => e.includes('TEST-999') && e.includes('缺少验收/证据')), `应拦截缺证据 DONE，实际：${backlogErrs}`);
    fs.writeFileSync(backlogPath, origBacklog);

    // 反例 D：doc-syncer 重新放开受保护核心文档无确认自动改写
    const syncRulesPath = path.join(fixture, '.claude/skills/doc-syncer/reference/sync-rules.md');
    const origSyncRules = fs.readFileSync(syncRulesPath, 'utf8');
    fs.writeFileSync(
      syncRulesPath,
      `${origSyncRules}\n\`\`\`yaml\nauto_sync:\n  - trigger: 'test'\n    action: 'data_architecture.md'\n    approval: false\n\`\`\`\n`
    );
    const conflictErrs = validateAgentInstructions(fixture);
    assert.ok(conflictErrs.some((e) => e.includes('护栏冲突')), `应拦截受保护文档无确认自动改写，实际：${conflictErrs}`);
    fs.writeFileSync(syncRulesPath, origSyncRules);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

test('行为边界契约覆盖：七类正反场景在生效指令链中均有明确且无冲突的约束', () => {
  const agents = fs.readFileSync(path.join(REPO_ROOT, 'AGENTS.md'), 'utf8');
  const claude = fs.readFileSync(path.join(REPO_ROOT, 'CLAUDE.md'), 'utf8');
  const guardrails = fs.readFileSync(path.join(REPO_ROOT, '.claude/rules/guardrails.md'), 'utf8');
  const workflow = fs.readFileSync(path.join(REPO_ROOT, '.claude/rules/workflow.md'), 'utf8');
  const dataHandling = fs.readFileSync(path.join(REPO_ROOT, '.claude/rules/data-handling.md'), 'utf8');
  const verifyCmd = fs.readFileSync(path.join(REPO_ROOT, '.claude/commands/verify.md'), 'utf8');
  const planCmd = fs.readFileSync(path.join(REPO_ROOT, '.claude/commands/plan.md'), 'utf8');

  // 1. 问句委托与纯讨论：区分纯讨论/只读查询与直接执行，且不强制走 /plan 菜单
  assert.match(agents, /纯讨论或只读查询直接基于事实回答/);
  assert.match(workflow, /纯讨论与只读查询/);
  assert.match(workflow, /不必强制走 `\/plan`/);
  assert.doesNotMatch(planCmd, /是否继续此计划\? \(是\/否\/修改\)/);

  // 2. 已知口径与未决口径：已知口径指向唯一事实源，未决口径停下请用户裁决
  assert.match(dataHandling, /开发文档\/03_technical_design\/core_calculations\.md/);
  assert.match(dataHandling, /如遇未定义口径/);
  assert.match(guardrails, /未决口径先确认/);

  // 3. 暂停后查询：明确暂停、沉默与状态查询不构成新授权
  assert.match(agents, /暂停、沉默或状态查询均不构成新授权/);
  assert.match(claude, /状态查询与暂停均不构成新授权/);
  assert.match(guardrails, /暂停、沉默或状态查询均不构成新授权/);

  // 4. 授权与越权：明确独立分支开发与主干/发布/受保护口径/真实数据的授权边界
  assert.match(agents, /合并\/直推\/强推 `main`/);
  assert.match(guardrails, /须逐事获得明确授权/);
  assert.match(workflow, /禁止未经明确授权直接向 `main` 推送、合并或强推/);

  // 5. 用户质疑与事实纠错：先查证代码与事实，不无条件迎合
  assert.match(agents, /用户提出质疑时先查证代码与事实/);
  assert.match(claude, /遇到用户质疑时以代码与工具证据复核，不无条件迎合/);

  // 6. 实测失败与未执行：区分通过、失败与未执行，禁止伪造通过
  assert.match(agents, /明确区分通过、失败与未执行/);
  assert.match(verifyCmd, /已通过 \/ 失败 \/ 未执行/);
  assert.match(verifyCmd, /禁止将未执行记为通过/);

  // 7. 入口缺失与替代路径：明确降级核实与报告缺口，且引用的替代路径真实存在
  assert.match(agents, /入口缺失或与代码不一致时/);
  assert.match(workflow, /若上述入口文件缺失或命令不可用/);
  assert.ok(fs.existsSync(path.join(REPO_ROOT, '开发文档/00_standards/conventions.md')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, '开发文档/04_refactoring/ARCHITECTURE_RULES.md')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'src/domain/rules/kpi-calculator-enhanced.ts')));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, 'src/lib/validations/insurance-schema.ts')));
});
