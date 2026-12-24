#!/usr/bin/env node
/**
 * Claude Code 非阻断护栏提示脚本（仅向 stderr 输出高信号提醒，stdout 保持为空，退出码恒为 0）。
 * 用法：node scripts/claude-hook-guard.mjs <pre-tool-use|post-tool-use>
 */

import fs from 'node:fs';

const mode = process.argv[2] || 'pre-tool-use';

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function normalizePath(filePath) {
  return String(filePath || '').replace(/\\/g, '/');
}

function handlePreToolUse(payload) {
  const toolName = String(payload?.tool_name || payload?.tool || '');
  const input = payload?.tool_input || {};

  if (toolName === 'Bash') {
    const command = String(input.command || '');
    if (/\bgit\s+push\b/.test(command)) {
      console.error('[Hook] 推送前提醒：请先确认已运行 node scripts/check-governance.mjs，且未未经授权直推或强推 main。');
    }
    return;
  }

  if (toolName === 'Edit' || toolName === 'Write' || toolName === 'MultiEdit') {
    const filePath = normalizePath(input.file_path || input.path || '');
    if (/(?:^|\/)(core_calculations|data_architecture)\.md$/.test(filePath)) {
      console.error('[Hook] 警告：正在触达受保护的核心业务口径文档。');
      console.error('[Hook] 依据 CLAUDE.md/AGENTS.md，此类文档仅允许在明确授权并附证据时追加，禁止改写已有定义。');
      return;
    }
    if (/(?:^|\/)src\/(domain|application|app)\//.test(filePath)) {
      console.error('[Hook] 提醒：正在修改核心目录（src/domain|application|app）。');
      console.error('[Hook] 请确认已在 BACKLOG.md 登记，新增或调整入口时同步更新对应 INDEX.md。');
    }
  }
}

function handlePostToolUse(payload) {
  const toolName = String(payload?.tool_name || payload?.tool || '');
  const input = payload?.tool_input || {};

  if (toolName === 'Bash') {
    const command = String(input.command || '');
    if (/\bgh\s+pr\s+create\b/.test(command)) {
      const output = String(
        payload?.tool_output?.output ??
        payload?.tool_response?.stdout ??
        payload?.tool_response ??
        ''
      );
      const match = output.match(/https:\/\/github\.com\/[^/\s]+\/[^/\s]+\/pull\/\d+/);
      if (match) {
        console.error(`[Hook] PR 已创建: ${match[0]}`);
      }
    }
  }
}

function main() {
  const raw = readStdin().trim();
  if (!raw) return;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return;
  }

  if (mode === 'post-tool-use') {
    handlePostToolUse(payload);
  } else {
    handlePreToolUse(payload);
  }
}

main();
