import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

// Module-level reactive state controlled by exported APIs
let targetScrollVelocity = 0;
let currentScrollVelocity = 0;
let warpBurstTimer = 0;
let warpBurstActive = false;
let warpAmount = 0;
let initialized = false;
let cleanupFn = null;

const WARP_DURATION = 1.5; // seconds

/**
 * Smoothly modulates camera FOV and streak intensity based on scroll velocity.
 * @param {number} v - scroll velocity (arbitrary signed px/frame or normalized value)
 */
export function setScrollVelocity(v) {
  const numeric = Number.isFinite(v) ? v : 0;
  // Softly compress large wheel/scroll spikes to a clean [0, 1.5] energy range
  const mag = Math.min(Math.abs(numeric) * 0.025, 1.5);
  targetScrollVelocity = Math.max(targetScrollVelocity, mag);
}

/**
 * Triggers a 1.5s hyperspace warp burst.
 */
export function triggerWarpBurst() {
  warpBurstActive = true;
  warpBurstTimer = WARP_DURATION;
}

function createNodeShaderMaterial(pixelRatio) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uWarp: { value: 0 },
      uReducedMotion: { value: 0 },
      uCyan: { value: new THREE.Color(0x00ffcc) },
      uEmerald: { value: new THREE.Color(0x2ee67a) },
      uMagenta: { value: new THREE.Color(0xff0055) },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aType;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform vec2 uMouse;
      uniform float uWarp;
      uniform float uReducedMotion;

      varying float vAlpha;
      varying float vType;
      varying float vPulse;
      varying float vDepth;

      void main() {
        vec3 pos = position;
        float motion = 1.0 - uReducedMotion;

        // Subtle GPU neural drift
        float t = uTime * aSpeed * motion;
        pos.x += sin(t * 0.55 + aPhase) * 2.2;
        pos.y += cos(t * 0.42 + aPhase * 1.37) * 1.8;
        pos.z += sin(t * 0.35 + aPhase * 0.71) * 1.6;

        // Warp burst pushes outer nodes radially for hyperspace tunnel feel
        float radialPush = 1.0 + uWarp * 0.22;
        pos.xy *= radialPush;

        // Mouse-reactive 3D parallax layered by depth
        float depthNorm = clamp((-pos.z + 240.0) / 560.0, 0.0, 1.0);
        pos.x += uMouse.x * (10.0 + depthNorm * 14.0) * motion;
        pos.y += uMouse.y * (7.0 + depthNorm * 10.0) * motion;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        // Occasional neural firing pulse
        float fireWave = sin(uTime * (1.2 + aSpeed * 0.7) + aPhase * 6.2831);
        float spike = pow(max(0.0, fireWave), 16.0);
        vPulse = spike * motion;

        // Warp intensifies magenta firing cascade
        float warpFlash = uWarp * smoothstep(0.4, 1.0, sin(uTime * 10.0 + aPhase * 12.0));
        vPulse = clamp(vPulse + warpFlash * 0.75, 0.0, 1.0);

        float baseSize = aSize * (1.0 + vPulse * 1.35 + uWarp * 0.45);
        gl_PointSize = clamp(baseSize * uPixelRatio * (190.0 / dist), 1.5, 42.0);

        // Soft emerald depth fade
        float nearFade = smoothstep(4.0, 28.0, dist);
        float farFade = 1.0 - smoothstep(140.0, 380.0, dist);
        vAlpha = nearFade * farFade * (0.58 + vPulse * 0.42 + uWarp * 0.15);
        vType = aType;
        vDepth = clamp(dist / 320.0, 0.0, 1.0);

        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCyan;
      uniform vec3 uEmerald;
      uniform vec3 uMagenta;
      uniform float uWarp;

      varying float vAlpha;
      varying float vType;
      varying float vPulse;
      varying float vDepth;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float core = smoothstep(0.18, 0.0, d);
        float halo = smoothstep(0.5, 0.08, d) * 0.58;
        float glow = core + halo;

        // Base color: mostly cyan #00ffcc, emerald depth tint, rare magenta #ff0055
        vec3 baseCol = mix(uCyan, uEmerald, smoothstep(0.35, 0.9, vDepth) * 0.65);
        if (vType > 0.86) {
          baseCol = mix(uCyan, uMagenta, 0.78);
        } else if (vType > 0.68) {
          baseCol = mix(baseCol, uEmerald, 0.55);
        }

        // Firing pulses briefly shift toward magenta/white hot core
        vec3 fireCol = mix(uCyan, uMagenta, 0.7);
        vec3 col = mix(baseCol, fireCol, vPulse * 0.75 + uWarp * 0.12);
        col += vec3(0.45, 1.0, 0.92) * core * 0.55;

        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
  });
}

function createSynapseShaderMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uWarp: { value: 0 },
      uReducedMotion: { value: 0 },
      uCyan: { value: new THREE.Color(0x00ffcc) },
      uEmerald: { value: new THREE.Color(0x2ee67a) },
      uMagenta: { value: new THREE.Color(0xff0055) },
    },
    vertexShader: /* glsl */ `
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aSide;
      attribute float aEdgeType;

      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uWarp;
      uniform float uReducedMotion;

      varying float vSide;
      varying float vPhase;
      varying float vSpeed;
      varying float vEdgeType;
      varying float vFade;

      void main() {
        vec3 pos = position;
        float motion = 1.0 - uReducedMotion;

        // Exact same GPU displacement as nodes so synaptic endpoints stay locked
        float t = uTime * aSpeed * motion;
        pos.x += sin(t * 0.55 + aPhase) * 2.2;
        pos.y += cos(t * 0.42 + aPhase * 1.37) * 1.8;
        pos.z += sin(t * 0.35 + aPhase * 0.71) * 1.6;

        pos.xy *= (1.0 + uWarp * 0.22);

        float depthNorm = clamp((-pos.z + 240.0) / 560.0, 0.0, 1.0);
        pos.x += uMouse.x * (10.0 + depthNorm * 14.0) * motion;
        pos.y += uMouse.y * (7.0 + depthNorm * 10.0) * motion;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        float nearFade = smoothstep(8.0, 32.0, dist);
        float farFade = 1.0 - smoothstep(130.0, 340.0, dist);
        vFade = nearFade * farFade;

        vSide = aSide;
        vPhase = aPhase;
        vSpeed = aSpeed;
        vEdgeType = aEdgeType;

        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uWarp;
      uniform float uReducedMotion;
      uniform vec3 uCyan;
      uniform vec3 uEmerald;
      uniform vec3 uMagenta;

      varying float vSide;
      varying float vPhase;
      varying float vSpeed;
      varying float vEdgeType;
      varying float vFade;

      void main() {
        float motion = 1.0 - uReducedMotion;

        // Action-potential pulse traveling along the synaptic link
        float pulsePos = fract(uTime * (0.22 + vSpeed * 0.12 + uWarp * 0.55) * motion + vPhase);
        float pulse = exp(-pow((vSide - pulsePos) * 7.5, 2.0));

        vec3 baseCol = mix(uEmerald, uCyan, 0.65);
        vec3 pulseCol = vEdgeType > 0.72 ? uMagenta : uCyan;
        vec3 col = mix(baseCol, pulseCol, pulse * 0.92);

        float baseAlpha = 0.085 + uWarp * 0.05;
        float alpha = (baseAlpha + pulse * (0.34 + uWarp * 0.35)) * vFade;

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

function createStreakShaderMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uVelocity: { value: 0 },
      uWarp: { value: 0 },
      uReducedMotion: { value: 0 },
      uCyan: { value: new THREE.Color(0x00ffcc) },
      uMagenta: { value: new THREE.Color(0xff0055) },
    },
    vertexShader: /* glsl */ `
      attribute float aEnd;
      attribute float aSpeed;
      attribute float aSeed;

      uniform float uTime;
      uniform float uVelocity;
      uniform float uWarp;
      uniform float uReducedMotion;

      varying float vEnd;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vec3 pos = position;
        float motion = 1.0 - uReducedMotion;
        float energy = clamp(uVelocity * 0.9 + uWarp * 2.4, 0.0, 3.5);

        // GPU infinite Z wrap loop
        float span = 380.0;
        float travel = uTime * (14.0 + aSpeed * 18.0) * (0.35 + energy * 1.4) * motion;
        float zWrapped = mod(pos.z + travel + 260.0, span) - 260.0;

        float streakLen = (1.8 + energy * 14.0) * (0.55 + aSpeed * 0.75);
        pos.z = zWrapped - aEnd * streakLen;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        float edgeFade = smoothstep(-260.0, -210.0, pos.z) * (1.0 - smoothstep(85.0, 120.0, pos.z));
        float distFade = smoothstep(3.0, 18.0, dist);
        vAlpha = edgeFade * distFade * (0.14 + energy * 0.24) * motion;
        vEnd = aEnd;
        vSeed = aSeed;

        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCyan;
      uniform vec3 uMagenta;
      uniform float uWarp;

      varying float vEnd;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vec3 col = vSeed > 0.84 ? uMagenta : uCyan;
        col = mix(col, vec3(0.82, 1.0, 0.96), (1.0 - vEnd) * 0.45 * (0.4 + uWarp * 0.6));
        float tail = 1.0 - vEnd;
        gl_FragColor = vec4(col, vAlpha * tail);
      }
    `,
  });
}

function createEmeraldHazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uWarp: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uWarp;
      varying vec2 vUv;

      void main() {
        vec2 c = vUv - vec2(0.5);
        float d = length(c * vec2(1.0, 1.25));
        float pulse = 0.92 + sin(uTime * 0.45) * 0.08;
        float glow = smoothstep(0.65, 0.0, d) * 0.14 * pulse;
        vec3 emerald = vec3(0.03, 0.42, 0.30);
        vec3 warpTint = vec3(0.08, 0.55, 0.48);
        vec3 col = mix(emerald, warpTint, uWarp * 0.6);
        gl_FragColor = vec4(col, glow + glow * uWarp * 0.9);
      }
    `,
  });
}

function buildConstellation(isMobile) {
  const nodeCount = isMobile ? 260 : 620;
  const maxEdges = isMobile ? 420 : 1250;
  const maxLinkDist = isMobile ? 38 : 34;

  const positions = new Float32Array(nodeCount * 3);
  const sizes = new Float32Array(nodeCount);
  const phases = new Float32Array(nodeCount);
  const speeds = new Float32Array(nodeCount);
  const types = new Float32Array(nodeCount);

  for (let i = 0; i < nodeCount; i++) {
    // Cluster softly around a neural corridor so edges form rich organic webs
    const angle = Math.random() * Math.PI * 2;
    const radius = 14 + Math.pow(Math.random(), 0.72) * (isMobile ? 88 : 118);
    const x = Math.cos(angle) * radius * 1.25;
    const y = Math.sin(angle) * radius * 0.72;
    const z = (Math.random() - 0.5) * 320 - 80;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const r = Math.random();
    sizes[i] = r > 0.94 ? 5.8 + Math.random() * 2.8 : 2.1 + Math.random() * 2.6;
    phases[i] = Math.random();
    speeds[i] = 0.55 + Math.random() * 0.9;
    types[i] = Math.random();
  }

  const nodeGeometry = new THREE.BufferGeometry();
  nodeGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  nodeGeometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  nodeGeometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  nodeGeometry.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  nodeGeometry.setAttribute("aType", new THREE.BufferAttribute(types, 1));

  // Precompute synaptic edges once at init — zero CPU cost per frame
  const edgePositions = [];
  const edgePhases = [];
  const edgeSpeeds = [];
  const edgeSides = [];
  const edgeTypes = [];
  const maxDistSq = maxLinkDist * maxLinkDist;
  let edgeCount = 0;

  for (let i = 0; i < nodeCount && edgeCount < maxEdges; i++) {
    const ax = positions[i * 3];
    const ay = positions[i * 3 + 1];
    const az = positions[i * 3 + 2];
    let connections = 0;

    for (let j = i + 1; j < nodeCount && edgeCount < maxEdges && connections < 3; j++) {
      const bx = positions[j * 3];
      const by = positions[j * 3 + 1];
      const bz = positions[j * 3 + 2];
      const dx = ax - bx;
      const dy = ay - by;
      const dz = az - bz;
      const dSq = dx * dx + dy * dy + dz * dz;

      if (dSq < maxDistSq) {
        edgePositions.push(ax, ay, az, bx, by, bz);
        // Share each endpoint's own phase/speed so lines stay locked to moving nodes
        edgePhases.push(phases[i], phases[j]);
        edgeSpeeds.push(speeds[i], speeds[j]);
        edgeSides.push(0.0, 1.0);
        const typeVal = types[i] > 0.85 || types[j] > 0.85 ? 0.9 : Math.random() * 0.7;
        edgeTypes.push(typeVal, typeVal);
        connections++;
        edgeCount++;
      }
    }
  }

  const synapseGeometry = new THREE.BufferGeometry();
  synapseGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(edgePositions, 3),
  );
  synapseGeometry.setAttribute(
    "aPhase",
    new THREE.Float32BufferAttribute(edgePhases, 1),
  );
  synapseGeometry.setAttribute(
    "aSpeed",
    new THREE.Float32BufferAttribute(edgeSpeeds, 1),
  );
  synapseGeometry.setAttribute(
    "aSide",
    new THREE.Float32BufferAttribute(edgeSides, 1),
  );
  synapseGeometry.setAttribute(
    "aEdgeType",
    new THREE.Float32BufferAttribute(edgeTypes, 1),
  );

  // Hyperspace streak filaments for scroll velocity & warp burst
  const streakCount = isMobile ? 90 : 220;
  const streakPositions = new Float32Array(streakCount * 6);
  const streakEnds = new Float32Array(streakCount * 2);
  const streakSpeeds = new Float32Array(streakCount * 2);
  const streakSeeds = new Float32Array(streakCount * 2);

  for (let i = 0; i < streakCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 18 + Math.random() * 115;
    const x = Math.cos(angle) * rad * 1.25;
    const y = Math.sin(angle) * rad * 0.78;
    const z = (Math.random() - 0.5) * 360 - 60;
    const spd = 0.5 + Math.random() * 1.1;
    const seed = Math.random();

    const base = i * 6;
    streakPositions[base] = x;
    streakPositions[base + 1] = y;
    streakPositions[base + 2] = z;
    streakPositions[base + 3] = x;
    streakPositions[base + 4] = y;
    streakPositions[base + 5] = z;

    const vBase = i * 2;
    streakEnds[vBase] = 0.0;
    streakEnds[vBase + 1] = 1.0;
    streakSpeeds[vBase] = spd;
    streakSpeeds[vBase + 1] = spd;
    streakSeeds[vBase] = seed;
    streakSeeds[vBase + 1] = seed;
  }

  const streakGeometry = new THREE.BufferGeometry();
  streakGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(streakPositions, 3),
  );
  streakGeometry.setAttribute("aEnd", new THREE.BufferAttribute(streakEnds, 1));
  streakGeometry.setAttribute(
    "aSpeed",
    new THREE.BufferAttribute(streakSpeeds, 1),
  );
  streakGeometry.setAttribute(
    "aSeed",
    new THREE.BufferAttribute(streakSeeds, 1),
  );

  return { nodeGeometry, synapseGeometry, streakGeometry };
}

/**
 * Mounts the GPU-driven neural particle & synaptic constellation into #webgl-container.
 */
export function initWebGL() {
  if (initialized) return cleanupFn;
  const container = document.getElementById("webgl-container");
  if (!container) return null;

  const isMobile = window.innerWidth < 768;
  const motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery ? motionQuery.matches : false;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: isMobile ? "low-power" : "high-performance",
      stencil: false,
    });
  } catch {
    return null;
  }

  initialized = true;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x010305, 1);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const baseFov = isMobile ? 64 : 60;
  const camera = new THREE.PerspectiveCamera(
    baseFov,
    window.innerWidth / window.innerHeight,
    0.5,
    600,
  );
  camera.position.set(0, 6, 78);

  const { nodeGeometry, synapseGeometry, streakGeometry } =
    buildConstellation(isMobile);

  const nodeMat = createNodeShaderMaterial(pixelRatio);
  const synapseMat = createSynapseShaderMaterial();
  const streakMat = createStreakShaderMaterial();
  const hazeMat = createEmeraldHazeMaterial();

  const nodePoints = new THREE.Points(nodeGeometry, nodeMat);
  const synapseLines = new THREE.LineSegments(synapseGeometry, synapseMat);
  const streakLines = new THREE.LineSegments(streakGeometry, streakMat);

  const hazeGeo = new THREE.PlaneGeometry(460, 280);
  const hazeMesh = new THREE.Mesh(hazeGeo, hazeMat);
  hazeMesh.position.set(0, 0, -210);

  const constellationGroup = new THREE.Group();
  constellationGroup.add(synapseLines);
  constellationGroup.add(nodePoints);

  scene.add(hazeMesh);
  scene.add(constellationGroup);
  scene.add(streakLines);

  // Sync reduced motion uniform immediately
  const applyReducedMotion = () => {
    const val = reducedMotion ? 1.0 : 0.0;
    nodeMat.uniforms.uReducedMotion.value = val;
    synapseMat.uniforms.uReducedMotion.value = val;
    streakMat.uniforms.uReducedMotion.value = val;
  };
  applyReducedMotion();

  // Pointer parallax state
  const targetMouse = new THREE.Vector2(0, 0);
  const currentMouse = new THREE.Vector2(0, 0);

  const onPointerMove = (e) => {
    if (reducedMotion) return;
    targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });

  const onResize = () => {
    const pr = Math.min(window.devicePixelRatio || 1, 1.5);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    nodeMat.uniforms.uPixelRatio.value = pr;
  };
  window.addEventListener("resize", onResize, { passive: true });

  let rafId = null;
  let isPaused = document.hidden;
  let lastTime = performance.now();
  let elapsed = 0;

  const renderSingleFrame = (dt) => {
    if (!reducedMotion) {
      elapsed += dt;
    }

    // Smooth mouse damping
    currentMouse.lerp(targetMouse, Math.min(1, dt * 4.5));

    // Smooth scroll velocity decay
    currentScrollVelocity +=
      (targetScrollVelocity - currentScrollVelocity) * Math.min(1, dt * 6.5);
    targetScrollVelocity *= Math.pow(0.08, dt);

    // 1.5s hyperspace warp burst envelope (snappy attack, smooth exponential tail)
    if (warpBurstActive) {
      warpBurstTimer -= dt;
      if (warpBurstTimer <= 0) {
        warpBurstActive = false;
        warpBurstTimer = 0;
      }
      const progress = 1.0 - warpBurstTimer / WARP_DURATION;
      const targetWarp =
        progress < 0.16
          ? progress / 0.16
          : Math.pow(Math.max(0, 1.0 - (progress - 0.16) / 0.84), 2.1);
      warpAmount += (targetWarp - warpAmount) * Math.min(1, dt * 14.0);
    } else {
      warpAmount *= Math.pow(0.04, dt);
      if (warpAmount < 0.001) warpAmount = 0;
    }

    const effectiveWarp = reducedMotion ? 0 : warpAmount;
    const effectiveVel = reducedMotion ? 0 : currentScrollVelocity;

    // Modulate camera FOV dynamically with scroll velocity & warp
    const desiredFov = baseFov + effectiveVel * 9.5 + effectiveWarp * 19.0;
    if (Math.abs(camera.fov - desiredFov) > 0.04) {
      camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 7.0);
      camera.updateProjectionMatrix();
    }

    // Subtle GPU-cheap group rotation driven by time + mouse
    if (!reducedMotion) {
      constellationGroup.rotation.y =
        Math.sin(elapsed * 0.09) * 0.08 + currentMouse.x * 0.06;
      constellationGroup.rotation.x =
        Math.cos(elapsed * 0.07) * 0.04 - currentMouse.y * 0.04;
      constellationGroup.rotation.z =
        Math.sin(elapsed * 0.05) * 0.025 + effectiveWarp * 0.06;
    }

    // Push uniforms
    nodeMat.uniforms.uTime.value = elapsed;
    nodeMat.uniforms.uMouse.value.copy(currentMouse);
    nodeMat.uniforms.uWarp.value = effectiveWarp;

    synapseMat.uniforms.uTime.value = elapsed;
    synapseMat.uniforms.uMouse.value.copy(currentMouse);
    synapseMat.uniforms.uWarp.value = effectiveWarp;

    streakMat.uniforms.uTime.value = elapsed;
    streakMat.uniforms.uVelocity.value = effectiveVel;
    streakMat.uniforms.uWarp.value = effectiveWarp;

    hazeMat.uniforms.uTime.value = elapsed;
    hazeMat.uniforms.uWarp.value = effectiveWarp;

    renderer.render(scene, camera);
  };

  function loop(now) {
    if (isPaused) {
      rafId = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    renderSingleFrame(dt);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  const onVisibilityChange = () => {
    isPaused = document.hidden;
    if (!isPaused && !reducedMotion && rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);

  const onReducedMotionChange = (e) => {
    reducedMotion = e.matches;
    applyReducedMotion();
    if (reducedMotion && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      renderSingleFrame(0);
    } else if (!reducedMotion && !isPaused && rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  };
  motionQuery?.addEventListener?.("change", onReducedMotionChange);

  // Subtle scroll-driven camera depth glide when sections exist
  const scrollTweens = [];
  if (!reducedMotion) {
    const projectsEl = document.getElementById("projects");
    if (projectsEl) {
      scrollTweens.push(
        gsap.to(camera.position, {
          scrollTrigger: {
            trigger: "#projects",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
          z: -95,
          y: 2,
          ease: "none",
        }),
      );
    }
    const exploreEl = document.getElementById("explore");
    if (exploreEl) {
      scrollTweens.push(
        gsap.to(camera.position, {
          scrollTrigger: {
            trigger: "#explore",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
          x: 6,
          z: -24,
          ease: "power2.inOut",
        }),
      );
    }
  }

  // Render immediately on first frame — zero artificial delay
  renderSingleFrame(0.016);
  if (!reducedMotion && !isPaused) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  cleanupFn = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    motionQuery?.removeEventListener?.("change", onReducedMotionChange);
    scrollTweens.forEach((tw) => {
      tw.scrollTrigger?.kill();
      tw.kill();
    });
    nodeGeometry.dispose();
    synapseGeometry.dispose();
    streakGeometry.dispose();
    hazeGeo.dispose();
    nodeMat.dispose();
    synapseMat.dispose();
    streakMat.dispose();
    hazeMat.dispose();
    renderer.dispose();
    initialized = false;
  };

  return cleanupFn;
}
