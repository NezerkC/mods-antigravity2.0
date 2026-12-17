// SPDX-License-Identifier: Apache-2.0
// Copyright (c) 2026 Victor Manuel Martinez Munoz

/**
 * Manages target UI slots in the Antigravity 2.0 DOM and generates
 * collision-free injection payloads for registered mods across all active chat panels.
 */
export class SlotManager {
  constructor() {
    /** @type {Map<string, { selector: string, strategy: 'before'|'after'|'append'|'prepend' }>} */
    this.slots = new Map([
      ['header-actions', {
        selector: 'button[data-testid="model-selector-trigger"]',
        strategy: 'after'
      }],
      ['header-right', {
        selector: 'header, [role="banner"]',
        strategy: 'append'
      }],
      ['menubar-actions', {
        selector: 'button[data-testid="sidebar-search-button"]',
        strategy: 'after'
      }],
      ['status-bar', {
        selector: 'footer, [data-testid="status-bar"]',
        strategy: 'append'
      }],
      ['floating-dock', {
        selector: 'body',
        strategy: 'append'
      }],
      ['aux-pane-tab', {
        selector: 'button[data-testid="aux-pane-new-tab-button"]',
        strategy: 'before'
      }],
      ['chat-input-actions', {
        selector: 'button[aria-label="Record voice memo"]',
        strategy: 'before'
      }]
    ]);
  }

  /**
   * Registers a new slot or overrides an existing slot target.
   * @param {string} slotId
   * @param {{ selector: string, strategy: 'before'|'after'|'append'|'prepend' }} definition
   */
  registerSlot(slotId, definition) {
    if (!definition || !definition.selector) {
      throw new Error(`Invalid slot definition for "${slotId}". Selector is required.`);
    }
    this.slots.set(slotId, {
      selector: definition.selector,
      strategy: definition.strategy || 'append'
    });
  }

  /**
   * Retrieves definition for a given slot.
   * @param {string} slotId
   */
  getSlot(slotId) {
    const slot = this.slots.get(slotId);
    if (!slot) {
      throw new Error(`Slot "${slotId}" is not registered in SlotManager.`);
    }
    return slot;
  }

  /**
   * Gets deterministic DOM element ID for a slot container.
   * @param {string} slotId
   * @returns {string}
   */
  getContainerId(slotId) {
    return `antigravity-slot-${slotId}`;
  }

  /**
   * Computes a deterministic content signature to skip redundant innerHTML writes.
   * @param {string} html
   * @returns {string}
   */
  static computeHtmlSignature(html) {
    const text = String(html || '');
    let hash = 5381;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) + hash) ^ text.charCodeAt(i);
    }
    return `${text.length}:${(hash >>> 0).toString(36)}`;
  }

  /**
   * Returns framework-level CSS for native slot containers and the compact
   * 28x28 Shortcuts Hub mounted next to Antigravity's sidebar search button.
   * @returns {string}
   */
  static getCoreSlotCss() {
    return `
      body:has(#antigravity-slot-menubar-actions[data-hub-mode="true"]) .agy-layout-vars {
        --static-cluster-width: 222px;
      }

      #antigravity-slot-menubar-actions[data-hub-mode="true"] {
        position: relative !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 28px !important;
        height: 28px !important;
        min-width: 28px !important;
        max-width: 28px !important;
        flex-shrink: 0 !important;
        gap: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        app-region: no-drag !important;
        -webkit-app-region: no-drag !important;
      }

      #antigravity-shortcuts-hub-trigger,
      .antigravity-shortcuts-hub-btn {
        position: relative !important;
        width: 28px !important;
        height: 28px !important;
        min-width: 28px !important;
        min-height: 28px !important;
        max-width: 28px !important;
        max-height: 28px !important;
        padding: 0 !important;
        margin: 0 !important;
        border: none !important;
        border-radius: var(--nux-radius-pill, 9999px) !important;
        background: transparent !important;
        color: var(--secondary-foreground, rgba(147, 161, 161, 0.9)) !important;
        cursor: pointer !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-shrink: 0 !important;
        outline: none !important;
        user-select: none !important;
        app-region: no-drag !important;
        -webkit-app-region: no-drag !important;
        transition: background-color 0.15s ease, color 0.15s ease !important;
      }

      #antigravity-shortcuts-hub-trigger:hover,
      #antigravity-shortcuts-hub-trigger:focus-visible,
      #antigravity-shortcuts-hub-trigger.open,
      .antigravity-shortcuts-hub-btn:hover,
      .antigravity-shortcuts-hub-btn:focus-visible,
      .antigravity-shortcuts-hub-btn.open {
        background: var(--secondary, rgba(255, 255, 255, 0.115)) !important;
        color: var(--foreground, #ffffff) !important;
      }

      .antigravity-shortcuts-hub-icon-wrap {
        position: relative !important;
        width: 18px !important;
        height: 18px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        pointer-events: none !important;
      }

      .antigravity-shortcuts-hub-dot {
        position: absolute !important;
        top: 4px !important;
        right: 4px !important;
        width: 5px !important;
        height: 5px !important;
        border-radius: 9999px !important;
        background: #fbbf24 !important;
        box-shadow: 0 0 5px rgba(251, 191, 36, 0.75) !important;
        display: none !important;
        pointer-events: none !important;
      }

      .antigravity-shortcuts-hub-btn.has-desync .antigravity-shortcuts-hub-dot {
        display: block !important;
      }

      #antigravity-shortcuts-hub-drawer,
      .antigravity-shortcuts-hub-drawer {
        position: fixed !important;
        z-index: 999999 !important;
        width: 308px !important;
        max-width: calc(100vw - 16px) !important;
        padding: 8px !important;
        box-sizing: border-box !important;
        background: #161822 !important;
        background: color-mix(in srgb, var(--sidebar, #161822) 92%, #0b0d13) !important;
        -webkit-backdrop-filter: blur(18px) saturate(1.4) !important;
        backdrop-filter: blur(18px) saturate(1.4) !important;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.12)) !important;
        border-radius: 12px !important;
        box-shadow: 0 18px 44px -10px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.05) !important;
        display: none !important;
        app-region: no-drag !important;
        -webkit-app-region: no-drag !important;
      }

      #antigravity-shortcuts-hub-drawer.open,
      .antigravity-shortcuts-hub-drawer.open {
        display: flex !important;
        flex-wrap: wrap !important;
        align-items: center !important;
        gap: 6px !important;
        animation: agyShortcutsHubPopIn 0.14s cubic-bezier(0, 0, 0.2, 1) forwards;
      }

      @keyframes agyShortcutsHubPopIn {
        from {
          opacity: 0;
          transform: translateY(-4px) scale(0.98);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      #antigravity-shortcuts-hub-drawer > #antigravity-mod-model-slots {
        flex: 1 1 100% !important;
        width: 100% !important;
        min-width: 0 !important;
        height: auto !important;
        order: 1 !important;
      }

      #antigravity-shortcuts-hub-drawer #antigravity-model-slots-group,
      #antigravity-shortcuts-hub-drawer .antigravity-model-slots-group {
        display: flex !important;
        width: 100% !important;
        min-width: 0 !important;
        gap: 4px !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-model-slot-btn {
        flex: 1 1 0 !important;
        min-width: 0 !important;
        height: 28px !important;
        padding: 0 8px !important;
        border-radius: 8px !important;
        background: var(--sidebar-muted, rgba(255, 255, 255, 0.06)) !important;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.1)) !important;
        color: var(--foreground, #e2e8f0) !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-model-slot-btn:hover {
        background: var(--secondary, rgba(255, 255, 255, 0.12)) !important;
        color: var(--foreground, #ffffff) !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-model-slot-btn .model-slot-value {
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        flex: 1 1 auto !important;
        text-align: left !important;
        color: var(--foreground, #ffffff) !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-model-slot-btn .model-slot-caret {
        margin-left: auto !important;
        flex-shrink: 0 !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-planner-sync-btn {
        height: 28px !important;
        min-width: 28px !important;
        border-radius: 8px !important;
      }

      #antigravity-shortcuts-hub-drawer > #antigravity-mod-pit-wall {
        order: 2 !important;
        flex: 1 1 120px !important;
        min-width: 0 !important;
        height: 28px !important;
      }

      #antigravity-shortcuts-hub-drawer > #antigravity-mod-mods-manager {
        order: 3 !important;
        flex: 1 1 120px !important;
        min-width: 0 !important;
        height: 28px !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-pit-wall-btn,
      #antigravity-shortcuts-hub-drawer .antigravity-mods-manager-btn {
        width: 100% !important;
        height: 28px !important;
        padding: 0 10px !important;
        justify-content: center !important;
        border-radius: 8px !important;
        background: var(--sidebar-muted, rgba(255, 255, 255, 0.06)) !important;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.1)) !important;
        color: var(--secondary-foreground, rgba(255, 255, 255, 0.82)) !important;
        font-size: 12px !important;
      }

      #antigravity-shortcuts-hub-drawer .antigravity-pit-wall-btn:hover,
      #antigravity-shortcuts-hub-drawer .antigravity-mods-manager-btn:hover {
        background: var(--secondary, rgba(255, 255, 255, 0.12)) !important;
        color: var(--foreground, #ffffff) !important;
      }
    `.trim();
  }

  /**
   * Generates browser-executable JavaScript to mount a mod within a target slot
   * using default SlotManager definitions.
   * @param {string} slotId
   * @param {string} modId
   * @param {string} htmlContent
   * @returns {string}
   */
  static generateMountSnippet(slotId, modId, htmlContent) {
    return new SlotManager().generateMountSnippet(slotId, modId, htmlContent);
  }

  /**
   * Generates browser-executable JavaScript to mount a mod within a target slot
   * across ALL conversation tabs and split panels matching the selector.
   * @param {string} slotId
   * @param {string} modId
   * @param {string} htmlContent
   * @returns {string}
   */
  generateMountSnippet(slotId, modId, htmlContent) {
    const slot = this.getSlot(slotId);
    const containerId = this.getContainerId(slotId);
    const modWrapperId = `antigravity-mod-${modId}`;
    const htmlSig = SlotManager.computeHtmlSignature(htmlContent);

    return `
      (() => {
        const isDefaultSearchMenubar = '${slotId}' === 'menubar-actions' && '${slot.selector}'.includes('sidebar-search-button');
        let anchorEntries = Array.from(document.querySelectorAll('${slot.selector}'))
          .map(anchor => ({ anchor, strategy: '${slot.strategy}', isSearchHub: isDefaultSearchMenubar }));

        if ('${slotId}' === 'menubar-actions') {
          if (anchorEntries.length > 1 && isDefaultSearchMenubar) {
            anchorEntries = [anchorEntries[0]];
          }
          if (!anchorEntries.length) {
            const searchFallback = isDefaultSearchMenubar
              ? document.querySelector('button[aria-label="Search Conversations"]')
              : null;
            if (searchFallback) {
              anchorEntries = [{ anchor: searchFallback, strategy: 'after', isSearchHub: true }];
            } else {
              const menubar = document.querySelector('.shrink-0 > .bg-sidebar') ||
                              document.querySelector('.shrink-0.bg-sidebar .flex.items-center.bg-sidebar') ||
                              document.querySelector('.shrink-0 .flex.items-center.bg-sidebar') ||
                              document.querySelector('.shrink-0.bg-sidebar');
              if (menubar) {
                anchorEntries = [{ anchor: menubar, strategy: 'append', isSearchHub: false }];
              }
            }
          }
          // Purge any legacy menubar-actions container left in the project title bar
          document.querySelectorAll('[data-testid="title-menu-bar"]').forEach(tb => {
            if (tb && typeof tb.querySelectorAll === 'function') {
              tb.querySelectorAll('#${containerId}, .${containerId}').forEach(el => el.remove());
            }
          });
        }

        if (!anchorEntries.length && '${slotId}' === 'aux-pane-tab') {
          const sidePanelNewTabBtns = Array.from(document.querySelectorAll('button[data-testid="side-panel-new-tab-button"]'));
          if (sidePanelNewTabBtns.length) {
            anchorEntries = sidePanelNewTabBtns.map(anchor => ({ anchor, strategy: 'before' }));
          } else {
            let auxBars = Array.from(document.querySelectorAll('[data-active-tab-id], [data-side-panel-strip="true"]'));
            if (!auxBars.length) {
              auxBars = Array.from(document.querySelectorAll('.shrink-0.flex.items-center.gap-0\\\\.5.border-b'));
            }
            if (!auxBars.length) {
              auxBars = Array.from(document.querySelectorAll('div[class*="shrink-0"][class*="border-b"]'));
            }
            for (const auxBar of auxBars) {
              const newTabBtn = auxBar.querySelector('button[data-testid="side-panel-new-tab-button"], button[data-testid="aux-pane-new-tab-button"]');
              if (newTabBtn) {
                anchorEntries.push({ anchor: newTabBtn, strategy: 'before' });
              } else {
                const tabScrollStrip = auxBar.querySelector('.overflow-x-auto');
                if (tabScrollStrip) {
                  anchorEntries.push({ anchor: tabScrollStrip, strategy: 'after' });
                } else {
                  anchorEntries.push({ anchor: auxBar, strategy: 'append' });
                }
              }
            }
          }
        }

        const usesSiblingStrategy = anchorEntries.length
          ? anchorEntries.some(e => e.strategy === 'before' || e.strategy === 'after')
          : (!('${slotId}' === 'menubar-actions') && ('${slot.strategy}' === 'before' || '${slot.strategy}' === 'after'));

        // Clean up any misplaced legacy slot containers that were injected directly inside non-flex wrappers
        if (usesSiblingStrategy) {
          document.querySelectorAll('#${containerId}').forEach(el => {
            const parent = el.parentElement;
            const parentCls = parent && typeof parent.className === 'string' ? parent.className : '';
            if (parent && !parentCls.includes('flex') && !parent.hasAttribute('data-active-tab-id') && !parent.hasAttribute('data-side-panel-strip')) {
              el.remove();
            }
          });
        }

        const ensureHubShell = (container) => {
          if (container.getAttribute('data-hub-mode') !== 'true') {
            container.setAttribute('data-hub-mode', 'true');
          }
          if (container.style.width !== '28px') container.style.width = '28px';
          if (container.style.height !== '28px') container.style.height = '28px';
          if (container.style.minWidth !== '28px') container.style.minWidth = '28px';
          if (container.style.maxWidth !== '28px') container.style.maxWidth = '28px';
          if (container.style.gap !== '0px') container.style.gap = '0px';

          let trigger = container.querySelector('#antigravity-shortcuts-hub-trigger');
          if (!trigger) {
            trigger = document.createElement('button');
            trigger.id = 'antigravity-shortcuts-hub-trigger';
            trigger.className = 'agy-button agy-button-icon-lg inline-flex items-center font-medium transition-colors select-none outline-none cursor-pointer justify-center h-7 w-7 shrink-0 flex items-center justify-center rounded-lg group bg-transparent text-secondary-foreground hover:text-foreground hover:bg-secondary focus-visible:text-foreground focus-visible:bg-secondary antigravity-shortcuts-hub-btn';
            trigger.setAttribute('type', 'button');
            trigger.setAttribute('aria-label', 'Quick Shortcuts');
            trigger.setAttribute('aria-haspopup', 'true');
            trigger.setAttribute('aria-expanded', 'false');
            trigger.setAttribute('title', 'Quick Shortcuts');
            trigger.style.setProperty('app-region', 'no-drag');
            trigger.innerHTML = '<span class="antigravity-shortcuts-hub-icon-wrap"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="pointer-events-none outline-none"><rect x="3.5" y="3.5" width="7" height="7" rx="1.75"></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.75"></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.75"></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.75"></rect></svg></span><span id="antigravity-shortcuts-hub-dot" class="antigravity-shortcuts-hub-dot" aria-hidden="true"></span>';
            container.appendChild(trigger);
          }

          let drawer = container.querySelector('#antigravity-shortcuts-hub-drawer');
          if (!drawer) {
            drawer = document.createElement('div');
            drawer.id = 'antigravity-shortcuts-hub-drawer';
            drawer.className = 'antigravity-shortcuts-hub-drawer';
            drawer.setAttribute('role', 'menu');
            drawer.setAttribute('aria-label', 'Quick Shortcuts Menu');
            drawer.hidden = true;
            drawer.style.display = 'none';
            drawer.style.position = 'fixed';
            drawer.style.setProperty('app-region', 'no-drag');
            container.appendChild(drawer);
          }

          Array.from(container.children || []).forEach(child => {
            if (child && child !== trigger && child !== drawer && typeof child.id === 'string' && child.id.startsWith('antigravity-mod-')) {
              drawer.appendChild(child);
            }
          });

          return drawer;
        };

        const ensureSlotSizing = (container, isSearchHub) => {
          if (isSearchHub) {
            ensureHubShell(container);
            return;
          }
          if (container.style.minWidth !== '0') container.style.minWidth = '0';
          if (container.style.maxWidth !== '100%') container.style.maxWidth = '100%';
        };

        const syncModNode = (container, isSearchHub) => {
          const useHub = Boolean(isSearchHub || container.getAttribute('data-hub-mode') === 'true');
          ensureSlotSizing(container, useHub);
          const hostParent = useHub ? (container.querySelector('#antigravity-shortcuts-hub-drawer') || container) : container;
          let modNode = container.querySelector('#${modWrapperId}');
          if (!modNode) {
            modNode = document.createElement('div');
            modNode.id = '${modWrapperId}';
            modNode.className = '${modWrapperId}';
            modNode.style.display = 'inline-flex';
            modNode.style.alignItems = 'center';
            modNode.style.height = '28px';
            if ('${slotId}' === 'header-actions') {
              modNode.style.minWidth = '0';
              modNode.style.maxWidth = '100%';
            }
            hostParent.appendChild(modNode);
          } else if (modNode.parentElement !== hostParent) {
            hostParent.appendChild(modNode);
          }
          if (modNode.getAttribute('data-version') !== '2') {
            modNode.setAttribute('data-version', '2');
          }
          const prevSig = modNode.getAttribute('data-render-hash') || modNode.getAttribute('data-sig');
          const isLiveStateMod = '${modId}' === 'agent-selector' || '${modId}' === 'context-tachometer';
          if (!modNode.firstElementChild || (!isLiveStateMod && prevSig !== '${htmlSig}')) {
            modNode.innerHTML = ${JSON.stringify(htmlContent)};
            modNode.setAttribute('data-sig', '${htmlSig}');
            modNode.setAttribute('data-render-hash', '${htmlSig}');
          }
        };

        const activeSearchHub = anchorEntries.some(e => Boolean(e.isSearchHub));

        // If containers already exist in the DOM, ensure mod nodes are hydrated without redundant innerHTML churn
        document.querySelectorAll('#${containerId}').forEach(c => syncModNode(c, activeSearchHub));

        if (!anchorEntries.length) return;

        for (const { anchor, strategy, isSearchHub } of anchorEntries) {
          let parent;
          let targetItem = anchor;

          if (strategy === 'append' || strategy === 'prepend') {
            parent = anchor;
          } else {
            parent = anchor.parentElement;
            if (!parent) continue;

            const candidateFlex = anchor.parentElement ? (
              anchor.parentElement.closest('.flex.items-center.gap-1') || 
              anchor.parentElement.closest('.flex.items-center') || 
              anchor.parentElement.closest('.flex')
            ) : null;

            if (candidateFlex && candidateFlex.contains(anchor)) {
              let curr = anchor;
              while (curr.parentElement && curr.parentElement !== candidateFlex) {
                curr = curr.parentElement;
              }
              if (curr.parentElement === candidateFlex) {
                parent = candidateFlex;
                targetItem = curr;
              }
            }
          }

          if (isSearchHub) {
            document.querySelectorAll('#${containerId}').forEach(existing => {
              if (existing.parentElement && existing.parentElement !== parent) {
                existing.remove();
              }
            });
          }

          let container = parent.querySelector('#${containerId}');
          if (!container) {
            container = document.createElement('div');
            container.id = '${containerId}';
            container.className = 'antigravity-slot-container ${containerId}';
            container.style.display = 'inline-flex';
            container.style.alignItems = 'center';
            container.style.gap = isSearchHub ? '0px' : '6px';
            container.style.height = isSearchHub ? '28px' : '100%';
            container.style.minWidth = isSearchHub ? '28px' : '0';
            container.style.maxWidth = isSearchHub ? '28px' : '100%';
            container.style.setProperty('app-region', 'no-drag');

            if (strategy === 'after') {
              if (targetItem.nextSibling) {
                parent.insertBefore(container, targetItem.nextSibling);
              } else {
                parent.appendChild(container);
              }
            } else if (strategy === 'before') {
              parent.insertBefore(container, targetItem);
            } else if (strategy === 'prepend') {
              parent.prepend(container);
            } else {
              parent.appendChild(container);
            }
          } else {
            // Ensure slot container remains in the expected position relative to targetItem
            if (strategy === 'after' && (container.parentElement !== parent || container.previousElementSibling !== targetItem)) {
              if (targetItem.nextSibling) {
                parent.insertBefore(container, targetItem.nextSibling);
              } else {
                parent.appendChild(container);
              }
            } else if (strategy === 'before' && (container.parentElement !== parent || container.nextElementSibling !== targetItem)) {
              parent.insertBefore(container, targetItem);
            } else if (strategy === 'prepend' && (container.parentElement !== parent || parent.firstElementChild !== container)) {
              parent.prepend(container);
            } else if (strategy === 'append' && container.parentElement !== parent) {
              parent.appendChild(container);
            }
          }

          syncModNode(container, isSearchHub);
        }
      })();
    `;
  }

  /**
   * Generates browser-executable JavaScript to mount a mod within a target slot
   * across ALL conversation tabs and split panels matching the selector.
   * @param {Object} params
   * @param {string} params.slotId
   * @param {string} params.modId
   * @param {string} params.htmlContent
   * @returns {string} Executable JavaScript.
   */
  generateMountCode({ slotId, modId, htmlContent }) {
    return this.generateMountSnippet(slotId, modId, htmlContent);
  }
}
