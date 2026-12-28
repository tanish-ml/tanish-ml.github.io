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
      }, 300);
    }
  });
});

// --- 3D SCENE SETUP ---
const container = document.getElementById("webgl-container");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010302); // Deep dark background

// Add a subtle grid floor for scale
const gridHelper = new THREE.GridHelper(200, 100, 0x004422, 0x001105);
gridHelper.position.y = -15;
scene.add(gridHelper);

const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(0, 0, 50);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setClearColor(0x010203, 1);

container.appendChild(renderer.domElement);

// --- POST-PROCESSING (BLOOM) ---
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  2.0, // strength
  0.5, // radius
  0.1, // threshold
);
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

// --- NETWORK TOPOLOGY ---
const layers = [
  { nodes: 16, x: -20, color: 0x00ffcc }, // Input
  { nodes: 24, x: -6, color: 0x00aa44 }, // Hidden 1
  { nodes: 24, x: 6, color: 0x00aa44 }, // Hidden 2
  { nodes: 8, x: 20, color: 0xff0055 }, // Output
];

const nodeGeometry = new THREE.SphereGeometry(0.5, 32, 32);

const nodes = [];
const layerMeshes = [[], [], [], []];
const lines = [];

// Build Nodes
layers.forEach((layer, layerIdx) => {
  for (let i = 0; i < layer.nodes; i++) {
    const material = new THREE.MeshBasicMaterial({
      color: layer.color,
      transparent: true,
      opacity: 0.15, // Default low opacity
    });
    const mesh = new THREE.Mesh(nodeGeometry, material);

    // Spread nodes vertically
    const yOffset = (i - layer.nodes / 2) * 1.8;
    mesh.position.set(layer.x, yOffset, Math.random() * 4 - 2);

    // Save original base position and color for animations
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

// Build Connections (Synapses) — 3 shared materials (no lineMaterial.clone())
const layerLineMaterials = [0, 1, 2].map(
  () =>
    new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.04,
      blending: THREE.AdditiveBlending,
    }),
);

for (let l = 0; l < layerMeshes.length - 1; l++) {
  const currentLayer = layerMeshes[l];
  const nextLayer = layerMeshes[l + 1];

  currentLayer.forEach((nodeA) => {
    nextLayer.forEach((nodeB) => {
      if (Math.random() > 0.4) return; // Keep lines manageable

      const points = [nodeA.position, nodeB.position];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, layerLineMaterials[l]);

      scene.add(line);
      lines.push({
        line: line,
        nodeA: nodeA,
        nodeB: nodeB,
        layerIndex: l,
      });
    });
  });
}

// --- DATA PACKET PARTICLES (Forward Propagation Simulation) ---
const packetGeometry = new THREE.SphereGeometry(0.15, 8, 8);
const packetMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
const packets = [];

function spawnPacket(nodeA, nodeB) {
  const packet = new THREE.Mesh(packetGeometry, packetMaterial);
  packet.position.copy(nodeA.position);
  scene.add(packet);

  gsap.to(packet.position, {
    x: nodeB.position.x,
    y: nodeB.position.y,
    z: nodeB.position.z,
    overwrite: true,
    duration: 0.6 + Math.random() * 0.4,
    ease: "power1.inOut",
    onComplete: () => {
      scene.remove(packet);
    },
  });
}

// Background Ambient Dust
const dustGeo = new THREE.BufferGeometry();
const dustCount = 800;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount * 3; i++) {
  dustPos[i] = (Math.random() - 0.5) * 150;
}
dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  size: 0.15,
  color: 0x00ffcc,
  transparent: true,
  opacity: 0.4,
  blending: THREE.AdditiveBlending,
});
const dustMesh = new THREE.Points(dustGeo, dustMat);
scene.add(dustMesh);

// --- INTERSECTION OBSERVER & SCROLL LOGIC ---
let currentStep = 0;
let propagationInterval;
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
          if (steps[currentStep]) steps[currentStep].classList.remove("active");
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
  steps[0].classList.add("active");
  syncStepRail(0);
  update3DModel(0);
}

// --- ANIMATIONS & STATE MACHINE ---
gsap.defaults({ overwrite: "auto" });
function update3DModel(step) {
  clearInterval(propagationInterval);

  let camX = 0, camY = 0, camZ = 50, rotY = 0;

  if (step === 0) { camX = -20; camZ = 30; rotY = -0.3; }
  else if (step === 1) { camX = -15; camZ = 35; rotY = -0.2; }
  else if (step === 2) { camX = -10; camZ = 40; rotY = -0.1; }
  else if (step === 3) { camX = -5;  camZ = 35; rotY = 0; }
  else if (step === 4) { camX = 0;   camZ = 30; rotY = 0; }
  else if (step === 5) { camX = 5;   camZ = 25; rotY = 0.1; }
  else if (step === 6) { camX = 0;   camZ = 50; rotY = 0; }
  else if (step === 7) { camX = 10;  camZ = 35; rotY = 0.2; }
  else if (step === 8) { camX = 20;  camZ = 25; rotY = 0.3; }
  else if (step === 9) { camX = 25;  camZ = 20; rotY = 0.4; }
  else if (step === 10) { camX = 0;  camZ = 60; rotY = 0; }

  gsap.to(camera.position, { x: camX, y: camY, z: camZ, overwrite: true, duration: 2, ease: "power3.inOut" });
  gsap.to(camera.rotation, { y: rotY, overwrite: true, duration: 2, ease: "power3.inOut" });

  // Reset all nodes
  nodes.forEach((node) => {
    gsap.killTweensOf(node.material);
    gsap.killTweensOf(node.scale);
    node.material.color.setHex(node.userData.baseColor);
    node.material.opacity = 0.15;
    node.scale.set(1, 1, 1);
  });
  // Reset lines via shared per-layer materials
  layerLineMaterials.forEach((mat) => {
    gsap.killTweensOf(mat);
    mat.opacity = 0.05;
  });

  if (step === 0) {
    layerMeshes[0].forEach((node) => {
      gsap.to(node.material, { opacity: 1.0, duration: 0.5 });
      gsap.to(node.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.5 });
    });
  } else if (step === 1) {
    layerMeshes[0].forEach((n) => (n.material.opacity = 0.5));
    layerMeshes[1].forEach((n) => (n.material.opacity = 0.5));
    gsap.to(layerLineMaterials[0], { opacity: 0.4, duration: 1 });
  } else if (step === 2) {
    layerLineMaterials.forEach((mat, idx) => {
      gsap.to(mat, {
        opacity: 0.45,
        duration: 0.3 + idx * 0.12,
        yoyo: true,
        repeat: -1,
      });
    });
  } else if (step === 3) {
    layerMeshes[0].forEach((n) => (n.material.opacity = 0.8));
    layerMeshes[1].forEach((n) => (n.material.opacity = 0.8));
    propagationInterval = setInterval(() => {
      let from = Math.floor(Math.random() * layerMeshes[0].length);
      let to = Math.floor(Math.random() * layerMeshes[1].length);
      spawnPacket(layerMeshes[0][from], layerMeshes[1][to]);
    }, 50);
  } else if (step === 4) {
    [1, 2].forEach((l) => {
      layerMeshes[l].forEach((node) => {
        gsap.to(node.material, { opacity: 0.8, duration: 0.5 });
      });
    });
  } else if (step === 5) {
    [1, 2].forEach((l) => {
      layerMeshes[l].forEach((node) => {
        if (Math.random() > 0.3) {
           gsap.to(node.material, { opacity: 1.0, duration: 0.3, yoyo: true, repeat: -1 });
           gsap.to(node.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.3, yoyo: true, repeat: -1 });
        }
      });
    });
  } else if (step === 6) {
    nodes.forEach((n) => (n.material.opacity = 0.3));
    layerLineMaterials.forEach((mat) => (mat.opacity = 0.1));
    propagationInterval = setInterval(() => {
      let l = Math.floor(Math.random() * 3);
      let from = Math.floor(Math.random() * layerMeshes[l].length);
      let to = Math.floor(Math.random() * layerMeshes[l + 1].length);
      spawnPacket(layerMeshes[l][from], layerMeshes[l + 1][to]);
    }, 50);
  } else if (step === 7) {
    [1, 2].forEach((l) => {
      layerMeshes[l].forEach((node) => {
        if (Math.random() > 0.5) {
           gsap.to(node.material, { opacity: 0.0, duration: 0.5 }); 
           gsap.to(node.scale, { x: 0.1, y: 0.1, z: 0.1, duration: 0.5 });
        } else {
           gsap.to(node.material, { opacity: 0.8, duration: 0.5 });
           gsap.to(node.scale, { x: 1.2, y: 1.2, z: 1.2, duration: 0.5 });
        }
      });
    });
  } else if (step === 8) {
    layerMeshes[3].forEach((node) => {
      gsap.to(node.material, { opacity: 1.0, duration: 0.5 });
      gsap.to(node.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.5 });
    });
    gsap.to(layerLineMaterials[2], { opacity: 0.3, duration: 1 });
  } else if (step === 9) {
    layerMeshes[3].forEach((node, idx) => {
      let isWinner = idx === 2;
      node.material.color.setHex(isWinner ? 0x00ffcc : 0xff0055);
      let intensity = isWinner ? 1.0 : 0.2;
      let scale = isWinner ? 2.5 : 0.8;
      gsap.to(node.material, { opacity: intensity, duration: 0.2, yoyo: true, repeat: -1 });
      gsap.to(node.scale, { x: scale, y: scale, z: scale, duration: 0.2, yoyo: true, repeat: -1 });
    });
  } else if (step === 10) {
    nodes.forEach((n) => {
      n.material.color.setHex(n.userData.baseColor);
      gsap.to(n.material, { opacity: 0.3, overwrite: true, duration: 1 });
    });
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

  // Floating effect for nodes
  nodes.forEach((node) => {
    node.position.y =
      node.userData.baseY + Math.sin(elapsedTime * 1.5 + node.position.x) * 0.3;
  });

  // Subtle camera sway based on mouse
  camera.position.x += (mouseX * 2 - camera.position.x) * 0.05;
  camera.position.y += (mouseY * 2 - camera.position.y) * 0.05;
  camera.lookAt(0, 0, 0);

  // Rotate dust slowly
  dustMesh.rotation.y = elapsedTime * 0.02;

  // Use composer for Bloom effect instead of raw renderer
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

// Responsive handling
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);

  renderer.setClearColor(0x010203, 1);
  composer.setSize(window.innerWidth, window.innerHeight);
});
