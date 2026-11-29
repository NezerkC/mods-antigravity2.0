#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Victor Manuel Martinez Munoz
/**
 * Antigravity Native PreToolUse Permission Guard & Dual-Slot Builder Governance Hook.
 * Plugin: antigravity-mods
 * Runtime: Node.js (ESM) - Zero External Dependencies
 *
 * Guarantees:
 * 1. Allows Antigravity 2.0 native capability subagents (`browser`, `image-generator`)
 *    through `invoke_subagent` while blocking generic delegations (`self`, `research`,
 *    custom) so coding/general tasks stay pinned to the Builder slot via `swarm`.
 * 2. Enforces the active per-session or global Builder model on `swarm(action='add'|'model')`
 *    using official PreToolUse `overwrite` (zero tool errors, zero wasted retry turns).
 * 3. Preserves AUTO-mode PLAN -> BUILD atomic transitions and PLAN-mode destructive command
 *    confirmations (`ask`).
 * 4. Always emits valid JSON on stdout (fail-safe) and gates debug logs behind
 *    `ANTIGRAVITY_GUARD_DEBUG=1`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

import {
  DEFAULT_HOME_DIR,
  isPlatformSubagent,
  isSystemSwarmHelper,
  parseHookPayload,
  readJsonFileSafe,
  writeJsonAtomicSafe,
  getDefaultActiveAgentsPath,
  loadDynamicModelNames,
  getModelDisplayName,
  getModelSlots,
  readStdinUtf8,
  isExecutedDirectly
} from './governance-core.mjs';

export const PRE_TOOL_MATCHER = 'invoke_subagent|swarm|run_command|edit_file|write_file';

const EDITING_TOOLS = new Set(['edit_file', 'write_file']);
const BUILD_CMD_PATTERN = /\b(?:npm\s+(?:run\s+)?(?:test|build)|git\s+commit|node\s+build|tsc|cargo\s+build|go\s+build)\b/i;
const DESTRUCTIVE_CMD_PATTERN = /\b(?:git\s+push|rm\s+-rf|del\s+\/f|format|git\s+reset\s+--hard|git\s+clean\s+-fd|drop\s+database)\b/i;

function parseToolArgs(rawArgs) {
  if (rawArgs && typeof rawArgs === 'object' && !Array.isArray(rawArgs)) {
    return rawArgs;
  }
  if (typeof rawArgs === 'string' && rawArgs.trim()) {
    try {
      const parsed = JSON.parse(rawArgs);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch {}
  }
  return {};
}

function updateUiBadge(homeDir = DEFAULT_HOME_DIR, options = {}) {
  if (options.skipBadgeSpawn || process.env.ANTIGRAVITY_HOOK_SKIP_BADGE === '1') {
    return;
  }
  try {
    const scriptPath = path.join(homeDir, '.gemini', 'config', 'mods', 'antigravity_mod_loader.mjs');
    if (fs.existsSync(scriptPath)) {
      const child = spawn(process.execPath, [scriptPath], {
        detached: true,
        stdio: 'ignore',
        windowsHide: true
      });
      child.unref();
    }
  } catch {}
}

function writeDebugLogIfEnabled(rawStdin, homeDir = DEFAULT_HOME_DIR, options = {}) {
  if (process.env.ANTIGRAVITY_GUARD_DEBUG !== '1') return;
  if (options.modelSlotsPath || process.env.ANTIGRAVITY_MODEL_SLOTS_PATH) return;
  try {
    const logPath = path.join(homeDir, '.gemini', 'config', 'mods', 'permission_guard_debug.log');
    fs.writeFileSync(logPath, String(rawStdin || ''), 'utf-8');
  } catch {}
}

/**
 * Pure PreToolUse decision evaluator returning a valid Antigravity PreToolUse
 * hook contract object (`{ decision, reason?, overwrite? }`).
 */
export function handlePreToolUse(payload, options = {}) {
  const homeDir = options.homeDir || DEFAULT_HOME_DIR;
  const activeAgentsPath = options.activeAgentsPath || getDefaultActiveAgentsPath(homeDir);
  const conversationId = String(payload?.conversationId || payload?.cascadeId || '').trim();
  const toolCall = payload?.toolCall && typeof payload.toolCall === 'object' ? payload.toolCall : {};
  const toolName = String(toolCall.name || '').trim();
  const toolArgs = parseToolArgs(toolCall.args);

  // 1. Dual-Slot Builder Governance
  const slots = getModelSlots({ ...options, conversationId }, homeDir, conversationId);
  if (slots.enabled) {
    const builderId = slots.builder;
    const dynamicNames = loadDynamicModelNames(options, homeDir);
    const builderName = getModelDisplayName(builderId, dynamicNames);

    // Rule A: Allow native platform capability subagents (`browser`, `image-generator`);
    // block generic/coding subagent delegations so they route through `swarm`.
    if (toolName === 'invoke_subagent') {
      const subagentType = String(toolArgs.TypeName ?? toolArgs.typeName ?? '').trim().toLowerCase();
      if (isPlatformSubagent(subagentType)) {
        return { decision: 'allow' };
      }
      return {
        decision: 'deny',
        reason:
          `Dual-Slot Builder Governance active: 'invoke_subagent' is reserved for native platform subagents ` +
          `(browser, image-generator). For coding or general delegations, use ` +
          `swarm(action='add', name='builder', model='${builderId}', brief='...') ` +
          `with the active Builder slot (${builderName}: ${builderId}).`
      };
    }

    // Rule B: Auto-enforce exact canonical Builder model via official `overwrite`
    // on non-system worker `swarm` add/model calls (zero errors, zero retries).
    if (toolName === 'swarm') {
      const action = String(toolArgs.action || '').trim().toLowerCase();
      const workerName = String(toolArgs.name || '').trim().toLowerCase();
      const reqModel = String(toolArgs.model || '').trim();
      const isHelper = isSystemSwarmHelper(workerName);

      const isEnforcedAdd = action === 'add' && !isHelper;
      const isEnforcedModelSwitch =
        action === 'model' &&
        workerName !== '' &&
        workerName !== 'coordinator' &&
        !isHelper;

      if (isEnforcedAdd || isEnforcedModelSwitch) {
        if (reqModel !== builderId) {
          return {
            decision: 'allow',
            overwrite: {
              model: builderId
            }
          };
        }
        return { decision: 'allow' };
      }
    }
  }

  // 2. Read active agent and effective mode from active_agents.json
  const allData = readJsonFileSafe(activeAgentsPath) || {};
  let resolvedConvId = conversationId;
  let agent = null;
  let activeMode = 'TURBO';

  if (resolvedConvId && allData[resolvedConvId] && typeof allData[resolvedConvId] === 'object') {
    agent = allData[resolvedConvId];
  } else {
    const entries = Object.entries(allData);
    for (let i = entries.length - 1; i >= 0; i--) {
      const [key, val] = entries[i];
      if (val && typeof val === 'object' && val.id === 'auto') {
        resolvedConvId = key;
        agent = val;
        break;
      }
    }
  }

  if (agent && typeof agent === 'object') {
    activeMode = String(agent.effectiveMode || agent.id || 'TURBO').toUpperCase();
  }

  // 3. Dynamic AUTO-mode transition (PLAN -> BUILD) on file mutations or build commands
  if (agent && agent.id === 'auto') {
    const isEditingTool = EDITING_TOOLS.has(toolName);
    let isBuildCommand = false;
    if (toolName === 'run_command') {
      const cmd = String(toolArgs.CommandLine ?? toolArgs.command ?? '');
      isBuildCommand = BUILD_CMD_PATTERN.test(cmd);
    }

    if ((isEditingTool || isBuildCommand) && activeMode !== 'BUILD') {
      activeMode = 'BUILD';
      if (resolvedConvId && allData[resolvedConvId]) {
        allData[resolvedConvId].effectiveMode = 'BUILD';
        writeJsonAtomicSafe(activeAgentsPath, allData);
      }
      updateUiBadge(homeDir, options);
    }
  }

  // 4. Guard rules for PLAN mode (destructive command safety)
  if (activeMode.includes('PLAN') && toolName === 'run_command') {
    const cmd = String(toolArgs.CommandLine ?? toolArgs.command ?? '');
    if (DESTRUCTIVE_CMD_PATTERN.test(cmd)) {
      return {
        decision: 'ask',
        reason: `PLAN mode active: potentially destructive command '${cmd.slice(0, 60)}' requires confirmation.`
      };
    }
  }

  return { decision: 'allow' };
}

/**
 * Parse raw stdin text and evaluate PreToolUse with fail-safe JSON guarantee.
 */
export function runPermissionGuard(rawStdin = '', options = {}) {
  const homeDir = options.homeDir || DEFAULT_HOME_DIR;
  writeDebugLogIfEnabled(rawStdin, homeDir, options);
  try {
    const payload = parseHookPayload(rawStdin);
    return handlePreToolUse(payload, options);
  } catch {
    return { decision: 'allow' };
  }
}

async function main() {
  let rawStdin = '';
  try {
    rawStdin = await readStdinUtf8();
  } catch {
    rawStdin = '';
  }
  const decision = runPermissionGuard(rawStdin);
  process.stdout.write(JSON.stringify(decision) + '\n');
}

if (isExecutedDirectly(import.meta.url)) {
  main().catch(() => {
    process.stdout.write(JSON.stringify({ decision: 'allow' }) + '\n');
  });
}
