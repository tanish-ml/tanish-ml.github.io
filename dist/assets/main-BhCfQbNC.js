import"./adaptive-fps-b15lSVGD.js";import{g as Ge,S as yt,W as bt,k as wt,a as xt,P as At,h as Tt,l as et,m as Mt,c as Et,j as kt,n as Me,B as Fe,e as J,o as fe,p as Se,C as _,A as Ce}from"./ScrollTrigger-ClEsGYp0.js";Ge.registerPlugin(yt);let Ee=0,Be=0,ge=0,qe=!1,de=0,Pe=!1,Re=null;const it=1.5;function tt(t){const e=Number.isFinite(t)?t:0,n=Math.min(Math.abs(e)*.022,1.5);Ee=Math.max(Ee,n)}function St(){qe=!0,ge=it}function Ct(t){return new Se({transparent:!0,depthWrite:!1,blending:Ce,uniforms:{uTime:{value:0},uPixelRatio:{value:t},uMouse:{value:new Me(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new _(15921386)},uGraphite:{value:new _(4935512)},uAmber:{value:new _(16752412)},uVermilion:{value:new _(16726832)}},vertexShader:`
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

        // Subtle, calm GPU telemetry drift
        float t = uTime * aSpeed * motion;
        pos.x += sin(t * 0.42 + aPhase) * 1.9;
        pos.y += cos(t * 0.34 + aPhase * 1.37) * 1.5;
        pos.z += sin(t * 0.28 + aPhase * 0.71) * 1.3;

        // Warp burst expands outer field gently radially
        float radialPush = 1.0 + uWarp * 0.2;
        pos.xy *= radialPush;

        // Mouse-reactive 3D parallax layered by depth
        float depthNorm = clamp((-pos.z + 240.0) / 560.0, 0.0, 1.0);
        pos.x += uMouse.x * (9.0 + depthNorm * 13.0) * motion;
        pos.y += uMouse.y * (6.5 + depthNorm * 9.0) * motion;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        // Rare, surgical action-potential spike (high exponent = infrequent)
        float fireWave = sin(uTime * (0.95 + aSpeed * 0.48) + aPhase * 6.2831);
        float spike = pow(max(0.0, fireWave), 28.0);
        vPulse = spike * motion;

        // Warp gently lifts firing cadence without flooding the frame
        float warpFlash = uWarp * smoothstep(0.68, 1.0, sin(uTime * 7.5 + aPhase * 12.0));
        vPulse = clamp(vPulse + warpFlash * 0.5, 0.0, 1.0);

        float baseSize = aSize * (1.0 + vPulse * 0.95 + uWarp * 0.28);
        gl_PointSize = clamp(baseSize * uPixelRatio * (175.0 / dist), 1.25, 22.0);

        // Restrained depth attenuation
        float nearFade = smoothstep(5.0, 32.0, dist);
        float farFade = 1.0 - smoothstep(135.0, 360.0, dist);
        vAlpha = nearFade * farFade * (0.44 + vPulse * 0.36 + uWarp * 0.12);
        vType = aType;
        vDepth = clamp(dist / 320.0, 0.0, 1.0);

        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform vec3 uBone;
      uniform vec3 uGraphite;
      uniform vec3 uAmber;
      uniform vec3 uVermilion;
      uniform float uWarp;

      varying float vAlpha;
      varying float vType;
      varying float vPulse;
      varying float vDepth;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        // Crisp geometric pinpoint core with minimal matte halo
        float core = smoothstep(0.18, 0.02, d);
        float halo = smoothstep(0.42, 0.1, d) * 0.16;
        float glow = core + halo;

        // Majority graphite & warm bone-white; subtle phosphor-amber highlights
        vec3 baseCol = mix(uGraphite, uBone, smoothstep(0.32, 0.72, vType));
        // Subtle distance recession into matte graphite
        baseCol = mix(baseCol, uGraphite * 0.85, smoothstep(0.45, 1.0, vDepth) * 0.55);

        // Crisp #FF9F1C amber active highlights; rare #FF3B30 vermilion pulses
        float isAmberNode = smoothstep(0.84, 0.88, vType);
        float isVermilionNode = step(0.955, vType);
        vec3 activeCol = mix(uAmber, uVermilion, isVermilionNode);
        float pulseWeight = vPulse * (0.55 + isAmberNode * 0.35 + isVermilionNode * 0.1) + uWarp * 0.16 * isAmberNode;
        vec3 col = mix(baseCol, activeCol, clamp(pulseWeight, 0.0, 1.0));

        // Clean warm bone center pip
        col += uBone * core * 0.14;

        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `})}function Lt(){return new Se({transparent:!0,depthWrite:!1,blending:Ce,uniforms:{uTime:{value:0},uMouse:{value:new Me(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new _(15921386)},uGraphite:{value:new _(4935512)},uAmber:{value:new _(16752412)},uVermilion:{value:new _(16726832)}},vertexShader:`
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
        pos.x += sin(t * 0.42 + aPhase) * 1.9;
        pos.y += cos(t * 0.34 + aPhase * 1.37) * 1.5;
        pos.z += sin(t * 0.28 + aPhase * 0.71) * 1.3;

        pos.xy *= (1.0 + uWarp * 0.2);

        float depthNorm = clamp((-pos.z + 240.0) / 560.0, 0.0, 1.0);
        pos.x += uMouse.x * (9.0 + depthNorm * 13.0) * motion;
        pos.y += uMouse.y * (6.5 + depthNorm * 9.0) * motion;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        float nearFade = smoothstep(8.0, 34.0, dist);
        float farFade = 1.0 - smoothstep(125.0, 330.0, dist);
        vFade = nearFade * farFade;

        vSide = aSide;
        vPhase = aPhase;
        vSpeed = aSpeed;
        vEdgeType = aEdgeType;

        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uWarp;
      uniform float uReducedMotion;
      uniform vec3 uBone;
      uniform vec3 uGraphite;
      uniform vec3 uAmber;
      uniform vec3 uVermilion;

      varying float vSide;
      varying float vPhase;
      varying float vSpeed;
      varying float vEdgeType;
      varying float vFade;

      void main() {
        float motion = 1.0 - uReducedMotion;

        // Restrained travelling signal pulse along graphite telemetry link
        float pulsePos = fract(uTime * (0.17 + vSpeed * 0.09 + uWarp * 0.42) * motion + vPhase);
        float pulse = exp(-pow((vSide - pulsePos) * 11.0, 2.0));

        vec3 baseCol = mix(uGraphite, uBone, 0.28);
        // Only rare edges (> 0.935) carry #FF3B30 vermilion pulses; otherwise #FF9F1C amber
        vec3 pulseCol = vEdgeType > 0.935 ? uVermilion : uAmber;
        vec3 col = mix(baseCol, pulseCol, pulse * 0.82);

        float baseAlpha = 0.05 + uWarp * 0.03;
        float alpha = (baseAlpha + pulse * (0.18 + uWarp * 0.2)) * vFade;

        gl_FragColor = vec4(col, alpha);
      }
    `})}function Ft(){return new Se({transparent:!0,depthWrite:!1,blending:Ce,uniforms:{uTime:{value:0},uVelocity:{value:0},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new _(15921386)},uGraphite:{value:new _(4935512)},uAmber:{value:new _(16752412)},uVermilion:{value:new _(16726832)}},vertexShader:`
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
        float energy = clamp(uVelocity * 0.85 + uWarp * 2.1, 0.0, 3.2);

        // GPU infinite Z wrap loop
        float span = 380.0;
        float travel = uTime * (12.0 + aSpeed * 16.0) * (0.3 + energy * 1.25) * motion;
        float zWrapped = mod(pos.z + travel + 260.0, span) - 260.0;

        float streakLen = (1.4 + energy * 11.5) * (0.5 + aSpeed * 0.7);
        pos.z = zWrapped - aEnd * streakLen;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        float dist = max(-mvPosition.z, 1.0);

        float edgeFade = smoothstep(-260.0, -210.0, pos.z) * (1.0 - smoothstep(85.0, 120.0, pos.z));
        float distFade = smoothstep(3.0, 20.0, dist);
        vAlpha = edgeFade * distFade * (0.06 + energy * 0.14) * motion;
        vEnd = aEnd;
        vSeed = aSeed;

        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      uniform vec3 uBone;
      uniform vec3 uGraphite;
      uniform vec3 uAmber;
      uniform vec3 uVermilion;
      uniform float uWarp;

      varying float vEnd;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vec3 col = vSeed > 0.95 ? uVermilion : (vSeed > 0.78 ? uAmber : mix(uGraphite, uBone, 0.55));
        col = mix(col, uBone, (1.0 - vEnd) * 0.28 * (0.4 + uWarp * 0.4));
        float tail = 1.0 - vEnd;
        gl_FragColor = vec4(col, vAlpha * tail);
      }
    `})}function Bt(){return new Se({transparent:!0,depthWrite:!1,blending:Ce,uniforms:{uTime:{value:0},uWarp:{value:0}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uWarp;
      varying vec2 vUv;

      void main() {
        vec2 c = vUv - vec2(0.5);
        float d = length(c * vec2(1.0, 1.3));
        float breath = 0.94 + sin(uTime * 0.32) * 0.06;
        // Whisper-quiet matte graphite depth vignette behind telemetry field
        float glow = smoothstep(0.62, 0.0, d) * 0.036 * breath;
        vec3 base = vec3(0.16, 0.17, 0.19);
        vec3 warpTint = vec3(0.55, 0.34, 0.08);
        vec3 col = mix(base, warpTint, uWarp * 0.35);
        gl_FragColor = vec4(col, glow + glow * uWarp * 0.45);
      }
    `})}function Pt(t){const e=t?220:540,n=t?360:1080,o=t?38:34,i=new Float32Array(e*3),s=new Float32Array(e),a=new Float32Array(e),l=new Float32Array(e),r=new Float32Array(e);for(let f=0;f<e;f++){const M=Math.random()*Math.PI*2,S=16+Math.pow(Math.random(),.74)*(t?86:118),v=Math.cos(M)*S*1.25,k=Math.sin(M)*S*.72,E=(Math.random()-.5)*320-80;i[f*3]=v,i[f*3+1]=k,i[f*3+2]=E;const B=Math.random();s[f]=B>.94?3.8+Math.random()*1.9:1.5+Math.random()*1.8,a[f]=Math.random(),l[f]=.48+Math.random()*.82,r[f]=Math.random()}const c=new Fe;c.setAttribute("position",new J(i,3)),c.setAttribute("aSize",new J(s,1)),c.setAttribute("aPhase",new J(a,1)),c.setAttribute("aSpeed",new J(l,1)),c.setAttribute("aType",new J(r,1));const b=[],m=[],A=[],L=[],F=[],T=o*o;let z=0;for(let f=0;f<e&&z<n;f++){const M=i[f*3],S=i[f*3+1],v=i[f*3+2];let k=0;for(let E=f+1;E<e&&z<n&&k<3;E++){const B=i[E*3],p=i[E*3+1],y=i[E*3+2],d=M-B,w=S-p,u=v-y;if(d*d+w*w+u*u<T){b.push(M,S,v,B,p,y),m.push(a[f],a[E]),A.push(l[f],l[E]),L.push(0,1);const D=r[f]>.955||r[E]>.955?.97:Math.random()*.8;F.push(D,D),k++,z++}}}const P=new Fe;P.setAttribute("position",new fe(b,3)),P.setAttribute("aPhase",new fe(m,1)),P.setAttribute("aSpeed",new fe(A,1)),P.setAttribute("aSide",new fe(L,1)),P.setAttribute("aEdgeType",new fe(F,1));const j=t?70:170,V=new Float32Array(j*6),N=new Float32Array(j*2),I=new Float32Array(j*2),W=new Float32Array(j*2);for(let f=0;f<j;f++){const M=Math.random()*Math.PI*2,S=18+Math.random()*115,v=Math.cos(M)*S*1.25,k=Math.sin(M)*S*.78,E=(Math.random()-.5)*360-60,B=.45+Math.random()*1.05,p=Math.random(),y=f*6;V[y]=v,V[y+1]=k,V[y+2]=E,V[y+3]=v,V[y+4]=k,V[y+5]=E;const d=f*2;N[d]=0,N[d+1]=1,I[d]=B,I[d+1]=B,W[d]=p,W[d+1]=p}const G=new Fe;return G.setAttribute("position",new J(V,3)),G.setAttribute("aEnd",new J(N,1)),G.setAttribute("aSpeed",new J(I,1)),G.setAttribute("aSeed",new J(W,1)),{nodeGeometry:c,synapseGeometry:P,streakGeometry:G}}function Rt(){var X,D;if(Pe)return Re;const t=document.getElementById("webgl-container");if(!t)return null;const e=window.innerWidth<768,n=(X=window.matchMedia)==null?void 0:X.call(window,"(prefers-reduced-motion: reduce)");let o=n?n.matches:!1;const i=Math.min(window.devicePixelRatio||1,1.5);let s;try{s=new bt({antialias:!1,alpha:!0,powerPreference:e?"low-power":"high-performance",stencil:!1})}catch{return null}Pe=!0,s.outputColorSpace=wt,s.setClearColor(921361,1),s.setPixelRatio(i),s.setSize(window.innerWidth,window.innerHeight),t.innerHTML="",t.appendChild(s.domElement);const a=new xt,l=e?64:60,r=new At(l,window.innerWidth/window.innerHeight,.5,600);r.position.set(0,6,78);const{nodeGeometry:c,synapseGeometry:b,streakGeometry:m}=Pt(e),A=Ct(i),L=Lt(),F=Ft(),T=Bt(),z=new Tt(c,A),P=new et(b,L),j=new et(m,F),V=new Mt(460,280),N=new Et(V,T);N.position.set(0,0,-210);const I=new kt;I.add(P),I.add(z),a.add(N),a.add(I),a.add(j);const W=()=>{const g=o?1:0;A.uniforms.uReducedMotion.value=g,L.uniforms.uReducedMotion.value=g,F.uniforms.uReducedMotion.value=g};W();const G=new Me(0,0),f=new Me(0,0),M=g=>{o||(G.x=g.clientX/window.innerWidth*2-1,G.y=-(g.clientY/window.innerHeight*2-1))};window.addEventListener("pointermove",M,{passive:!0});const S=()=>{const g=Math.min(window.devicePixelRatio||1,1.5);r.aspect=window.innerWidth/window.innerHeight,r.updateProjectionMatrix(),s.setPixelRatio(g),s.setSize(window.innerWidth,window.innerHeight),A.uniforms.uPixelRatio.value=g};window.addEventListener("resize",S,{passive:!0});let v=null,k=document.hidden,E=performance.now(),B=0;const p=g=>{if(o||(B+=g),f.lerp(G,Math.min(1,g*4.2)),Be+=(Ee-Be)*Math.min(1,g*6.5),Ee*=Math.pow(.08,g),qe){ge-=g,ge<=0&&(qe=!1,ge=0);const Y=1-ge/it,se=Y<.16?Y/.16:Math.pow(Math.max(0,1-(Y-.16)/.84),2.1);de+=(se-de)*Math.min(1,g*14)}else de*=Math.pow(.04,g),de<.001&&(de=0);const C=o?0:de,O=o?0:Be,te=l+O*8.5+C*16.5;Math.abs(r.fov-te)>.04&&(r.fov+=(te-r.fov)*Math.min(1,g*7),r.updateProjectionMatrix()),o||(I.rotation.y=Math.sin(B*.08)*.075+f.x*.055,I.rotation.x=Math.cos(B*.065)*.038-f.y*.038,I.rotation.z=Math.sin(B*.045)*.02+C*.05),A.uniforms.uTime.value=B,A.uniforms.uMouse.value.copy(f),A.uniforms.uWarp.value=C,L.uniforms.uTime.value=B,L.uniforms.uMouse.value.copy(f),L.uniforms.uWarp.value=C,F.uniforms.uTime.value=B,F.uniforms.uVelocity.value=O,F.uniforms.uWarp.value=C,T.uniforms.uTime.value=B,T.uniforms.uWarp.value=C,s.render(a,r)};function y(g){if(k){v=null;return}const C=Math.min(.05,Math.max(.001,(g-E)*.001));E=g,p(C),o?v=null:v=requestAnimationFrame(y)}const d=()=>{k=document.hidden,!k&&!o&&v===null&&(E=performance.now(),v=requestAnimationFrame(y))};document.addEventListener("visibilitychange",d);const w=g=>{o=g.matches,W(),o&&v!==null?(cancelAnimationFrame(v),v=null,p(0)):!o&&!k&&v===null&&(E=performance.now(),v=requestAnimationFrame(y))};(D=n==null?void 0:n.addEventListener)==null||D.call(n,"change",w);const u=[];return o||(document.getElementById("projects")&&u.push(Ge.to(r.position,{scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:1},z:-95,y:2,ease:"none"})),document.getElementById("explore")&&u.push(Ge.to(r.position,{scrollTrigger:{trigger:"#explore",start:"top bottom",end:"bottom top",scrub:1},x:6,z:-24,ease:"power2.inOut"}))),p(.016),!o&&!k&&(E=performance.now(),v=requestAnimationFrame(y)),Re=()=>{var g;v!==null&&(cancelAnimationFrame(v),v=null),window.removeEventListener("pointermove",M),window.removeEventListener("resize",S),document.removeEventListener("visibilitychange",d),(g=n==null?void 0:n.removeEventListener)==null||g.call(n,"change",w),u.forEach(C=>{var O;(O=C.scrollTrigger)==null||O.kill(),C.kill()}),c.dispose(),b.dispose(),m.dispose(),V.dispose(),A.dispose(),L.dispose(),F.dispose(),T.dispose(),s.dispose(),Pe=!1},Re}let he=null,ie=!1,Ve=null;function Le(){if(typeof window>"u")return null;const t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!he)try{he=new t}catch{return null}return he.state==="suspended"&&he.resume().catch(()=>{}),he}function He(t){if(Ve)return Ve;const e=t.sampleRate,n=Math.floor(e*.9),o=t.createBuffer(1,n,e),i=o.getChannelData(0);for(let s=0;s<n;s++)i[s]=Math.random()*2-1;return Ve=o,o}function at(){return ie}function ze(){return ie=!ie,ie&&(Le(),H()),ie}function ke(){if(!ie)return;const t=Le();if(t)try{const e=t.currentTime,n=t.createBufferSource();n.buffer=He(t);const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(3400,e),o.Q.setValueAtTime(3.2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.018,e+.0012),i.gain.exponentialRampToValueAtTime(1e-4,e+.014),n.connect(o),o.connect(i),i.connect(t.destination),n.start(e,Math.random()*.4,.018)}catch{}}function H(){if(!ie)return;const t=Le();if(t)try{const e=t.currentTime,n=t.createBufferSource();n.buffer=He(t);const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(2600,e),o.Q.setValueAtTime(2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.045,e+.001),i.gain.exponentialRampToValueAtTime(1e-4,e+.018),n.connect(o),o.connect(i),i.connect(t.destination);const s=t.createOscillator(),a=t.createBiquadFilter(),l=t.createGain();s.type="triangle",s.frequency.setValueAtTime(320,e),s.frequency.exponentialRampToValueAtTime(145,e+.026),a.type="lowpass",a.frequency.setValueAtTime(980,e),a.frequency.exponentialRampToValueAtTime(360,e+.032),l.gain.setValueAtTime(1e-4,e),l.gain.linearRampToValueAtTime(.036,e+.0018),l.gain.exponentialRampToValueAtTime(1e-4,e+.036),s.connect(a),a.connect(l),l.connect(t.destination);const r=t.createOscillator(),c=t.createGain();r.type="sine",r.frequency.setValueAtTime(960,e+.003),r.frequency.exponentialRampToValueAtTime(940,e+.085),c.gain.setValueAtTime(1e-4,e+.003),c.gain.linearRampToValueAtTime(.009,e+.007),c.gain.exponentialRampToValueAtTime(1e-4,e+.095),r.connect(c),c.connect(t.destination),n.start(e,.05,.022),s.start(e),r.start(e+.003),s.stop(e+.042),r.stop(e+.105)}catch{}}function Xe(t=1){if(!ie)return;const e=Le();if(e)try{const n=Math.max(.2,Math.min(2,Number(t)||1)),o=e.currentTime,i=.52+n*.14,s=e.createOscillator(),a=e.createGain();s.type="square",s.frequency.setValueAtTime(180,o),s.frequency.exponentialRampToValueAtTime(95,o+.022),a.gain.setValueAtTime(1e-4,o),a.gain.linearRampToValueAtTime(.012,o+.002),a.gain.exponentialRampToValueAtTime(1e-4,o+.025),s.connect(a),a.connect(e.destination);const l=e.createBufferSource();l.buffer=He(e);const r=e.createBiquadFilter();r.type="bandpass",r.Q.setValueAtTime(2.4,o),r.frequency.setValueAtTime(210,o),r.frequency.exponentialRampToValueAtTime(980*n,o+i*.34),r.frequency.exponentialRampToValueAtTime(180,o+i);const c=e.createGain(),b=Math.min(.04,.019*n);c.gain.setValueAtTime(1e-4,o),c.gain.linearRampToValueAtTime(b,o+i*.2),c.gain.exponentialRampToValueAtTime(1e-4,o+i);const m=e.createOscillator(),A=e.createGain();m.type="sine",m.frequency.setValueAtTime(92,o),m.frequency.exponentialRampToValueAtTime(165+n*26,o+i*.36),m.frequency.exponentialRampToValueAtTime(64,o+i),A.gain.setValueAtTime(1e-4,o),A.gain.linearRampToValueAtTime(b*.42,o+i*.2),A.gain.exponentialRampToValueAtTime(1e-4,o+i),l.connect(r),r.connect(c),c.connect(e.destination),m.connect(A),A.connect(e.destination),s.start(o),s.stop(o+.03),l.start(o),l.stop(o+i+.02),m.start(o),m.stop(o+i+.02)}catch{}}const pe="tanishmittal2212@gmail.com",Vt="https://github.com/tanish-ml",R={search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',nav:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',up:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',repo:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',warp:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/></svg>',audio:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',github:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',command:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 17 5-5-5-5"/><path d="M12 17h5"/></svg>'};let q=null,K=null,x=null,Z=null,$=null,Ie=null,le=!1,je=!1,ve=null,be={onWarp:null,onToggleSFX:null},rt=[],U=[],Q=0;function h(t,e,n){const o=document.createElement(t);return e&&(o.className=e),n!==void 0&&(o.textContent=n),o}function re(t,e=!1){$&&(Ie&&clearTimeout(Ie),$.textContent=t,$.classList.toggle("is-visible",!!t),$.classList.toggle("is-error",!!e),t&&(Ie=setTimeout(()=>{$==null||$.classList.remove("is-visible")},3200)))}async function st(){let t=!1;try{navigator.clipboard&&window.isSecureContext&&(await navigator.clipboard.writeText(pe),t=!0)}catch{t=!1}if(!t)try{const e=document.createElement("textarea");e.value=pe,e.setAttribute("readonly",""),e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),t=document.execCommand("copy"),document.body.removeChild(e)}catch{t=!1}return re(t?`Copied ${pe}`:`Email: ${pe}`,!t),t}function We(t){const e=document.querySelector(t);ee(),e?e.scrollIntoView({behavior:"smooth",block:"start"}):window.location.hash=t}function It(){ee(),window.scrollTo({top:0,behavior:"smooth"})}function lt(){typeof be.onWarp=="function"&&be.onWarp(),Xe(1.3),re("Hyperspace warp burst triggered"),setTimeout(()=>ee(),240)}function ct(){const t=typeof be.onToggleSFX=="function"?!!be.onToggleSFX():ze();re(t?"Ambient SFX enabled":"Ambient SFX muted"),we((x==null?void 0:x.value)||"")}function Wt(){return[{id:"nav-projects",group:"Navigation",title:"Go to Projects",meta:"Selected engineering & ML systems",keywords:"projects work repos portfolio section",shortcuts:["G","P"],icon:R.nav,action:()=>We("#projects")},{id:"nav-experience",group:"Navigation",title:"Go to Experience",meta:"OTH Amberg-Weiden & AI Think Tank",keywords:"experience education field log leadership oth amberg weiden aittank",shortcuts:["G","X"],icon:R.nav,action:()=>We("#experience")},{id:"nav-explore",group:"Navigation",title:"Go to Explore",meta:"Interactive lab modules & vault",keywords:"explore lab modules vault section",shortcuts:["G","E"],icon:R.nav,action:()=>We("#explore")},{id:"nav-skill-tree",group:"Navigation",title:"Open Skill Tree",meta:"D3 interactive capability graph",keywords:"skill tree d3 graph capabilities goto skill-tree",shortcuts:["G","S"],icon:R.nav,href:"skill-tree.html",external:!1},{id:"nav-dl",group:"Navigation",title:"Open Deep Learning",meta:"Architecture scrollytelling",keywords:"deep learning dl architecture neural networks goto dl",shortcuts:["G","D"],icon:R.nav,href:"deep-learning-architecture.html",external:!1},{id:"nav-fl",group:"Navigation",title:"Open Federated Edge AI",meta:"Distributed edge intelligence",keywords:"federated edge ai fl privacy distributed goto fl",shortcuts:["G","F"],icon:R.nav,href:"federated-learning.html",external:!1},{id:"nav-top",group:"Navigation",title:"Back to Top",meta:"Return to overview",keywords:"top home hero start scroll up",shortcuts:["G","T"],icon:R.up,action:()=>It()},{id:"proj-fastresunet",group:"Projects",title:"FastResUNet",meta:"ResViT-Tiny · Lightweight hybrid segmentation",keywords:"resvit fastresunet segmentation pascal voc computer vision",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/ResViT-Tiny",external:!0},{id:"proj-documind",group:"Projects",title:"DocuMind",meta:"Local RAG analyst · LangChain + ChromaDB",keywords:"documind rag langchain chromadb chatbot llm nlp",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/DocuMind",external:!0},{id:"proj-tubeintel",group:"Projects",title:"TubeIntel",meta:"Multi-video AI researcher · Streamlit + OpenAI",keywords:"tubeintel youtube summarizer streamlit openai nlp",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/TubeIntel",external:!0},{id:"proj-quantum",group:"Projects",title:"Quantum Circuit Extractor",meta:"quantum-circuit-extraction · Literature dataset pipeline",keywords:"quantum circuit extraction dataset literature pipeline",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/quantum-circuit-extraction",external:!0},{id:"proj-edge-ml",group:"Projects",title:"Edge ML Regression",meta:"edge-device-ml-regression · Compact edge models",keywords:"edge device ml regression rule based quantization iot",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/edge-device-ml-regression",external:!0},{id:"proj-ble",group:"Projects",title:"BLE Localization",meta:"Cross-Device-BLE-Localization-System · Spatial positioning",keywords:"ble bluetooth localization cross device indoor positioning",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",external:!0},{id:"proj-netmamba",group:"Projects",title:"Netmamba+ XAI",meta:"netmambaplus_xai · Explainability & interpretability",keywords:"netmamba netmambaplus xai explainable interpretability",shortcuts:["↵"],icon:R.repo,href:"https://github.com/tanish-ml/netmambaplus_xai",external:!0},{id:"act-resume",group:"Actions",title:"Download Resume (PDF)",meta:"Tanish_Mittal_Resume.pdf",keywords:"resume cv pdf download",shortcuts:["R"],icon:R.repo,href:"/Tanish_Mittal_Resume.pdf",external:!1},{id:"act-email",group:"Actions",title:`Copy Email (${pe})`,meta:"Copy direct contact address to clipboard",keywords:"copy email mail contact address tanish",shortcuts:["C"],icon:R.copy,action:()=>st()},{id:"act-warp",group:"Actions",title:"Trigger Hyperspace Warp",meta:"Accelerate WebGL telemetry field",keywords:"warp hyperspace burst webgl speed",shortcuts:["W"],icon:R.warp,action:()=>lt()},{id:"act-sfx",group:"Actions",title:"Toggle Ambient SFX",meta:()=>at()?"Currently enabled":"Currently muted",keywords:"sfx sound audio mute toggle ambient",shortcuts:["M"],icon:R.audio,action:()=>ct()},{id:"act-github",group:"Actions",title:"Open GitHub",meta:"github.com/tanish-ml",keywords:"github profile code repositories open",shortcuts:["G","H"],icon:R.github,href:Vt,external:!0}]}function ut(t){const e=t.trim().toLowerCase().replace(/\s+/g," ");return e?e==="help"||e==="?"?{title:"Run: help",meta:"Available: help, ls projects, warp, sfx, copy email, whoami, exit",run:()=>{re("Commands: help · ls projects · warp · sfx · copy email · whoami · exit")}}:e==="ls projects"||e==="ls"||e==="projects"?{title:"Run: ls projects",meta:"Show all 7 GitHub repositories",run:()=>{x&&(x.value=""),we("projects"),re("Showing 7 GitHub repositories")}}:e==="warp"?{title:"Run: warp",meta:"Trigger WebGL hyperspace burst",run:()=>lt()}:e==="sfx"||e==="audio"||e==="mute"?{title:"Run: sfx",meta:at()?"Mute ambient SFX":"Enable ambient SFX",run:()=>ct()}:e==="copy email"||e==="email"||e==="contact"?{title:"Run: copy email",meta:`Copy ${pe}`,run:()=>st()}:e==="whoami"||e==="about"?{title:"Run: whoami",meta:"Tanish Mittal — Machine Learning Engineer",run:()=>{re("Tanish Mittal · ML Engineer (Edge AI, Computer Vision, RAG & XAI)")}}:e==="exit"||e==="quit"||e==="close"?{title:"Run: exit",meta:"Close command palette",run:()=>ee()}:null:null}function ot(t=[]){const e=h("span","cp-shortcuts");return t.forEach(n=>{e.appendChild(h("kbd","cp-kbd",n))}),e}function ye(t){if(U.length===0){Q=-1;return}const e=U.length;Q=(t%e+e)%e,U.forEach((n,o)=>{const i=o===Q;n.el.classList.toggle("is-active",i),n.el.setAttribute("aria-selected",i?"true":"false"),i&&(n.el.scrollIntoView({block:"nearest"}),x&&x.setAttribute("aria-activedescendant",n.el.id))})}function Gt(t){var e;if(t){if(H(),t.el.tagName==="A"){t.el.click();return}(e=t.run)==null||e.call(t)}}function we(t=""){if(!Z)return;Z.innerHTML="",U=[];const e=t.trim().toLowerCase().replace(/\s+/g," "),n=ut(e);if(n){const a=h("div","cp-group");a.setAttribute("role","group"),a.appendChild(h("div","cp-group-label","Command"));const l=h("button","cp-item cp-item-command");l.type="button",l.id="cp-opt-typed-cmd",l.setAttribute("role","option");const r=h("div","cp-item-left"),c=h("span","cp-item-icon");c.innerHTML=R.command;const b=h("div","cp-item-text");b.append(h("span","cp-item-title",n.title),h("span","cp-item-meta",n.meta)),r.append(c,b),l.append(r,ot(["↵"]));const m=U.length;l.addEventListener("mouseenter",()=>{ke(),ye(m)}),l.addEventListener("click",()=>{H(),n.run()}),a.appendChild(l),Z.appendChild(a),U.push({el:l,run:n.run})}const o=e?e.split(" ").filter(Boolean):[],i=rt.filter(a=>{if(o.length===0)return!0;const l=typeof a.meta=="function"?a.meta():a.meta,r=`${a.group} ${a.title} ${l} ${a.keywords}`.toLowerCase();return o.every(c=>r.includes(c))});if(["Navigation","Projects","Actions"].forEach(a=>{const l=i.filter(c=>c.group===a);if(l.length===0)return;const r=h("div","cp-group");r.setAttribute("role","group"),r.setAttribute("aria-label",a),r.appendChild(h("div","cp-group-label",a)),l.forEach(c=>{const b=!!c.href,m=h(b?"a":"button","cp-item");m.id=`cp-opt-${c.id}`,m.setAttribute("role","option"),b?(m.href=c.href,c.external&&(m.target="_blank",m.rel="noopener noreferrer")):m.type="button";const A=h("div","cp-item-left"),L=h("span","cp-item-icon");L.innerHTML=c.icon;const F=h("div","cp-item-text"),T=typeof c.meta=="function"?c.meta():c.meta;F.append(h("span","cp-item-title",c.title),h("span","cp-item-meta",T)),A.append(L,F),m.append(A,ot(c.shortcuts));const z=U.length;m.addEventListener("mouseenter",()=>{ke(),ye(z)}),b?m.addEventListener("click",()=>{H(),c.external?re(`Opened ${c.title}`):ee()}):m.addEventListener("click",()=>{var P;H(),(P=c.action)==null||P.call(c)}),r.appendChild(m),U.push({el:m,run:c.action})}),Z.appendChild(r)}),U.length===0){const a=h("div","cp-empty");a.append(h("div","cp-empty-title",`No matches for "${t.trim()}"`),h("div","cp-empty-sub","Try searching projects, navigation, or commands like help, warp, sfx, or copy email.")),Z.appendChild(a),Q=-1,x==null||x.removeAttribute("aria-activedescendant");return}ye(0)}function qt(){return K?Array.from(K.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(t=>t.offsetParent!==null):[]}function zt(t){if((t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"){t.preventDefault(),le?ee():pt();return}if(le){if(t.key==="Escape"){t.preventDefault(),ee();return}if(t.key==="Tab"){const e=qt();if(e.length===0)return;const n=e[0],o=e[e.length-1];t.shiftKey?(document.activeElement===n||!K.contains(document.activeElement))&&(t.preventDefault(),o.focus()):(document.activeElement===o||!K.contains(document.activeElement))&&(t.preventDefault(),n.focus())}}}function jt(){rt=Wt(),q=h("div","cp-overlay"),q.id="terminal-cli-overlay",q.hidden=!0,q.setAttribute("aria-hidden","true"),K=h("div","cp-dialog"),K.setAttribute("role","dialog"),K.setAttribute("aria-modal","true"),K.setAttribute("aria-label","Command Palette");const t=h("div","cp-header"),e=h("div","cp-header-id"),n=h("span","cp-deck-label","Command Palette");e.append(n);const o=h("button","hw-key cp-esc-btn","ESC");o.type="button",o.setAttribute("aria-label","Close command palette"),o.addEventListener("mouseenter",()=>ke()),o.addEventListener("click",()=>{H(),ee()}),t.append(e,o);const i=h("div","cp-search-wrap"),s=h("div","cp-search-well"),a=h("span","cp-search-icon");a.innerHTML=R.search,x=h("input","cp-input"),x.id="tcli-input",x.type="text",x.autocomplete="off",x.spellcheck=!1,x.placeholder="Search commands, projects, pages...",x.setAttribute("role","combobox"),x.setAttribute("aria-expanded","true"),x.setAttribute("aria-controls","cp-listbox"),x.setAttribute("aria-autocomplete","list"),s.append(a,x),i.append(s),Z=h("div","cp-list"),Z.id="cp-listbox",Z.setAttribute("role","listbox"),Z.setAttribute("aria-label","Commands");const l=h("div","cp-footer"),r=h("div","cp-footer-hints"),c=(b,m)=>{const A=h("span","cp-footer-hint");return b.forEach(L=>A.appendChild(h("kbd","cp-kbd cp-kbd-sm",L))),A.appendChild(h("span","",m)),A};r.append(c(["↑","↓"],"Navigate"),c(["↵"],"Select"),c(["ESC"],"Close")),$=h("div","cp-status"),$.setAttribute("role","status"),$.setAttribute("aria-live","polite"),l.append(r,$),x.addEventListener("input",()=>{we(x.value)}),x.addEventListener("keydown",b=>{if(b.key==="ArrowDown")b.preventDefault(),ye(Q+1);else if(b.key==="ArrowUp")b.preventDefault(),ye(Q-1);else if(b.key==="Enter")if(b.preventDefault(),Q>=0&&U[Q])Gt(U[Q]);else{const m=ut(x.value);m&&(H(),m.run())}}),K.append(t,i,Z,l),q.appendChild(K),q.addEventListener("mousedown",b=>{b.target===q&&ee()}),document.body.appendChild(q),we("")}function dt({onWarp:t,onToggleSFX:e}={}){be={onWarp:t||null,onToggleSFX:e||null},!je&&(je=!0,jt(),document.addEventListener("keydown",zt))}function pt(){je||dt(),!(!q||le)&&(ve=document.activeElement instanceof HTMLElement?document.activeElement:null,le=!0,q.hidden=!1,q.setAttribute("aria-hidden","false"),x&&(x.value=""),we(""),re(""),requestAnimationFrame(()=>{q.classList.add("is-open"),x==null||x.focus({preventScroll:!0})}),H())}function ee(){var n,o;if(!q||!le)return;le=!1,q.classList.remove("is-open"),q.setAttribute("aria-hidden","true");const t=()=>{!le&&q&&(q.hidden=!0)};((o=(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)"))==null?void 0:o.matches)?t():setTimeout(t,180),ve&&typeof ve.focus=="function"&&ve.focus({preventScroll:!0}),ve=null}const ae=window.matchMedia("(prefers-reduced-motion: reduce)").matches,De=window.matchMedia("(hover: none) and (pointer: coarse)").matches;function Ne(t){const e=document.getElementById("sidebar"),n=document.getElementById("menu-toggle");e&&(e.classList.toggle("open",t),e.setAttribute("aria-hidden",String(!t)),e.toggleAttribute("inert",!t),n&&n.setAttribute("aria-expanded",String(t)))}window.toggleMenu=function(){const t=document.getElementById("sidebar");t&&Ne(!t.classList.contains("open"))};window.openGame=function(t){const e=document.getElementById("game-frame"),n=document.getElementById("game-modal");!e||!n||(e.src=t,n.style.display="block",document.body.style.overflow="hidden",document.body.classList.add("modal-active"))};window.closeGame=function(){const t=document.getElementById("game-frame"),e=document.getElementById("game-modal");!t||!e||(e.style.display="none",t.src="",document.body.style.overflow="",document.body.classList.remove("modal-active"))};function nt(t){const e=document.getElementById("sfx-toggle");if(!e)return;const n=!!t;e.setAttribute("aria-pressed",String(n)),e.title=n?"Sound effects: On":"Sound effects: Off"}function Dt(){const t=document.getElementById("terminal-toggle"),e=document.getElementById("hero-cmd-btn"),n=document.getElementById("sfx-toggle"),o=()=>{H(),pt()};t&&t.addEventListener("click",o),e&&e.addEventListener("click",o),n&&n.addEventListener("click",()=>{const i=ze();nt(i),i&&H()}),document.querySelectorAll(".interactive").forEach(i=>{i.addEventListener("pointerenter",()=>{De||ke()}),i.addEventListener("click",()=>{i.id==="sfx-toggle"||i.id==="terminal-toggle"||i.id==="hero-cmd-btn"||H()})}),dt({onWarp:()=>{St(),Xe(1)},onToggleSFX:()=>{const i=ze();nt(i),i&&H()}})}function Nt(){const t=Array.from(document.querySelectorAll(".nav-link[data-section]"));if(t.length===0)return;const e=t.map(s=>{const a=s.dataset.section,l=document.getElementById(a);return l?{id:a,el:l,link:s}:null}).filter(Boolean);if(e.length===0)return;let n="";const o=s=>{s!==n&&(n=s,e.forEach(a=>{const l=a.id===s;a.link.classList.toggle("active",l),l?a.link.setAttribute("aria-current","location"):a.link.removeAttribute("aria-current")}))},i=()=>{if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-28){o(e[e.length-1].id);return}const a=window.scrollY+Math.min(220,window.innerHeight*.28);let l=e[0].id;for(const r of e){const c=r.el.getBoundingClientRect().top+window.scrollY;a>=c&&(l=r.id)}o(l)};window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i,{passive:!0}),i()}function Ht(){const t=document.getElementById("copy-email-btn"),e=document.getElementById("copy-email-badge");if(!t||!e)return;const n=e.querySelector(".copy-label"),o=n?n.textContent:"COPY_EMAIL";let i=null;const s=a=>{const l=document.createElement("textarea");l.value=a,l.setAttribute("readonly",""),l.style.position="fixed",l.style.opacity="0",document.body.appendChild(l),l.select();try{document.execCommand("copy")}catch{}document.body.removeChild(l)};t.addEventListener("click",async()=>{const a=t.dataset.email||"tanishmittal2212@gmail.com";try{navigator.clipboard&&navigator.clipboard.writeText?await navigator.clipboard.writeText(a):s(a)}catch{s(a)}t.classList.add("is-copied"),n&&(n.textContent="Copied"),clearTimeout(i),i=setTimeout(()=>{t.classList.remove("is-copied"),n&&(n.textContent=o)},2e3)})}function Xt(){let t=!1,e=null;const n=o=>{if(!o)return!1;const i=o.tagName;return i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||o.isContentEditable};document.addEventListener("keydown",o=>{if(o.metaKey||o.ctrlKey||o.altKey||n(o.target))return;const i=o.key.toLowerCase();if(i==="g"){t=!0,clearTimeout(e),e=setTimeout(()=>{t=!1},900);return}if(!t)return;t=!1,clearTimeout(e);const s={p:()=>{var a;(a=document.getElementById("projects"))==null||a.scrollIntoView({behavior:ae?"auto":"smooth"})},x:()=>{var a;(a=document.getElementById("experience"))==null||a.scrollIntoView({behavior:ae?"auto":"smooth"})},e:()=>{var a;(a=document.getElementById("explore"))==null||a.scrollIntoView({behavior:ae?"auto":"smooth"})},s:()=>{window.location.href="skill-tree.html"},d:()=>{window.location.href="deep-learning-architecture.html"},f:()=>{window.location.href="federated-learning.html"},t:()=>{window.scrollTo({top:0,behavior:ae?"auto":"smooth"})}};s[i]&&(o.preventDefault(),H(),s[i]())})}function Ot(){document.body.addEventListener("click",t=>{const e=t.target.closest("a");if(e&&e.hostname===window.location.hostname&&e.target!=="_blank"&&e.href.includes(".html")){if(e.hash&&e.pathname===window.location.pathname)return;t.preventDefault(),document.body.classList.add("page-leaving"),setTimeout(()=>{window.location.href=e.href},180)}})}function _t(){const t=document.getElementById("projects"),e=document.getElementById("depth-world"),n=document.getElementById("projects-perspective"),o=Array.from(document.querySelectorAll(".tunnel-dot")),i=Array.from(document.querySelectorAll(".depth-slot")).map(T=>({el:T,index:Number(T.dataset.index||0),x:Number(T.dataset.x||0),y:Number(T.dataset.y||0),z:Number(T.dataset.z||0)}));if(!t||!e||i.length===0)return;const a=(i.length-1)*820;let l=window.scrollY,r=0,c=1200,b=-1,m=!0;const A=()=>window.innerWidth<=768;o.forEach(T=>{T.addEventListener("click",()=>{if(A())return;const z=Number(T.dataset.index||0),P=i[z];if(!P)return;const j=t.offsetHeight-window.innerHeight;if(j<=0)return;const V=Math.min(1,Math.max(0,-P.z/a)),I=t.getBoundingClientRect().top+window.scrollY+V*j;Xe(.45),window.scrollTo({top:I,behavior:ae?"auto":"smooth"})})});const L=()=>{e.style.transform="",n&&(n.style.perspective=""),i.forEach(({el:T})=>{T.style.opacity="1",T.style.zIndex="",T.style.pointerEvents="auto",T.removeAttribute("aria-hidden"),T.classList.remove("is-active")})},F=()=>{if(A()){L(),tt(0),m&&requestAnimationFrame(F);return}const T=window.scrollY,z=T-l;l=T,r+=(z-r)*.2;const P=Math.min(1,Math.abs(r)/85);tt(P*Math.sign(r||1));const j=ae?1200:1200-P*280;c+=(j-c)*.16,n&&(n.style.perspective=`${c.toFixed(0)}px`);const V=t.getBoundingClientRect(),N=V.height-window.innerHeight;let I=0;N>0&&(V.top<=0&&V.bottom>=window.innerHeight?I=Math.abs(V.top)/N:V.bottom<window.innerHeight&&(I=1));const W=I*a;e.style.transform=`translate3d(0px, 0px, ${W.toFixed(1)}px)`;let G=0,f=1/0;for(const M of i){const S=M.z+W,v=Math.abs(S);v<f&&(f=v,G=M.index);let k=0,E=!1,B="none";S>310||S<-470?k=0:S>120?k=Math.max(0,1-(S-120)/190):S>=-140?(k=1,E=!0,B="auto"):k=Math.max(0,1-(-140-S)/330),M.el.style.opacity=k.toFixed(3),M.el.style.zIndex=E?"20":k>0?"10":"1",M.el.style.pointerEvents=B,M.el.setAttribute("aria-hidden",String(!E)),M.el.classList.toggle("is-active",E)}G!==b&&(b=G,o.forEach((M,S)=>{M.classList.toggle("active",S===G)})),m&&requestAnimationFrame(F)};window.addEventListener("resize",()=>{A()&&L()}),document.addEventListener("visibilitychange",()=>{document.hidden?m=!1:m||(m=!0,l=window.scrollY,requestAnimationFrame(F))}),requestAnimationFrame(F)}function Yt(){const t=document.getElementById("ascii-canvas");if(!t)return;const e=t.getContext("2d");if(!e)return;const n=new Image;n.onload=()=>{const i=n.height/n.width,s=Math.floor(78*i*.62),a=document.createElement("canvas");a.width=78,a.height=s;const l=a.getContext("2d",{willReadFrequently:!0});l.drawImage(n,0,0,78,s);const r=l.getImageData(0,0,78,s).data,c=()=>{let p=0,y=0,d=0,w=0;const u=Math.max(4,Math.floor(s*.14));for(let X=0;X<u;X++)for(let D=0;D<78;D++){if(D>78*.18&&D<78*.82)continue;const g=(X*78+D)*4;p+=r[g],y+=r[g+1],d+=r[g+2],w++}return w>0?[p/w,y/w,d/w]:[148,162,174]},[b,m,A]=c(),L=560,F=L/(78*.62),T=F*.62,z=Math.ceil(s*F),P=Math.min(window.devicePixelRatio||1,2);t.width=Math.ceil(L*P),t.height=Math.ceil(z*P),e.setTransform(P,0,0,P,0,0);const j=" .:-=+*#%@",V=j.length-1,N=[],I=[],W=new Float32Array(78*s);for(let p=0;p<78*s;p++){const y=p*4;W[p]=(.2126*r[y]+.7152*r[y+1]+.0722*r[y+2])/255}for(let p=0;p<s;p++){const y=p/s;for(let d=0;d<78;d++){const w=d/78,u=(p*78+d)*4,X=r[u],D=r[u+1],g=r[u+2],C=W[p*78+d],O=Math.hypot(X-b,D-m,g-A)/255,te=(X-g)/255,Y=Math.pow((w-.49)/.25,2)+Math.pow((y-.42)/.3,2),se=y>.55&&Math.pow((w-.44)/.46,2)+Math.pow((y-.94)/.44,2)<1,Oe=C<.46&&(Y<1.35||se),xe=te>.08&&C>.2&&Y<1.05,mt=O>.22&&(Y<1.2||se);if(!Oe&&!xe&&!mt)continue;let oe=1;if(y<.14&&(oe*=y/.14),w<.04&&(oe*=w/.04),w>.96&&(oe*=(1-w)/.04),y>.94&&(oe*=(1-y)/.06),oe<.18)continue;const ce=d*T+T*.5,ue=p*F+F*.5,_e=Math.min(1,Math.max(0,xe?.58+C*.42:.95-C*.95)),Ye=j[Math.floor(_e*V)];if(Ye!==" "){let ne="#8E929B";xe&&C>.48?ne="#F2F0EA":O>.34&&C>.56?ne="#FF9F1C":C<.22?ne="#5A5E68":xe&&(ne="#C5C7CE"),N.push({char:Ye,color:ne,alpha:Math.min(.96,oe*(.45+_e*.55)),homeX:ce,homeY:ue,x:ce,y:ue,vx:0,vy:0})}if(d>0&&d<77&&p>0&&p<s-1){const ne=W[(p-1)*78+(d-1)],ft=W[(p-1)*78+d],$e=W[(p-1)*78+(d+1)],ht=W[p*78+(d-1)],gt=W[p*78+(d+1)],Ue=W[(p+1)*78+(d-1)],vt=W[(p+1)*78+d],Ke=W[(p+1)*78+(d+1)],Ze=-ne+$e-2*ht+2*gt-Ue+Ke,Je=-ne-2*ft-$e+Ue+2*vt+Ke,Ae=Math.hypot(Ze,Je);if(Ae>.16){const Qe=Math.atan2(Je,Ze)*180/Math.PI,Te=Math.abs(Qe);let me="+";Te<22.5||Te>157.5?me="|":Te>67.5&&Te<112.5?me="-":Qe>0?me="/":me="\\",I.push({char:Ae>.62?"#":me,color:Ae>.42?"#FF9F1C":"#F2F0EA",alpha:Math.min(.98,oe*(.4+Ae*.7)),homeX:ce,homeY:ue,x:ce,y:ue,vx:0,vy:0})}else Oe&&(d+p)%2===0&&I.push({char:".",color:"#5A5E68",alpha:.35*oe,homeX:ce,homeY:ue,x:ce,y:ue,vx:0,vy:0})}}}let G=!1,f=N;const M=document.getElementById("disp-mode-btn"),S=M==null?void 0:M.querySelector(".disp-mode-label");M&&M.addEventListener("click",()=>{G=!G,f=G?I:N,M.setAttribute("aria-pressed",String(G)),S&&(S.textContent=G?"Mode: Sobel Edge":"Mode: ASCII"),H(),B()}),e.font=`500 ${F.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`,e.textAlign="center",e.textBaseline="middle";const v={x:-9999,y:-9999,active:!1};let k=null;const E=()=>{e.clearRect(0,0,L,z);const p=84,y=p*p;let d=0;for(let w=0;w<f.length;w++){const u=f[w];if(v.active&&!ae&&!De){const C=u.x-v.x,O=u.y-v.y,te=C*C+O*O;if(te<y&&te>.01){const Y=Math.sqrt(te),se=(1-Y/p)*2.15;u.vx+=C/Y*se,u.vy+=O/Y*se}}const X=(u.homeX-u.x)*.1,D=(u.homeY-u.y)*.1;u.vx=(u.vx+X)*.78,u.vy=(u.vy+D)*.78,u.x+=u.vx,u.y+=u.vy;const g=Math.abs(u.homeX-u.x)+Math.abs(u.homeY-u.y)+Math.abs(u.vx)+Math.abs(u.vy);g>d&&(d=g),e.globalAlpha=u.alpha,e.fillStyle=u.color,e.fillText(u.char,u.x,u.y)}if(e.globalAlpha=1,v.active||d>.08)k=requestAnimationFrame(E);else{for(let w=0;w<f.length;w++){const u=f[w];u.x=u.homeX,u.y=u.homeY,u.vx=0,u.vy=0}e.clearRect(0,0,L,z);for(let w=0;w<f.length;w++){const u=f[w];e.globalAlpha=u.alpha,e.fillStyle=u.color,e.fillText(u.char,u.homeX,u.homeY)}e.globalAlpha=1,k=null}},B=()=>{k===null&&(k=requestAnimationFrame(E))};if(E(),!ae&&!De){const p=y=>{const d=t.getBoundingClientRect();d.width<=0||d.height<=0||(v.x=(y.clientX-d.left)/d.width*L,v.y=(y.clientY-d.top)/d.height*z,v.active=!0,B())};t.addEventListener("pointermove",p,{passive:!0}),t.addEventListener("pointerenter",p,{passive:!0}),t.addEventListener("pointerleave",()=>{v.active=!1,v.x=-9999,v.y=-9999,B()},{passive:!0})}},n.onerror=()=>console.error("Failed to load ascii-portrait.webp"),n.src="/ascii-portrait.webp"}document.addEventListener("DOMContentLoaded",()=>{requestAnimationFrame(()=>Rt()),Dt(),Nt(),Ht(),Xt(),Ot(),_t(),Yt(),document.addEventListener("click",t=>{const e=document.getElementById("sidebar");!e||!e.classList.contains("open")||t.target.closest("#menu-toggle")||e.contains(t.target)||Ne(!1)}),document.addEventListener("keydown",t=>{if(t.key!=="Escape")return;const e=document.getElementById("sidebar");e&&e.classList.contains("open")&&Ne(!1);const n=document.getElementById("game-modal");n&&n.style.display==="block"&&window.closeGame()})});
