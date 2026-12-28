import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

gsap.registerPlugin(ScrollTrigger);

export function initWebGL() {
  const container3D = document.getElementById("webgl-container");
  if (!container3D) return;

  const isMobile = window.innerWidth < 768;
  const numCubes = isMobile ? 800 : 2200;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x010203, 0.005);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(0, 15, 60);
  camera.rotation.set(-0.1, 0, 0);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: isMobile ? "low-power" : "high-performance",
    });
  } catch {
    return;
  }

  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x010203, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container3D.appendChild(renderer.domElement);

  const renderScene = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.1,
    0.4,
    0.2,
  );
  const composer = new EffectComposer(renderer);
  composer.addPass(renderScene);
  composer.addPass(bloomPass);

  const masterGroup = new THREE.Group();
  scene.add(masterGroup);

  const cubeGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
  const cubeMat = new THREE.MeshBasicMaterial({
    color: 0x00ffcc,
    transparent: true,
    opacity: 0.6,
  });

  const instancedCubes = new THREE.InstancedMesh(cubeGeo, cubeMat, numCubes);
  const dummy = new THREE.Object3D();
  const cubeData = new Array(numCubes);

  for (let i = 0; i < numCubes; i++) {
    const x = (Math.random() - 0.5) * 600;
    const y = (Math.random() - 0.5) * 300;
    const z = (Math.random() - 0.5) * 2000;
    const rx = Math.random() * Math.PI;
    const ry = Math.random() * Math.PI;
    cubeData[i] = { x, y, z, rx, ry };

    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, 0);
    dummy.updateMatrix();
    instancedCubes.setMatrixAt(i, dummy.matrix);
  }
  masterGroup.add(instancedCubes);

  let disablePostProcessing = isMobile;
  window.addEventListener("fpsDowngrade", () => {
    disablePostProcessing = true;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  let rafId = null;
  let isPaused = document.hidden;

  function renderFrame() {
    if (isPaused) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(renderFrame);

    for (let i = 0; i < numCubes; i++) {
      const data = cubeData[i];
      data.rx += 0.01;
      data.ry += 0.01;
      data.z += 0.2;
      if (data.z > camera.position.z + 200) {
        data.z = camera.position.z - 1800;
        data.x = (Math.random() - 0.5) * 600;
        data.y = (Math.random() - 0.5) * 300;
      }
      dummy.position.set(data.x, data.y, data.z);
      dummy.rotation.set(data.rx, data.ry, 0);
      dummy.updateMatrix();
      instancedCubes.setMatrixAt(i, dummy.matrix);
    }
    instancedCubes.instanceMatrix.needsUpdate = true;

    if (disablePostProcessing) {
      renderer.render(scene, camera);
    } else {
      composer.render();
    }
  }

  document.addEventListener("visibilitychange", () => {
    isPaused = document.hidden;
    if (!isPaused && rafId === null) {
      renderFrame();
    }
  });

  renderFrame();

  // Scroll-driven camera motion
  gsap.to(camera.position, {
    scrollTrigger: {
      trigger: "#projects",
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
    },
    z: -250,
    y: 2,
    ease: "none",
  });

  gsap.to(camera.rotation, {
    scrollTrigger: {
      trigger: "#projects",
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
    },
    x: 0,
    ease: "none",
  });

  gsap.to(camera.position, {
    scrollTrigger: {
      trigger: "#explore",
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
    },
    x: 10,
    z: -30,
    ease: "power2.inOut",
  });

  gsap.to(camera.rotation, {
    scrollTrigger: {
      trigger: "#explore",
      start: "top bottom",
      end: "bottom top",
      scrub: 1,
    },
    x: -0.05,
  });
}
