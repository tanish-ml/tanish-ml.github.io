import "/adaptive-fps.js";
import { initWebGL, setScrollVelocity, triggerWarpBurst } from "./webgl-bg.js";
import { initTerminalCLI, openTerminalCLI } from "./terminal-cli.js";
import { toggleSFX, playHover, playClick, playWarp } from "./audio-synth.js";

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
    const atBottom =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 28;
    if (atBottom) {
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
    if (label) label.textContent = "Copied";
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
      x: () => {
        document
          .getElementById("experience")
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

function initDepthChamber() {
  const container = document.getElementById("projects");
  const world = document.getElementById("depth-world");
  const perspectiveEl = document.getElementById("projects-perspective");
  const dots = Array.from(document.querySelectorAll(".tunnel-dot"));
  const slots = Array.from(document.querySelectorAll(".depth-slot")).map(
    (el) => ({
      el,
      index: Number(el.dataset.index || 0),
      x: Number(el.dataset.x || 0),
      y: Number(el.dataset.y || 0),
      z: Number(el.dataset.z || 0),
    }),
  );

  if (!container || !world || slots.length === 0) return;

  const spacing = 820;
  const maxZ = (slots.length - 1) * spacing; // 5740px for 8 slots
  let lastScrollY = window.scrollY;
  let currentVelocity = 0;
  let currentPerspective = 1200;
  let lastActiveIndex = -1;
  let rafRunning = true;

  const isMobile = () => window.innerWidth <= 820;

  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (isMobile()) return;
      const idx = Number(dot.dataset.index || 0);
      const slot = slots[idx];
      if (!slot) return;
      const travel = container.offsetHeight - window.innerHeight;
      if (travel <= 0) return;
      const targetProgress = Math.min(1, Math.max(0, -slot.z / maxZ));
      const containerTop =
        container.getBoundingClientRect().top + window.scrollY;
      const targetY = containerTop + targetProgress * travel;
      playWarp(0.45);
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  const applyMobileReset = () => {
    world.style.transform = "";
    if (perspectiveEl) perspectiveEl.style.perspective = "";
    slots.forEach(({ el }) => {
      el.style.opacity = "1";
      el.style.zIndex = "";
      el.style.pointerEvents = "auto";
      el.removeAttribute("aria-hidden");
      el.classList.remove("is-active");
    });
  };

  const updateDepth = () => {
    if (isMobile()) {
      applyMobileReset();
      setScrollVelocity(0);
      if (rafRunning) requestAnimationFrame(updateDepth);
      return;
    }

    const scrollY = window.scrollY;
    const rawVelocity = scrollY - lastScrollY;
    lastScrollY = scrollY;

    currentVelocity += (rawVelocity - currentVelocity) * 0.2;
    const speedMag = Math.min(1, Math.abs(currentVelocity) / 85);
    setScrollVelocity(speedMag * Math.sign(currentVelocity || 1));

    const targetPerspective = prefersReducedMotion
      ? 1200
      : 1200 - speedMag * 280;
    currentPerspective += (targetPerspective - currentPerspective) * 0.16;
    if (perspectiveEl) {
      perspectiveEl.style.perspective = `${currentPerspective.toFixed(0)}px`;
    }

    const rect = container.getBoundingClientRect();
    const travel = rect.height - window.innerHeight;
    let progress = 0;
    if (travel > 0) {
      if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
        progress = Math.abs(rect.top) / travel;
      } else if (rect.bottom < window.innerHeight) {
        progress = 1;
      }
    }
    const currentZ = progress * maxZ;
    world.style.transform = `translate3d(0px, 0px, ${currentZ.toFixed(1)}px)`;

    // Mathematically non-overlapping 3D depth crossfade (spacing = 820px):
    // Outgoing fades 1 -> 0 over [120, 310]; incoming fades 0 -> 1 over [-470, -140].
    // Since 310 - (-470) = 780 < 820, two cards can NEVER bleed across each other.
    let closestIdx = 0;
    let closestDist = Infinity;

    for (const slot of slots) {
      const dz = slot.z + currentZ;
      const dist = Math.abs(dz);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = slot.index;
      }

      let opacity = 0;
      let isActive = false;
      let pointerEvents = "none";

      if (dz > 310 || dz < -470) {
        opacity = 0;
      } else if (dz > 120) {
        opacity = Math.max(0, 1 - (dz - 120) / 190);
      } else if (dz >= -140) {
        opacity = 1;
        isActive = true;
        pointerEvents = "auto";
      } else {
        opacity = Math.max(0, 1 - (-140 - dz) / 330);
      }

      slot.el.style.opacity = opacity.toFixed(3);
      slot.el.style.zIndex = isActive ? "20" : opacity > 0 ? "10" : "1";
      slot.el.style.pointerEvents = pointerEvents;
      slot.el.setAttribute("aria-hidden", String(!isActive));
      slot.el.classList.toggle("is-active", isActive);
    }

    if (closestIdx !== lastActiveIndex) {
      lastActiveIndex = closestIdx;
      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === closestIdx);
      });
    }

    if (rafRunning) requestAnimationFrame(updateDepth);
  };

  window.addEventListener("resize", () => {
    if (isMobile()) applyMobileReset();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      rafRunning = false;
    } else if (!rafRunning) {
      rafRunning = true;
      lastScrollY = window.scrollY;
      requestAnimationFrame(updateDepth);
    }
  });

  requestAnimationFrame(updateDepth);
}

/**
 * High-Resolution Interactive ASCII & Sobel Edge Silhouette Portrait
 * - Samples full-res portrait source off-screen for fine facial & glass detail
 * - Palette: Bone-white (#F2F0EA), Cool Gray (#8E929B), Warm Amber (#FF9F1C)
 * - Cursor-reactive spring physics (0ms idle CPU when settled)
 */
function renderLivingASCII() {
  const canvas = document.getElementById("ascii-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.onload = () => {
    const cols = 116;
    const aspect = img.height / img.width;
    const rows = Math.floor(cols * aspect * 0.62);

    const offCanvas = document.createElement("canvas");
    offCanvas.width = cols;
    offCanvas.height = rows;
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });
    offCtx.imageSmoothingEnabled = true;
    offCtx.imageSmoothingQuality = "high";
    offCtx.drawImage(img, 0, 0, cols, rows);
    const data = offCtx.getImageData(0, 0, cols, rows).data;

    const sampleBg = () => {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;
      const sampleRows = Math.max(6, Math.floor(rows * 0.14));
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

    const width = 760;
    const fontSize = width / (cols * 0.62);
    const charW = fontSize * 0.62;
    const height = Math.ceil(rows * fontSize);

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.ceil(width * dpr);
    canvas.height = Math.ceil(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ramp = " .'`^\",:;~-+*x=#%@";
    const maxIdx = ramp.length - 1;
    const asciiParticles = [];
    const edgeParticles = [];

    // Luminance grid + lightweight 3x3 Gaussian denoise for crisp Sobel edges
    const lumGrid = new Float32Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      const p = i * 4;
      lumGrid[i] =
        (0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]) / 255;
    }

    const smoothLum = new Float32Array(cols * rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (x === 0 || x === cols - 1 || y === 0 || y === rows - 1) {
          smoothLum[i] = lumGrid[i];
          continue;
        }
        smoothLum[i] =
          (lumGrid[(y - 1) * cols + (x - 1)] +
            2 * lumGrid[(y - 1) * cols + x] +
            lumGrid[(y - 1) * cols + (x + 1)] +
            2 * lumGrid[y * cols + (x - 1)] +
            4 * lumGrid[i] +
            2 * lumGrid[y * cols + (x + 1)] +
            lumGrid[(y + 1) * cols + (x - 1)] +
            2 * lumGrid[(y + 1) * cols + x] +
            lumGrid[(y + 1) * cols + (x + 1)]) /
          16;
      }
    }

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

        const isDarkSubject = lum < 0.48 && (inHead < 1.35 || inShoulders);
        const isWarmSkin = warmth > 0.06 && lum > 0.18 && inHead < 1.08;
        const isHighContrastFeature = distBg > 0.2 && (inHead < 1.25 || inShoulders);

        if (!isDarkSubject && !isWarmSkin && !isHighContrastFeature) {
          continue;
        }

        let edgeFade = 1;
        if (ny < 0.12) edgeFade *= ny / 0.12;
        if (nx < 0.03) edgeFade *= nx / 0.03;
        if (nx > 0.97) edgeFade *= (1 - nx) / 0.03;
        if (ny > 0.95) edgeFade *= (1 - ny) / 0.05;
        if (edgeFade < 0.15) continue;

        const homeX = x * charW + charW * 0.5;
        const homeY = y * fontSize + fontSize * 0.5;

        const tonal = isWarmSkin
          ? 0.42 + lum * 0.58
          : 0.96 - lum * 0.92;
        const clampedTone = Math.min(1, Math.max(0, tonal));
        const char = ramp[Math.floor(clampedTone * maxIdx)];
        if (char !== " ") {
          let color = "#8E929B";
          if (isWarmSkin && lum > 0.46) {
            color = "#F2F0EA";
          } else if (distBg > 0.34 && lum > 0.52) {
            color = "#FF9F1C";
          } else if (lum < 0.2) {
            color = "#636874";
          } else if (isWarmSkin) {
            color = "#D5D7DE";
          }

          asciiParticles.push({
            char,
            color,
            alpha: Math.min(0.98, edgeFade * (0.48 + clampedTone * 0.52)),
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            vx: 0,
            vy: 0,
          });
        }

        // High-res 3x3 Sobel gradient on Gaussian-smoothed luminance
        if (x > 0 && x < cols - 1 && y > 0 && y < rows - 1) {
          const tl = smoothLum[(y - 1) * cols + (x - 1)];
          const tc = smoothLum[(y - 1) * cols + x];
          const tr = smoothLum[(y - 1) * cols + (x + 1)];
          const ml = smoothLum[y * cols + (x - 1)];
          const mr = smoothLum[y * cols + (x + 1)];
          const bl = smoothLum[(y + 1) * cols + (x - 1)];
          const bc = smoothLum[(y + 1) * cols + x];
          const br = smoothLum[(y + 1) * cols + (x + 1)];

          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const mag = Math.hypot(gx, gy);

          if (mag > 0.11) {
            const angle = (Math.atan2(gy, gx) * 180) / Math.PI;
            const absA = Math.abs(angle);
            let edgeChar = "+";
            if (absA < 22.5 || absA > 157.5) edgeChar = "|";
            else if (absA > 67.5 && absA < 112.5) edgeChar = "-";
            else if (angle > 0) edgeChar = "/";
            else edgeChar = "\\";

            let glyph = edgeChar;
            if (mag > 0.52) glyph = "#";
            else if (mag > 0.34 && (edgeChar === "-" || edgeChar === "|")) {
              glyph = edgeChar === "-" ? "=" : "|";
            }

            edgeParticles.push({
              char: glyph,
              color: mag > 0.3 ? "#FF9F1C" : mag > 0.19 ? "#F2F0EA" : "#9DA2AD",
              alpha: Math.min(0.98, edgeFade * (0.42 + mag * 1.15)),
              homeX,
              homeY,
              x: homeX,
              y: homeY,
              vx: 0,
              vy: 0,
            });
          } else if (isDarkSubject && (x + y) % 3 === 0) {
            edgeParticles.push({
              char: ".",
              color: "#555A66",
              alpha: 0.3 * edgeFade,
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
    }

    let particles = asciiParticles;

    const portraitCard = document.getElementById("portrait-card");
    const dispHint = document.getElementById("disp-hint");
    const modeButtons = Array.from(
      document.querySelectorAll("[data-portrait-mode]"),
    );

    const setPortraitMode = (mode) => {
      if (portraitCard) portraitCard.dataset.mode = mode;
      modeButtons.forEach((btn) => {
        const active = btn.dataset.portraitMode === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
      if (dispHint) {
        dispHint.textContent =
          mode === "edge"
            ? "Sobel edge filter, move cursor"
            : "Spring ASCII, move cursor";
      }
      particles = mode === "edge" ? edgeParticles : asciiParticles;
      ensureLoop();
    };

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.portraitMode || "ascii";
        playClick();
        setPortraitMode(nextMode);
      });
    });

    ctx.font = `500 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const pointer = { x: -9999, y: -9999, active: false };
    let rafId = null;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const radius = 104;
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
            const force = (1 - d / radius) * 2.4;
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
  img.onerror = () => console.error("Failed to load portrait source");
  img.src = "/rsz_image.png";
}

function initLiveClock() {
  const clockEl = document.getElementById("bavaria-clock");
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  });

  const update = () => {
    clockEl.textContent = formatter.format(new Date());
  };
  update();
  setInterval(update, 30000);
}

document.addEventListener("DOMContentLoaded", () => {
  requestAnimationFrame(() => initWebGL());

  initHUDControls();
  initNavScrollSpy();
  initCopyEmail();
  initKeyboardChords();
  initPageTransitions();
  initDepthChamber();
  renderLivingASCII();
  initLiveClock();

  if (import.meta.env.DEV) {
    console.info(
      "Resume PDF note: drop your resume at public/Tanish_Mittal_Resume.pdf so RESUME.PDF links serve it directly.",
    );
  }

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
