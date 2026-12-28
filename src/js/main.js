import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "/adaptive-fps.js";
import { initWebGL, setScrollVelocity, triggerWarpBurst } from "./webgl-bg.js";
import { initTerminalCLI, openTerminalCLI } from "./terminal-cli.js";
import { toggleSFX, playHover, playClick, playWarp } from "./audio-synth.js";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const isTouchDevice = window.matchMedia(
  "(hover: none) and (pointer: coarse)",
).matches;

function setMenuOpen(isOpen) {
  const menu = document.getElementById("sidebar");
  const toggleBtn = document.getElementById("menu-toggle");
  if (!menu) return;
  menu.classList.toggle("open", isOpen);
  menu.setAttribute("aria-hidden", String(!isOpen));
  menu.toggleAttribute("inert", !isOpen);
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  }
}

window.toggleMenu = function () {
  const menu = document.getElementById("sidebar");
  if (!menu) return;
  setMenuOpen(!menu.classList.contains("open"));
};

window.openGame = function (url) {
  const frame = document.getElementById("game-frame");
  const modal = document.getElementById("game-modal");
  if (!frame || !modal) return;
  frame.src = url;
  modal.style.display = "block";
  document.body.style.overflow = "hidden";
  document.body.classList.add("modal-active");
};

window.closeGame = function () {
  const frame = document.getElementById("game-frame");
  const modal = document.getElementById("game-modal");
  if (!frame || !modal) return;
  modal.style.display = "none";
  frame.src = "";
  document.body.style.overflow = "";
  document.body.classList.remove("modal-active");
};

function syncSFXButton(enabled) {
  const btn = document.getElementById("sfx-toggle");
  if (!btn) return;
  const isOn = Boolean(enabled);
  btn.setAttribute("aria-pressed", String(isOn));
  btn.title = isOn ? "Sound effects: On" : "Sound effects: Off";
}

function initHUDControls() {
  const terminalBtn = document.getElementById("terminal-toggle");
  const heroCmdBtn = document.getElementById("hero-cmd-btn");
  const sfxBtn = document.getElementById("sfx-toggle");

  const handleOpenCLI = () => {
    playClick();
    openTerminalCLI();
  };

  if (terminalBtn) terminalBtn.addEventListener("click", handleOpenCLI);
  if (heroCmdBtn) heroCmdBtn.addEventListener("click", handleOpenCLI);

  if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
      const enabled = toggleSFX();
      syncSFXButton(enabled);
      if (enabled) playClick();
    });
  }

  document.querySelectorAll(".interactive").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      if (!isTouchDevice) playHover();
    });
    el.addEventListener("click", () => {
      if (
        el.id === "sfx-toggle" ||
        el.id === "terminal-toggle" ||
        el.id === "hero-cmd-btn"
      ) {
        return;
      }
      playClick();
    });
  });

  initTerminalCLI({
    onWarp: () => {
      triggerWarpBurst();
      playWarp(1);
    },
    onToggleSFX: () => {
      const enabled = toggleSFX();
      syncSFXButton(enabled);
      if (enabled) playClick();
    },
  });
}

function initNavScrollSpy() {
  const links = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  if (links.length === 0) return;

  const sections = links
    .map((link) => {
      const id = link.dataset.section;
      const el = document.getElementById(id);
      return el ? { id, el, link } : null;
    })
    .filter(Boolean);

  if (sections.length === 0) return;

  let activeId = "";
  const setActive = (id) => {
    if (id === activeId) return;
    activeId = id;
    sections.forEach((s) => {
      const isMatch = s.id === id;
      s.link.classList.toggle("active", isMatch);
      if (isMatch) {
        s.link.setAttribute("aria-current", "location");
      } else {
        s.link.removeAttribute("aria-current");
      }
    });
  };

  const update = () => {
    const nearBottom =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 48;
    if (nearBottom) {
      setActive(sections[sections.length - 1].id);
      return;
    }

    const probeY = window.scrollY + Math.min(220, window.innerHeight * 0.28);
    let current = sections[0].id;
    for (const s of sections) {
      const top = s.el.getBoundingClientRect().top + window.scrollY;
      if (probeY >= top) {
        current = s.id;
      }
    }
    setActive(current);
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function initCopyEmail() {
  const btn = document.getElementById("copy-email-btn");
  const badge = document.getElementById("copy-email-badge");
  if (!btn || !badge) return;

  const label = badge.querySelector(".copy-label");
  const defaultText = label ? label.textContent : "COPY_EMAIL";
  let resetTimer = null;

  const copyFallback = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch {
      // ignore
    }
    document.body.removeChild(ta);
  };

  btn.addEventListener("click", async () => {
    const email = btn.dataset.email || "tanishmittal2212@gmail.com";
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        copyFallback(email);
      }
    } catch {
      copyFallback(email);
    }

    btn.classList.add("is-copied");
    if (label) label.textContent = "COPIED ●";
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.classList.remove("is-copied");
      if (label) label.textContent = defaultText;
    }, 2000);
  });
}

function initKeyboardChords() {
  let gArmed = false;
  let gTimer = null;

  const isTyping = (target) => {
    if (!target) return false;
    const tag = target.tagName;
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      target.isContentEditable
    );
  };

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTyping(e.target)) return;

    const key = e.key.toLowerCase();
    if (key === "g") {
      gArmed = true;
      clearTimeout(gTimer);
      gTimer = setTimeout(() => {
        gArmed = false;
      }, 900);
      return;
    }

    if (!gArmed) return;
    gArmed = false;
    clearTimeout(gTimer);

    const routes = {
      p: () => {
        document
          .getElementById("projects")
          ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      },
      e: () => {
        document
          .getElementById("explore")
          ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      },
      s: () => {
        window.location.href = "skill-tree.html";
      },
      d: () => {
        window.location.href = "deep-learning-architecture.html";
      },
      f: () => {
        window.location.href = "federated-learning.html";
      },
      t: () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      },
    };

    if (routes[key]) {
      e.preventDefault();
      playClick();
      routes[key]();
    }
  });
}

function initPageTransitions() {
  document.body.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (
      link &&
      link.hostname === window.location.hostname &&
      link.target !== "_blank" &&
      link.href.includes(".html")
    ) {
      if (link.hash && link.pathname === window.location.pathname) return;
      e.preventDefault();
      document.body.classList.add("page-leaving");
      setTimeout(() => {
        window.location.href = link.href;
      }, 180);
    }
  });
}

function initCursorReticle() {
  if (prefersReducedMotion || isTouchDevice) return;
  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;
  if (!finePointer) return;

  const cursor = document.getElementById("cyber-cursor");
  if (!cursor) return;

  let targetX = -100;
  let targetY = -100;
  let curX = -100;
  let curY = -100;
  let initialized = false;
  let rafId = null;

  const tick = () => {
    curX += (targetX - curX) * 0.28;
    curY += (targetY - curY) * 0.28;
    cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    if (Math.abs(targetX - curX) > 0.2 || Math.abs(targetY - curY) > 0.2) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!initialized) {
        initialized = true;
        curX = targetX;
        curY = targetY;
        cursor.style.display = "block";
        cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        cursor.classList.add("is-visible");
      } else if (!cursor.classList.contains("is-visible")) {
        cursor.classList.add("is-visible");
      }
      const isHover = Boolean(
        e.target.closest(".interactive, a, button, [role='button']"),
      );
      cursor.classList.toggle("is-hover", isHover);
      if (rafId === null) rafId = requestAnimationFrame(tick);
    },
    { passive: true },
  );

  document.addEventListener("mouseleave", () => {
    cursor.classList.remove("is-visible");
  });

  window.addEventListener(
    "mousedown",
    () => cursor.classList.add("is-down"),
    { passive: true },
  );
  window.addEventListener(
    "mouseup",
    () => cursor.classList.remove("is-down"),
    { passive: true },
  );
}

function initScrollTelemetry() {
  const fill = document.getElementById("circuit-spine-fill");
  const node = document.getElementById("circuit-spine-node");

  const update = () => {
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

    if (fill) {
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
    }
    if (node && fill && fill.parentElement) {
      const trackH = fill.parentElement.clientHeight;
      node.style.transform = `translate3d(0, ${(progress * trackH).toFixed(1)}px, 0)`;
    }
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function initHTMLGSAP() {
  // Keep all below-the-fold sections immediately visible and reachable
  // to the accessibility tree, keyboard focus, and anchor jumps.
  document.querySelectorAll("#explore .lab-bay, #contact .patch-bay").forEach((el) => {
    el.style.opacity = "1";
    el.style.visibility = "visible";
  });
}

function initDepthChamber() {
  const container = document.getElementById("projects");
  const currentCounter = document.getElementById("tunnel-current");
  const filterButtons = Array.from(document.querySelectorAll(".filter-key"));
  const dots = Array.from(document.querySelectorAll(".tunnel-dot"));
  const slots = Array.from(document.querySelectorAll(".depth-slot")).map(
    (el) => ({
      el,
      index: Number(el.dataset.index || 0),
      category: el.dataset.category || "all",
    }),
  );

  if (!container || slots.length === 0) return;

  let activeFilter = "all";
  let activeIndex = 0;

  const matchesFilter = (category) =>
    activeFilter === "all" || category === activeFilter;

  const getVisibleIndices = () =>
    slots.filter((s) => matchesFilter(s.category)).map((s) => s.index);

  const setActiveProject = (idx, withSound = false) => {
    const target = slots[idx];
    if (!target) return;
    activeIndex = idx;

    if (currentCounter) {
      currentCounter.textContent = String(idx + 1).padStart(3, "0");
    }

    dots.forEach((dot) => {
      const dIdx = Number(dot.dataset.index || 0);
      const isMatch = dIdx === idx;
      dot.classList.toggle("active", isMatch);
      dot.setAttribute("aria-pressed", String(isMatch));
    });

    slots.forEach((slot) => {
      const isMatch = slot.index === idx;
      slot.el.classList.toggle("is-active", isMatch);
    });

    if (withSound) {
      playClick();
      playWarp(0.28);
    }
  };

  const applyFilter = (filter, withSound = false) => {
    activeFilter = filter;

    filterButtons.forEach((btn) => {
      const isMatch = btn.dataset.filter === filter;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });

    dots.forEach((dot) => {
      const cat = dot.dataset.category || "all";
      dot.classList.toggle("is-filtered-out", !matchesFilter(cat));
    });

    slots.forEach((slot) => {
      slot.el.classList.toggle(
        "is-filtered-out",
        !matchesFilter(slot.category),
      );
    });

    const visible = getVisibleIndices();
    if (visible.length > 0 && !visible.includes(activeIndex)) {
      setActiveProject(visible[0], false);
    }

    if (withSound) playClick();
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter || "all", true);
    });
  });

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.index || 0);
      setActiveProject(idx, true);
    });
  });

  container.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      return;
    }
    const visible = getVisibleIndices();
    if (visible.length <= 1) return;
    const pos = visible.indexOf(activeIndex);
    const delta = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    const nextIdx = visible[(pos + delta + visible.length) % visible.length];
    e.preventDefault();
    setActiveProject(nextIdx, true);
    const nextDot = dots.find((d) => Number(d.dataset.index) === nextIdx);
    if (nextDot) nextDot.focus();
  });

  // Ensure initial state is clean & non-scroll-jacked
  setScrollVelocity(0);
  applyFilter("all", false);
  setActiveProject(0, false);
}

/**
 * Interactive ASCII Silhouette Portrait
 * - Palette: Bone-white (#F2F0EA), Cool Gray (#8E929B), Phosphor Amber (#FF9F1C)
 * - Cursor-reactive spring physics (0ms idle CPU when settled)
 */
function renderLivingASCII() {
  const canvas = document.getElementById("ascii-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.onload = () => {
    const cols = 78;
    const aspect = img.height / img.width;
    const rows = Math.floor(cols * aspect * 0.62);

    const offCanvas = document.createElement("canvas");
    offCanvas.width = cols;
    offCanvas.height = rows;
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });
    offCtx.drawImage(img, 0, 0, cols, rows);
    const data = offCtx.getImageData(0, 0, cols, rows).data;

    const sampleBg = () => {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;
      const sampleRows = Math.max(4, Math.floor(rows * 0.14));
      for (let y = 0; y < sampleRows; y++) {
        for (let x = 0; x < cols; x++) {
          if (x > cols * 0.18 && x < cols * 0.82) continue;
          const idx = (y * cols + x) * 4;
          rSum += data[idx];
          gSum += data[idx + 1];
          bSum += data[idx + 2];
          count++;
        }
      }
      return count > 0
        ? [rSum / count, gSum / count, bSum / count]
        : [148, 162, 174];
    };

    const [bgR, bgG, bgB] = sampleBg();

    const width = 560;
    const fontSize = width / (cols * 0.62);
    const charW = fontSize * 0.62;
    const height = Math.ceil(rows * fontSize);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ramp = " .:-=+*#%@";
    const maxIdx = ramp.length - 1;
    const lumGrid = new Float32Array(cols * rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = (y * cols + x) * 4;
        lumGrid[y * cols + x] =
          (0.2126 * data[idx] +
            0.7152 * data[idx + 1] +
            0.0722 * data[idx + 2]) /
          255;
      }
    }

    const sampleLum = (x, y) => {
      const cx = Math.max(0, Math.min(cols - 1, x));
      const cy = Math.max(0, Math.min(rows - 1, y));
      return lumGrid[cy * cols + cx];
    };

    const modeSets = {
      ascii: [],
      edge: [],
      gradient: [],
    };

    for (let y = 0; y < rows; y++) {
      const ny = y / rows;
      for (let x = 0; x < cols; x++) {
        const nx = x / cols;
        const idx = (y * cols + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const lum = lumGrid[y * cols + x];
        const distBg = Math.hypot(r - bgR, g - bgG, b - bgB) / 255;
        const warmth = (r - b) / 255;

        const inHead =
          Math.pow((nx - 0.49) / 0.25, 2) + Math.pow((ny - 0.42) / 0.30, 2);
        const inShoulders =
          ny > 0.55 &&
          Math.pow((nx - 0.44) / 0.46, 2) + Math.pow((ny - 0.94) / 0.44, 2) <
            1.0;

        let edgeFade = 1;
        if (ny < 0.14) edgeFade *= ny / 0.14;
        if (nx < 0.04) edgeFade *= nx / 0.04;
        if (nx > 0.96) edgeFade *= (1 - nx) / 0.04;
        if (ny > 0.94) edgeFade *= (1 - ny) / 0.06;
        if (edgeFade < 0.18) continue;

        const homeX = x * charW + charW * 0.5;
        const homeY = y * fontSize + fontSize * 0.5;

        // Sobel gradient (shared by EDGE_MAP and GRADIENT modes)
        const gx =
          -sampleLum(x - 1, y - 1) +
          sampleLum(x + 1, y - 1) -
          2 * sampleLum(x - 1, y) +
          2 * sampleLum(x + 1, y) -
          sampleLum(x - 1, y + 1) +
          sampleLum(x + 1, y + 1);
        const gy =
          -sampleLum(x - 1, y - 1) -
          2 * sampleLum(x, y - 1) -
          sampleLum(x + 1, y - 1) +
          sampleLum(x - 1, y + 1) +
          2 * sampleLum(x, y + 1) +
          sampleLum(x + 1, y + 1);
        const mag = Math.hypot(gx, gy);

        // Mode 1: ASCII_SPRING
        const isDarkSubject = lum < 0.46 && (inHead < 1.35 || inShoulders);
        const isWarmSkin = warmth > 0.08 && lum > 0.2 && inHead < 1.05;
        const isHighContrastFeature = distBg > 0.22 && (inHead < 1.2 || inShoulders);
        if (isDarkSubject || isWarmSkin || isHighContrastFeature) {
          const invertedTone = Math.min(
            1,
            Math.max(0, isWarmSkin ? 0.58 + lum * 0.42 : 0.95 - lum * 0.95),
          );
          const char = ramp[Math.floor(invertedTone * maxIdx)];
          if (char !== " ") {
            let color = "#8E929B";
            if (isWarmSkin && lum > 0.48) {
              color = "#F2F0EA";
            } else if (distBg > 0.34 && lum > 0.56) {
              color = "#FF9F1C";
            } else if (lum < 0.22) {
              color = "#5A5E68";
            } else if (isWarmSkin) {
              color = "#C5C7CE";
            }
            modeSets.ascii.push({
              char,
              color,
              alpha: Math.min(0.96, edgeFade * (0.45 + invertedTone * 0.55)),
              homeX,
              homeY,
              x: homeX,
              y: homeY,
              vx: 0,
              vy: 0,
            });
          }
        }

        // Mode 2: EDGE_MAP (Sobel magnitude)
        if (mag > 0.22) {
          const edgeChar =
            mag > 0.95 ? "█" : mag > 0.62 ? "#" : mag > 0.38 ? "+" : "·";
          const edgeColor =
            mag > 0.7 ? "#FF9F1C" : mag > 0.4 ? "#F2F0EA" : "#8E929B";
          modeSets.edge.push({
            char: edgeChar,
            color: edgeColor,
            alpha: Math.min(1, edgeFade * Math.min(1, mag * 0.95)),
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            vx: 0,
            vy: 0,
          });
        }

        // Mode 3: GRADIENT (Sobel orientation vector field)
        if (mag > 0.16 && (inHead < 1.5 || inShoulders)) {
          const deg = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
          let gChar = "—";
          let gColor = "#F2F0EA";
          if (deg >= 22.5 && deg < 67.5) {
            gChar = "/";
            gColor = "#FF9F1C";
          } else if (deg >= 67.5 && deg < 112.5) {
            gChar = "|";
            gColor = "#C5C7CE";
          } else if (deg >= 112.5 && deg < 157.5) {
            gChar = "\\";
            gColor = "#FF3B30";
          }
          modeSets.gradient.push({
            char: gChar,
            color: gColor,
            alpha: Math.min(0.95, edgeFade * (0.4 + Math.min(0.6, mag))),
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            vx: 0,
            vy: 0,
          });
        }
      }
    }

    let currentMode = "ascii";
    let particles = modeSets.ascii;

    ctx.font = `500 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const pointer = { x: -9999, y: -9999, active: false };
    let rafId = null;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const radius = 84;
      const radiusSq = radius * radius;
      let maxMotion = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.active && !prefersReducedMotion && !isTouchDevice) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < radiusSq && dSq > 0.01) {
            const d = Math.sqrt(dSq);
            const force = (1 - d / radius) * 2.15;
            p.vx += (dx / d) * force;
            p.vy += (dy / d) * force;
          }
        }

        const springX = (p.homeX - p.x) * 0.1;
        const springY = (p.homeY - p.y) * 0.1;
        p.vx = (p.vx + springX) * 0.78;
        p.vy = (p.vy + springY) * 0.78;
        p.x += p.vx;
        p.y += p.vy;

        const disp =
          Math.abs(p.homeX - p.x) +
          Math.abs(p.homeY - p.y) +
          Math.abs(p.vx) +
          Math.abs(p.vy);
        if (disp > maxMotion) maxMotion = disp;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillText(p.char, p.x, p.y);
      }

      ctx.globalAlpha = 1;

      if (pointer.active || maxMotion > 0.08) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = p.homeX;
          p.y = p.homeY;
          p.vx = 0;
          p.vy = 0;
        }
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.fillText(p.char, p.homeX, p.homeY);
        }
        ctx.globalAlpha = 1;
        rafId = null;
      }
    };

    const modeLabels = {
      ascii: "FMT // ASCII_SPRING",
      edge: "FMT // EDGE_MAP",
      gradient: "FMT // GRADIENT",
    };
    const fmtEl = document.getElementById("disp-fmt");
    const modeButtons = Array.from(document.querySelectorAll(".disp-mode-key"));

    const switchMode = (mode) => {
      if (!modeSets[mode] || mode === currentMode) return;
      currentMode = mode;
      particles = modeSets[mode];
      modeButtons.forEach((btn) => {
        const isMatch = btn.dataset.dispMode === mode;
        btn.classList.toggle("active", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
      });
      if (fmtEl) fmtEl.textContent = modeLabels[mode];
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x = p.homeX;
        p.y = p.homeY;
        p.vx = (Math.random() - 0.5) * (prefersReducedMotion ? 0 : 1.6);
        p.vy = (Math.random() - 0.5) * (prefersReducedMotion ? 0 : 1.6);
      }
      playClick();
      if (rafId === null) rafId = requestAnimationFrame(drawFrame);
    };

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => switchMode(btn.dataset.dispMode));
    });

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    if (!prefersReducedMotion && !isTouchDevice) {
      const updatePointer = (e) => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        pointer.x = ((e.clientX - rect.left) / rect.width) * width;
        pointer.y = ((e.clientY - rect.top) / rect.height) * height;
        pointer.active = true;
        ensureLoop();
      };

      canvas.addEventListener("pointermove", updatePointer, { passive: true });
      canvas.addEventListener("pointerenter", updatePointer, { passive: true });
      canvas.addEventListener(
        "pointerleave",
        () => {
          pointer.active = false;
          pointer.x = -9999;
          pointer.y = -9999;
          ensureLoop();
        },
        { passive: true },
      );
    }
  };
  img.onerror = () => console.error("Failed to load ascii-portrait.webp");
  img.src = "/ascii-portrait.webp";
}

document.addEventListener("DOMContentLoaded", () => {
  requestAnimationFrame(() => initWebGL());

  initHUDControls();
  initNavScrollSpy();
  initCopyEmail();
  initKeyboardChords();
  initPageTransitions();
  initCursorReticle();
  initScrollTelemetry();
  initHTMLGSAP();
  initDepthChamber();
  renderLivingASCII();

  document.addEventListener("click", (e) => {
    const menu = document.getElementById("sidebar");
    if (!menu || !menu.classList.contains("open")) return;
    if (e.target.closest("#menu-toggle")) return;
    if (!menu.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const menu = document.getElementById("sidebar");
    if (menu && menu.classList.contains("open")) {
      setMenuOpen(false);
    }
    const modal = document.getElementById("game-modal");
    if (modal && modal.style.display === "block") {
      window.closeGame();
    }
  });
});
