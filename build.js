// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Victor Manuel Martinez Munoz

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/**
 * Builds and bundles Antigravity Mod Framework and all active mods
 * into standalone, deployable distribution files.
 */
function cleanModuleCode(filePath) {
  return fs.readFileSync(path.resolve(filePath), 'utf-8')
    .replace(/^import\s+.*?;?\s*$/gm, '')
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, '')
    .replace(/^export\s+(default\s+)?/gm, '');
}

async function build() {
  console.log('⚡ Building Antigravity Mod Framework...');

  // 1. Read Core & SDK sources
  const cdpPortResolver = cleanModuleCode('framework/core/CdpPortResolver.js');
  const cdpWebSocketClient = cleanModuleCode('framework/core/CdpWebSocketClient.js');
  const slotManager = cleanModuleCode('framework/core/SlotManager.js');
  const styleIsolator = cleanModuleCode('framework/sdk/StyleIsolator.js');
  const antigravityMod = cleanModuleCode('framework/sdk/AntigravityMod.js');
  const modLoader = cleanModuleCode('framework/core/ModLoader.js');
  const telemetryService = cleanModuleCode('framework/services/TelemetryService.js');
  const gitService = cleanModuleCode('framework/services/GitService.js');
  const gitHubCliService = cleanModuleCode('framework/services/GitHubCliService.js');
  const vcsOrchestrator = cleanModuleCode('framework/services/VcsOrchestrator.js');
  const agentSyncServer = cleanModuleCode('framework/services/AgentSyncServer.js');
  const agentDiscoveryService = cleanModuleCode('framework/services/AgentDiscoveryService.js');
  const modHost = cleanModuleCode('framework/core/ModHost.js');

  // 2. Read Context Tachometer Mod sources
  const gaugeSvg = cleanModuleCode('mods/context-tachometer/components/GaugeSvg.js');
  const popoverHtml = cleanModuleCode('mods/context-tachometer/components/PopoverHtml.js');
  const tachometerCss = fs.readFileSync(path.resolve('mods/context-tachometer/styles.css'), 'utf-8');

  // Inline CSS for standalone bundle
  const tachometerIndex = cleanModuleCode('mods/context-tachometer/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(tachometerCss)};`);

  // 3. Read Agent Selector Mod sources
  const agentIcons = cleanModuleCode('mods/agent-selector/components/AgentIcons.js');
  const agentIconSvg = cleanModuleCode('mods/agent-selector/components/AgentIconSvg.js');
  const agentDropdownHtml = cleanModuleCode('mods/agent-selector/components/AgentDropdownHtml.js');
  const agentSelectorCss = fs.readFileSync(path.resolve('mods/agent-selector/styles.css'), 'utf-8');

  const agentSelectorIndex = cleanModuleCode('mods/agent-selector/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(agentSelectorCss)};`);

  // 4. Read Mods Manager Mod sources
  const modsManagerHtml = cleanModuleCode('mods/mods-manager/components/ModsManagerHtml.js');
  const modsManagerCss = fs.readFileSync(path.resolve('mods/mods-manager/styles.css'), 'utf-8');

  const modsManagerIndex = cleanModuleCode('mods/mods-manager/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(modsManagerCss)};`);

  // 5. Read Git Graph Mod sources
  const prCiCardHtml = cleanModuleCode('mods/git-graph/components/PrCiCardHtml.js');
  const gitGraphSvg = cleanModuleCode('mods/git-graph/components/GitGraphSvg.js');
  const gitGraphPanelHtml = cleanModuleCode('mods/git-graph/components/GitGraphPanelHtml.js');
  const gitGraphCss = fs.readFileSync(path.resolve('mods/git-graph/styles.css'), 'utf-8');

  const gitGraphIndex = cleanModuleCode('mods/git-graph/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(gitGraphCss)};`);

  // 6. Read Voice Assistant Mod sources
  const textSanitizer = cleanModuleCode('mods/voice-assistant/services/TextSanitizer.js');
  const actionNarratorService = cleanModuleCode('mods/voice-assistant/services/ActionNarratorService.js');
  const xttsLocalAdapter = cleanModuleCode('mods/voice-assistant/services/XttsLocalAdapter.js');
  const voicePromptConditioner = cleanModuleCode('mods/voice-assistant/services/VoicePromptConditioner.js');
  const voiceAssistantCss = fs.readFileSync(path.resolve('mods/voice-assistant/styles.css'), 'utf-8');

  const voiceAssistantIndex = cleanModuleCode('mods/voice-assistant/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(voiceAssistantCss)};`);

  // 7. Read Model Slots Mod sources
  const modelSlotsHtml = cleanModuleCode('mods/model-slots/components/ModelSlotsHtml.js');
  const modelSlotsCss = fs.readFileSync(path.resolve('mods/model-slots/styles.css'), 'utf-8');

  const modelSlotsIndex = cleanModuleCode('mods/model-slots/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(modelSlotsCss)};`);

  // 8. Read Pit Wall Mod sources
  const pitWallHtml = cleanModuleCode('mods/pit-wall/components/PitWallHtml.js');
  const pitWallCss = fs.readFileSync(path.resolve('mods/pit-wall/styles.css'), 'utf-8');

  const pitWallIndex = cleanModuleCode('mods/pit-wall/index.js')
    .replace(/const __filename = .*?;/, '')
    .replace(/const __dirname = .*?;/, '')
    .replace(/this\.cachedCss = '';[\s\S]*?\}\s*catch[^{]*\{[^}]*\}/, `this.cachedCss = ${JSON.stringify(pitWallCss)};`);

  // 8. Assemble Standalone Bundle
  const bundle = `// Antigravity Mod Framework Runtime Host (Bundle)
import http from 'node:http';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

// ======================== Core & SDK ========================
${cdpPortResolver}

${cdpWebSocketClient}

${slotManager}

${styleIsolator}

${antigravityMod}

${modLoader}

${telemetryService}

${gitService}

${gitHubCliService}

${vcsOrchestrator}

${agentSyncServer}

${agentDiscoveryService}

${modHost}

// ==================== Context Tachometer Mod ====================
${gaugeSvg}

${popoverHtml}

${tachometerIndex}

// ===================== Agent Selector Mod =====================
${agentIcons}

${agentIconSvg}

${agentDropdownHtml}

${agentSelectorIndex}

// ===================== Mods Manager Mod =====================
${modsManagerHtml}

${modsManagerIndex}

// ===================== Git Graph Mod =====================
${prCiCardHtml}

${gitGraphSvg}

${gitGraphPanelHtml}

${gitGraphIndex}

// ===================== Voice Assistant Mod =====================
${textSanitizer}

${actionNarratorService}

${xttsLocalAdapter}

${voicePromptConditioner}

${voiceAssistantIndex}

// ===================== Model Slots Mod =====================
${modelSlotsHtml}

${modelSlotsIndex}

// ======================= Pit Wall Mod ========================
${pitWallHtml}

${pitWallIndex}

// ======================= Entrypoint Execution =======================
async function main() {
  try {
    const host = new ModHost();
    host.registerMod(new ContextTachometerMod());
    host.registerMod(new AgentSelectorMod());
    host.registerMod(new ModsManagerMod());
    host.registerMod(new ModelSlotsMod());
    host.registerMod(new PitWallMod());

    // Lazy VCS: Avoid running 20+ git/gh processes synchronously on every hook execution.
    // Full VCS overview will be fetched on demand by GitGraph via the local HTTP bridge.
    const initialVcs = {
      isRepo: true,
      commits: [],
      status: { branch: '', isClean: true, changedFiles: [], ahead: 0, behind: 0 },
      github: { isGitHub: false },
      branches: { local: [], remote: [] }
    };

    host.registerMod(new GitGraphMod({ initialContext: initialVcs }));
    host.registerMod(new VoiceAssistantMod());
    await host.dispatch();
  } catch (err) {
    // Fail silently in background hook context
  }
}

main();
`;

  // 4. Write local distribution
  fs.mkdirSync('dist', { recursive: true });
  const loaderDist = path.resolve('dist/antigravity_mod_loader.mjs');
  const legacyDist = path.resolve('dist/update_ui_badge.mjs');

  fs.writeFileSync(loaderDist, bundle, 'utf-8');
  fs.writeFileSync(legacyDist, bundle, 'utf-8');
  console.log('✅ Generated dist artifacts:');
  console.log('   - ', loaderDist);
  console.log('   - ', legacyDist);

  // 5. Deploy to global ~/.gemini/config/mods/
  const targetDir = path.join(os.homedir(), '.gemini', 'config', 'mods');
  fs.mkdirSync(targetDir, { recursive: true });

  const targetLoader = path.join(targetDir, 'antigravity_mod_loader.mjs');
  const targetLegacy = path.join(targetDir, 'update_ui_badge.mjs');

  fs.writeFileSync(targetLoader, bundle, 'utf-8');
  fs.writeFileSync(targetLegacy, bundle, 'utf-8');

  // Deploy unified Node.js ESM plugin (hooks.json + scripts) to ~/.gemini/config/plugins/antigravity-mods/
  const pluginSrcDir = path.resolve('plugins/antigravity-mods');
  const pluginDstDir = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'antigravity-mods');
  const deployedPluginFiles = [];
  if (fs.existsSync(pluginSrcDir)) {
    const pluginScriptsDst = path.join(pluginDstDir, 'scripts');
    fs.mkdirSync(pluginScriptsDst, { recursive: true });
    for (const rootFile of ['hooks.json', 'plugin.json']) {
      const src = path.join(pluginSrcDir, rootFile);
      if (fs.existsSync(src)) {
        const dst = path.join(pluginDstDir, rootFile);
        fs.copyFileSync(src, dst);
        deployedPluginFiles.push(dst);
      }
    }
    const pluginScriptsSrc = path.join(pluginSrcDir, 'scripts');
    if (fs.existsSync(pluginScriptsSrc)) {
      for (const scriptName of fs.readdirSync(pluginScriptsSrc)) {
        if (!scriptName.endsWith('.mjs')) continue;
        const src = path.join(pluginScriptsSrc, scriptName);
        const dst = path.join(pluginScriptsDst, scriptName);
        fs.copyFileSync(src, dst);
        deployedPluginFiles.push(dst);
      }
    }
  }

  // Deploy lifecycle Python fallback hooks alongside runtime bundle (executed directly via pythonw without .cmd window flashes)
  const hooksDir = path.resolve('tools/hooks');
  const deployedHooks = [];
  for (const hookFile of ['context-tracker.py', 'model-catalog-hook.py', 'permission-guard.py']) {
    const srcHook = path.join(hooksDir, hookFile);
    if (fs.existsSync(srcHook)) {
      const dstHook = path.join(targetDir, hookFile);
      fs.copyFileSync(srcHook, dstHook);
      deployedHooks.push(dstHook);
    }
  }
  // Remove legacy .cmd wrappers if present so Windows never flashes cmd.exe windows
  for (const legacyCmd of ['model-catalog-hook.cmd', 'permission-guard.cmd']) {
    const legacyPath = path.join(targetDir, legacyCmd);
    if (fs.existsSync(legacyPath)) {
      try { fs.unlinkSync(legacyPath); } catch {}
    }
  }

  console.log('🚀 Deployed successfully to ~/.gemini/config/:');
  console.log('   - ', targetLoader);
  console.log('   - ', targetLegacy);
  for (const p of deployedPluginFiles) {
    console.log('   - ', p);
  }
  for (const h of deployedHooks) {
    console.log('   - ', h);
  }
}

build().catch(err => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});
