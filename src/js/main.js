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
  const cursor = document.getElementById("cyber-cursor");
  if (!cursor) return;

  cursor.style.display = "block";
  let targetX = -100;
  let targetY = -100;
  let curX = -100;
  let curY = -100;

  window.addEventListener(
    "mousemove",
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const isHover = Boolean(
        e.target.closest(".interactive, a, button, [role='button']"),
      );
      cursor.classList.toggle("is-hover", isHover);
    },
    { passive: true },
  );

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

  const tick = () => {
    curX += (targetX - curX) * 0.28;
    curY += (targetY - curY) * 0.28;
    cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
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
  if (prefersReducedMotion) return;

  gsap.utils
    .toArray("#explore .lab-bay, #contact .patch-bay")
    .forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none reverse",
        },
        y: 16,
        opacity: 0,
        duration: 0.35,
        ease: "power2.out",
      });
    });
}

function initDepthChamber() {
  const container = document.getElementById("projects");
  const world = document.getElementById("depth-world");
  const perspectiveEl = document.getElementById("projects-perspective");
  const currentCounter = document.getElementById("tunnel-current");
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

  const spacing = 950;
  const maxZ = (slots.length - 1) * spacing; // 6650px for 8 slots
  let lastScrollY = window.scrollY;
  let currentVelocity = 0;
  let currentPerspective = 1200;
  let lastActiveIndex = -1;
  let rafRunning = true;

  const isMobile = () => window.innerWidth <= 768;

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
      : 1200 - speedMag * 340;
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

    // Strict 1-Hero + 1-Ghost Depth Choreography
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

      if (dz > 280) {
        opacity = 0;
      } else if (dz > 180) {
        opacity = Math.max(0, 1 - (dz - 180) / 100);
      } else if (dz >= -480) {
        opacity = 1;
        isActive = true;
        pointerEvents = "auto";
      } else if (dz >= -1520) {
        const ghostT = (-480 - dz) / 470;
        if (dz >= -950) {
          opacity = 1 - ghostT * 0.72;
        } else {
          const tailT = (-950 - dz) / 570;
          opacity = Math.max(0, 0.28 * (1 - tailT));
        }
      } else {
        opacity = 0;
      }

      slot.el.style.opacity = opacity.toFixed(3);
      slot.el.style.pointerEvents = pointerEvents;
      slot.el.setAttribute("aria-hidden", String(!isActive));
      slot.el.classList.toggle("is-active", isActive);
    }

    if (closestIdx !== lastActiveIndex) {
      lastActiveIndex = closestIdx;
      if (currentCounter) {
        currentCounter.textContent = String(closestIdx + 1).padStart(3, "0");
      }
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
    const particles = [];

    for (let y = 0; y < rows; y++) {
      const ny = y / rows;
      for (let x = 0; x < cols; x++) {
        const nx = x / cols;
        const idx = (y * cols + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const distBg = Math.hypot(r - bgR, g - bgG, b - bgB) / 255;
        const warmth = (r - b) / 255;

        const inHead =
          Math.pow((nx - 0.49) / 0.25, 2) + Math.pow((ny - 0.42) / 0.30, 2);
        const inShoulders =
          ny > 0.55 &&
          Math.pow((nx - 0.44) / 0.46, 2) + Math.pow((ny - 0.94) / 0.44, 2) <
            1.0;

        const isDarkSubject = lum < 0.46 && (inHead < 1.35 || inShoulders);
        const isWarmSkin = warmth > 0.08 && lum > 0.2 && inHead < 1.05;
        const isHighContrastFeature = distBg > 0.22 && (inHead < 1.2 || inShoulders);

        if (!isDarkSubject && !isWarmSkin && !isHighContrastFeature) {
          continue;
        }

        let edgeFade = 1;
        if (ny < 0.14) edgeFade *= ny / 0.14;
        if (nx < 0.04) edgeFade *= nx / 0.04;
        if (nx > 0.96) edgeFade *= (1 - nx) / 0.04;
        if (ny > 0.94) edgeFade *= (1 - ny) / 0.06;
        if (edgeFade < 0.18) continue;

        const invertedTone = Math.min(
          1,
          Math.max(0, isWarmSkin ? 0.58 + lum * 0.42 : 0.95 - lum * 0.95),
        );
        const char = ramp[Math.floor(invertedTone * maxIdx)];
        if (char === " ") continue;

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

        const homeX = x * charW + charW * 0.5;
        const homeY = y * fontSize + fontSize * 0.5;
        particles.push({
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
