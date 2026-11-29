// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Victor Manuel Martinez Munoz
/**
 * Antigravity Mods Shared Governance Core (SSOT)
 *
 * Centralizes model catalog display names, per-session Dual-Slot resolution,
 * BOM-safe JSON parsing, Windows-safe atomic persistence, and platform subagent
 * allowlists across all lifecycle hooks (SessionStart, PreInvocation, PreToolUse,
 * PostInvocation, Stop).
 *
 * Runtime: Node.js (ESM) - Zero External Dependencies
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

export const DEFAULT_HOME_DIR = os.homedir();
export const DEFAULT_PLANNER_MODEL = 'gemini-4-argon-high';
export const DEFAULT_BUILDER_MODEL = 'gemini-4-hydrogen-high';
export const FALLBACK_BUILDER_MODEL = 'gemini-3.8-flash-medium';

/**
 * Antigravity 2.0 native capability subagents that exist exclusively via
 * `invoke_subagent` (not available as `swarm` workers) and must never be
 * blocked by Dual-Slot Builder Governance.
 */
export const PLATFORM_SUBAGENTS = new Set(['browser', 'image-generator']);

/**
 * Swarm system helper worker names exempt from Builder model enforcement.
 */
export const SYSTEM_SWARM_HELPERS = new Set(['narrator', 'monitor']);

export const MODEL_DISPLAY_NAMES = {
  'gemini-4-neon-xhigh': 'Gemini 4 Neon (XHigh)',
  'gemini-4-neon-high': 'Gemini 4 Neon (High)',
  'gemini-4-neon-medium': 'Gemini 4 Neon (Medium)',
  'gemini-4-neon-low': 'Gemini 4 Neon (Low)',
  'gemini-4-carbon-high': 'Gemini 4 Carbon (High)',
  'gemini-4-carbon-medium': 'Gemini 4 Carbon (Medium)',
  'gemini-4-carbon-low': 'Gemini 4 Carbon (Low)',
  'gemini-4-argon-high': 'Gemini 4 Argon (High)',
  'gemini-4-argon-medium': 'Gemini 4 Argon (Medium)',
  'gemini-4-argon-low': 'Gemini 4 Argon (Low)',
  'gemini-4-hydrogen-xhigh': 'Gemini 4 Hydrogen (XHigh)',
  'gemini-4-hydrogen-high': 'Gemini 4 Hydrogen (High)',
  'gemini-4-hydrogen-medium': 'Gemini 4 Hydrogen (Medium)',
  'gemini-4-hydrogen-low': 'Gemini 4 Hydrogen (Low)',
  'gemini-3.8-flash-high': 'Gemini 3.8 Flash (High)',
  'gemini-3.8-flash-medium': 'Gemini 3.8 Flash (Medium)',
  'gemini-3.8-flash-low': 'Gemini 3.8 Flash (Low)',
  'claude-opus-5-5-high': 'Claude Opus 5.5 (High)',
  'claude-opus-5-5-medium': 'Claude Opus 5.5 (Medium)',
  'claude-opus-5-5-low': 'Claude Opus 5.5 (Low)',
  'claude-sonnet-5-5-high': 'Claude Sonnet 5.5 (High)',
  'claude-sonnet-5-5-medium': 'Claude Sonnet 5.5 (Medium)',
  'claude-sonnet-5-5-low': 'Claude Sonnet 5.5 (Low)',
  'gpt-oss-120b-medium': 'GPT-OSS 120B (Medium)',
  'gemini-pro-orchestrator-neon': 'Orchestrator (Neon)',
  'gemini-pro-orchestrator-g1-pro': 'Orchestrator (Argon)',
  'gemini-pro-orchestrator': 'Orchestrator (Carbon)',
  'gemini-pro-orchestrator-argon': 'Orchestrator (Argon)'
};

export const FALLBACK_BASE_MODELS = [
  {
    name: 'Gemini 4 Neon',
    family: 'Neon',
    efforts: [
      { id: 'gemini-4-neon-low', label: 'Low' },
      { id: 'gemini-4-neon-medium', label: 'Medium' },
      { id: 'gemini-4-neon-high', label: 'High' },
      { id: 'gemini-4-neon-xhigh', label: 'XHigh' }
    ]
  },
  {
    name: 'Gemini 4 Argon',
    family: 'Argon',
    efforts: [
      { id: 'gemini-4-argon-low', label: 'Low' },
      { id: 'gemini-4-argon-medium', label: 'Medium' },
      { id: 'gemini-4-argon-high', label: 'High' }
    ]
  },
  {
    name: 'Gemini 4 Hydrogen',
    family: 'Hydrogen',
    efforts: [
      { id: 'gemini-4-hydrogen-low', label: 'Low' },
      { id: 'gemini-4-hydrogen-medium', label: 'Medium' },
      { id: 'gemini-4-hydrogen-high', label: 'High' },
      { id: 'gemini-4-hydrogen-xhigh', label: 'XHigh' }
    ]
  },
  {
    name: 'Gemini 3.8 Flash',
    family: 'Gemini 3.8',
    efforts: [
      { id: 'gemini-3.8-flash-low', label: 'Low' },
      { id: 'gemini-3.8-flash-medium', label: 'Medium' },
      { id: 'gemini-3.8-flash-high', label: 'High' }
    ]
  },
  {
    name: 'Claude Opus 5.5',
    family: 'Claude',
    efforts: [
      { id: 'claude-opus-5-5-low', label: 'Low' },
      { id: 'claude-opus-5-5-medium', label: 'Medium' },
      { id: 'claude-opus-5-5-high', label: 'High' }
    ]
  },
  {
    name: 'Claude Sonnet 5.5',
    family: 'Claude',
    efforts: [
      { id: 'claude-sonnet-5-5-low', label: 'Low' },
      { id: 'claude-sonnet-5-5-medium', label: 'Medium' },
      { id: 'claude-sonnet-5-5-high', label: 'High' }
    ]
  },
  {
    name: 'GPT-OSS 120B',
    family: 'OpenAI OSS',
    efforts: [{ id: 'gpt-oss-120b-medium', label: 'Medium' }]
  },
  {
    name: 'Orchestrator (Neon)',
    family: 'Neon',
    efforts: [{ id: 'gemini-pro-orchestrator-neon', label: 'Standard' }]
  },
  {
    name: 'Orchestrator (Argon)',
    family: 'Argon',
    efforts: [{ id: 'gemini-pro-orchestrator-g1-pro', label: 'Standard' }]
  }
];

export function isPlatformSubagent(typeName) {
  const normalized = String(typeName || '').trim().toLowerCase();
  return PLATFORM_SUBAGENTS.has(normalized);
}

export function isSystemSwarmHelper(workerName) {
  const normalized = String(workerName || '').trim().toLowerCase();
  if (!normalized) return false;
  if (SYSTEM_SWARM_HELPERS.has(normalized)) return true;
  for (const prefix of SYSTEM_SWARM_HELPERS) {
    if (normalized.startsWith(`${prefix}-`)) return true;
  }
  return false;
}

/**
 * Strip a leading UTF-8 BOM if present (common on Windows cmd/PowerShell pipes).
 */
export function stripBom(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/^\uFEFF/, '');
}

/**
 * Parse hook JSON payload from stdin string safely.
 */
export function parseHookPayload(raw) {
  const cleaned = stripBom(raw).trim();
  if (!cleaned) return {};
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function readJsonFileSafe(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(stripBom(fs.readFileSync(filePath, 'utf-8')));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function sleepSyncMs(ms) {
  if (!ms || ms <= 0) return;
  try {
    const sab = new SharedArrayBuffer(4);
    const view = new Int32Array(sab);
    Atomics.wait(view, 0, 0, ms);
  } catch {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      // Bounded fallback busy-wait for environments without SharedArrayBuffer
    }
  }
}

/**
 * Windows-safe atomic JSON write helper.
 *
 * Writes to a unique sibling temp file, retries rename on transient Windows
 * lock errors (EPERM/EBUSY/EACCES), falls back to direct write if contention
 * persists, and ALWAYS removes the temp file in `finally` so zero `*.tmp.*`
 * files are left behind.
 */
export function writeJsonAtomicSafe(filePath, data, options = {}) {
  if (!filePath) return false;
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) return false;

  const content = JSON.stringify(data, null, 2);
  const retryDelaysMs = Array.isArray(options.retryDelaysMs) ? options.retryDelaysMs : [15, 40, 80];
  const renameFn = typeof options.renameFn === 'function' ? options.renameFn : fs.renameSync;
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;

  try {
    fs.writeFileSync(tmpPath, content, 'utf-8');
    let lastErr = null;
    for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
      try {
        renameFn(tmpPath, filePath);
        return true;
      } catch (err) {
        lastErr = err;
        const code = err?.code || '';
        const isRetryable = code === 'EPERM' || code === 'EBUSY' || code === 'EACCES';
        if (!isRetryable || attempt >= retryDelaysMs.length) {
          break;
        }
        sleepSyncMs(retryDelaysMs[attempt]);
      }
    }

    // Fallback direct write when rename remains blocked by a concurrent reader
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      return true;
    } catch {
      return false;
    }
  } catch {
    return false;
  } finally {
    try {
      if (fs.existsSync(tmpPath)) {
        fs.unlinkSync(tmpPath);
      }
    } catch {}
  }
}

/**
 * Remove orphaned `*.tmp.*` files older than `maxAgeMs` in a state directory.
 */
export function cleanupStaleTmpFiles(dirPath, maxAgeMs = 3_600_000) {
  if (!dirPath || !fs.existsSync(dirPath)) return 0;
  const now = Date.now();
  let removed = 0;
  try {
    const entries = fs.readdirSync(dirPath);
    for (const name of entries) {
      if (!name.includes('.tmp.')) continue;
      const fullPath = path.join(dirPath, name);
      try {
        const stat = fs.statSync(fullPath);
        if (stat.isFile() && (now - stat.mtimeMs) >= maxAgeMs) {
          fs.unlinkSync(fullPath);
          removed++;
        }
      } catch {}
    }
  } catch {}
  return removed;
}

export function getDefaultActiveAgentsPath(homeDir = DEFAULT_HOME_DIR) {
  if (process.env.ANTIGRAVITY_ACTIVE_AGENTS_PATH) {
    return process.env.ANTIGRAVITY_ACTIVE_AGENTS_PATH;
  }
  return path.join(homeDir, '.gemini', 'config', 'mods', 'active_agents.json');
}

export function resolveCatalogPath(options = {}, homeDir = DEFAULT_HOME_DIR) {
  if (options.modelCatalogPath) return options.modelCatalogPath;
  if (process.env.ANTIGRAVITY_MODEL_CATALOG_PATH) {
    return process.env.ANTIGRAVITY_MODEL_CATALOG_PATH;
  }
  return path.join(homeDir, '.gemini', 'config', 'mods', 'model_catalog.json');
}

export function resolveSlotsPath(options = {}, homeDir = DEFAULT_HOME_DIR) {
  if (options.modelSlotsPath) return options.modelSlotsPath;
  if (process.env.ANTIGRAVITY_MODEL_SLOTS_PATH) {
    return process.env.ANTIGRAVITY_MODEL_SLOTS_PATH;
  }
  return path.join(homeDir, '.gemini', 'config', 'mods', 'model_slots.json');
}

export function loadDynamicModelNames(options = {}, homeDir = DEFAULT_HOME_DIR) {
  const catalogPath = resolveCatalogPath(options, homeDir);
  const data = readJsonFileSafe(catalogPath);
  if (!data) return {};

  const names = {};
  for (const item of data.modelCatalog || []) {
    if (item && typeof item === 'object' && item.id && item.name) {
      names[String(item.id)] = String(item.name);
    }
  }
  for (const bm of data.baseModels || []) {
    if (!bm || typeof bm !== 'object') continue;
    const baseName = bm.name || '';
    for (const eff of bm.efforts || []) {
      if (eff && typeof eff === 'object' && eff.id && !(eff.id in names)) {
        const label = String(eff.label || '');
        names[String(eff.id)] = label.toLowerCase() === 'standard'
          ? baseName
          : `${baseName} (${label})`;
      }
    }
  }
  return names;
}

export function getModelDisplayName(modelId, dynamicNames = null) {
  if (!modelId) return 'Unknown';
  if (dynamicNames && modelId in dynamicNames) {
    return dynamicNames[modelId];
  }
  return MODEL_DISPLAY_NAMES[modelId] || modelId;
}

export function resolveValidBuilderModel(builderId, options = {}, homeDir = DEFAULT_HOME_DIR) {
  const candidate = String(builderId || '').trim();
  if (!candidate) return FALLBACK_BUILDER_MODEL;

  const catalogPath = resolveCatalogPath(options, homeDir);
  const data = readJsonFileSafe(catalogPath);
  if (data && Array.isArray(data.disabledModels)) {
    for (const disabled of data.disabledModels) {
      if (disabled && String(disabled.id || '').trim() === candidate) {
        return FALLBACK_BUILDER_MODEL;
      }
    }
  }
  return candidate;
}

function resolveSlotsFromObject(raw, conversationId, options, homeDir) {
  const convId = String(conversationId || options.conversationId || '').trim();
  const sessions = raw && typeof raw.sessions === 'object' && raw.sessions !== null ? raw.sessions : null;
  const sessionEntry = convId && sessions && typeof sessions[convId] === 'object' && sessions[convId] !== null
    ? sessions[convId]
    : null;

  const plannerRaw = sessionEntry?.planner || raw.planner || DEFAULT_PLANNER_MODEL;
  const builderRaw = sessionEntry?.builder || raw.builder || DEFAULT_BUILDER_MODEL;
  const enabled = sessionEntry?.enabled !== undefined
    ? Boolean(sessionEntry.enabled)
    : (raw.enabled !== undefined ? Boolean(raw.enabled) : true);

  return {
    planner: String(plannerRaw),
    builder: resolveValidBuilderModel(String(builderRaw), options, homeDir),
    enabled
  };
}

/**
 * Resolve Dual-Slot Planner/Builder configuration with per-session precedence:
 * 1. `sessions[conversationId]` (if present)
 * 2. Root-level `planner` / `builder`
 * 3. Static defaults
 */
export function getModelSlots(options = {}, homeDir = DEFAULT_HOME_DIR, conversationId = '') {
  if (options.modelSlots && typeof options.modelSlots === 'object') {
    return resolveSlotsFromObject(options.modelSlots, conversationId, options, homeDir);
  }

  const slotsPath = resolveSlotsPath(options, homeDir);
  const data = readJsonFileSafe(slotsPath);
  if (!data) {
    return {
      planner: DEFAULT_PLANNER_MODEL,
      builder: resolveValidBuilderModel(DEFAULT_BUILDER_MODEL, options, homeDir),
      enabled: Boolean(options.defaultEnabled ?? false)
    };
  }

  return resolveSlotsFromObject(data, conversationId, options, homeDir);
}

export async function readStdinUtf8() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf-8') : chunk);
  }
  return Buffer.concat(chunks).toString('utf-8');
}

export function isExecutedDirectly(metaUrl) {
  if (!process.argv[1]) return false;
  try {
    const currentFile = fileURLToPath(metaUrl);
    return fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(currentFile);
  } catch {
    return false;
  }
}
