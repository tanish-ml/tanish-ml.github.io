import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "/adaptive-fps.js";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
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

function initMagneticCards() {
  if (prefersReducedMotion) return;
  const isCoarse = window.matchMedia(
    "(hover: none) and (pointer: coarse)",
  ).matches;
  if (isCoarse) return;

  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    });
  });
}

function initHTMLGSAP() {
  if (prefersReducedMotion) return;

  gsap.utils.toArray("#explore .card, #explore .section-header").forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        toggleActions: "play none none reverse",
      },
      y: 60,
      opacity: 0,
      duration: 0.85,
      ease: "back.out(1.2)",
    });
  });
}

function initDepthChamber() {
  const container = document.getElementById("projects");
  const world = document.getElementById("depth-world");
  if (!container || !world) return;

  const maxZ = 8300;
  let ticking = false;

  const updateDepth = () => {
    const rect = container.getBoundingClientRect();
    let progress = 0;
    if (rect.top <= 0 && rect.bottom >= window.innerHeight) {
      progress = Math.abs(rect.top) / (rect.height - window.innerHeight);
    } else if (rect.bottom < window.innerHeight) {
      progress = 1;
    }
    world.style.transform = `translate3d(0px, 0px, ${progress * maxZ}px)`;
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateDepth);
      }
    },
    { passive: true },
  );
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

function initLazyWebGL() {
  if (prefersReducedMotion) return;
  let loaded = false;
  const loadWebGL = () => {
    if (loaded) return;
    loaded = true;
    events.forEach((evt) => window.removeEventListener(evt, loadWebGL));
    import("./webgl-bg.js").then((mod) => mod.initWebGL());
  };

  const events = ["scroll", "pointerdown", "mousemove", "touchstart", "keydown"];
  events.forEach((evt) =>
    window.addEventListener(evt, loadWebGL, { once: true, passive: true }),
  );

  // Fallback idle load on desktop after initial paint settles
  if (window.innerWidth >= 768) {
    setTimeout(() => {
      if ("requestIdleCallback" in window) {
        requestIdleCallback(loadWebGL, { timeout: 2000 });
      } else {
        loadWebGL();
      }
    }, 3000);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initPageTransitions();
  initMagneticCards();
  initHTMLGSAP();
  initDepthChamber();
  initCyberDecoder();
  renderASCII();
  initLazyWebGL();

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
