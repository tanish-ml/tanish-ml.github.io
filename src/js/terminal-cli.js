import "../styles/terminal-cli.css";
import { isSFXEnabled, playClick, playHover, playWarp, toggleSFX } from "./audio-synth.js";

const EMAIL = "tanishmittal2212@gmail.com";
const GITHUB_URL = "https://github.com/tanish-ml";

const ICONS = {
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  nav: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  up: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
  repo: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>`,
  copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  warp: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/></svg>`,
  audio: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  github: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
  command: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 17 5-5-5-5"/><path d="M12 17h5"/></svg>`,
};

let overlayEl = null;
let dialogEl = null;
let inputEl = null;
let listEl = null;
let statusEl = null;
let statusTimer = null;
let isOpen = false;
let initialized = false;
let lastFocusedEl = null;
let callbacks = { onWarp: null, onToggleSFX: null };
let allItems = [];
let visibleEntries = [];
let activeIndex = 0;

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function setStatus(message, isError = false) {
  if (!statusEl) return;
  if (statusTimer) clearTimeout(statusTimer);
  statusEl.textContent = message;
  statusEl.classList.toggle("is-visible", Boolean(message));
  statusEl.classList.toggle("is-error", Boolean(isError));
  if (message) {
    statusTimer = setTimeout(() => {
      statusEl?.classList.remove("is-visible");
    }, 3200);
  }
}

async function copyEmailToClipboard() {
  let copied = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(EMAIL);
      copied = true;
    }
  } catch {
    copied = false;
  }

  if (!copied) {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = EMAIL;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      copied = document.execCommand("copy");
      document.body.removeChild(textarea);
    } catch {
      copied = false;
    }
  }

  setStatus(
    copied ? `Copied ${EMAIL}` : `Email: ${EMAIL}`,
    !copied,
  );
  return copied;
}

function navigateToHash(selector) {
  const el = document.querySelector(selector);
  closeTerminalCLI();
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.hash = selector;
  }
}

function scrollToTop() {
  closeTerminalCLI();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function triggerWarpAction() {
  if (typeof callbacks.onWarp === "function") {
    callbacks.onWarp();
  }
  playWarp(1.3);
  setStatus("Hyperspace warp burst triggered");
  setTimeout(() => closeTerminalCLI(), 240);
}

function toggleSFXAction() {
  const enabled =
    typeof callbacks.onToggleSFX === "function"
      ? Boolean(callbacks.onToggleSFX())
      : toggleSFX();
  setStatus(enabled ? "Ambient SFX enabled" : "Ambient SFX muted");
  renderList(inputEl?.value || "");
}

function buildItems() {
  return [
    // Navigation
    {
      id: "nav-projects",
      group: "Navigation",
      title: "Go to Projects",
      meta: "Selected engineering & ML systems",
      keywords: "projects work repos portfolio section",
      shortcuts: ["G", "P"],
      icon: ICONS.nav,
      action: () => navigateToHash("#projects"),
    },
    {
      id: "nav-experience",
      group: "Navigation",
      title: "Go to Experience",
      meta: "OTH Amberg-Weiden & AI Think Tank",
      keywords: "experience education field log leadership oth amberg weiden aittank",
      shortcuts: ["G", "X"],
      icon: ICONS.nav,
      action: () => navigateToHash("#experience"),
    },
    {
      id: "nav-explore",
      group: "Navigation",
      title: "Go to Explore",
      meta: "Interactive lab modules & vault",
      keywords: "explore lab modules vault section",
      shortcuts: ["G", "E"],
      icon: ICONS.nav,
      action: () => navigateToHash("#explore"),
    },
    {
      id: "nav-skill-tree",
      group: "Navigation",
      title: "Open Skill Tree",
      meta: "D3 interactive capability graph",
      keywords: "skill tree d3 graph capabilities goto skill-tree",
      shortcuts: ["G", "S"],
      icon: ICONS.nav,
      href: "skill-tree.html",
      external: false,
    },
    {
      id: "nav-dl",
      group: "Navigation",
      title: "Open Deep Learning",
      meta: "Architecture scrollytelling",
      keywords: "deep learning dl architecture neural networks goto dl",
      shortcuts: ["G", "D"],
      icon: ICONS.nav,
      href: "deep-learning-architecture.html",
      external: false,
    },
    {
      id: "nav-fl",
      group: "Navigation",
      title: "Open Federated Edge AI",
      meta: "Distributed edge intelligence",
      keywords: "federated edge ai fl privacy distributed goto fl",
      shortcuts: ["G", "F"],
      icon: ICONS.nav,
      href: "federated-learning.html",
      external: false,
    },
    {
      id: "nav-top",
      group: "Navigation",
      title: "Back to Top",
      meta: "Return to overview",
      keywords: "top home hero start scroll up",
      shortcuts: ["G", "T"],
      icon: ICONS.up,
      action: () => scrollToTop(),
    },

    // Projects (all 7 repositories)
    {
      id: "proj-fastresunet",
      group: "Projects",
      title: "FastResUNet",
      meta: "ResViT-Tiny · Lightweight hybrid segmentation",
      keywords: "resvit fastresunet segmentation pascal voc computer vision",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/ResViT-Tiny",
      external: true,
    },
    {
      id: "proj-documind",
      group: "Projects",
      title: "DocuMind",
      meta: "Local RAG analyst · LangChain + ChromaDB",
      keywords: "documind rag langchain chromadb chatbot llm nlp",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/DocuMind",
      external: true,
    },
    {
      id: "proj-tubeintel",
      group: "Projects",
      title: "TubeIntel",
      meta: "Multi-video AI researcher · Streamlit + OpenAI",
      keywords: "tubeintel youtube summarizer streamlit openai nlp",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/TubeIntel",
      external: true,
    },
    {
      id: "proj-quantum",
      group: "Projects",
      title: "Quantum Circuit Extractor",
      meta: "quantum-circuit-extraction · Literature dataset pipeline",
      keywords: "quantum circuit extraction dataset literature pipeline",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/quantum-circuit-extraction",
      external: true,
    },
    {
      id: "proj-edge-ml",
      group: "Projects",
      title: "Edge ML Regression",
      meta: "edge-device-ml-regression · Compact edge models",
      keywords: "edge device ml regression rule based quantization iot",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/edge-device-ml-regression",
      external: true,
    },
    {
      id: "proj-ble",
      group: "Projects",
      title: "BLE Localization",
      meta: "Cross-Device-BLE-Localization-System · Spatial positioning",
      keywords: "ble bluetooth localization cross device indoor positioning",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",
      external: true,
    },
    {
      id: "proj-netmamba",
      group: "Projects",
      title: "Netmamba+ XAI",
      meta: "netmambaplus_xai · Explainability & interpretability",
      keywords: "netmamba netmambaplus xai explainable interpretability",
      shortcuts: ["↵"],
      icon: ICONS.repo,
      href: "https://github.com/tanish-ml/netmambaplus_xai",
      external: true,
    },

    // Actions
    {
      id: "act-resume",
      group: "Actions",
      title: "Download Resume (PDF)",
      meta: "Tanish_Mittal_Resume.pdf",
      keywords: "resume cv pdf download",
      shortcuts: ["R"],
      icon: ICONS.repo,
      href: "/Tanish_Mittal_Resume.pdf",
      external: false,
    },
    {
      id: "act-email",
      group: "Actions",
      title: `Copy Email (${EMAIL})`,
      meta: "Copy direct contact address to clipboard",
      keywords: "copy email mail contact address tanish",
      shortcuts: ["C"],
      icon: ICONS.copy,
      action: () => copyEmailToClipboard(),
    },
    {
      id: "act-warp",
      group: "Actions",
      title: "Trigger Hyperspace Warp",
      meta: "Accelerate WebGL telemetry field",
      keywords: "warp hyperspace burst webgl speed",
      shortcuts: ["W"],
      icon: ICONS.warp,
      action: () => triggerWarpAction(),
    },
    {
      id: "act-sfx",
      group: "Actions",
      title: "Toggle Ambient SFX",
      meta: () => (isSFXEnabled() ? "Currently enabled" : "Currently muted"),
      keywords: "sfx sound audio mute toggle ambient",
      shortcuts: ["M"],
      icon: ICONS.audio,
      action: () => toggleSFXAction(),
    },
    {
      id: "act-github",
      group: "Actions",
      title: "Open GitHub",
      meta: "github.com/tanish-ml",
      keywords: "github profile code repositories open",
      shortcuts: ["G", "H"],
      icon: ICONS.github,
      href: GITHUB_URL,
      external: true,
    },
  ];
}

function getTypedCommandMatch(rawQuery) {
  const q = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return null;

  if (q === "help" || q === "?") {
    return {
      title: "Run: help",
      meta: "Available: help, ls projects, warp, sfx, copy email, whoami, exit",
      run: () => {
        setStatus("Commands: help · ls projects · warp · sfx · copy email · whoami · exit");
      },
    };
  }
  if (q === "ls projects" || q === "ls" || q === "projects") {
    return {
      title: "Run: ls projects",
      meta: "Show all 7 GitHub repositories",
      run: () => {
        if (inputEl) inputEl.value = "";
        renderList("projects");
        setStatus("Showing 7 GitHub repositories");
      },
    };
  }
  if (q === "warp") {
    return {
      title: "Run: warp",
      meta: "Trigger WebGL hyperspace burst",
      run: () => triggerWarpAction(),
    };
  }
  if (q === "sfx" || q === "audio" || q === "mute") {
    return {
      title: "Run: sfx",
      meta: isSFXEnabled() ? "Mute ambient SFX" : "Enable ambient SFX",
      run: () => toggleSFXAction(),
    };
  }
  if (q === "copy email" || q === "email" || q === "contact") {
    return {
      title: "Run: copy email",
      meta: `Copy ${EMAIL}`,
      run: () => copyEmailToClipboard(),
    };
  }
  if (q === "whoami" || q === "about") {
    return {
      title: "Run: whoami",
      meta: "Tanish Mittal — Machine Learning Engineer",
      run: () => {
        setStatus("Tanish Mittal · ML Engineer (Edge AI, Computer Vision, RAG & XAI)");
      },
    };
  }
  if (q === "exit" || q === "quit" || q === "close") {
    return {
      title: "Run: exit",
      meta: "Close command palette",
      run: () => closeTerminalCLI(),
    };
  }
  return null;
}

function createShortcutBadges(shortcuts = []) {
  const wrap = createEl("span", "cp-shortcuts");
  shortcuts.forEach((key) => {
    wrap.appendChild(createEl("kbd", "cp-kbd", key));
  });
  return wrap;
}

function setActiveIndex(nextIndex) {
  if (visibleEntries.length === 0) {
    activeIndex = -1;
    return;
  }
  const count = visibleEntries.length;
  activeIndex = ((nextIndex % count) + count) % count;

  visibleEntries.forEach((entry, idx) => {
    const selected = idx === activeIndex;
    entry.el.classList.toggle("is-active", selected);
    entry.el.setAttribute("aria-selected", selected ? "true" : "false");
    if (selected) {
      entry.el.scrollIntoView({ block: "nearest" });
      if (inputEl) {
        inputEl.setAttribute("aria-activedescendant", entry.el.id);
      }
    }
  });
}

function executeEntry(entry) {
  if (!entry) return;
  playClick();
  if (entry.el.tagName === "A") {
    entry.el.click();
    return;
  }
  entry.run?.();
}

function renderList(rawQuery = "") {
  if (!listEl) return;
  listEl.innerHTML = "";
  visibleEntries = [];

  const q = rawQuery.trim().toLowerCase().replace(/\s+/g, " ");
  const typedCmd = getTypedCommandMatch(q);

  if (typedCmd) {
    const groupEl = createEl("div", "cp-group");
    groupEl.setAttribute("role", "group");
    groupEl.appendChild(createEl("div", "cp-group-label", "Command"));

    const btn = createEl("button", "cp-item cp-item-command");
    btn.type = "button";
    btn.id = "cp-opt-typed-cmd";
    btn.setAttribute("role", "option");

    const left = createEl("div", "cp-item-left");
    const iconWrap = createEl("span", "cp-item-icon");
    iconWrap.innerHTML = ICONS.command;
    const textWrap = createEl("div", "cp-item-text");
    textWrap.append(
      createEl("span", "cp-item-title", typedCmd.title),
      createEl("span", "cp-item-meta", typedCmd.meta),
    );
    left.append(iconWrap, textWrap);
    btn.append(left, createShortcutBadges(["↵"]));

    const entryIndex = visibleEntries.length;
    btn.addEventListener("mouseenter", () => {
      playHover();
      setActiveIndex(entryIndex);
    });
    btn.addEventListener("click", () => {
      playClick();
      typedCmd.run();
    });

    groupEl.appendChild(btn);
    listEl.appendChild(groupEl);
    visibleEntries.push({ el: btn, run: typedCmd.run });
  }

  const tokens = q ? q.split(" ").filter(Boolean) : [];
  const filtered = allItems.filter((item) => {
    if (tokens.length === 0) return true;
    const metaText = typeof item.meta === "function" ? item.meta() : item.meta;
    const haystack = `${item.group} ${item.title} ${metaText} ${item.keywords}`.toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });

  const groupOrder = ["Navigation", "Projects", "Actions"];
  groupOrder.forEach((groupName) => {
    const items = filtered.filter((it) => it.group === groupName);
    if (items.length === 0) return;

    const groupEl = createEl("div", "cp-group");
    groupEl.setAttribute("role", "group");
    groupEl.setAttribute("aria-label", groupName);
    groupEl.appendChild(createEl("div", "cp-group-label", groupName));

    items.forEach((item) => {
      const isLink = Boolean(item.href);
      const el = createEl(isLink ? "a" : "button", "cp-item");
      el.id = `cp-opt-${item.id}`;
      el.setAttribute("role", "option");

      if (isLink) {
        el.href = item.href;
        if (item.external) {
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        }
      } else {
        el.type = "button";
      }

      const left = createEl("div", "cp-item-left");
      const iconWrap = createEl("span", "cp-item-icon");
      iconWrap.innerHTML = item.icon;
      const textWrap = createEl("div", "cp-item-text");
      const metaText = typeof item.meta === "function" ? item.meta() : item.meta;
      textWrap.append(
        createEl("span", "cp-item-title", item.title),
        createEl("span", "cp-item-meta", metaText),
      );
      left.append(iconWrap, textWrap);

      el.append(left, createShortcutBadges(item.shortcuts));

      const entryIndex = visibleEntries.length;
      el.addEventListener("mouseenter", () => {
        playHover();
        setActiveIndex(entryIndex);
      });

      if (isLink) {
        el.addEventListener("click", () => {
          playClick();
          if (item.external) {
            setStatus(`Opened ${item.title}`);
          } else {
            closeTerminalCLI();
          }
        });
      } else {
        el.addEventListener("click", () => {
          playClick();
          item.action?.();
        });
      }

      groupEl.appendChild(el);
      visibleEntries.push({
        el,
        run: item.action,
      });
    });

    listEl.appendChild(groupEl);
  });

  if (visibleEntries.length === 0) {
    const empty = createEl("div", "cp-empty");
    empty.append(
      createEl("div", "cp-empty-title", `No matches for "${rawQuery.trim()}"`),
      createEl(
        "div",
        "cp-empty-sub",
        "Try searching projects, navigation, or commands like help, warp, sfx, or copy email.",
      ),
    );
    listEl.appendChild(empty);
    activeIndex = -1;
    inputEl?.removeAttribute("aria-activedescendant");
    return;
  }

  setActiveIndex(0);
}

function getFocusableElements() {
  if (!dialogEl) return [];
  return Array.from(
    dialogEl.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((el) => el.offsetParent !== null);
}

function handleKeydownGlobal(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (isOpen) {
      closeTerminalCLI();
    } else {
      openTerminalCLI();
    }
    return;
  }

  if (!isOpen) return;

  if (e.key === "Escape") {
    e.preventDefault();
    closeTerminalCLI();
    return;
  }

  // Focus trap inside dialog
  if (e.key === "Tab") {
    const focusables = getFocusableElements();
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first || !dialogEl.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (
      document.activeElement === last ||
      !dialogEl.contains(document.activeElement)
    ) {
      e.preventDefault();
      first.focus();
    }
  }
}

function buildOverlay() {
  allItems = buildItems();

  overlayEl = createEl("div", "cp-overlay");
  overlayEl.id = "terminal-cli-overlay";
  overlayEl.hidden = true;
  overlayEl.setAttribute("aria-hidden", "true");

  dialogEl = createEl("div", "cp-dialog");
  dialogEl.setAttribute("role", "dialog");
  dialogEl.setAttribute("aria-modal", "true");
  dialogEl.setAttribute("aria-label", "Command Palette");

  // Hardware Command Deck Header & Search Well
  const headerBar = createEl("div", "cp-header");
  const headerLeft = createEl("div", "cp-header-id");
  const deckLabel = createEl("span", "cp-deck-label", "Command Palette");
  headerLeft.append(deckLabel);

  const escBtn = createEl("button", "hw-key cp-esc-btn", "ESC");
  escBtn.type = "button";
  escBtn.setAttribute("aria-label", "Close command palette");
  escBtn.addEventListener("mouseenter", () => playHover());
  escBtn.addEventListener("click", () => {
    playClick();
    closeTerminalCLI();
  });
  headerBar.append(headerLeft, escBtn);

  const searchWrap = createEl("div", "cp-search-wrap");
  const searchWell = createEl("div", "cp-search-well");
  const searchIcon = createEl("span", "cp-search-icon");
  searchIcon.innerHTML = ICONS.search;

  inputEl = createEl("input", "cp-input");
  inputEl.id = "tcli-input";
  inputEl.type = "text";
  inputEl.autocomplete = "off";
  inputEl.spellcheck = false;
  inputEl.placeholder = "Search commands, projects, pages...";
  inputEl.setAttribute("role", "combobox");
  inputEl.setAttribute("aria-expanded", "true");
  inputEl.setAttribute("aria-controls", "cp-listbox");
  inputEl.setAttribute("aria-autocomplete", "list");

  searchWell.append(searchIcon, inputEl);
  searchWrap.append(searchWell);

  // Results listbox
  listEl = createEl("div", "cp-list");
  listEl.id = "cp-listbox";
  listEl.setAttribute("role", "listbox");
  listEl.setAttribute("aria-label", "Commands");

  // Footer with subtle telemetry & inline status feedback
  const footer = createEl("div", "cp-footer");
  const hints = createEl("div", "cp-footer-hints");
  const mkHint = (keys, label) => {
    const h = createEl("span", "cp-footer-hint");
    keys.forEach((k) => h.appendChild(createEl("kbd", "cp-kbd cp-kbd-sm", k)));
    h.appendChild(createEl("span", "", label));
    return h;
  };
  hints.append(
    mkHint(["↑", "↓"], "Navigate"),
    mkHint(["↵"], "Select"),
    mkHint(["ESC"], "Close"),
  );

  statusEl = createEl("div", "cp-status");
  statusEl.setAttribute("role", "status");
  statusEl.setAttribute("aria-live", "polite");

  footer.append(hints, statusEl);

  inputEl.addEventListener("input", () => {
    renderList(inputEl.value);
  });

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(activeIndex + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(activeIndex - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && visibleEntries[activeIndex]) {
        executeEntry(visibleEntries[activeIndex]);
      } else {
        const match = getTypedCommandMatch(inputEl.value);
        if (match) {
          playClick();
          match.run();
        }
      }
    }
  });

  dialogEl.append(headerBar, searchWrap, listEl, footer);
  overlayEl.appendChild(dialogEl);

  // Backdrop click closes dialog
  overlayEl.addEventListener("mousedown", (e) => {
    if (e.target === overlayEl) {
      closeTerminalCLI();
    }
  });

  document.body.appendChild(overlayEl);
  renderList("");
}

/**
 * Initializes the Hardware Command Deck Cmd+K / Ctrl+K Palette.
 * @param {{ onWarp?: () => void, onToggleSFX?: () => boolean }} [options]
 */
export function initTerminalCLI({ onWarp, onToggleSFX } = {}) {
  callbacks = { onWarp: onWarp || null, onToggleSFX: onToggleSFX || null };
  if (initialized) return;
  initialized = true;

  buildOverlay();
  document.addEventListener("keydown", handleKeydownGlobal);
}

/**
 * Opens the command palette and focuses the search input.
 */
export function openTerminalCLI() {
  if (!initialized) {
    initTerminalCLI();
  }
  if (!overlayEl || isOpen) return;

  lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  isOpen = true;
  overlayEl.hidden = false;
  overlayEl.setAttribute("aria-hidden", "false");
  if (inputEl) inputEl.value = "";
  renderList("");
  setStatus("");

  requestAnimationFrame(() => {
    overlayEl.classList.add("is-open");
    inputEl?.focus({ preventScroll: true });
  });
  playClick();
}

/**
 * Closes the command palette and restores previous keyboard focus.
 */
export function closeTerminalCLI() {
  if (!overlayEl || !isOpen) return;

  isOpen = false;
  overlayEl.classList.remove("is-open");
  overlayEl.setAttribute("aria-hidden", "true");

  const hideAfter = () => {
    if (!isOpen && overlayEl) {
      overlayEl.hidden = true;
    }
  };
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced) {
    hideAfter();
  } else {
    setTimeout(hideAfter, 180);
  }

  if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
    lastFocusedEl.focus({ preventScroll: true });
  }
  lastFocusedEl = null;
}
