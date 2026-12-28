import "../styles/terminal-cli.css";
import { isSFXEnabled, playClick, playHover, playWarp, toggleSFX } from "./audio-synth.js";

const PROJECTS = [
  {
    id: "SYS.01",
    name: "ResViT-Tiny",
    desc: "Lightweight Hybrid Segmentation (FastResUNet) on Pascal VOC 2012",
    url: "https://github.com/tanish-ml/ResViT-Tiny",
  },
  {
    id: "SYS.02",
    name: "DocuMind",
    desc: "Local RAG Document Analyst Chatbot (LangChain + ChromaDB)",
    url: "https://github.com/tanish-ml/DocuMind",
  },
  {
    id: "SYS.03",
    name: "TubeIntel",
    desc: "AI YouTube Summarizer & Multi-Video Researcher (Streamlit + OpenAI)",
    url: "https://github.com/tanish-ml/TubeIntel",
  },
  {
    id: "SYS.04",
    name: "quantum-circuit-extraction",
    desc: "Quantum Circuit Dataset extraction pipeline from scientific literature",
    url: "https://github.com/tanish-ml/quantum-circuit-extraction",
  },
  {
    id: "SYS.05",
    name: "edge-device-ml-regression",
    desc: "ML Regression & Rule-Based models optimized for Edge Devices",
    url: "https://github.com/tanish-ml/edge-device-ml-regression",
  },
  {
    id: "SYS.06",
    name: "Cross-Device-BLE-Localization-System",
    desc: "Cross-Device Bluetooth Low Energy Localization System",
    url: "https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",
  },
  {
    id: "SYS.07",
    name: "netmambaplus_xai",
    desc: "Explainable AI (XAI) interpretability applied to Netmamba+",
    url: "https://github.com/tanish-ml/netmambaplus_xai",
  },
];

const COMMAND_NAMES = [
  "help",
  "whoami",
  "about",
  "ls projects",
  "skills",
  "goto about",
  "goto projects",
  "goto explore",
  "goto skill-tree",
  "goto dl",
  "goto fl",
  "warp",
  "sfx",
  "contact",
  "clear",
  "exit",
];

let overlayEl = null;
let dialogEl = null;
let outputEl = null;
let inputEl = null;
let isOpen = false;
let initialized = false;
let lastFocusedEl = null;
let callbacks = { onWarp: null, onToggleSFX: null };
const history = [];
let historyIndex = -1;

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function appendLine(content, variant = "") {
  if (!outputEl) return;
  const line = createEl("div", `tcli-line ${variant}`.trim());
  if (typeof content === "string") {
    line.textContent = content;
  } else {
    line.appendChild(content);
  }
  outputEl.appendChild(line);
  outputEl.scrollTop = outputEl.scrollHeight;
}

function appendCommandEcho(raw) {
  const row = createEl("div", "tcli-echo");
  const prompt = createEl("span", "tcli-prompt", "tanish@edge:~$");
  const cmd = createEl("span", "tcli-echo-cmd", raw);
  row.append(prompt, cmd);
  appendLine(row);
}

function renderBanner() {
  if (!outputEl) return;
  const banner = createEl("div", "tcli-banner");
  banner.append(
    createEl("div", "tcli-banner-title", "TANISH_OS v2.6 // NEURAL_MAINFRAME CLI"),
    createEl(
      "div",
      "tcli-banner-sub",
      'Connected via encrypted edge relay. Type "help" for available commands or tap a chip below.',
    ),
  );
  outputEl.appendChild(banner);
}

function makeExternalLink(label, href, className = "tcli-link") {
  const a = createEl("a", className, label);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.addEventListener("mouseenter", () => playHover());
  a.addEventListener("click", () => playClick());
  return a;
}

function runCommand(rawInput) {
  const raw = rawInput.trim();
  if (!raw) return;

  playClick();
  history.unshift(raw);
  if (history.length > 40) history.pop();
  historyIndex = -1;

  appendCommandEcho(raw);

  const normalized = raw.toLowerCase().replace(/\s+/g, " ");
  const [head, ...rest] = normalized.split(" ");
  const arg = rest.join(" ");

  if (normalized === "help" || normalized === "?") {
    const grid = createEl("div", "tcli-help-grid");
    const rows = [
      ["help", "Show this command directory"],
      ["whoami / about", "Profile & research focus"],
      ["ls projects", "List all 7 GitHub repositories"],
      ["skills", "Core ML, Edge AI & Systems stack"],
      ["goto <target>", "about | projects | explore | skill-tree | dl | fl"],
      ["warp", "Trigger WebGL hyperspace warp burst"],
      ["sfx", "Toggle procedural Web Audio SFX"],
      ["contact", "Email, GitHub, LinkedIn & Instagram"],
      ["clear", "Clear terminal output buffer"],
      ["exit", "Close neural terminal overlay"],
    ];
    rows.forEach(([cmd, desc]) => {
      const item = createEl("div", "tcli-help-row");
      item.append(
        createEl("span", "tcli-cmd-tag", cmd),
        createEl("span", "tcli-cmd-desc", desc),
      );
      grid.appendChild(item);
    });
    appendLine(grid);
    return;
  }

  if (normalized === "whoami" || normalized === "about") {
    const box = createEl("div", "tcli-block");
    box.append(
      createEl("div", "tcli-accent-cyan", "TANISH MITTAL // MACHINE LEARNING ENGINEER"),
      createEl(
        "div",
        "tcli-text",
        "Architecting lightweight neural networks, RAG pipelines, explainable AI tooling, and edge-ready computer vision systems.",
      ),
      createEl(
        "div",
        "tcli-muted",
        "[ FOCUS: EDGE_AI | COMPUTER_VISION | GENERATIVE_NLP | XAI ]",
      ),
    );
    appendLine(box);
    return;
  }

  if (
    normalized === "ls projects" ||
    normalized === "ls -la projects" ||
    normalized === "projects" ||
    normalized === "ls"
  ) {
    const list = createEl("div", "tcli-project-list");
    list.appendChild(
      createEl("div", "tcli-muted", `total ${PROJECTS.length} active repositories`),
    );
    PROJECTS.forEach((p) => {
      const row = createEl("div", "tcli-project-row");
      const top = createEl("div", "tcli-project-top");
      top.append(
        createEl("span", "tcli-sys-id", p.id),
        makeExternalLink(p.name, p.url, "tcli-link tcli-project-link"),
      );
      row.append(top, createEl("div", "tcli-project-desc", p.desc));
      list.appendChild(row);
    });
    appendLine(list);
    return;
  }

  if (normalized === "skills") {
    const block = createEl("div", "tcli-block");
    const groups = [
      ["ML / AI", "PyTorch, Transformers, LangChain, ChromaDB, OpenCV, XAI, Scikit-learn"],
      ["EDGE / IOT", "Quantization, BLE Localization, Regression & Rule-Based Edge Models"],
      ["SYSTEMS", "Python, C++, JavaScript/ES6+, Three.js, GLSL, D3.js, Vite, Git"],
      ["VISUAL", "Interactive Scrollytelling, Neural Architecture Visualization, Shaders"],
    ];
    groups.forEach(([label, val]) => {
      const row = createEl("div", "tcli-kv");
      row.append(
        createEl("span", "tcli-cmd-tag", `[${label}]`),
        createEl("span", "tcli-text", val),
      );
      block.appendChild(row);
    });
    appendLine(block);
    return;
  }

  if (head === "goto" || head === "cd" || head === "open") {
    const routes = {
      about: { type: "hash", target: "#about", label: "About / Hero" },
      projects: { type: "hash", target: "#projects", label: "Projects Tunnel" },
      explore: { type: "hash", target: "#explore", label: "Explore Vault" },
      "skill-tree": { type: "page", target: "skill-tree.html", label: "Skill Tree (D3)" },
      skills: { type: "page", target: "skill-tree.html", label: "Skill Tree (D3)" },
      dl: {
        type: "page",
        target: "deep-learning-architecture.html",
        label: "Deep Learning Scrollytelling",
      },
      "deep-learning": {
        type: "page",
        target: "deep-learning-architecture.html",
        label: "Deep Learning Scrollytelling",
      },
      fl: {
        type: "page",
        target: "federated-learning.html",
        label: "Federated Edge AI",
      },
      federated: {
        type: "page",
        target: "federated-learning.html",
        label: "Federated Edge AI",
      },
    };
    const match = routes[arg];
    if (!match) {
      appendLine(
        `Invalid target "${arg || "(empty)"}". Try: goto about | projects | explore | skill-tree | dl | fl`,
        "tcli-error",
      );
      return;
    }

    appendLine(`> Routing to ${match.label}...`, "tcli-accent-cyan");
    if (match.type === "hash") {
      const el = document.querySelector(match.target);
      closeTerminalCLI();
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.location.hash = match.target;
      }
    } else {
      setTimeout(() => {
        window.location.href = match.target;
      }, 220);
    }
    return;
  }

  if (normalized === "warp") {
    if (typeof callbacks.onWarp === "function") {
      callbacks.onWarp();
    }
    playWarp(1.45);
    appendLine(
      "> HYPERSPACE ENGAGED :: neural velocity spike active for 1.5s",
      "tcli-accent-magenta",
    );
    return;
  }

  if (normalized === "sfx") {
    const enabled =
      typeof callbacks.onToggleSFX === "function"
        ? Boolean(callbacks.onToggleSFX())
        : toggleSFX();
    appendLine(
      `> AUDIO_SYNTH :: ${enabled ? "ONLINE [SFX: ON]" : "MUTED [SFX: OFF]"}`,
      enabled ? "tcli-accent-cyan" : "tcli-muted",
    );
    return;
  }

  if (normalized === "contact") {
    const block = createEl("div", "tcli-block");
    const links = [
      [
        "EMAIL",
        "tanishmittal2212@gmail.com",
        "https://mail.google.com/mail/?view=cm&fs=1&to=tanishmittal2212@gmail.com",
      ],
      ["GITHUB", "github.com/tanish-ml", "https://github.com/tanish-ml"],
      [
        "LINKEDIN",
        "linkedin.com/in/tanish-mittal-42318924a",
        "https://www.linkedin.com/in/tanish-mittal-42318924a/",
      ],
      [
        "INSTAGRAM",
        "@nottanishmittal",
        "https://www.instagram.com/nottanishmittal/",
      ],
    ];
    links.forEach(([label, text, href]) => {
      const row = createEl("div", "tcli-kv");
      row.append(
        createEl("span", "tcli-cmd-tag", label),
        makeExternalLink(text, href),
      );
      block.appendChild(row);
    });
    appendLine(block);
    return;
  }

  if (normalized === "clear" || normalized === "cls") {
    if (outputEl) outputEl.innerHTML = "";
    renderBanner();
    return;
  }

  if (normalized === "exit" || normalized === "quit" || normalized === "close") {
    closeTerminalCLI();
    return;
  }

  appendLine(
    `command not found: "${raw}". Type "help" for valid commands.`,
    "tcli-error",
  );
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

  // Neat focus trap inside modal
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
  overlayEl = createEl("div", "tcli-overlay");
  overlayEl.id = "terminal-cli-overlay";
  overlayEl.hidden = true;
  overlayEl.setAttribute("aria-hidden", "true");

  dialogEl = createEl("div", "tcli-modal");
  dialogEl.setAttribute("role", "dialog");
  dialogEl.setAttribute("aria-modal", "true");
  dialogEl.setAttribute("aria-label", "Cyberpunk Terminal CLI");

  // Header bar
  const header = createEl("div", "tcli-header");
  const titleWrap = createEl("div", "tcli-title-wrap");
  const dot = createEl("span", "tcli-status-dot");
  dot.setAttribute("aria-hidden", "true");
  const title = createEl("span", "tcli-title", "TANISH_OS // NEURAL_TERMINAL");
  titleWrap.append(dot, title);

  const controls = createEl("div", "tcli-header-controls");
  controls.appendChild(createEl("span", "tcli-hint", "ESC"));
  const closeBtn = createEl("button", "tcli-close-btn", "[X]");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close terminal");
  closeBtn.addEventListener("mouseenter", () => playHover());
  closeBtn.addEventListener("click", () => {
    playClick();
    closeTerminalCLI();
  });
  controls.appendChild(closeBtn);
  header.append(titleWrap, controls);

  // Quick-action chips
  const chipsBar = createEl("div", "tcli-chips");
  ["help", "ls projects", "skills", "warp", "sfx", "contact"].forEach((cmd) => {
    const chip = createEl("button", "tcli-chip", cmd);
    chip.type = "button";
    chip.addEventListener("mouseenter", () => playHover());
    chip.addEventListener("click", () => {
      runCommand(cmd);
      inputEl?.focus();
    });
    chipsBar.appendChild(chip);
  });

  // Output scroll log
  outputEl = createEl("div", "tcli-output");
  outputEl.setAttribute("role", "log");
  outputEl.setAttribute("aria-live", "polite");

  // Input prompt bar
  const form = createEl("form", "tcli-input-row");
  const promptLabel = createEl("label", "tcli-prompt", "tanish@edge:~$");
  promptLabel.htmlFor = "tcli-input";
  inputEl = createEl("input", "tcli-input");
  inputEl.id = "tcli-input";
  inputEl.type = "text";
  inputEl.autocomplete = "off";
  inputEl.spellcheck = false;
  inputEl.placeholder = "type a command (e.g. ls projects, warp, help)";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = inputEl.value;
    inputEl.value = "";
    runCommand(val);
  });

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      historyIndex = Math.min(history.length - 1, historyIndex + 1);
      inputEl.value = history[historyIndex];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex <= 0) {
        historyIndex = -1;
        inputEl.value = "";
      } else {
        historyIndex--;
        inputEl.value = history[historyIndex];
      }
    } else if (e.key === "Tab" && !e.shiftKey && inputEl.value.trim()) {
      const partial = inputEl.value.trim().toLowerCase();
      const match = COMMAND_NAMES.find((c) => c.startsWith(partial));
      if (match && match !== partial) {
        e.preventDefault();
        inputEl.value = match;
      }
    }
  });

  form.append(promptLabel, inputEl);
  dialogEl.append(header, chipsBar, outputEl, form);
  overlayEl.appendChild(dialogEl);

  // Close when clicking backdrop outside modal
  overlayEl.addEventListener("mousedown", (e) => {
    if (e.target === overlayEl) {
      closeTerminalCLI();
    }
  });

  document.body.appendChild(overlayEl);
  renderBanner();
}

/**
 * Initializes the frosted cyberpunk terminal overlay and binds Ctrl+K / Cmd+K.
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
 * Opens the terminal overlay and focuses the CLI input.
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
  // Trigger transition on next frame
  requestAnimationFrame(() => {
    overlayEl.classList.add("is-open");
    inputEl?.focus({ preventScroll: true });
  });
  playClick();

  // Keep SFX hint subtly in sync if user opened terminal while muted
  void isSFXEnabled;
}

/**
 * Closes the terminal overlay and restores previous keyboard focus.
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
    setTimeout(hideAfter, 220);
  }

  if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
    lastFocusedEl.focus({ preventScroll: true });
  }
  lastFocusedEl = null;
}
