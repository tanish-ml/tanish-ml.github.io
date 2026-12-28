import "/adaptive-fps.js";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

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

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ overwrite: "auto" });

// --- 3D SCENE SETUP (Obsidian Lab) ---
const container = document.getElementById("webgl-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070a);
scene.fog = new THREE.FogExp2(0x05070a, 0.011);

const camera = new THREE.PerspectiveCamera(
  48,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 14, 72);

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
  0.52, // refined strength
  0.34, // radius
  0.22, // threshold
);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// --- NETWORK CONSTRUCTION ---
const networkGroup = new THREE.Group();
scene.add(networkGroup);

// 1. Central Server Node (Wireframe + core + subtle halo)
const serverGeo = new THREE.IcosahedronGeometry(6.5, 2);
const serverMat = new THREE.MeshBasicMaterial({
  color: 0x00f0b5,
  wireframe: true,
  transparent: true,
  opacity: 0.55,
});
const serverNode = new THREE.Mesh(serverGeo, serverMat);
networkGroup.add(serverNode);

const serverCoreGeo = new THREE.SphereGeometry(5.5, 32, 32);
const serverCoreMat = new THREE.MeshBasicMaterial({
  color: 0x1e3a5f,
  transparent: true,
  opacity: 0.45,
});
const serverCore = new THREE.Mesh(serverCoreGeo, serverCoreMat);
networkGroup.add(serverCore);

const serverHaloGeo = new THREE.SphereGeometry(8.6, 24, 24);
const serverHaloMat = new THREE.MeshBasicMaterial({
  color: 0x00f0b5,
  transparent: true,
  opacity: 0.08,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const serverHalo = new THREE.Mesh(serverHaloGeo, serverHaloMat);
networkGroup.add(serverHalo);

// 1b. Orbital Rings around Central Core
const orbitalRings = [];
const ringConfigs = [
  { radius: 11, tube: 0.1, color: 0x00f0b5, rx: Math.PI / 2.2, rz: 0.25, speed: 0.006 },
  { radius: 15.5, tube: 0.08, color: 0x93c5fd, rx: Math.PI / 3.1, rz: -0.4, speed: -0.0042 },
  { radius: 20, tube: 0.07, color: 0x64748b, rx: Math.PI / 1.75, rz: 0.6, speed: 0.003 },
];
ringConfigs.forEach((cfg) => {
  const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: cfg.color,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = cfg.rx;
  ring.rotation.z = cfg.rz;
  ring.userData = { speed: cfg.speed, baseColor: cfg.color };
  networkGroup.add(ring);
  orbitalRings.push(ring);
});

// 1c. Incoming Data Stream Rays (single shared material — NO .clone())
const streamGroup = new THREE.Group();
const streamMat = new THREE.LineBasicMaterial({
  color: 0x94a3b8,
  transparent: true,
  opacity: 0.2,
  blending: THREE.AdditiveBlending,
});
const streamCount = 24;
for (let i = 0; i < streamCount; i++) {
  const angle = (i / streamCount) * Math.PI * 2;
  const elev = ((i % 5) - 2) * 8;
  const innerR = 9;
  const outerR = 46 + (i % 3) * 14;
  const pts = [
    new THREE.Vector3(Math.cos(angle) * outerR, elev, Math.sin(angle) * outerR),
    new THREE.Vector3(Math.cos(angle) * innerR, elev * 0.15, Math.sin(angle) * innerR),
  ];
  const sGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const sLine = new THREE.Line(sGeo, streamMat);
  streamGroup.add(sLine);
}
networkGroup.add(streamGroup);

// 2. Edge Nodes (shared geometry & shared lineMaterial — NO .clone())
const edgeNodes = [];
const lines = [];
const lineMaterial = new THREE.LineBasicMaterial({
  color: 0x64748b,
  transparent: true,
  opacity: 0.0,
});
const edgeGeo = new THREE.SphereGeometry(0.42, 14, 14);

const numEdges = 140;
for (let i = 0; i < numEdges; i++) {
  const phi = Math.acos(-1 + (2 * i) / numEdges);
  const theta = Math.sqrt(numEdges * Math.PI) * phi;
  const r = 28 + Math.random() * 19;

  const x = r * Math.cos(theta) * Math.sin(phi);
  const y = r * Math.sin(theta) * Math.sin(phi) * 0.3;
  const z = r * Math.cos(phi);

  const edgeMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.0,
  });
  const edge = new THREE.Mesh(edgeGeo, edgeMat);
  edge.position.set(x, y, z);
  edge.userData = {
    baseX: x,
    baseY: y,
    baseZ: z,
    angle: Math.random() * Math.PI * 2,
    speed: 0.0018 + Math.random() * 0.0038,
  };

  networkGroup.add(edge);
  edgeNodes.push(edge);

  const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, y, z)];
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geo, lineMaterial);
  line.userData = { node: edge };
  networkGroup.add(line);
  lines.push(line);
}

// 3. Data Packets (cached shared materials by color — no per-packet alloc/dispose)
const packetGeo = new THREE.SphereGeometry(0.38, 8, 8);
const packetMaterialCache = new Map();
function getPacketMaterial(colorHex) {
  if (!packetMaterialCache.has(colorHex)) {
    packetMaterialCache.set(
      colorHex,
      new THREE.MeshBasicMaterial({ color: colorHex }),
    );
  }
  return packetMaterialCache.get(colorHex);
}

function spawnExternalPacket(colorHex, duration, isHeavy) {
  const packet = new THREE.Mesh(packetGeo, getPacketMaterial(colorHex));
  const angle = Math.random() * Math.PI * 2;
  const dist = 90;
  packet.position.set(
    Math.cos(angle) * dist,
    (Math.random() - 0.5) * 34,
    Math.sin(angle) * dist,
  );
  if (isHeavy) packet.scale.set(1.35, 1.35, 1.35);

  networkGroup.add(packet);

  gsap.to(packet.position, {
    x: 0,
    y: 0,
    z: 0,
    duration,
    ease: "power2.in",
    onComplete: () => {
      networkGroup.remove(packet);
    },
  });
}

function spawnInternalPacket(fromServer, colorHex, duration) {
  const edge = edgeNodes[Math.floor(Math.random() * edgeNodes.length)];
  const packet = new THREE.Mesh(packetGeo, getPacketMaterial(colorHex));

  const startPos = fromServer
    ? new THREE.Vector3(0, 0, 0)
    : edge.position.clone();
  const endPos = fromServer
    ? edge.position.clone()
    : new THREE.Vector3(0, 0, 0);

  packet.position.copy(startPos);
  networkGroup.add(packet);

  gsap.to(packet.position, {
    x: endPos.x,
    y: endPos.y,
    z: endPos.z,
    duration,
    ease: "power2.inOut",
    onComplete: () => {
      networkGroup.remove(packet);
    },
  });
}

let packetInterval;
let shakeInterval;

// --- INTERSECTION OBSERVER & SCROLL LOGIC ---
let currentStep = -1;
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
  clearInterval(packetInterval);
  clearInterval(shakeInterval);

  gsap.killTweensOf(serverNode.position);
  gsap.killTweensOf(serverCoreMat);
  gsap.killTweensOf(lineMaterial);
  gsap.killTweensOf(streamMat);
  serverNode.position.set(0, 0, 0);
  serverCore.position.set(0, 0, 0);
  serverHalo.position.set(0, 0, 0);

  if (step === 0) {
    gsap.to(camera.position, { x: 0, y: 12, z: 72, duration: 1.5, ease: "power2.inOut" });
    serverCoreMat.color.setHex(0x1e3a5f);
    gsap.to(serverCoreMat, { opacity: 0.5, duration: 1 });
    serverMat.color.setHex(0x00f0b5);
    serverHaloMat.color.setHex(0x00f0b5);
    gsap.to(serverHaloMat, { opacity: 0.09, duration: 1 });
    orbitalRings.forEach((ring) => {
      ring.material.color.setHex(ring.userData.baseColor);
      gsap.to(ring.material, { opacity: 0.36, duration: 1 });
    });
    streamMat.color.setHex(0x94a3b8);
    gsap.to(streamMat, { opacity: 0.22, duration: 1 });
    edgeNodes.forEach((node) => gsap.to(node.material, { opacity: 0, duration: 0.8 }));
    gsap.to(lineMaterial, { opacity: 0, duration: 0.8 });
    packetInterval = setInterval(() => spawnExternalPacket(0x00f0b5, 1.9, false), 150);
  } else if (step === 1) {
    gsap.to(camera.position, { x: -8, y: 14, z: 66, duration: 1.6, ease: "power2.inOut" });
    serverCoreMat.color.setHex(0x7f1d1d);
    gsap.to(serverCoreMat, { opacity: 0.72, duration: 0.8 });
    serverMat.color.setHex(0xfca5a5);
    serverHaloMat.color.setHex(0xef4444);
    gsap.to(serverHaloMat, { opacity: 0.14, duration: 0.8 });
    orbitalRings.forEach((ring) => {
      ring.material.color.setHex(0xf87171);
      gsap.to(ring.material, { opacity: 0.45, duration: 0.8 });
    });
    streamMat.color.setHex(0xfca5a5);
    gsap.to(streamMat, { opacity: 0.32, duration: 0.6 });
    edgeNodes.forEach((node) => gsap.to(node.material, { opacity: 0, duration: 0.8 }));
    gsap.to(lineMaterial, { opacity: 0, duration: 0.8 });
    packetInterval = setInterval(() => spawnExternalPacket(0xfca5a5, 1.0, true), 65);
    shakeInterval = setInterval(() => {
      serverNode.position.x = (Math.random() - 0.5) * 0.9;
      serverNode.position.y = (Math.random() - 0.5) * 0.9;
      serverCore.position.x = serverNode.position.x;
      serverCore.position.y = serverNode.position.y;
      serverHalo.position.x = serverNode.position.x;
      serverHalo.position.y = serverNode.position.y;
    }, 55);
  } else if (step === 2) {
    gsap.to(camera.position, { x: 0, y: 24, z: 72, duration: 1.8, ease: "power2.inOut" });
    serverCoreMat.color.setHex(0x1e3a5f);
    gsap.to(serverCoreMat, { opacity: 0.38, duration: 1.2 });
    serverMat.color.setHex(0x00f0b5);
    serverHaloMat.color.setHex(0x00f0b5);
    gsap.to(serverHaloMat, { opacity: 0.08, duration: 1 });
    orbitalRings.forEach((ring) => {
      ring.material.color.setHex(ring.userData.baseColor);
      gsap.to(ring.material, { opacity: 0.24, duration: 1 });
    });
    gsap.to(streamMat, { opacity: 0.0, duration: 0.8 });
    lineMaterial.color.setHex(0x64748b);
    gsap.to(lineMaterial, { opacity: 0.07, duration: 1.2 });
    edgeNodes.forEach((node, i) => {
      node.material.color.setHex(0x94a3b8);
      node.scale.set(0.1, 0.1, 0.1);
      gsap.to(node.material, { opacity: 0.52, duration: 0.8, delay: i * 0.007 });
      gsap.to(node.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out", delay: i * 0.007 });
    });
  } else if (step === 3) {
    gsap.to(camera.position, { x: 12, y: 14, z: 62, duration: 1.8, ease: "power2.inOut" });
    serverCoreMat.color.setHex(0x0f172a);
    gsap.to(serverCoreMat, { opacity: 0.22, duration: 1 });
    serverHaloMat.color.setHex(0x64748b);
    gsap.to(serverHaloMat, { opacity: 0.05, duration: 1 });
    orbitalRings.forEach((ring) => gsap.to(ring.material, { opacity: 0.16, duration: 1 }));
    gsap.to(streamMat, { opacity: 0.0, duration: 0.6 });
    gsap.to(lineMaterial, { opacity: 0.025, duration: 1 });
    edgeNodes.forEach((node) => {
      node.material.color.setHex(0x00f0b5);
      gsap.killTweensOf(node.material);
      gsap.killTweensOf(node.scale);
      gsap.to(node.material, { opacity: 0.82, duration: 0.6 + Math.random() * 0.8, yoyo: true, repeat: -1 });
      gsap.to(node.scale, { x: 1.38, y: 1.38, z: 1.38, duration: 0.6 + Math.random() * 0.8, yoyo: true, repeat: -1 });
    });
  } else if (step === 4) {
    gsap.to(camera.position, { x: 0, y: 18, z: 74, duration: 1.8, ease: "power2.inOut" });
    serverCoreMat.color.setHex(0x00f0b5);
    gsap.to(serverCoreMat, { opacity: 0.6, duration: 0.8, yoyo: true, repeat: -1 });
    serverMat.color.setHex(0x00f0b5);
    serverHaloMat.color.setHex(0x6ee7b7);
    gsap.to(serverHaloMat, { opacity: 0.12, duration: 0.8 });
    orbitalRings.forEach((ring) => {
      ring.material.color.setHex(0x6ee7b7);
      gsap.to(ring.material, { opacity: 0.34, duration: 0.8 });
    });
    gsap.to(streamMat, { opacity: 0.08, duration: 0.8 });
    lineMaterial.color.setHex(0x00f0b5);
    gsap.to(lineMaterial, { opacity: 0.12, duration: 1 });
    edgeNodes.forEach((node) => {
      gsap.killTweensOf(node.material);
      gsap.killTweensOf(node.scale);
      node.material.color.setHex(0x94a3b8);
      gsap.to(node.material, { opacity: 0.55, duration: 0.9 });
      gsap.to(node.scale, { x: 1, y: 1, z: 1, duration: 0.9 });
    });
    packetInterval = setInterval(() => spawnInternalPacket(false, 0x00f0b5, 0.55), 48);
  } else if (step === 5) {
    gsap.to(camera.position, { x: -6, y: 24, z: 84, duration: 1.8, ease: "power2.inOut" });
    serverCoreMat.color.setHex(0x1e3a5f);
    gsap.to(serverCoreMat, { opacity: 0.52, duration: 1.4 });
    serverMat.color.setHex(0x00f0b5);
    serverHaloMat.color.setHex(0x93c5fd);
    gsap.to(serverHaloMat, { opacity: 0.1, duration: 1.4 });
    orbitalRings.forEach((ring) => {
      ring.material.color.setHex(ring.userData.baseColor);
      gsap.to(ring.material, { opacity: 0.3, duration: 1.4 });
    });
    gsap.to(streamMat, { opacity: 0.06, duration: 1.4 });
    lineMaterial.color.setHex(0x64748b);
    gsap.to(lineMaterial, { opacity: 0.09, duration: 1.4 });
    edgeNodes.forEach((node) => {
      gsap.killTweensOf(node.material);
      gsap.killTweensOf(node.scale);
      node.material.color.setHex(0xf2f5f8);
      gsap.to(node.material, { opacity: 0.48, duration: 1.4 });
      gsap.to(node.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 1.4 });
    });
    packetInterval = setInterval(() => spawnInternalPacket(true, 0x93c5fd, 0.72), 70);
  }
}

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

  networkGroup.rotation.y += 0.001;
  serverNode.rotation.x += 0.004;
  serverNode.rotation.y += 0.004;

  const t = performance.now() * 0.001;
  const pulse = 1 + Math.sin(t * 1.9) * 0.045;
  serverHalo.scale.set(pulse, pulse, pulse);
  orbitalRings.forEach((ring, idx) => {
    ring.rotation.z += ring.userData.speed;
    ring.rotation.y += ring.userData.speed * 0.42;
    const rPulse = 1 + Math.sin(t * (1.5 + idx * 0.35) + idx) * 0.025;
    ring.scale.set(rPulse, rPulse, rPulse);
  });
  streamGroup.rotation.y -= 0.003;

  edgeNodes.forEach((node, i) => {
    node.userData.angle += node.userData.speed;
    const r = Math.sqrt(node.userData.baseX ** 2 + node.userData.baseZ ** 2);
    node.position.x = r * Math.cos(node.userData.angle);
    node.position.z = r * Math.sin(node.userData.angle);
    node.position.y =
      node.userData.baseY + Math.sin(node.userData.angle * 5) * 1.8;

    if (lines[i]) {
      const positions = lines[i].geometry.attributes.position.array;
      positions[3] = node.position.x;
      positions[4] = node.position.y;
      positions[5] = node.position.z;
      lines[i].geometry.attributes.position.needsUpdate = true;
    }
  });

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

window.addEventListener("resize", () => {
  applySplitStageOffset();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x05070a, 1);
  composer.setSize(window.innerWidth, window.innerHeight);
});
