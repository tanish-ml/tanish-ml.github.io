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
      }, 300);
    }
  });
});

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ overwrite: "auto" });

// --- 3D SCENE SETUP ---
const container = document.getElementById("webgl-container");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x030508, 0.015);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 20, 80);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setClearColor(0x030508);
renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setClearColor(0x010203, 1);

container.appendChild(renderer.domElement);

// --- POST-PROCESSING (BLOOM) ---
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.5, // strength
  0.4, // radius
  0.1, // threshold
);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// --- NETWORK CONSTRUCTION ---
const networkGroup = new THREE.Group();
scene.add(networkGroup);

// 1. Central Server Node (Enriched glowing core + halo)
const serverGeo = new THREE.IcosahedronGeometry(6.5, 2);
const serverMat = new THREE.MeshBasicMaterial({
  color: 0x00ffcc,
  wireframe: true,
  transparent: true,
  opacity: 0.85,
});
const serverNode = new THREE.Mesh(serverGeo, serverMat);
networkGroup.add(serverNode);

const serverCoreGeo = new THREE.SphereGeometry(5.6, 32, 32);
const serverCoreMat = new THREE.MeshBasicMaterial({
  color: 0x0066ff,
  transparent: true,
  opacity: 0.65,
});
const serverCore = new THREE.Mesh(serverCoreGeo, serverCoreMat);
networkGroup.add(serverCore);

const serverHaloGeo = new THREE.SphereGeometry(8.8, 24, 24);
const serverHaloMat = new THREE.MeshBasicMaterial({
  color: 0x00aaff,
  transparent: true,
  opacity: 0.16,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const serverHalo = new THREE.Mesh(serverHaloGeo, serverHaloMat);
networkGroup.add(serverHalo);

// 1b. Pulsing Orbital Rings around the Central Core
const orbitalRings = [];
const ringConfigs = [
  { radius: 11, tube: 0.14, color: 0x00ffcc, rx: Math.PI / 2.2, rz: 0.25, speed: 0.008 },
  { radius: 15.5, tube: 0.1, color: 0x00aaff, rx: Math.PI / 3.1, rz: -0.4, speed: -0.0055 },
  { radius: 20, tube: 0.08, color: 0x2ee67a, rx: Math.PI / 1.75, rz: 0.6, speed: 0.004 },
];
ringConfigs.forEach((cfg) => {
  const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: cfg.color,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = cfg.rx;
  ring.rotation.z = cfg.rz;
  ring.userData = { speed: cfg.speed, baseColor: cfg.color };
  networkGroup.add(ring);
  orbitalRings.push(ring);
});

// 1c. Incoming Data Stream Rays (single shared material — no .clone())
const streamGroup = new THREE.Group();
const streamMat = new THREE.LineBasicMaterial({
  color: 0x00ffcc,
  transparent: true,
  opacity: 0.35,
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

// 2. Edge Nodes (Spawned later, initially invisible) — shared lineMaterial (NO .clone())
const edgeNodes = [];
const lines = [];
const lineMaterial = new THREE.LineBasicMaterial({
  color: 0x00aaff,
  transparent: true,
  opacity: 0.0,
});
const edgeGeo = new THREE.SphereGeometry(0.5, 16, 16);

const numEdges = 150;
for (let i = 0; i < numEdges; i++) {
  // Distribute on a sphere/ring
  const phi = Math.acos(-1 + (2 * i) / numEdges);
  const theta = Math.sqrt(numEdges * Math.PI) * phi;
  const r = 30 + Math.random() * 20;

  const x = r * Math.cos(theta) * Math.sin(phi);
  const y = r * Math.sin(theta) * Math.sin(phi) * 0.3; // Flatten slightly like a galaxy
  const z = r * Math.cos(phi);

  // Initially invisible (opacity 0)
  const edgeMat = new THREE.MeshBasicMaterial({
    color: 0x00ffcc,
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
    speed: 0.002 + Math.random() * 0.005,
  };

  networkGroup.add(edge);
  edgeNodes.push(edge);

  // Connect to server (shared lineMaterial — no .clone())
  const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, y, z)];
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geo, lineMaterial);
  line.userData = { node: edge };
  networkGroup.add(line);
  lines.push(line);
}

// 3. Data Packets (cached shared materials by color — no per-packet alloc/dispose)
const packetGeo = new THREE.SphereGeometry(0.45, 8, 8);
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

// Helper to shoot packets from infinity to server (Step 0, 1)
function spawnExternalPacket(colorHex, duration, isHeavy) {
  const packet = new THREE.Mesh(packetGeo, getPacketMaterial(colorHex));
  const angle = Math.random() * Math.PI * 2;
  const dist = 95;
  packet.position.set(
    Math.cos(angle) * dist,
    (Math.random() - 0.5) * 36,
    Math.sin(angle) * dist,
  );
  if (isHeavy) packet.scale.set(1.5, 1.5, 1.5);

  networkGroup.add(packet);

  gsap.to(packet.position, {
    x: 0,
    y: 0,
    z: 0,
    duration: duration,
    ease: "power2.in",
    onComplete: () => {
      networkGroup.remove(packet);
    },
  });
}

// Helper to shoot packets between edge and server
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
    duration: duration,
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

function syncStepRail(stepIndex) {
  const total = Math.max(steps.length - 1, 1);
  if (railFill) {
    railFill.style.height = `${Math.min(Math.max(stepIndex / total, 0), 1) * 100}%`;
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
  { rootMargin: "-40% 0px -60% 0px" },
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

  // Stop shaking server
  gsap.killTweensOf(serverNode.position);
  gsap.killTweensOf(serverCoreMat);
  gsap.killTweensOf(lineMaterial);
  gsap.killTweensOf(streamMat);
  serverNode.position.set(0, 0, 0);
  serverCore.position.set(0, 0, 0);
  serverHalo.position.set(0, 0, 0);

  if (step === 0) {
      // Step 0: The Centralized Cloud — dramatic opening frame
      gsap.to(camera.position, { x: 0, y: 12, z: 68, duration: 1.6, ease: "power2.inOut" });
      serverCoreMat.color.setHex(0x0066ff);
      gsap.to(serverCoreMat, { opacity: 0.72, duration: 1 });
      serverMat.color.setHex(0x00ffcc);
      serverHaloMat.color.setHex(0x00aaff);
      gsap.to(serverHaloMat, { opacity: 0.2, duration: 1 });
      orbitalRings.forEach((ring) => {
        ring.material.color.setHex(ring.userData.baseColor);
        gsap.to(ring.material, { opacity: 0.62, duration: 1 });
      });
      streamMat.color.setHex(0x00ffcc);
      gsap.to(streamMat, { opacity: 0.36, duration: 1 });
      edgeNodes.forEach((node) => gsap.to(node.material, { opacity: 0, duration: 1 }));
      gsap.to(lineMaterial, { opacity: 0, duration: 1 });
      packetInterval = setInterval(() => { spawnExternalPacket(0x00ffcc, 1.8, false); }, 120);
      
    } else if (step === 1) {
      // Step 1: Bottlenecks — red overload alarm
      gsap.to(camera.position, { x: -16, y: 14, z: 62, duration: 1.8, ease: "power2.inOut" });
      serverCoreMat.color.setHex(0xff0033);
      gsap.to(serverCoreMat, { opacity: 0.92, duration: 0.8 });
      serverMat.color.setHex(0xff3355);
      serverHaloMat.color.setHex(0xff0055);
      gsap.to(serverHaloMat, { opacity: 0.28, duration: 0.8 });
      orbitalRings.forEach((ring) => {
        ring.material.color.setHex(0xff0055);
        gsap.to(ring.material, { opacity: 0.78, duration: 0.8 });
      });
      streamMat.color.setHex(0xff3355);
      gsap.to(streamMat, { opacity: 0.55, duration: 0.6 });
      edgeNodes.forEach((node) => gsap.to(node.material, { opacity: 0, duration: 1 }));
      gsap.to(lineMaterial, { opacity: 0, duration: 1 });
      packetInterval = setInterval(() => { spawnExternalPacket(0xff1144, 0.9, true); }, 50);
      shakeInterval = setInterval(() => {
        serverNode.position.x = (Math.random() - 0.5) * 1.4;
        serverNode.position.y = (Math.random() - 0.5) * 1.4;
        serverCore.position.x = serverNode.position.x;
        serverCore.position.y = serverNode.position.y;
        serverHalo.position.x = serverNode.position.x;
        serverHalo.position.y = serverNode.position.y;
      }, 50);
      
    } else if (step === 2) {
      // Step 2: The Edge AI Solution (decentralizing)
      gsap.to(camera.position, { x: 0, y: 26, z: 64, duration: 2, ease: "power2.inOut" });
      serverCoreMat.color.setHex(0x00aaff);
      gsap.to(serverCoreMat, { opacity: 0.55, duration: 1.4 });
      serverMat.color.setHex(0x00ffcc);
      serverHaloMat.color.setHex(0x00ffcc);
      gsap.to(serverHaloMat, { opacity: 0.14, duration: 1 });
      orbitalRings.forEach((ring) => {
        ring.material.color.setHex(ring.userData.baseColor);
        gsap.to(ring.material, { opacity: 0.35, duration: 1 });
      });
      gsap.to(streamMat, { opacity: 0.0, duration: 1 });
      lineMaterial.color.setHex(0x00aaff);
      gsap.to(lineMaterial, { opacity: 0.08, duration: 1.5 });
      edgeNodes.forEach((node, i) => {
        node.material.color.setHex(0x00ffcc);
        node.scale.set(0.1, 0.1, 0.1);
        gsap.to(node.material, { opacity: 0.55, duration: 0.9, delay: i * 0.008 });
        gsap.to(node.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: "back.out", delay: i * 0.008 });
      });

    } else if (step === 3) {
      // Step 3: Local Training
      gsap.to(camera.position, { x: 24, y: 14, z: 54, duration: 2, ease: "power2.inOut" });
      serverCoreMat.color.setHex(0x003366);
      gsap.to(serverCoreMat, { opacity: 0.25, duration: 1 });
      serverHaloMat.color.setHex(0x0055aa);
      gsap.to(serverHaloMat, { opacity: 0.08, duration: 1 });
      orbitalRings.forEach((ring) => gsap.to(ring.material, { opacity: 0.22, duration: 1 }));
      gsap.to(streamMat, { opacity: 0.0, duration: 0.6 });
      gsap.to(lineMaterial, { opacity: 0.02, duration: 1 });
      edgeNodes.forEach((node) => {
        node.material.color.setHex(0x00ffcc);
        gsap.killTweensOf(node.material);
        gsap.killTweensOf(node.scale);
        gsap.to(node.material, { opacity: 1, duration: 0.4 + Math.random(), yoyo: true, repeat: -1 });
        gsap.to(node.scale, { x: 1.6, y: 1.6, z: 1.6, duration: 0.4 + Math.random(), yoyo: true, repeat: -1 });
      });

    } else if (step === 4) {
      // Step 4: Secure Aggregation (FedAvg)
      gsap.to(camera.position, { x: 0, y: 20, z: 70, duration: 2, ease: "power2.inOut" });
      serverCoreMat.color.setHex(0x00ff66);
      gsap.to(serverCoreMat, { opacity: 0.95, duration: 0.5, yoyo: true, repeat: -1 });
      serverMat.color.setHex(0x00ffcc);
      serverHaloMat.color.setHex(0x2ee67a);
      gsap.to(serverHaloMat, { opacity: 0.22, duration: 0.8 });
      orbitalRings.forEach((ring) => {
        ring.material.color.setHex(0x00ff88);
        gsap.to(ring.material, { opacity: 0.5, duration: 0.8 });
      });
      gsap.to(streamMat, { opacity: 0.12, duration: 0.8 });
      lineMaterial.color.setHex(0x00ff66);
      gsap.to(lineMaterial, { opacity: 0.16, duration: 1 });
      edgeNodes.forEach((node) => {
        gsap.killTweensOf(node.material);
        gsap.killTweensOf(node.scale);
        node.material.color.setHex(0x00ffcc);
        gsap.to(node.material, { opacity: 0.55, duration: 1 });
        gsap.to(node.scale, { x: 1, y: 1, z: 1, duration: 1 });
      });
      packetInterval = setInterval(() => { spawnInternalPacket(false, 0x00ff66, 0.45); }, 35);

    } else if (step === 5) {
      // Step 5: Outro — Federated Edge AI
      gsap.to(camera.position, { x: -10, y: 26, z: 82, duration: 2, ease: "power2.inOut" });
      serverCoreMat.color.setHex(0x00aaff);
      gsap.to(serverCoreMat, { opacity: 0.8, duration: 1.5 });
      serverMat.color.setHex(0x00ffcc);
      serverHaloMat.color.setHex(0x00ffcc);
      gsap.to(serverHaloMat, { opacity: 0.18, duration: 1.5 });
      orbitalRings.forEach((ring) => {
        ring.material.color.setHex(ring.userData.baseColor);
        gsap.to(ring.material, { opacity: 0.45, duration: 1.5 });
      });
      gsap.to(streamMat, { opacity: 0.08, duration: 1.5 });
      lineMaterial.color.setHex(0x00aaff);
      gsap.to(lineMaterial, { opacity: 0.12, duration: 1.5 });
      edgeNodes.forEach((node) => {
        gsap.killTweensOf(node.material);
        gsap.killTweensOf(node.scale);
        node.material.color.setHex(0x00ffcc);
        gsap.to(node.material, { opacity: 0.5, duration: 1.5 });
        gsap.to(node.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 1.5 });
      });
      packetInterval = setInterval(() => { spawnInternalPacket(true, 0x00ffcc, 0.65); }, 55);
    }
  }

let disablePostProcessing = window.innerWidth < 768;
window.addEventListener("fpsDowngrade", () => {
  disablePostProcessing = true;
});

let isPaused = document.hidden;
let rafId = null;

// --- RENDER LOOP ---
function animate() {
  if (isPaused) {
    rafId = null;
    return;
  }
  rafId = requestAnimationFrame(animate);

  networkGroup.rotation.y += 0.0012;
  serverNode.rotation.x += 0.005;
  serverNode.rotation.y += 0.005;

  const t = performance.now() * 0.001;
  const pulse = 1 + Math.sin(t * 2.2) * 0.06;
  serverHalo.scale.set(pulse, pulse, pulse);
  orbitalRings.forEach((ring, idx) => {
    ring.rotation.z += ring.userData.speed;
    ring.rotation.y += ring.userData.speed * 0.45;
    const rPulse = 1 + Math.sin(t * (1.8 + idx * 0.4) + idx) * 0.035;
    ring.scale.set(rPulse, rPulse, rPulse);
  });
  streamGroup.rotation.y -= 0.004;

  // Orbit edge nodes
  edgeNodes.forEach((node, i) => {
    node.userData.angle += node.userData.speed;
    const r = Math.sqrt(node.userData.baseX ** 2 + node.userData.baseZ ** 2);
    node.position.x = r * Math.cos(node.userData.angle);
    node.position.z = r * Math.sin(node.userData.angle);
    node.position.y =
      node.userData.baseY + Math.sin(node.userData.angle * 5) * 2;

    // Update line positions dynamically so they follow the orbiting nodes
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
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setClearColor(0x010203, 1);
  composer.setSize(window.innerWidth, window.innerHeight);
});
