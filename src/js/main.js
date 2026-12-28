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
  btn.textContent = enabled ? "[SFX: ON]" : "[SFX: OFF]";
  btn.setAttribute("aria-pressed", String(Boolean(enabled)));
}

function initHUDControls() {
  const terminalBtn = document.getElementById("terminal-toggle");
  const sfxBtn = document.getElementById("sfx-toggle");

  if (terminalBtn) {
    terminalBtn.addEventListener("click", () => {
      playClick();
      openTerminalCLI();
    });
  }

  if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
      const enabled = toggleSFX();
      syncSFXButton(enabled);
      if (enabled) playClick();
    });
  }

  // Subtle audio feedback on interactive elements
  document.querySelectorAll(".interactive").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      if (!isTouchDevice) playHover();
    });
    el.addEventListener("click", () => {
      if (el.id === "sfx-toggle" || el.id === "terminal-toggle") return;
      playClick();
    });
  });

  // Initialize Terminal CLI overlay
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
      }, 300);
    }
  });
}

function initCyberCursor() {
  if (prefersReducedMotion || isTouchDevice) return;
  const cursor = document.getElementById("cyber-cursor");
  if (!cursor) return;

  cursor.style.display = "block";
  let targetX = -100;
  let targetY = -100;
  let curX = -100;
  let curY = -100;

  const coordsEl = document.getElementById("hud-coords");

  window.addEventListener(
    "mousemove",
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (coordsEl) {
        const x = String(Math.round(e.clientX)).padStart(3, "0");
        const y = String(Math.round(e.clientY)).padStart(3, "0");
        coordsEl.textContent = `X:${x} Y:${y}`;
      }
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
    curX += (targetX - curX) * 0.22;
    curY += (targetY - curY) * 0.22;
    cursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initMagneticCTA() {
  if (prefersReducedMotion || isTouchDevice) return;
  const btn = document.getElementById("hero-cta");
  if (!btn) return;

  btn.addEventListener("mousemove", (e) => {
    const rect = btn.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    const pullX = Math.max(-8, Math.min(8, relX * 0.14));
    const pullY = Math.max(-6, Math.min(6, relY * 0.18));
    btn.style.transform = `translate3d(${pullX.toFixed(1)}px, ${pullY.toFixed(1)}px, 0)`;
  });

  btn.addEventListener("mouseleave", () => {
    btn.style.transform = "translate3d(0px, 0px, 0px)";
  });
}

function initPortraitTilt() {
  if (prefersReducedMotion || isTouchDevice) return;
  const frame = document.getElementById("ascii-frame");
  if (!frame) return;

  frame.addEventListener("mousemove", (e) => {
    const rect = frame.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotateY = px * 8; // max ±4 deg
    const rotateX = -py * 8; // max ±4 deg
    frame.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  });

  frame.addEventListener("mouseleave", () => {
    frame.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

function initMagneticCards() {
  if (prefersReducedMotion || isTouchDevice) return;

  document.querySelectorAll(".explore-card, #arcade .card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4.5;
      const rotateY = ((x - centerX) / centerX) * 4.5;
      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    });
  });
}

function initScrollTelemetry() {
  const fill = document.getElementById("circuit-spine-fill");
  const node = document.getElementById("circuit-spine-node");
  const depthEl = document.getElementById("hud-depth");

  const update = () => {
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

    if (fill) {
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;
    }
    if (node && fill && fill.parentElement) {
      const trackH = fill.parentElement.clientHeight;
      node.style.transform = `translate3d(0, ${(progress * trackH).toFixed(1)}px, 0)`;
    }
    if (depthEl) {
      depthEl.textContent = `DEPTH: ${String(Math.round(progress * 100)).padStart(2, "0")}%`;
    }
  };

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function initHTMLGSAP() {
  if (prefersReducedMotion) return;

  gsap.utils
    .toArray("#explore .card, #explore .section-header")
    .forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none reverse",
        },
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: "back.out(1.2)",
      });
    });
}

function initDepthChamber() {
  const container = document.getElementById("projects");
  const world = document.getElementById("depth-world");
  const perspectiveEl = document.getElementById("projects-perspective");
  const marqueeTrack = document.getElementById("tunnel-marquee-track");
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

  const maxZ = 8400;
  let lastScrollY = window.scrollY;
  let currentVelocity = 0;
  let targetPerspective = 1200;
  let currentPerspective = 1200;
  let marqueeOffset = 0;
  let marqueeDir = -1;
  let lastActiveIndex = -1;
  let rafRunning = true;

  const isMobile = () => window.innerWidth <= 768;

  // Quick-jump dot navigation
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

    // Smooth velocity decay for warp & marquee
    currentVelocity += (rawVelocity - currentVelocity) * 0.2;
    const speedMag = Math.min(1, Math.abs(currentVelocity) / 85);

    if (Math.abs(rawVelocity) > 2) {
      marqueeDir = rawVelocity > 0 ? -1 : 1;
    }

    setScrollVelocity(speedMag * Math.sign(currentVelocity || 1));

    // Warp-speed dynamic perspective: 1200px -> 750px on fast scroll
    targetPerspective = prefersReducedMotion ? 1200 : 1200 - speedMag * 450;
    currentPerspective += (targetPerspective - currentPerspective) * 0.14;
    if (perspectiveEl) {
      perspectiveEl.style.perspective = `${currentPerspective.toFixed(0)}px`;
    }

    // Drift background marquee and reverse direction with scroll
    if (marqueeTrack && !prefersReducedMotion) {
      marqueeOffset += marqueeDir * (0.65 + speedMag * 3.8);
      const halfWidth = marqueeTrack.scrollWidth / 2;
      if (halfWidth > 0) {
        if (marqueeOffset <= -halfWidth) marqueeOffset += halfWidth;
        if (marqueeOffset >= 0) marqueeOffset -= halfWidth;
        marqueeTrack.style.transform = `translate3d(${marqueeOffset.toFixed(1)}px, 0, 0)`;
      }
    }

    // Compute progress inside #projects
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

    // Real-time depth focus & ZERO bleed-through per card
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

      if (dz > 350) {
        opacity = 0;
        pointerEvents = "none";
      } else if (dz > 250) {
        // Smooth fade out as passed card exits camera
        opacity = Math.max(0, 1 - (dz - 250) / 100);
        pointerEvents = "none";
      } else if (dz >= -500) {
        // Active card window
        opacity = 1;
        isActive = true;
        pointerEvents = "auto";
      } else {
        // Distant cards dim/soften smoothly from 0.12 to 0.55
        const t = Math.max(0, Math.min(1, 1 - (-500 - dz) / 3400));
        opacity = 0.12 + t * 0.43;
        pointerEvents = "none";
      }

      slot.el.style.opacity = opacity.toFixed(3);
      slot.el.style.pointerEvents = pointerEvents;
      slot.el.setAttribute("aria-hidden", String(!isActive));
      slot.el.classList.toggle("is-active", isActive);
    }

    if (closestIdx !== lastActiveIndex) {
      lastActiveIndex = closestIdx;
      if (currentCounter) {
        currentCounter.textContent = `SYS.${String(closestIdx + 1).padStart(2, "0")}`;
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

function renderASCII() {
  const canvas = document.getElementById("ascii-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = new Image();
  img.onload = () => {
    const cols = 92;
    const aspect = img.height / img.width;
    const rows = Math.floor(cols * aspect * 0.6);

    const offCanvas = document.createElement("canvas");
    offCanvas.width = cols;
    offCanvas.height = rows;
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });
    offCtx.drawImage(img, 0, 0, cols, rows);
    const imgData = offCtx.getImageData(0, 0, cols, rows).data;

    const fontSize = 800 / cols;
    const charW = fontSize * 0.6;
    canvas.width = Math.ceil(cols * charW);
    canvas.height = Math.ceil(rows * fontSize);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `bold ${fontSize}px "Courier New", monospace`;
    ctx.textBaseline = "top";

    const asciiChars =
      ' .\\`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';
    const maxIdx = asciiChars.length - 1;

    const rowsPerFrame = 10;
    let currentRow = 0;

    const drawChunk = () => {
      const endRow = Math.min(currentRow + rowsPerFrame, rows);
      const buckets = {
        "#ffffff": [],
        "#33ff33": [],
        "#009933": [],
      };

      for (let y = currentRow; y < endRow; y++) {
        const py = y * fontSize;
        for (let x = 0; x < cols; x++) {
          const idx = (y * cols + x) * 4;
          const brightness =
            (0.2126 * imgData[idx] +
              0.7152 * imgData[idx + 1] +
              0.0722 * imgData[idx + 2]) /
            255;
          const char = asciiChars[Math.floor(brightness * maxIdx)];
          if (char !== " ") {
            const color =
              brightness > 0.6
                ? "#ffffff"
                : brightness > 0.3
                  ? "#33ff33"
                  : "#009933";
            buckets[color].push(char, x * charW, py);
          }
        }
      }

      for (const [color, items] of Object.entries(buckets)) {
        if (items.length === 0) continue;
        ctx.fillStyle = color;
        for (let i = 0; i < items.length; i += 3) {
          ctx.fillText(items[i], items[i + 1], items[i + 2]);
        }
      }

      currentRow = endRow;
      if (currentRow < rows) {
        requestAnimationFrame(drawChunk);
      }
    };

    requestAnimationFrame(drawChunk);
  };
  img.onerror = () => console.error("Failed to load ascii-portrait.webp");
  img.src = "/ascii-portrait.webp";
}

function initCyberDecoder() {
  const el = document.getElementById("decoder");
  if (!el || prefersReducedMotion) return;

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!";
  let interval = null;

  function scramble() {
    let iteration = 0;
    clearInterval(interval);
    const targetText = el.dataset.value || "";

    interval = setInterval(() => {
      el.innerText = targetText
        .split("")
        .map((letter, index) => {
          if (index < iteration) return letter;
          return letters[Math.floor(Math.random() * letters.length)];
        })
        .join("");

      if (iteration >= targetText.length) {
        clearInterval(interval);
      }
      iteration += 1 / 3;
    }, 30);
  }

  scramble();
  el.addEventListener("mouseenter", scramble);
}

document.addEventListener("DOMContentLoaded", () => {
  // Mount WebGL background immediately on first frame (no 3s delay)
  requestAnimationFrame(() => initWebGL());

  initHUDControls();
  initPageTransitions();
  initCyberCursor();
  initMagneticCTA();
  initPortraitTilt();
  initMagneticCards();
  initScrollTelemetry();
  initHTMLGSAP();
  initDepthChamber();
  initCyberDecoder();
  renderASCII();

  // Close sidebar on outside click
  document.addEventListener("click", (e) => {
    const menu = document.getElementById("sidebar");
    if (!menu || !menu.classList.contains("open")) return;
    if (e.target.closest("#menu-toggle")) return;
    if (!menu.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  // Close sidebar / game modal on Escape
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
