import "/adaptive-fps.js";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", () => {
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
      }, 280);
    }
  });
});

// --- 3D SCENE SETUP (Obsidian Lab) ---
const container = document.getElementById("webgl-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.FogExp2(0x05070a, 0.0085);

// Subtle grid floor for spatial reference
const gridHelper = new THREE.GridHelper(220, 90, 0x16242b, 0x0b1117);
gridHelper.position.y = -16;
scene.add(gridHelper);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 0, 56);

function applySplitStageOffset() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w >= 1024) {
    camera.setViewOffset(w, h, -w * 0.22, 0, w, h);
  } else {
    camera.clearViewOffset();
  }
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

applySplitStageOffset();

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x05070a, 1);
container.appendChild(renderer.domElement);

// --- POST-PROCESSING (RESTRAINED BLOOM) ---
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.55, // refined strength
  0.35, // radius
  0.22, // threshold
);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// --- NETWORK TOPOLOGY ---
const layers = [
  { nodes: 14, x: -20, color: 0x00f0b5 }, // Input
  { nodes: 20, x: -6.5, color: 0x64748b }, // Hidden 1
  { nodes: 20, x: 6.5, color: 0x64748b }, // Hidden 2
  { nodes: 7, x: 20, color: 0xf2f5f8 }, // Output
];

const nodeGeometry = new THREE.SphereGeometry(0.48, 24, 24);

const nodes = [];
const layerMeshes = [[], [], [], []];

layers.forEach((layer, layerIdx) => {
  for (let i = 0; i < layer.nodes; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: layer.color,
      transparent: true,
      opacity: 0.22,
    });
    const mesh = new THREE.Mesh(nodeGeometry, material);

    const yOffset = (i - (layer.nodes - 1) / 2) * 1.85;
    mesh.position.set(layer.x, yOffset, (Math.random() - 0.5) * 4.5);

    mesh.userData = {
      baseY: yOffset,
      baseColor: layer.color,
      layerIndex: layerIdx,
    };

    scene.add(mesh);
    nodes.push(mesh);
    layerMeshes[layerIdx].push(mesh);
  }
});

// Connections (Synapses) — 3 shared materials (NO lineMaterial.clone())
const layerLineMaterials = [0, 1, 2].map(
  () =>
    new THREE.LineBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
    }),
);

for (let l = 0; l < layerMeshes.length - 1; l++) {
  const currentLayer = layerMeshes[l];
  const nextLayer = layerMeshes[l + 1];

  currentLayer.forEach((nodeA) => {
    nextLayer.forEach((nodeB) => {
      if (Math.random() > 0.36) return;

      const points = [nodeA.position, nodeB.position];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, layerLineMaterials[l]);
      scene.add(line);
    });
  });
}

// --- DATA PACKET PARTICLES (shared geometry + material, no .dispose()) ---
const packetGeometry = new THREE.SphereGeometry(0.16, 8, 8);
const packetMaterial = new THREE.MeshBasicMaterial({ color: 0x00f0b5 });

function spawnPacket(nodeA, nodeB) {
  const packet = new THREE.Mesh(packetGeometry, packetMaterial);
  packet.position.copy(nodeA.position);
  scene.add(packet);

  gsap.to(packet.position, {
    x: nodeB.position.x,
    y: nodeB.position.y,
    z: nodeB.position.z,
    overwrite: true,
    duration: 0.65 + Math.random() * 0.35,
    ease: "power1.inOut",
    onComplete: () => {
      scene.remove(packet);
    },
  });
}

// Background Ambient Dust
const dustGeo = new THREE.BufferGeometry();
const dustCount = 500;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount * 3; i++) {
  dustPos[i] = (Math.random() - 0.5) * 140;
}
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  size: 0.14,
  color: 0x94a3b8,
  transparent: true,
  opacity: 0.25,
  blending: THREE.AdditiveBlending,
});
const dustMesh = new THREE.Points(dustGeo, dustMat);
scene.add(dustMesh);

// --- INTERSECTION OBSERVER & SCROLL LOGIC ---
let currentStep = -1;
let propagationInterval = null;
let targetCamX = 0;
let targetCamY = 2;
gsap.defaults({ overwrite: "auto" });
const steps = document.querySelectorAll(".step");
const railDots = document.querySelectorAll(".step-rail-dot");
const railFill = document.getElementById("step-rail-fill");
const stepCounter = document.getElementById("step-counter");
const totalSteps = steps.length;

function syncStepRail(stepIndex) {
  const denom = Math.max(totalSteps - 1, 1);
  if (railFill) {
    railFill.style.height = `${Math.min(Math.max(stepIndex / denom, 0), 1) * 100}%`;
  }
  if (stepCounter) {
    stepCounter.textContent = `${String(stepIndex + 1).padStart(2, "0")} / ${String(totalSteps).padStart(2, "0")}`;
  }
  railDots.forEach((dot) => {
    const target = parseInt(dot.getAttribute("data-target"), 10);
    const isActive = target === stepIndex;
    dot.classList.toggle("active", isActive);
    if (isActive) {
      dot.setAttribute("aria-current", "step");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

railDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const targetIdx = parseInt(dot.getAttribute("data-target"), 10);
    const targetEl = document.querySelector(`.step[data-step="${targetIdx}"]`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const stepIndex = parseInt(entry.target.getAttribute("data-step"), 10);
        if (currentStep !== stepIndex) {
          steps.forEach((s) => s.classList.remove("active"));
          currentStep = stepIndex;
          entry.target.classList.add("active");
          syncStepRail(currentStep);
          update3DModel(currentStep);
        }
      }
    });
  },
  { rootMargin: "-35% 0px -45% 0px" },
);

steps.forEach((step) => observer.observe(step));
if (steps[0]) {
  currentStep = 0;
  steps[0].classList.add("active");
  syncStepRail(0);
  update3DModel(0);
}

// --- ANIMATIONS & STATE MACHINE ---
function update3DModel(step) {
  clearInterval(propagationInterval);

  let camX = 0;
  let camY = 2;
  let camZ = 56;

  if (step === 0) {
    camX = -4;
    camZ = 58;
  } else if (step === 1) {
    camX = -16;
    camZ = 42;
  } else if (step === 2) {
    camX = -8;
    camZ = 48;
  } else if (step === 3) {
    camX = 0;
    camZ = 42;
  } else if (step === 4) {
    camX = 2;
    camZ = 50;
  } else if (step === 5) {
    camX = 16;
    camZ = 40;
  } else if (step === 6) {
    camX = 0;
    camZ = 62;
  }

  targetCamX = camX;
  targetCamY = camY;

  gsap.to(camera.position, {
    z: camZ,
    duration: 1.5,
    ease: "power2.inOut",
  });

  // Reset all nodes cleanly
  nodes.forEach((node) => {
    gsap.killTweensOf(node.material);
    gsap.killTweensOf(node.scale);
    node.material.color.setHex(node.userData.baseColor);
    gsap.to(node.material, { opacity: 0.2, duration: 0.5 });
    gsap.to(node.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
  });

  layerLineMaterials.forEach((mat) => {
    gsap.killTweensOf(mat);
    mat.color.setHex(0x94a3b8);
    gsap.to(mat, { opacity: 0.06, duration: 0.5 });
  });

  if (step === 0) {
    layerMeshes[0].forEach((n) => gsap.to(n.material, { opacity: 0.72, duration: 0.6 }));
    layerMeshes[3].forEach((n) => gsap.to(n.material, { opacity: 0.72, duration: 0.6 }));
    layerLineMaterials.forEach((mat) => gsap.to(mat, { opacity: 0.1, duration: 0.8 }));
  } else if (step === 1) {
    layerMeshes[0].forEach((node) => {
      gsap.to(node.material, { opacity: 0.92, duration: 0.5 });
      gsap.to(node.scale, { x: 1.32, y: 1.32, z: 1.32, duration: 0.5 });
    });
    gsap.to(layerLineMaterials[0], { opacity: 0.18, duration: 0.6 });
  } else if (step === 2) {
    layerMeshes[0].forEach((n) => gsap.to(n.material, { opacity: 0.65, duration: 0.5 }));
    layerMeshes[1].forEach((n) => gsap.to(n.material, { opacity: 0.65, duration: 0.5 }));
    layerLineMaterials.forEach((mat, idx) => {
      mat.color.setHex(idx === 0 ? 0x00f0b5 : 0x94a3b8);
      gsap.to(mat, {
        opacity: idx === 0 ? 0.28 : 0.16,
        duration: 0.9 + idx * 0.15,
        yoyo: true,
        repeat: -1,
      });
    });
  } else if (step === 3) {
    [1, 2].forEach((l) => {
      layerMeshes[l].forEach((node, idx) => {
        const active = idx % 3 !== 0;
        node.material.color.setHex(active ? 0x00f0b5 : 0x334155);
        gsap.to(node.material, { opacity: active ? 0.88 : 0.14, duration: 0.5 });
        gsap.to(node.scale, {
          x: active ? 1.25 : 0.72,
          y: active ? 1.25 : 0.72,
          z: active ? 1.25 : 0.72,
          duration: 0.5,
        });
      });
    });
    gsap.to(layerLineMaterials[1], { opacity: 0.18, duration: 0.6 });
  } else if (step === 4) {
    nodes.forEach((n) => gsap.to(n.material, { opacity: 0.48, duration: 0.5 }));
    layerLineMaterials.forEach((mat) => {
      mat.color.setHex(0x64748b);
      gsap.to(mat, { opacity: 0.14, duration: 0.6 });
    });
    propagationInterval = setInterval(() => {
      const l = Math.floor(Math.random() * 3);
      const from = Math.floor(Math.random() * layerMeshes[l].length);
      const to = Math.floor(Math.random() * layerMeshes[l + 1].length);
      spawnPacket(layerMeshes[l][from], layerMeshes[l + 1][to]);
    }, 65);
  } else if (step === 5) {
    layerMeshes[3].forEach((node, idx) => {
      const isWinner = idx === 3;
      node.material.color.setHex(isWinner ? 0x00f0b5 : 0x94a3b8);
      gsap.to(node.material, { opacity: isWinner ? 1.0 : 0.35, duration: 0.5 });
      gsap.to(node.scale, {
        x: isWinner ? 1.85 : 0.9,
        y: isWinner ? 1.85 : 0.9,
        z: isWinner ? 1.85 : 0.9,
        duration: 0.5,
      });
    });
    gsap.to(layerLineMaterials[2], { opacity: 0.22, duration: 0.6 });
  } else if (step === 6) {
    nodes.forEach((n) => gsap.to(n.material, { opacity: 0.45, duration: 0.8 }));
    layerLineMaterials.forEach((mat) => gsap.to(mat, { opacity: 0.1, duration: 0.8 }));
    propagationInterval = setInterval(() => {
      const l = Math.floor(Math.random() * 3);
      const from = Math.floor(Math.random() * layerMeshes[l].length);
      const to = Math.floor(Math.random() * layerMeshes[l + 1].length);
      spawnPacket(layerMeshes[l][from], layerMeshes[l + 1][to]);
    }, 110);
  }
}

// --- RENDER LOOP ---
const clock = new THREE.Clock();
let mouseX = 0;
let mouseY = 0;

window.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1;
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

let disablePostProcessing = window.innerWidth < 768;
window.addEventListener("fpsDowngrade", () => {
  disablePostProcessing = true;
});

let isPaused = document.hidden;
let rafId = null;

function animate() {
  if (isPaused) {
    rafId = null;
    return;
  }
  rafId = requestAnimationFrame(animate);
  const elapsedTime = clock.getElapsedTime();

  nodes.forEach((node) => {
    node.position.y =
      node.userData.baseY + Math.sin(elapsedTime * 1.15 + node.position.x) * 0.22;
  });

  // Gentle camera parallax anchored to active step target
  camera.position.x += (targetCamX + mouseX * 1.8 - camera.position.x) * 0.04;
  camera.position.y += (targetCamY + mouseY * 1.4 - camera.position.y) * 0.04;
  camera.lookAt(0, 0, 0);

  dustMesh.rotation.y = elapsedTime * 0.015;

  if (disablePostProcessing) {
    renderer.render(scene, camera);
  } else {
    composer.render();
  }
}

document.addEventListener("visibilitychange", () => {
  isPaused = document.hidden;
  if (!isPaused && rafId === null) {
    animate();
  }
});

animate();

// Responsive handling with split-stage offset sync
window.addEventListener("resize", () => {
  applySplitStageOffset();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x05070a, 1);
  composer.setSize(window.innerWidth, window.innerHeight);
});
