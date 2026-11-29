#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Victor Manuel Martinez Munoz
/**
 * Antigravity Native SessionStart Hook & CLI for live Model & Effort Catalog awareness.
 * Plugin: antigravity-mods
 * Runtime: Node.js (ESM) - Zero External Dependencies
 *
 * Emits a plain `systemMessage` (without `metadata`) on `SessionStart` listing
 * every available model and effort tier discovered from `model_catalog.json`.
 */

import {
  DEFAULT_HOME_DIR,
  FALLBACK_BASE_MODELS,
  readJsonFileSafe,
  resolveCatalogPath,
  readStdinUtf8,
  isExecutedDirectly
} from './governance-core.mjs';

export function loadCatalog(catalogPath) {
  const data = readJsonFileSafe(catalogPath);
  if (data && Array.isArray(data.baseModels) && data.baseModels.length > 0) {
    return data;
  }

  const totalVariants = FALLBACK_BASE_MODELS.reduce(
    (sum, bm) => sum + (bm.efforts?.length || 0),
    0
  );
  return {
    source: 'static-fallback',
    baseModels: FALLBACK_BASE_MODELS,
    disabledModels: [],
    totalBaseModels: FALLBACK_BASE_MODELS.length,
    totalModels: totalVariants,
    updatedAt: 0
  };
}

export function formatCatalogSummary(catalog) {
  const baseModels = Array.isArray(catalog?.baseModels) ? catalog.baseModels : [];
  const disabledModels = Array.isArray(catalog?.disabledModels) ? catalog.disabledModels : [];
  const source = catalog?.source || 'unknown';
  const totalVariants = baseModels.reduce((sum, bm) => sum + ((bm?.efforts || []).length), 0);

  let updatedStr = 'never';
  const updatedAt = catalog?.updatedAt;
  if (typeof updatedAt === 'number' && updatedAt > 0) {
    try {
      const iso = new Date(updatedAt).toISOString();
      updatedStr = `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
    } catch {
      updatedStr = String(updatedAt);
    }
  }

  const lines = [
    `[LIVE MODEL CATALOG & EFFORTS] (${baseModels.length} models, ${totalVariants} effort variants | source: ${source} | synced: ${updatedStr})`
  ];

  for (const bm of baseModels) {
    const name = bm?.name || 'Unknown';
    const efforts = Array.isArray(bm?.efforts) ? bm.efforts : [];
    const labels = efforts.map(e => e?.label || '?').join(', ');
    const ids = efforts.map(e => e?.id || '?').join(', ');
    lines.push(`- ${name}: [${labels}] -> ${ids}`);
  }

  if (disabledModels.length > 0) {
    const unavailable = disabledModels
      .map(d => `${d?.name || d?.id || 'Unknown'} (${d?.tagTitle || 'Unavailable'})`)
      .join(', ');
    lines.push(`- Unavailable: ${unavailable}`);
  }

  return lines.join('\n');
}

export function buildCatalogHookOutput(catalog) {
  return {
    injectSteps: [
      {
        systemMessage: {
          systemMessage: formatCatalogSummary(catalog)
        }
      }
    ]
  };
}

export function runCatalogHook(argv = [], options = {}) {
  const homeDir = options.homeDir || DEFAULT_HOME_DIR;
  let cliCatalogPath = options.modelCatalogPath || '';

  const pathFlagIdx = argv.indexOf('--catalog-path');
  if (pathFlagIdx >= 0 && pathFlagIdx + 1 < argv.length) {
    cliCatalogPath = argv[pathFlagIdx + 1];
  }

  const catalogPath = resolveCatalogPath(
    cliCatalogPath ? { ...options, modelCatalogPath: cliCatalogPath } : options,
    homeDir
  );
  const catalog = loadCatalog(catalogPath);

  if (argv.includes('--json')) {
    return { mode: 'json', output: catalog };
  }
  if (argv.includes('--inspect')) {
    return { mode: 'inspect', output: formatCatalogSummary(catalog) };
  }
  return { mode: 'hook', output: buildCatalogHookOutput(catalog) };
}

async function main() {
  const argv = process.argv.slice(2);
  const isCliOnly = argv.includes('--inspect') || argv.includes('--json');

  if (!isCliOnly && !process.stdin.isTTY) {
    try {
      await readStdinUtf8();
    } catch {}
  }

  const res = runCatalogHook(argv);
  if (res.mode === 'inspect') {
    process.stdout.write(res.output + '\n');
  } else if (res.mode === 'json') {
    process.stdout.write(JSON.stringify(res.output, null, 2) + '\n');
  } else {
    process.stdout.write(JSON.stringify(res.output) + '\n');
  }
}

if (isExecutedDirectly(import.meta.url)) {
  main().catch(() => {
    process.stdout.write(JSON.stringify({ injectSteps: [] }) + '\n');
  });
}
