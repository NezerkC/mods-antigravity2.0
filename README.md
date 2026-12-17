# Mods Antigravity 2.0 (`mods-antigravity2.0`)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Tests: 288 Passing](https://img.shields.io/badge/Tests-288%20Passing-success.svg)](tests/)
[![Node.js: >=18](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](package.json)
[![Runtime Dependencies: 0](https://img.shields.io/badge/Runtime%20Dependencies-0-blueviolet.svg)](package.json)
[![Platform: Google Antigravity 2.0](https://img.shields.io/badge/Platform-Google%20Antigravity%202.0-orange.svg)](https://antigravity.google)

> Extensible, zero-dependency UI mod framework and specialist suite for the Google Antigravity 2.0 Desktop Application.

`mods-antigravity2.0` injects isolated reactive UI panels, accurate per-conversation token telemetry, dynamic specialist role switching, audio action narration, and distributed peer synchronization into Google Antigravity via the Chrome DevTools Protocol (CDP) — without modifying Electron application binaries or compromising host sandbox boundaries.

---

## Visual Preview

![Mods Antigravity 2.0 Overview](docs/assets/overview.png)

<p align="center">
  <img src="docs/assets/agent-selector.png" width="48%" alt="Dynamic Agent Selector" />
  <img src="docs/assets/git-graph.png" width="48%" alt="Integrated Git Graph & CI/CD Inspector" />
</p>

---

## Architectural Highlights

```mermaid
flowchart TD
    subgraph AntigravityApp ["Google Antigravity 2.0 (Electron Desktop)"]
        DOM["Target UI Anchors (sidebar search hub, chat actionbar, aux pane)"]
        CDP["CDP Debugging Bridge (127.0.0.1)"]
    end

    subgraph HostRuntime ["Framework Runtime (Vanilla Node.js)"]
        Daemon["ModDaemon (Background Loop & System Tray)"]
        PortResolver["CdpPortResolver (Active HTTP Probe)"]
        WSClient["CdpWebSocketClient (Runtime.evaluate)"]
        Host["ModHost & SlotManager"]
    end

    subgraph InjectedMods ["Injected Specialist Suite"]
        Tachometer["Context Tachometer (Token Monitor)"]
        AgentSelector["Specialist Agent Selector"]
        VoiceAssistant["Voice Assistant & Top HUD"]
        GitGraph["Git Graph & CI/CD Inspector"]
        ModelSlots["Dual-Slot Planner & Builder Selector"]
        PitWall["Pit Wall Telemetry & Cost Analytics"]
        Manager["Mods Manager & Kill-Switch"]
    end

    subgraph CoreServices ["Core Services & Mesh"]
        Telemetry["TelemetryService (.jsonl Engine)"]
        AgentSync["AgentSyncServer (Loopback 64KB HTTP)"]
        TailscaleMesh["TailscaleDiscovery & RemoteHostServer"]
    end

    CDP <--> PortResolver
    PortResolver --> WSClient
    WSClient --> DOM
    Host --> InjectedMods
    Daemon --> PortResolver
    Tachometer --> Telemetry
    AgentSelector --> AgentSync
    HostRuntime --> TailscaleMesh
```

---

## Key Features

### 1. Accurate Per-Chat Context Tachometer
- Reads `.system_generated/logs/transcript_full.jsonl` matching active conversation IDs (`data-cascade-id` and `/c/<id>`) in real time.
- Handles dual-limit quota models (Gemini / Claude) and Argon single-tier limits with reset countdowns.
- Accurately tracks compaction checkpoints, displaying active context window usage alongside cumulative billing quota.
- 240° SVG gradient speedometer with click-to-toggle popover portal and auto-flip positioning.

### 2. Dynamic Agent Discovery & Specialist Selector
- Automatically scans and indexes specialist roles from workspace manifests (`./agents/*.md`, `**/*.agent.md`, `agent.md`), the Shared Architecture Vault, and Global Skills.
- Parses YAML frontmatter and Markdown headers to infer roles, competencies, and suites.
- Hierarchical classification: **Cúspide** (Lead Architect & SDD Orchestrator), **Micro**, and **Nano** specialists with Lucide SVG icons (`AgentIcons.js`).
- Dynamic Auto Mode with heuristic Plan vs. Build prompt classification.
- Interactive Focus/Explicativo mode toggle (Caveman mode) saving ~70% token overhead when activated.

### 3. Voice Assistant & Real-Time Action Narrator
- Non-invasive Web Speech Synthesis (TTS) module providing immediate auditory feedback during autonomous workflows.
- Translates background agent thoughts, file operations, bash executions, and subagent dispatches into natural spoken narratives.
- Sanitizes streaming payloads, stripping markdown formatting, code fences, and raw URLs before synthesis.

### 4. Git Graph, Branches & GitHub CI/CD Panel
- Auxiliary Workspace Pane integration rendering topological commit history with Bezier curve lanes.
- Lazy data loading via local HTTP bridge (`/vcs/overview`), eliminating renderer freeze during dispatch.
- Visual branch clusters (Trunk, VCS, Framework, UI Mods, Fixes, CI, Docs, Features) with status indicators (`ahead`, `behind`, `dirty`).
- Inline inspection capsule `--< * * * * >--` and expandable per-commit file diff accordions.
- GitHub Pull Request status rollup and GitHub Actions CI/CD check visualization.

### 5. Tailscale Remote Mesh & Peer Sync
- Built-in `RemoteHostServer` providing Server-Sent Events (SSE) telemetry streaming across secure private networks.
- Automatic node discovery via `TailscaleDiscoveryService`, separating local and remote online peers for cross-device chat telemetry.

### 6. Native `28×28` Quick Shortcuts Hub (`menubar-actions`)
- Mounts a single native `28×28px` circular icon button (`#antigravity-shortcuts-hub-trigger`) immediately adjacent to Antigravity's sidebar search magnifying glass (`button[data-testid="sidebar-search-button"]`), sharing native `.agy-button-icon-lg` styling (`border-radius: 9999px`, `var(--secondary-foreground)`, `18×18px` SVG) and adjusting `--static-cluster-width: 222px` so the project titlebar breadcrumb remains completely unobstructed even when the sidebar is collapsed.
- Opens a compact 2-click popover drawer housing **Planner & Builder Model Slots** (with Planner-to-Chat sync indicator dot), **Pit Wall Telemetry & Cost Analytics**, and **Mods Manager** per-mod switches.
- Debounced `MutationObserver` (`150ms`) with self-mutation guards eliminating layout reflows and DOM thrashing, plus global stealth kill-switch (`localStorage.__antigravity_daemon_enabled`).

### 7. Background Daemon & Windows System Tray
- Multi-port discovery engine automatically locating Antigravity's active CDP port (`127.0.0.1:53908`, `9222`, `9229`, etc.) via active HTTP probing.
- Self-healing reinjection on window navigation, reload, or app restart without DOM thrashing.
- Interactive launcher (`start-daemon.bat`) with persistent PowerShell tray icon and one-click auto-start registration (`shell:startup`).

---

## Engineering Standards

- **Zero Runtime Dependencies**: The core framework, WebSocket client, and services are implemented with 100% native Node.js APIs (`http`, `fs`, `path`, `events`, `child_process`) and standard browser DOM interfaces.
- **Enterprise Test Coverage**: **288 automated tests** covering unit behavior, protocol adapters, DOM mutations, slot resilience, and end-to-end remote mesh streams.
- **Strict Security & Sandboxing**: All dynamic markup undergoes strict XSS output encoding. Socket bindings are restricted to loopback interfaces with strict payload constraints (see [SECURITY.md](SECURITY.md)).
- **Clean Architecture**: Complete separation of concerns between runtime services (`framework/services/`), core injection lifecycle (`framework/core/`), and UI mods (`mods/`).

---

## Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher.
- **Google Antigravity 2.0**: Desktop application running locally.

### Step 1: Build Bundles
Compile all modules and deploy the unified loader into Antigravity's config path:

```bash
npm run build
```

This compiles `framework/` and `mods/` into `dist/antigravity_mod_loader.mjs` and syncs it to `~/.gemini/config/mods/`.

### Step 2: Running the Background Daemon

Choose between the interactive Windows launcher or npm CLI scripts:

#### Option A: Interactive Windows Launcher (Recommended)
```bat
.\start-daemon.bat
```

Select from the interactive menu:
- `[1] Iniciar en segundo plano`: Runs the daemon with a Windows System Tray icon.
- `[2] Ver estado del daemon`: Reports PID, tray process, and startup status.
- `[3] Detener daemon`: Terminates running background daemons cleanly.
- `[4] Instalar en el inicio de Windows`: Registers the daemon in Windows Startup (`shell:startup`).
- `[5] Desinstalar del inicio de Windows`: Unregisters auto-start persistence.

#### Option B: NPM CLI Commands
```bash
# Start background daemon with System Tray
npm run daemon:start

# Inspect status and PID tracking
npm run daemon:status

# Stop background daemon and tray icon
npm run daemon:stop

# Install into Windows Startup
npm run daemon:install

# Remove from Windows Startup
npm run daemon:uninstall

# Run directly in foreground (debug mode)
npm run daemon
```

---

## Verification & Diagnostics

```bash
# Run complete test suite (288 passing tests)
npm test

# Probe active CDP debugging endpoint
npm run probe:cdp

# Inspect DOM structure of running Antigravity 2.0
npm run probe:dom

# Track Antigravity and Node processes
npm run probe:proc
```

---

## Project Structure

```text
mods-antigravity2.0/
├── framework/                       # Core Mod Framework & Runtime
│   ├── core/
│   │   ├── CdpPortResolver.js       # Auto-discovers Electron CDP debug port
│   │   ├── CdpWebSocketClient.js    # Dispatches JS payloads via CDP WebSockets
│   │   ├── ModDaemon.js             # Autonomous background watcher & CDP supervisor
│   │   ├── ModHost.js               # Central host orchestrator & lifecycle manager
│   │   ├── ModLoader.js             # Compiles mods, binds events, manages portals
│   │   └── SlotManager.js           # Multi-panel slot injection & anchor targeting
│   ├── sdk/
│   │   ├── AntigravityMod.js        # Base contract for custom mods
│   │   └── StyleIsolator.js         # CSS scoping with portal & keyframes support
│   ├── services/
│   │   ├── AgentDiscoveryService.js # Dynamic scanner for agent.md & *.agent.md files
│   │   ├── AgentSyncServer.js       # Local HTTP bridge server (ports 53912/53913)
│   │   ├── GitService.js            # Git DAG topology, lane allocation & avatar service
│   │   ├── GitHubCliService.js      # GitHub CLI integration for PRs & CI/CD status
│   │   ├── RemoteHostServer.js      # Remote mesh server for peer sync & SSE streams
│   │   ├── TailscaleDiscoveryService.js # Zero-config peer discovery via Tailscale mesh
│   │   ├── TelemetryService.js      # Cached per-chat transcript & token analyzer
│   │   ├── VcsOrchestrator.js       # Lazy VCS aggregator (Git + GitHub CLI)
│   │   └── WindowsDaemonService.js  # Startup persistence & System Tray supervisor
│   └── index.js                     # Unified framework entrypoint
├── mods/                            # User-Facing Injected Mods
│   ├── agent-selector/              # Specialist catalog & in-chat role injector
│   │   ├── components/
│   │   │   ├── AgentDropdownHtml.js # Floating portal dropdown template
│   │   │   ├── AgentIcons.js        # Lucide SVG icons & Focus reticle
│   │   │   └── AgentIconSvg.js      # Fedora hat + sunglasses SVG icon
│   │   ├── manifest.json
│   │   └── styles.css
│   ├── context-tachometer/          # Per-chat token speedometer & popover
│   │   ├── components/
│   │   │   ├── GaugeSvg.js          # SVG 240° gradient speedometer
│   │   │   └── PopoverHtml.js       # Detailed telemetry breakdown card
│   │   ├── manifest.json
│   │   └── styles.css
│   ├── git-graph/                   # Auxiliary pane commit DAG & CI/CD inspector
│   │   ├── components/
│   │   │   ├── GitGraphPanelHtml.js # Topological commit tree & inspector card
│   │   │   ├── GitGraphSvg.js       # Bezier curve lane rendering engine
│   │   │   └── PrCiCardHtml.js      # GitHub PR and CI/CD status cards
│   │   ├── manifest.json
│   │   └── styles.css
│   ├── model-slots/                 # Dual-Slot Planner & Builder model selector
│   │   ├── components/
│   │   │   └── ModelSlotsHtml.js    # Hierarchical model packs & sync controls
│   │   ├── manifest.json
│   │   └── styles.css
│   ├── mods-manager/                # Quick Shortcuts Hub control panel & switches
│   │   ├── components/
│   │   │   └── ModsManagerHtml.js   # Portal card panel with toggle switches
│   │   ├── manifest.json
│   │   └── styles.css
│   ├── pit-wall/                    # All-time telemetry, streaks & cost analytics
│   │   ├── components/
│   │   │   └── PitWallHtml.js       # 60-day charts, heatmap & model cost breakdown
│   │   ├── manifest.json
│   │   └── styles.css
│   └── voice-assistant/             # Real-time TTS & action narrator
│       ├── components/
│       │   └── VoiceHudBoxHtml.js   # Semantic Top HUD box-in-box markup
│       ├── services/
│       │   ├── ActionNarratorService.js # Real-time thought & tool action translator
│       │   └── TextSanitizer.js     # Code & markdown payload cleaner
│       ├── manifest.json
│       └── styles.css
├── dist/                            # Production bundled distributions
├── docs/                            # Architecture specs, guides & visual assets
├── tests/                           # Unit & functional test suite (288 tests)
├── tools/                           # Diagnostic CLI utilities & packaging scripts
├── build.js                         # Production bundler
├── CONTRIBUTING.md                  # Development principles & workflow
├── LICENSE                          # Apache License 2.0
├── package.json                     # Package metadata & npm scripts
├── README.md                        # Documentation & visual overview
├── SECURITY.md                      # Security policy & threat model
└── start-daemon.bat                 # Windows Tray & background service manager
```

---

## Governance & Contributing

We welcome contributions! Please review our [Contributing Guidelines](CONTRIBUTING.md) and [Security Policy](SECURITY.md) before submitting Pull Requests.

---

## Author

**Victor Manuel Martinez Munoz** (`@NezerkC`)  
Software Technician & Software Engineering Student — DUOC UC, Alameda Campus  
Santiago, Chile

---

## License

This project is licensed under the [Apache License, Version 2.0](LICENSE).
