import"./adaptive-fps-b15lSVGD.js";import{g as ke,S as Je,W as ut,k as dt,a as pt,P as mt,h as ft,l as $e,m as ht,c as gt,j as vt,n as Se,B as Ie,e as oe,o as ye,p as Be,C as X,A as Pe}from"./ScrollTrigger-ClEsGYp0.js";ke.registerPlugin(Je);let Ce=0,Ve=0,be=0,ze=!1,ge=0,We=!1,Ge=null;const Qe=1.5;function yt(t){const e=Number.isFinite(t)?t:0,o=Math.min(Math.abs(e)*.022,1.5);Ce=Math.max(Ce,o)}function wt(){ze=!0,be=Qe}function bt(t){return new Be({transparent:!0,depthWrite:!1,blending:Pe,uniforms:{uTime:{value:0},uPixelRatio:{value:t},uMouse:{value:new Se(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new X(15921386)},uGraphite:{value:new X(4935512)},uAmber:{value:new X(16752412)},uVermilion:{value:new X(16726832)}},vertexShader:`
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
    `})}function xt(){return new Be({transparent:!0,depthWrite:!1,blending:Pe,uniforms:{uTime:{value:0},uMouse:{value:new Se(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new X(15921386)},uGraphite:{value:new X(4935512)},uAmber:{value:new X(16752412)},uVermilion:{value:new X(16726832)}},vertexShader:`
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
    `})}function At(){return new Be({transparent:!0,depthWrite:!1,blending:Pe,uniforms:{uTime:{value:0},uVelocity:{value:0},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new X(15921386)},uGraphite:{value:new X(4935512)},uAmber:{value:new X(16752412)},uVermilion:{value:new X(16726832)}},vertexShader:`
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
    `})}function Mt(){return new Be({transparent:!0,depthWrite:!1,blending:Pe,uniforms:{uTime:{value:0},uWarp:{value:0}},vertexShader:`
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
    `})}function Tt(t){const e=t?220:540,o=t?360:1080,n=t?38:34,i=new Float32Array(e*3),r=new Float32Array(e),a=new Float32Array(e),l=new Float32Array(e),c=new Float32Array(e);for(let f=0;f<e;f++){const S=Math.random()*Math.PI*2,I=16+Math.pow(Math.random(),.74)*(t?86:118),M=Math.cos(S)*I*1.25,q=Math.sin(S)*I*.72,C=(Math.random()-.5)*320-80;i[f*3]=M,i[f*3+1]=q,i[f*3+2]=C;const F=Math.random();r[f]=F>.94?3.8+Math.random()*1.9:1.5+Math.random()*1.8,a[f]=Math.random(),l[f]=.48+Math.random()*.82,c[f]=Math.random()}const u=new Ie;u.setAttribute("position",new oe(i,3)),u.setAttribute("aSize",new oe(r,1)),u.setAttribute("aPhase",new oe(a,1)),u.setAttribute("aSpeed",new oe(l,1)),u.setAttribute("aType",new oe(c,1));const T=[],s=[],v=[],A=[],h=[],k=n*n;let P=0;for(let f=0;f<e&&P<o;f++){const S=i[f*3],I=i[f*3+1],M=i[f*3+2];let q=0;for(let C=f+1;C<e&&P<o&&q<3;C++){const F=i[C*3],O=i[C*3+1],V=i[C*3+2],d=S-F,y=I-O,p=M-V;if(d*d+y*y+p*p<k){T.push(S,I,M,F,O,V),s.push(a[f],a[C]),v.push(l[f],l[C]),A.push(0,1);const m=c[f]>.955||c[C]>.955?.97:Math.random()*.8;h.push(m,m),q++,P++}}}const R=new Ie;R.setAttribute("position",new ye(T,3)),R.setAttribute("aPhase",new ye(s,1)),R.setAttribute("aSpeed",new ye(v,1)),R.setAttribute("aSide",new ye(A,1)),R.setAttribute("aEdgeType",new ye(h,1));const U=t?70:170,N=new Float32Array(U*6),K=new Float32Array(U*2),E=new Float32Array(U*2),D=new Float32Array(U*2);for(let f=0;f<U;f++){const S=Math.random()*Math.PI*2,I=18+Math.random()*115,M=Math.cos(S)*I*1.25,q=Math.sin(S)*I*.78,C=(Math.random()-.5)*360-60,F=.45+Math.random()*1.05,O=Math.random(),V=f*6;N[V]=M,N[V+1]=q,N[V+2]=C,N[V+3]=M,N[V+4]=q,N[V+5]=C;const d=f*2;K[d]=0,K[d+1]=1,E[d]=F,E[d+1]=F,D[d]=O,D[d+1]=O}const H=new Ie;return H.setAttribute("position",new oe(N,3)),H.setAttribute("aEnd",new oe(K,1)),H.setAttribute("aSpeed",new oe(E,1)),H.setAttribute("aSeed",new oe(D,1)),{nodeGeometry:u,synapseGeometry:R,streakGeometry:H}}function Et(){var b,m;if(We)return Ge;const t=document.getElementById("webgl-container");if(!t)return null;const e=window.innerWidth<768,o=(b=window.matchMedia)==null?void 0:b.call(window,"(prefers-reduced-motion: reduce)");let n=o?o.matches:!1;const i=Math.min(window.devicePixelRatio||1,1.5);let r;try{r=new ut({antialias:!1,alpha:!0,powerPreference:e?"low-power":"high-performance",stencil:!1})}catch{return null}We=!0,r.outputColorSpace=dt,r.setClearColor(921361,1),r.setPixelRatio(i),r.setSize(window.innerWidth,window.innerHeight),t.innerHTML="",t.appendChild(r.domElement);const a=new pt,l=e?64:60,c=new mt(l,window.innerWidth/window.innerHeight,.5,600);c.position.set(0,6,78);const{nodeGeometry:u,synapseGeometry:T,streakGeometry:s}=Tt(e),v=bt(i),A=xt(),h=At(),k=Mt(),P=new ft(u,v),R=new $e(T,A),U=new $e(s,h),N=new ht(460,280),K=new gt(N,k);K.position.set(0,0,-210);const E=new vt;E.add(R),E.add(P),a.add(K),a.add(E),a.add(U);const D=()=>{const w=n?1:0;v.uniforms.uReducedMotion.value=w,A.uniforms.uReducedMotion.value=w,h.uniforms.uReducedMotion.value=w};D();const H=new Se(0,0),f=new Se(0,0),S=w=>{n||(H.x=w.clientX/window.innerWidth*2-1,H.y=-(w.clientY/window.innerHeight*2-1))};window.addEventListener("pointermove",S,{passive:!0});const I=()=>{const w=Math.min(window.devicePixelRatio||1,1.5);c.aspect=window.innerWidth/window.innerHeight,c.updateProjectionMatrix(),r.setPixelRatio(w),r.setSize(window.innerWidth,window.innerHeight),v.uniforms.uPixelRatio.value=w};window.addEventListener("resize",I,{passive:!0});let M=null,q=document.hidden,C=performance.now(),F=0;const O=w=>{if(n||(F+=w),f.lerp(H,Math.min(1,w*4.2)),Ve+=(Ce-Ve)*Math.min(1,w*6.5),Ce*=Math.pow(.08,w),ze){be-=w,be<=0&&(ze=!1,be=0);const Z=1-be/Qe,de=Z<.16?Z/.16:Math.pow(Math.max(0,1-(Z-.16)/.84),2.1);ge+=(de-ge)*Math.min(1,w*14)}else ge*=Math.pow(.04,w),ge<.001&&(ge=0);const L=n?0:ge,j=n?0:Ve,z=l+j*8.5+L*16.5;Math.abs(c.fov-z)>.04&&(c.fov+=(z-c.fov)*Math.min(1,w*7),c.updateProjectionMatrix()),n||(E.rotation.y=Math.sin(F*.08)*.075+f.x*.055,E.rotation.x=Math.cos(F*.065)*.038-f.y*.038,E.rotation.z=Math.sin(F*.045)*.02+L*.05),v.uniforms.uTime.value=F,v.uniforms.uMouse.value.copy(f),v.uniforms.uWarp.value=L,A.uniforms.uTime.value=F,A.uniforms.uMouse.value.copy(f),A.uniforms.uWarp.value=L,h.uniforms.uTime.value=F,h.uniforms.uVelocity.value=j,h.uniforms.uWarp.value=L,k.uniforms.uTime.value=F,k.uniforms.uWarp.value=L,r.render(a,c)};function V(w){if(q){M=null;return}const L=Math.min(.05,Math.max(.001,(w-C)*.001));C=w,O(L),n?M=null:M=requestAnimationFrame(V)}const d=()=>{q=document.hidden,!q&&!n&&M===null&&(C=performance.now(),M=requestAnimationFrame(V))};document.addEventListener("visibilitychange",d);const y=w=>{n=w.matches,D(),n&&M!==null?(cancelAnimationFrame(M),M=null,O(0)):!n&&!q&&M===null&&(C=performance.now(),M=requestAnimationFrame(V))};(m=o==null?void 0:o.addEventListener)==null||m.call(o,"change",y);const p=[];return n||(document.getElementById("projects")&&p.push(ke.to(c.position,{scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:1},z:-95,y:2,ease:"none"})),document.getElementById("explore")&&p.push(ke.to(c.position,{scrollTrigger:{trigger:"#explore",start:"top bottom",end:"bottom top",scrub:1},x:6,z:-24,ease:"power2.inOut"}))),O(.016),!n&&!q&&(C=performance.now(),M=requestAnimationFrame(V)),Ge=()=>{var w;M!==null&&(cancelAnimationFrame(M),M=null),window.removeEventListener("pointermove",S),window.removeEventListener("resize",I),document.removeEventListener("visibilitychange",d),(w=o==null?void 0:o.removeEventListener)==null||w.call(o,"change",y),p.forEach(L=>{var j;(j=L.scrollTrigger)==null||j.kill(),L.kill()}),u.dispose(),T.dispose(),s.dispose(),N.dispose(),v.dispose(),A.dispose(),h.dispose(),k.dispose(),r.dispose(),We=!1},Ge}let we=null,le=!1,qe=null;function Re(){if(typeof window>"u")return null;const t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!we)try{we=new t}catch{return null}return we.state==="suspended"&&we.resume().catch(()=>{}),we}function Xe(t){if(qe)return qe;const e=t.sampleRate,o=Math.floor(e*.9),n=t.createBuffer(1,o,e),i=n.getChannelData(0);for(let r=0;r<o;r++)i[r]=Math.random()*2-1;return qe=n,n}function et(){return le}function De(){return le=!le,le&&(Re(),G()),le}function Le(){if(!le)return;const t=Re();if(t)try{const e=t.currentTime,o=t.createBufferSource();o.buffer=Xe(t);const n=t.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(3400,e),n.Q.setValueAtTime(3.2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.018,e+.0012),i.gain.exponentialRampToValueAtTime(1e-4,e+.014),o.connect(n),n.connect(i),i.connect(t.destination),o.start(e,Math.random()*.4,.018)}catch{}}function G(){if(!le)return;const t=Re();if(t)try{const e=t.currentTime,o=t.createBufferSource();o.buffer=Xe(t);const n=t.createBiquadFilter();n.type="bandpass",n.frequency.setValueAtTime(2600,e),n.Q.setValueAtTime(2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.045,e+.001),i.gain.exponentialRampToValueAtTime(1e-4,e+.018),o.connect(n),n.connect(i),i.connect(t.destination);const r=t.createOscillator(),a=t.createBiquadFilter(),l=t.createGain();r.type="triangle",r.frequency.setValueAtTime(320,e),r.frequency.exponentialRampToValueAtTime(145,e+.026),a.type="lowpass",a.frequency.setValueAtTime(980,e),a.frequency.exponentialRampToValueAtTime(360,e+.032),l.gain.setValueAtTime(1e-4,e),l.gain.linearRampToValueAtTime(.036,e+.0018),l.gain.exponentialRampToValueAtTime(1e-4,e+.036),r.connect(a),a.connect(l),l.connect(t.destination);const c=t.createOscillator(),u=t.createGain();c.type="sine",c.frequency.setValueAtTime(960,e+.003),c.frequency.exponentialRampToValueAtTime(940,e+.085),u.gain.setValueAtTime(1e-4,e+.003),u.gain.linearRampToValueAtTime(.009,e+.007),u.gain.exponentialRampToValueAtTime(1e-4,e+.095),c.connect(u),u.connect(t.destination),o.start(e,.05,.022),r.start(e),c.start(e+.003),r.stop(e+.042),c.stop(e+.105)}catch{}}function Oe(t=1){if(!le)return;const e=Re();if(e)try{const o=Math.max(.2,Math.min(2,Number(t)||1)),n=e.currentTime,i=.52+o*.14,r=e.createOscillator(),a=e.createGain();r.type="square",r.frequency.setValueAtTime(180,n),r.frequency.exponentialRampToValueAtTime(95,n+.022),a.gain.setValueAtTime(1e-4,n),a.gain.linearRampToValueAtTime(.012,n+.002),a.gain.exponentialRampToValueAtTime(1e-4,n+.025),r.connect(a),a.connect(e.destination);const l=e.createBufferSource();l.buffer=Xe(e);const c=e.createBiquadFilter();c.type="bandpass",c.Q.setValueAtTime(2.4,n),c.frequency.setValueAtTime(210,n),c.frequency.exponentialRampToValueAtTime(980*o,n+i*.34),c.frequency.exponentialRampToValueAtTime(180,n+i);const u=e.createGain(),T=Math.min(.04,.019*o);u.gain.setValueAtTime(1e-4,n),u.gain.linearRampToValueAtTime(T,n+i*.2),u.gain.exponentialRampToValueAtTime(1e-4,n+i);const s=e.createOscillator(),v=e.createGain();s.type="sine",s.frequency.setValueAtTime(92,n),s.frequency.exponentialRampToValueAtTime(165+o*26,n+i*.36),s.frequency.exponentialRampToValueAtTime(64,n+i),v.gain.setValueAtTime(1e-4,n),v.gain.linearRampToValueAtTime(T*.42,n+i*.2),v.gain.exponentialRampToValueAtTime(1e-4,n+i),l.connect(c),c.connect(u),u.connect(e.destination),s.connect(v),v.connect(e.destination),r.start(n),r.stop(n+.03),l.start(n),l.stop(n+i+.02),s.start(n),s.stop(n+i+.02)}catch{}}const ve="tanishmittal2212@gmail.com",kt="https://github.com/tanish-ml",B={search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',nav:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',up:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',repo:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',warp:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/></svg>',audio:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',github:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',command:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 17 5-5-5-5"/><path d="M12 17h5"/></svg>'};let W=null,Q=null,x=null,ee=null,_=null,je=null,pe=!1,Ne=!1,xe=null,Me={onWarp:null,onToggleSFX:null},tt=[],$=[],ie=0;function g(t,e,o){const n=document.createElement(t);return e&&(n.className=e),o!==void 0&&(n.textContent=o),n}function ue(t,e=!1){_&&(je&&clearTimeout(je),_.textContent=t,_.classList.toggle("is-visible",!!t),_.classList.toggle("is-error",!!e),t&&(je=setTimeout(()=>{_==null||_.classList.remove("is-visible")},3200)))}async function nt(){let t=!1;try{navigator.clipboard&&window.isSecureContext&&(await navigator.clipboard.writeText(ve),t=!0)}catch{t=!1}if(!t)try{const e=document.createElement("textarea");e.value=ve,e.setAttribute("readonly",""),e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),t=document.execCommand("copy"),document.body.removeChild(e)}catch{t=!1}return ue(t?`Copied ${ve}`:`Email: ${ve}`,!t),t}function Ue(t){const e=document.querySelector(t);ae(),e?e.scrollIntoView({behavior:"smooth",block:"start"}):window.location.hash=t}function St(){ae(),window.scrollTo({top:0,behavior:"smooth"})}function ot(){typeof Me.onWarp=="function"&&Me.onWarp(),Oe(1.3),ue("Hyperspace warp burst triggered"),setTimeout(()=>ae(),240)}function it(){const t=typeof Me.onToggleSFX=="function"?!!Me.onToggleSFX():De();ue(t?"Ambient SFX enabled":"Ambient SFX muted"),Te((x==null?void 0:x.value)||"")}function Ct(){return[{id:"nav-projects",group:"Navigation",title:"Go to Projects",meta:"Selected engineering & ML systems",keywords:"projects work repos portfolio section",shortcuts:["G","P"],icon:B.nav,action:()=>Ue("#projects")},{id:"nav-explore",group:"Navigation",title:"Go to Explore",meta:"Interactive lab modules & vault",keywords:"explore lab modules vault section",shortcuts:["G","E"],icon:B.nav,action:()=>Ue("#explore")},{id:"nav-skill-tree",group:"Navigation",title:"Open Skill Tree",meta:"D3 interactive capability graph",keywords:"skill tree d3 graph capabilities goto skill-tree",shortcuts:["G","S"],icon:B.nav,href:"skill-tree.html",external:!1},{id:"nav-dl",group:"Navigation",title:"Open Deep Learning",meta:"Architecture scrollytelling",keywords:"deep learning dl architecture neural networks goto dl",shortcuts:["G","D"],icon:B.nav,href:"deep-learning-architecture.html",external:!1},{id:"nav-fl",group:"Navigation",title:"Open Federated Edge AI",meta:"Distributed edge intelligence",keywords:"federated edge ai fl privacy distributed goto fl",shortcuts:["G","F"],icon:B.nav,href:"federated-learning.html",external:!1},{id:"nav-top",group:"Navigation",title:"Back to Top",meta:"Return to overview",keywords:"top home hero start scroll up",shortcuts:["G","T"],icon:B.up,action:()=>St()},{id:"proj-fastresunet",group:"Projects",title:"FastResUNet",meta:"ResViT-Tiny · Lightweight hybrid segmentation",keywords:"resvit fastresunet segmentation pascal voc computer vision",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/ResViT-Tiny",external:!0},{id:"proj-documind",group:"Projects",title:"DocuMind",meta:"Local RAG analyst · LangChain + ChromaDB",keywords:"documind rag langchain chromadb chatbot llm nlp",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/DocuMind",external:!0},{id:"proj-tubeintel",group:"Projects",title:"TubeIntel",meta:"Multi-video AI researcher · Streamlit + OpenAI",keywords:"tubeintel youtube summarizer streamlit openai nlp",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/TubeIntel",external:!0},{id:"proj-quantum",group:"Projects",title:"Quantum Circuit Extractor",meta:"quantum-circuit-extraction · Literature dataset pipeline",keywords:"quantum circuit extraction dataset literature pipeline",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/quantum-circuit-extraction",external:!0},{id:"proj-edge-ml",group:"Projects",title:"Edge ML Regression",meta:"edge-device-ml-regression · Compact edge models",keywords:"edge device ml regression rule based quantization iot",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/edge-device-ml-regression",external:!0},{id:"proj-ble",group:"Projects",title:"BLE Localization",meta:"Cross-Device-BLE-Localization-System · Spatial positioning",keywords:"ble bluetooth localization cross device indoor positioning",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",external:!0},{id:"proj-netmamba",group:"Projects",title:"Netmamba+ XAI",meta:"netmambaplus_xai · Explainability & interpretability",keywords:"netmamba netmambaplus xai explainable interpretability",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/netmambaplus_xai",external:!0},{id:"act-email",group:"Actions",title:`Copy Email (${ve})`,meta:"Copy direct contact address to clipboard",keywords:"copy email mail contact address tanish",shortcuts:["C"],icon:B.copy,action:()=>nt()},{id:"act-warp",group:"Actions",title:"Trigger Hyperspace Warp",meta:"Accelerate WebGL telemetry field",keywords:"warp hyperspace burst webgl speed",shortcuts:["W"],icon:B.warp,action:()=>ot()},{id:"act-sfx",group:"Actions",title:"Toggle Ambient SFX",meta:()=>et()?"Currently enabled":"Currently muted",keywords:"sfx sound audio mute toggle ambient",shortcuts:["M"],icon:B.audio,action:()=>it()},{id:"act-github",group:"Actions",title:"Open GitHub",meta:"github.com/tanish-ml",keywords:"github profile code repositories open",shortcuts:["G","H"],icon:B.github,href:kt,external:!0}]}function at(t){const e=t.trim().toLowerCase().replace(/\s+/g," ");return e?e==="help"||e==="?"?{title:"Run: help",meta:"Available: help, ls projects, warp, sfx, copy email, whoami, exit",run:()=>{ue("Commands: help · ls projects · warp · sfx · copy email · whoami · exit")}}:e==="ls projects"||e==="ls"||e==="projects"?{title:"Run: ls projects",meta:"Show all 7 GitHub repositories",run:()=>{x&&(x.value=""),Te("projects"),ue("Showing 7 GitHub repositories")}}:e==="warp"?{title:"Run: warp",meta:"Trigger WebGL hyperspace burst",run:()=>ot()}:e==="sfx"||e==="audio"||e==="mute"?{title:"Run: sfx",meta:et()?"Mute ambient SFX":"Enable ambient SFX",run:()=>it()}:e==="copy email"||e==="email"||e==="contact"?{title:"Run: copy email",meta:`Copy ${ve}`,run:()=>nt()}:e==="whoami"||e==="about"?{title:"Run: whoami",meta:"Tanish Mittal — Machine Learning Engineer",run:()=>{ue("Tanish Mittal · ML Engineer (Edge AI, Computer Vision, RAG & XAI)")}}:e==="exit"||e==="quit"||e==="close"?{title:"Run: exit",meta:"Close command palette",run:()=>ae()}:null:null}function Ke(t=[]){const e=g("span","cp-shortcuts");return t.forEach(o=>{e.appendChild(g("kbd","cp-kbd",o))}),e}function Ae(t){if($.length===0){ie=-1;return}const e=$.length;ie=(t%e+e)%e,$.forEach((o,n)=>{const i=n===ie;o.el.classList.toggle("is-active",i),o.el.setAttribute("aria-selected",i?"true":"false"),i&&(o.el.scrollIntoView({block:"nearest"}),x&&x.setAttribute("aria-activedescendant",o.el.id))})}function Lt(t){var e;if(t){if(G(),t.el.tagName==="A"){t.el.click();return}(e=t.run)==null||e.call(t)}}function Te(t=""){if(!ee)return;ee.innerHTML="",$=[];const e=t.trim().toLowerCase().replace(/\s+/g," "),o=at(e);if(o){const a=g("div","cp-group");a.setAttribute("role","group"),a.appendChild(g("div","cp-group-label","Command"));const l=g("button","cp-item cp-item-command");l.type="button",l.id="cp-opt-typed-cmd",l.setAttribute("role","option");const c=g("div","cp-item-left"),u=g("span","cp-item-icon");u.innerHTML=B.command;const T=g("div","cp-item-text");T.append(g("span","cp-item-title",o.title),g("span","cp-item-meta",o.meta)),c.append(u,T),l.append(c,Ke(["↵"]));const s=$.length;l.addEventListener("mouseenter",()=>{Le(),Ae(s)}),l.addEventListener("click",()=>{G(),o.run()}),a.appendChild(l),ee.appendChild(a),$.push({el:l,run:o.run})}const n=e?e.split(" ").filter(Boolean):[],i=tt.filter(a=>{if(n.length===0)return!0;const l=typeof a.meta=="function"?a.meta():a.meta,c=`${a.group} ${a.title} ${l} ${a.keywords}`.toLowerCase();return n.every(u=>c.includes(u))});if(["Navigation","Projects","Actions"].forEach(a=>{const l=i.filter(u=>u.group===a);if(l.length===0)return;const c=g("div","cp-group");c.setAttribute("role","group"),c.setAttribute("aria-label",a),c.appendChild(g("div","cp-group-label",a)),l.forEach(u=>{const T=!!u.href,s=g(T?"a":"button","cp-item");s.id=`cp-opt-${u.id}`,s.setAttribute("role","option"),T?(s.href=u.href,u.external&&(s.target="_blank",s.rel="noopener noreferrer")):s.type="button";const v=g("div","cp-item-left"),A=g("span","cp-item-icon");A.innerHTML=u.icon;const h=g("div","cp-item-text"),k=typeof u.meta=="function"?u.meta():u.meta;h.append(g("span","cp-item-title",u.title),g("span","cp-item-meta",k)),v.append(A,h),s.append(v,Ke(u.shortcuts));const P=$.length;s.addEventListener("mouseenter",()=>{Le(),Ae(P)}),T?s.addEventListener("click",()=>{G(),u.external?ue(`Opened ${u.title}`):ae()}):s.addEventListener("click",()=>{var R;G(),(R=u.action)==null||R.call(u)}),c.appendChild(s),$.push({el:s,run:u.action})}),ee.appendChild(c)}),$.length===0){const a=g("div","cp-empty");a.append(g("div","cp-empty-title",`No matches for "${t.trim()}"`),g("div","cp-empty-sub","Try searching projects, navigation, or commands like help, warp, sfx, or copy email.")),ee.appendChild(a),ie=-1,x==null||x.removeAttribute("aria-activedescendant");return}Ae(0)}function Ft(){return Q?Array.from(Q.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(t=>t.offsetParent!==null):[]}function Bt(t){if((t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"){t.preventDefault(),pe?ae():st();return}if(pe){if(t.key==="Escape"){t.preventDefault(),ae();return}if(t.key==="Tab"){const e=Ft();if(e.length===0)return;const o=e[0],n=e[e.length-1];t.shiftKey?(document.activeElement===o||!Q.contains(document.activeElement))&&(t.preventDefault(),n.focus()):(document.activeElement===n||!Q.contains(document.activeElement))&&(t.preventDefault(),o.focus())}}}function Pt(){tt=Ct(),W=g("div","cp-overlay"),W.id="terminal-cli-overlay",W.hidden=!0,W.setAttribute("aria-hidden","true"),Q=g("div","cp-dialog"),Q.setAttribute("role","dialog"),Q.setAttribute("aria-modal","true"),Q.setAttribute("aria-label","Command Palette");const t=g("div","cp-header"),e=g("div","cp-header-id"),o=g("span","led-pip is-amber cp-led");o.setAttribute("aria-hidden","true");const n=g("span","cp-deck-label","CMD DECK // SYS.01");e.append(o,n);const i=g("button","hw-key cp-esc-btn","ESC");i.type="button",i.setAttribute("aria-label","Close command palette"),i.addEventListener("mouseenter",()=>Le()),i.addEventListener("click",()=>{G(),ae()}),t.append(e,i);const r=g("div","cp-search-wrap"),a=g("div","cp-search-well"),l=g("span","cp-search-icon");l.innerHTML=B.search,x=g("input","cp-input"),x.id="tcli-input",x.type="text",x.autocomplete="off",x.spellcheck=!1,x.placeholder="Search commands, projects, pages...",x.setAttribute("role","combobox"),x.setAttribute("aria-expanded","true"),x.setAttribute("aria-controls","cp-listbox"),x.setAttribute("aria-autocomplete","list"),a.append(l,x),r.append(a),ee=g("div","cp-list"),ee.id="cp-listbox",ee.setAttribute("role","listbox"),ee.setAttribute("aria-label","Commands");const c=g("div","cp-footer"),u=g("div","cp-footer-hints"),T=(s,v)=>{const A=g("span","cp-footer-hint");return s.forEach(h=>A.appendChild(g("kbd","cp-kbd cp-kbd-sm",h))),A.appendChild(g("span","",v)),A};u.append(T(["↑","↓"],"Navigate"),T(["↵"],"Select"),T(["ESC"],"Close")),_=g("div","cp-status"),_.setAttribute("role","status"),_.setAttribute("aria-live","polite"),c.append(u,_),x.addEventListener("input",()=>{Te(x.value)}),x.addEventListener("keydown",s=>{if(s.key==="ArrowDown")s.preventDefault(),Ae(ie+1);else if(s.key==="ArrowUp")s.preventDefault(),Ae(ie-1);else if(s.key==="Enter")if(s.preventDefault(),ie>=0&&$[ie])Lt($[ie]);else{const v=at(x.value);v&&(G(),v.run())}}),Q.append(t,r,ee,c),W.appendChild(Q),W.addEventListener("mousedown",s=>{s.target===W&&ae()}),document.body.appendChild(W),Te("")}function rt({onWarp:t,onToggleSFX:e}={}){Me={onWarp:t||null,onToggleSFX:e||null},!Ne&&(Ne=!0,Pt(),document.addEventListener("keydown",Bt))}function st(){Ne||rt(),!(!W||pe)&&(xe=document.activeElement instanceof HTMLElement?document.activeElement:null,pe=!0,W.hidden=!1,W.setAttribute("aria-hidden","false"),x&&(x.value=""),Te(""),ue(""),requestAnimationFrame(()=>{W.classList.add("is-open"),x==null||x.focus({preventScroll:!0})}),G())}function ae(){var o,n;if(!W||!pe)return;pe=!1,W.classList.remove("is-open"),W.setAttribute("aria-hidden","true");const t=()=>{!pe&&W&&(W.hidden=!0)};((n=(o=window.matchMedia)==null?void 0:o.call(window,"(prefers-reduced-motion: reduce)"))==null?void 0:n.matches)?t():setTimeout(t,180),xe&&typeof xe.focus=="function"&&xe.focus({preventScroll:!0}),xe=null}ke.registerPlugin(Je);const ce=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Fe=window.matchMedia("(hover: none) and (pointer: coarse)").matches;function He(t){const e=document.getElementById("sidebar"),o=document.getElementById("menu-toggle");e&&(e.classList.toggle("open",t),e.setAttribute("aria-hidden",String(!t)),e.toggleAttribute("inert",!t),o&&o.setAttribute("aria-expanded",String(t)))}window.toggleMenu=function(){const t=document.getElementById("sidebar");t&&He(!t.classList.contains("open"))};window.openGame=function(t){const e=document.getElementById("game-frame"),o=document.getElementById("game-modal");!e||!o||(e.src=t,o.style.display="block",document.body.style.overflow="hidden",document.body.classList.add("modal-active"))};window.closeGame=function(){const t=document.getElementById("game-frame"),e=document.getElementById("game-modal");!t||!e||(e.style.display="none",t.src="",document.body.style.overflow="",document.body.classList.remove("modal-active"))};function Ze(t){const e=document.getElementById("sfx-toggle");if(!e)return;const o=!!t;e.setAttribute("aria-pressed",String(o)),e.title=o?"Sound effects: On":"Sound effects: Off"}function Rt(){const t=document.getElementById("terminal-toggle"),e=document.getElementById("hero-cmd-btn"),o=document.getElementById("sfx-toggle"),n=()=>{G(),st()};t&&t.addEventListener("click",n),e&&e.addEventListener("click",n),o&&o.addEventListener("click",()=>{const i=De();Ze(i),i&&G()}),document.querySelectorAll(".interactive").forEach(i=>{i.addEventListener("pointerenter",()=>{Fe||Le()}),i.addEventListener("click",()=>{i.id==="sfx-toggle"||i.id==="terminal-toggle"||i.id==="hero-cmd-btn"||G()})}),rt({onWarp:()=>{wt(),Oe(1)},onToggleSFX:()=>{const i=De();Ze(i),i&&G()}})}function It(){const t=Array.from(document.querySelectorAll(".nav-link[data-section]"));if(t.length===0)return;const e=t.map(r=>{const a=r.dataset.section,l=document.getElementById(a);return l?{id:a,el:l,link:r}:null}).filter(Boolean);if(e.length===0)return;let o="";const n=r=>{r!==o&&(o=r,e.forEach(a=>{const l=a.id===r;a.link.classList.toggle("active",l),l?a.link.setAttribute("aria-current","location"):a.link.removeAttribute("aria-current")}))},i=()=>{if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-48){n(e[e.length-1].id);return}const a=window.scrollY+Math.min(220,window.innerHeight*.28);let l=e[0].id;for(const c of e){const u=c.el.getBoundingClientRect().top+window.scrollY;a>=u&&(l=c.id)}n(l)};window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i,{passive:!0}),i()}function Vt(){const t=document.getElementById("copy-email-btn"),e=document.getElementById("copy-email-badge");if(!t||!e)return;const o=e.querySelector(".copy-label"),n=o?o.textContent:"COPY_EMAIL";let i=null;const r=a=>{const l=document.createElement("textarea");l.value=a,l.setAttribute("readonly",""),l.style.position="fixed",l.style.opacity="0",document.body.appendChild(l),l.select();try{document.execCommand("copy")}catch{}document.body.removeChild(l)};t.addEventListener("click",async()=>{const a=t.dataset.email||"tanishmittal2212@gmail.com";try{navigator.clipboard&&navigator.clipboard.writeText?await navigator.clipboard.writeText(a):r(a)}catch{r(a)}t.classList.add("is-copied"),o&&(o.textContent="COPIED ●"),clearTimeout(i),i=setTimeout(()=>{t.classList.remove("is-copied"),o&&(o.textContent=n)},2e3)})}function Wt(){let t=!1,e=null;const o=n=>{if(!n)return!1;const i=n.tagName;return i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||n.isContentEditable};document.addEventListener("keydown",n=>{if(n.metaKey||n.ctrlKey||n.altKey||o(n.target))return;const i=n.key.toLowerCase();if(i==="g"){t=!0,clearTimeout(e),e=setTimeout(()=>{t=!1},900);return}if(!t)return;t=!1,clearTimeout(e);const r={p:()=>{var a;(a=document.getElementById("projects"))==null||a.scrollIntoView({behavior:ce?"auto":"smooth"})},e:()=>{var a;(a=document.getElementById("explore"))==null||a.scrollIntoView({behavior:ce?"auto":"smooth"})},s:()=>{window.location.href="skill-tree.html"},d:()=>{window.location.href="deep-learning-architecture.html"},f:()=>{window.location.href="federated-learning.html"},t:()=>{window.scrollTo({top:0,behavior:ce?"auto":"smooth"})}};r[i]&&(n.preventDefault(),G(),r[i]())})}function Gt(){document.body.addEventListener("click",t=>{const e=t.target.closest("a");if(e&&e.hostname===window.location.hostname&&e.target!=="_blank"&&e.href.includes(".html")){if(e.hash&&e.pathname===window.location.pathname)return;t.preventDefault(),document.body.classList.add("page-leaving"),setTimeout(()=>{window.location.href=e.href},180)}})}function qt(){if(ce||Fe||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;const e=document.getElementById("cyber-cursor");if(!e)return;let o=-100,n=-100,i=-100,r=-100,a=!1,l=null;const c=()=>{i+=(o-i)*.28,r+=(n-r)*.28,e.style.transform=`translate3d(${i.toFixed(1)}px, ${r.toFixed(1)}px, 0)`,Math.abs(o-i)>.2||Math.abs(n-r)>.2?l=requestAnimationFrame(c):l=null};window.addEventListener("pointermove",u=>{if(u.pointerType==="touch")return;o=u.clientX,n=u.clientY,a?e.classList.contains("is-visible")||e.classList.add("is-visible"):(a=!0,i=o,r=n,e.style.display="block",e.style.transform=`translate3d(${i.toFixed(1)}px, ${r.toFixed(1)}px, 0)`,e.classList.add("is-visible"));const T=!!u.target.closest(".interactive, a, button, [role='button']");e.classList.toggle("is-hover",T),l===null&&(l=requestAnimationFrame(c))},{passive:!0}),document.addEventListener("mouseleave",()=>{e.classList.remove("is-visible")}),window.addEventListener("mousedown",()=>e.classList.add("is-down"),{passive:!0}),window.addEventListener("mouseup",()=>e.classList.remove("is-down"),{passive:!0})}function jt(){const t=document.getElementById("circuit-spine-fill"),e=document.getElementById("circuit-spine-node"),o=()=>{const n=document.documentElement.scrollHeight-window.innerHeight,i=n>0?Math.min(1,Math.max(0,window.scrollY/n)):0;if(t&&(t.style.transform=`scaleY(${i.toFixed(4)})`),e&&t&&t.parentElement){const r=t.parentElement.clientHeight;e.style.transform=`translate3d(0, ${(i*r).toFixed(1)}px, 0)`}};window.addEventListener("scroll",o,{passive:!0}),window.addEventListener("resize",o,{passive:!0}),o()}function zt(){document.querySelectorAll("#explore .lab-bay, #contact .patch-bay").forEach(t=>{t.style.opacity="1",t.style.visibility="visible"})}function Dt(){const t=document.getElementById("projects"),e=document.getElementById("tunnel-current"),o=Array.from(document.querySelectorAll(".filter-key")),n=Array.from(document.querySelectorAll(".tunnel-dot")),i=Array.from(document.querySelectorAll(".depth-slot")).map(s=>({el:s,index:Number(s.dataset.index||0),category:s.dataset.category||"all"}));if(!t||i.length===0)return;let r="all",a=0;const l=s=>r==="all"||s===r,c=()=>i.filter(s=>l(s.category)).map(s=>s.index),u=(s,v=!1)=>{i[s]&&(a=s,e&&(e.textContent=String(s+1).padStart(3,"0")),n.forEach(h=>{const P=Number(h.dataset.index||0)===s;h.classList.toggle("active",P),h.setAttribute("aria-pressed",String(P))}),i.forEach(h=>{const k=h.index===s;h.el.classList.toggle("is-active",k)}),v&&(G(),Oe(.28)))},T=(s,v=!1)=>{r=s,o.forEach(h=>{const k=h.dataset.filter===s;h.classList.toggle("active",k),h.setAttribute("aria-pressed",String(k))}),n.forEach(h=>{const k=h.dataset.category||"all";h.classList.toggle("is-filtered-out",!l(k))}),i.forEach(h=>{h.el.classList.toggle("is-filtered-out",!l(h.category))});const A=c();A.length>0&&!A.includes(a)&&u(A[0],!1),v&&G()};o.forEach(s=>{s.addEventListener("click",()=>{T(s.dataset.filter||"all",!0)})}),n.forEach(s=>{s.addEventListener("click",()=>{const v=Number(s.dataset.index||0);u(v,!0)})}),t.addEventListener("keydown",s=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(s.key))return;const v=c();if(v.length<=1)return;const A=v.indexOf(a),h=s.key==="ArrowRight"||s.key==="ArrowDown"?1:-1,k=v[(A+h+v.length)%v.length];s.preventDefault(),u(k,!0);const P=n.find(R=>Number(R.dataset.index)===k);P&&P.focus()}),yt(0),T("all",!1),u(0,!1)}function Nt(){const t=document.getElementById("ascii-canvas");if(!t)return;const e=t.getContext("2d");if(!e)return;const o=new Image;o.onload=()=>{const i=o.height/o.width,r=Math.floor(78*i*.62),a=document.createElement("canvas");a.width=78,a.height=r;const l=a.getContext("2d",{willReadFrequently:!0});l.drawImage(o,0,0,78,r);const c=l.getImageData(0,0,78,r).data,u=()=>{let d=0,y=0,p=0,b=0;const m=Math.max(4,Math.floor(r*.14));for(let w=0;w<m;w++)for(let L=0;L<78;L++){if(L>78*.18&&L<78*.82)continue;const j=(w*78+L)*4;d+=c[j],y+=c[j+1],p+=c[j+2],b++}return b>0?[d/b,y/b,p/b]:[148,162,174]},[T,s,v]=u(),A=560,h=A/(78*.62),k=h*.62,P=Math.ceil(r*h),R=Math.min(window.devicePixelRatio||1,2);t.width=Math.ceil(A*R),t.height=Math.ceil(P*R),e.setTransform(R,0,0,R,0,0);const U=" .:-=+*#%@",N=U.length-1,K=new Float32Array(78*r);for(let d=0;d<r;d++)for(let y=0;y<78;y++){const p=(d*78+y)*4;K[d*78+y]=(.2126*c[p]+.7152*c[p+1]+.0722*c[p+2])/255}const E=(d,y)=>{const p=Math.max(0,Math.min(77,d)),b=Math.max(0,Math.min(r-1,y));return K[b*78+p]},D={ascii:[],edge:[],gradient:[]};for(let d=0;d<r;d++){const y=d/r;for(let p=0;p<78;p++){const b=p/78,m=(d*78+p)*4,w=c[m],L=c[m+1],j=c[m+2],z=K[d*78+p],Z=Math.hypot(w-T,L-s,j-v)/255,de=(w-j)/255,re=Math.pow((b-.49)/.25,2)+Math.pow((y-.42)/.3,2),me=y>.55&&Math.pow((b-.44)/.46,2)+Math.pow((y-.94)/.44,2)<1;let se=1;if(y<.14&&(se*=y/.14),b<.04&&(se*=b/.04),b>.96&&(se*=(1-b)/.04),y>.94&&(se*=(1-y)/.06),se<.18)continue;const fe=p*k+k*.5,he=d*h+h*.5,Ye=-E(p-1,d-1)+E(p+1,d-1)-2*E(p-1,d)+2*E(p+1,d)-E(p-1,d+1)+E(p+1,d+1),_e=-E(p-1,d-1)-2*E(p,d-1)-E(p+1,d-1)+E(p-1,d+1)+2*E(p,d+1)+E(p+1,d+1),te=Math.hypot(Ye,_e),lt=z<.46&&(re<1.35||me),Ee=de>.08&&z>.2&&re<1.05,ct=Z>.22&&(re<1.2||me);if(lt||Ee||ct){const Y=Math.min(1,Math.max(0,Ee?.58+z*.42:.95-z*.95)),ne=U[Math.floor(Y*N)];if(ne!==" "){let J="#8E929B";Ee&&z>.48?J="#F2F0EA":Z>.34&&z>.56?J="#FF9F1C":z<.22?J="#5A5E68":Ee&&(J="#C5C7CE"),D.ascii.push({char:ne,color:J,alpha:Math.min(.96,se*(.45+Y*.55)),homeX:fe,homeY:he,x:fe,y:he,vx:0,vy:0})}}if(te>.22){const Y=te>.95?"█":te>.62?"#":te>.38?"+":"·",ne=te>.7?"#FF9F1C":te>.4?"#F2F0EA":"#8E929B";D.edge.push({char:Y,color:ne,alpha:Math.min(1,se*Math.min(1,te*.95)),homeX:fe,homeY:he,x:fe,y:he,vx:0,vy:0})}if(te>.16&&(re<1.5||me)){const Y=(Math.atan2(_e,Ye)*180/Math.PI+180)%180;let ne="—",J="#F2F0EA";Y>=22.5&&Y<67.5?(ne="/",J="#FF9F1C"):Y>=67.5&&Y<112.5?(ne="|",J="#C5C7CE"):Y>=112.5&&Y<157.5&&(ne="\\",J="#FF3B30"),D.gradient.push({char:ne,color:J,alpha:Math.min(.95,se*(.4+Math.min(.6,te))),homeX:fe,homeY:he,x:fe,y:he,vx:0,vy:0})}}}let H="ascii",f=D.ascii;e.font=`500 ${h.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`,e.textAlign="center",e.textBaseline="middle";const S={x:-9999,y:-9999,active:!1};let I=null;const M=()=>{e.clearRect(0,0,A,P);const d=84,y=d*d;let p=0;for(let b=0;b<f.length;b++){const m=f[b];if(S.active&&!ce&&!Fe){const z=m.x-S.x,Z=m.y-S.y,de=z*z+Z*Z;if(de<y&&de>.01){const re=Math.sqrt(de),me=(1-re/d)*2.15;m.vx+=z/re*me,m.vy+=Z/re*me}}const w=(m.homeX-m.x)*.1,L=(m.homeY-m.y)*.1;m.vx=(m.vx+w)*.78,m.vy=(m.vy+L)*.78,m.x+=m.vx,m.y+=m.vy;const j=Math.abs(m.homeX-m.x)+Math.abs(m.homeY-m.y)+Math.abs(m.vx)+Math.abs(m.vy);j>p&&(p=j),e.globalAlpha=m.alpha,e.fillStyle=m.color,e.fillText(m.char,m.x,m.y)}if(e.globalAlpha=1,S.active||p>.08)I=requestAnimationFrame(M);else{for(let b=0;b<f.length;b++){const m=f[b];m.x=m.homeX,m.y=m.homeY,m.vx=0,m.vy=0}e.clearRect(0,0,A,P);for(let b=0;b<f.length;b++){const m=f[b];e.globalAlpha=m.alpha,e.fillStyle=m.color,e.fillText(m.char,m.homeX,m.homeY)}e.globalAlpha=1,I=null}},q={ascii:"FMT // ASCII_SPRING",edge:"FMT // EDGE_MAP",gradient:"FMT // GRADIENT"},C=document.getElementById("disp-fmt"),F=Array.from(document.querySelectorAll(".disp-mode-key")),O=d=>{if(!(!D[d]||d===H)){H=d,f=D[d],F.forEach(y=>{const p=y.dataset.dispMode===d;y.classList.toggle("active",p),y.setAttribute("aria-pressed",String(p))}),C&&(C.textContent=q[d]);for(let y=0;y<f.length;y++){const p=f[y];p.x=p.homeX,p.y=p.homeY,p.vx=(Math.random()-.5)*(ce?0:1.6),p.vy=(Math.random()-.5)*(ce?0:1.6)}G(),I===null&&(I=requestAnimationFrame(M))}};F.forEach(d=>{d.addEventListener("click",()=>O(d.dataset.dispMode))});const V=()=>{I===null&&(I=requestAnimationFrame(M))};if(M(),!ce&&!Fe){const d=y=>{const p=t.getBoundingClientRect();p.width<=0||p.height<=0||(S.x=(y.clientX-p.left)/p.width*A,S.y=(y.clientY-p.top)/p.height*P,S.active=!0,V())};t.addEventListener("pointermove",d,{passive:!0}),t.addEventListener("pointerenter",d,{passive:!0}),t.addEventListener("pointerleave",()=>{S.active=!1,S.x=-9999,S.y=-9999,V()},{passive:!0})}},o.onerror=()=>console.error("Failed to load ascii-portrait.webp"),o.src="/ascii-portrait.webp"}document.addEventListener("DOMContentLoaded",()=>{requestAnimationFrame(()=>Et()),Rt(),It(),Vt(),Wt(),Gt(),qt(),jt(),zt(),Dt(),Nt(),document.addEventListener("click",t=>{const e=document.getElementById("sidebar");!e||!e.classList.contains("open")||t.target.closest("#menu-toggle")||e.contains(t.target)||He(!1)}),document.addEventListener("keydown",t=>{if(t.key!=="Escape")return;const e=document.getElementById("sidebar");e&&e.classList.contains("open")&&He(!1);const o=document.getElementById("game-modal");o&&o.style.display==="block"&&window.closeGame()})});
