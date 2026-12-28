import"./adaptive-fps-b15lSVGD.js";import{g as le,S as Ne,W as Qe,o as et,a as tt,P as nt,h as ot,p as je,q as it,c as at,j as rt,V as we,B as Ee,e as Z,l as ue,m as Me,C as Q,A as Ae}from"./ScrollTrigger-1GpQqcU2.js";le.registerPlugin(Ne);let be=0,Ce=0,pe=0,Fe=!1,re=0,Se=!1,ke=null;const Xe=1.5;function ze(t){const e=Number.isFinite(t)?t:0,n=Math.min(Math.abs(e)*.022,1.5);be=Math.max(be,n)}function st(){Fe=!0,pe=Xe}function lt(t){return new Me({transparent:!0,depthWrite:!1,blending:Ae,uniforms:{uTime:{value:0},uPixelRatio:{value:t},uMouse:{value:new we(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uPorcelain:{value:new Q(15659766)},uMint:{value:new Q(61621)},uPulseCrimson:{value:new Q(16723555)}},vertexShader:`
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
      uniform vec3 uPorcelain;
      uniform vec3 uMint;
      uniform vec3 uPulseCrimson;
      uniform float uWarp;

      varying float vAlpha;
      varying float vType;
      varying float vPulse;
      varying float vDepth;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        // Crisp pinpoint core with minimal restrained halo (no loud neon bloom)
        float core = smoothstep(0.16, 0.0, d);
        float halo = smoothstep(0.46, 0.06, d) * 0.26;
        float glow = core + halo;

        // Majority porcelain white; secondary surgical mint-teal #00F0B5
        vec3 baseCol = mix(uPorcelain, uMint, smoothstep(0.52, 0.88, vType) * 0.88);
        // Subtle distance coolness
        baseCol = mix(baseCol, uPorcelain * 0.72, smoothstep(0.45, 1.0, vDepth) * 0.45);

        // Rare #FF2E63 action-potential pulse only on top-tier nodes or during spike
        float isActionNode = step(0.935, vType);
        vec3 pulseCol = mix(uMint, uPulseCrimson, isActionNode);
        vec3 col = mix(baseCol, pulseCol, vPulse * (0.45 + isActionNode * 0.5) + uWarp * 0.08 * isActionNode);

        // Subtle crisp center highlight
        col += vec3(0.96, 0.98, 1.0) * core * 0.22;

        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `})}function ct(){return new Me({transparent:!0,depthWrite:!1,blending:Ae,uniforms:{uTime:{value:0},uMouse:{value:new we(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uPorcelain:{value:new Q(13161182)},uMint:{value:new Q(61621)},uPulseCrimson:{value:new Q(16723555)}},vertexShader:`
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
      uniform vec3 uPorcelain;
      uniform vec3 uMint;
      uniform vec3 uPulseCrimson;

      varying float vSide;
      varying float vPhase;
      varying float vSpeed;
      varying float vEdgeType;
      varying float vFade;

      void main() {
        float motion = 1.0 - uReducedMotion;

        // Delicate travelling action-potential pulse along ultra-thin link
        float pulsePos = fract(uTime * (0.17 + vSpeed * 0.09 + uWarp * 0.42) * motion + vPhase);
        float pulse = exp(-pow((vSide - pulsePos) * 10.0, 2.0));

        vec3 baseCol = mix(uPorcelain, uMint, 0.26);
        // Only rare edges (> 0.91) carry #FF2E63 action-potential pulses
        vec3 pulseCol = vEdgeType > 0.91 ? uPulseCrimson : uMint;
        vec3 col = mix(baseCol, pulseCol, pulse * 0.88);

        float baseAlpha = 0.045 + uWarp * 0.032;
        float alpha = (baseAlpha + pulse * (0.19 + uWarp * 0.22)) * vFade;

        gl_FragColor = vec4(col, alpha);
      }
    `})}function ut(){return new Me({transparent:!0,depthWrite:!1,blending:Ae,uniforms:{uTime:{value:0},uVelocity:{value:0},uWarp:{value:0},uReducedMotion:{value:0},uPorcelain:{value:new Q(14477040)},uMint:{value:new Q(61621)},uPulseCrimson:{value:new Q(16723555)}},vertexShader:`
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
      uniform vec3 uPorcelain;
      uniform vec3 uMint;
      uniform vec3 uPulseCrimson;
      uniform float uWarp;

      varying float vEnd;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vec3 col = vSeed > 0.94 ? uPulseCrimson : (vSeed > 0.62 ? uMint : uPorcelain);
        col = mix(col, uPorcelain, (1.0 - vEnd) * 0.35 * (0.4 + uWarp * 0.5));
        float tail = 1.0 - vEnd;
        gl_FragColor = vec4(col, vAlpha * tail);
      }
    `})}function dt(){return new Me({transparent:!0,depthWrite:!1,blending:Ae,uniforms:{uTime:{value:0},uWarp:{value:0}},vertexShader:`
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
        // Whisper-quiet atmospheric depth glow behind constellation (no loud neon wash)
        float glow = smoothstep(0.62, 0.0, d) * 0.048 * breath;
        vec3 base = vec3(0.0, 0.52, 0.42);
        vec3 warpTint = vec3(0.05, 0.7, 0.56);
        vec3 col = mix(base, warpTint, uWarp * 0.45);
        gl_FragColor = vec4(col, glow + glow * uWarp * 0.65);
      }
    `})}function pt(t){const e=t?220:540,n=t?360:1080,o=t?38:34,i=new Float32Array(e*3),s=new Float32Array(e),a=new Float32Array(e),p=new Float32Array(e),u=new Float32Array(e);for(let m=0;m<e;m++){const g=Math.random()*Math.PI*2,f=16+Math.pow(Math.random(),.74)*(t?86:118),l=Math.cos(g)*f*1.25,d=Math.sin(g)*f*.72,r=(Math.random()-.5)*320-80;i[m*3]=l,i[m*3+1]=d,i[m*3+2]=r;const v=Math.random();s[m]=v>.94?3.8+Math.random()*1.9:1.5+Math.random()*1.8,a[m]=Math.random(),p[m]=.48+Math.random()*.82,u[m]=Math.random()}const c=new Ee;c.setAttribute("position",new Z(i,3)),c.setAttribute("aSize",new Z(s,1)),c.setAttribute("aPhase",new Z(a,1)),c.setAttribute("aSpeed",new Z(p,1)),c.setAttribute("aType",new Z(u,1));const E=[],A=[],L=[],S=[],P=[],q=o*o;let w=0;for(let m=0;m<e&&w<n;m++){const g=i[m*3],f=i[m*3+1],l=i[m*3+2];let d=0;for(let r=m+1;r<e&&w<n&&d<3;r++){const v=i[r*3],C=i[r*3+1],x=i[r*3+2],M=g-v,H=f-C,D=l-x;if(M*M+H*H+D*D<q){E.push(g,f,l,v,C,x),A.push(a[m],a[r]),L.push(p[m],p[r]),S.push(0,1);const X=u[m]>.935||u[r]>.935?.96:Math.random()*.8;P.push(X,X),d++,w++}}}const F=new Ee;F.setAttribute("position",new ue(E,3)),F.setAttribute("aPhase",new ue(A,1)),F.setAttribute("aSpeed",new ue(L,1)),F.setAttribute("aSide",new ue(S,1)),F.setAttribute("aEdgeType",new ue(P,1));const j=t?70:170,R=new Float32Array(j*6),k=new Float32Array(j*2),T=new Float32Array(j*2),I=new Float32Array(j*2);for(let m=0;m<j;m++){const g=Math.random()*Math.PI*2,f=18+Math.random()*115,l=Math.cos(g)*f*1.25,d=Math.sin(g)*f*.78,r=(Math.random()-.5)*360-60,v=.45+Math.random()*1.05,C=Math.random(),x=m*6;R[x]=l,R[x+1]=d,R[x+2]=r,R[x+3]=l,R[x+4]=d,R[x+5]=r;const M=m*2;k[M]=0,k[M+1]=1,T[M]=v,T[M+1]=v,I[M]=C,I[M+1]=C}const z=new Ee;return z.setAttribute("position",new Z(R,3)),z.setAttribute("aEnd",new Z(k,1)),z.setAttribute("aSpeed",new Z(T,1)),z.setAttribute("aSeed",new Z(I,1)),{nodeGeometry:c,synapseGeometry:F,streakGeometry:z}}function mt(){var N,X;if(Se)return ke;const t=document.getElementById("webgl-container");if(!t)return null;const e=window.innerWidth<768,n=(N=window.matchMedia)==null?void 0:N.call(window,"(prefers-reduced-motion: reduce)");let o=n?n.matches:!1;const i=Math.min(window.devicePixelRatio||1,1.5);let s;try{s=new Qe({antialias:!1,alpha:!0,powerPreference:e?"low-power":"high-performance",stencil:!1})}catch{return null}Se=!0,s.outputColorSpace=et,s.setClearColor(329482,1),s.setPixelRatio(i),s.setSize(window.innerWidth,window.innerHeight),t.innerHTML="",t.appendChild(s.domElement);const a=new tt,p=e?64:60,u=new nt(p,window.innerWidth/window.innerHeight,.5,600);u.position.set(0,6,78);const{nodeGeometry:c,synapseGeometry:E,streakGeometry:A}=pt(e),L=lt(i),S=ct(),P=ut(),q=dt(),w=new ot(c,L),F=new je(E,S),j=new je(A,P),R=new it(460,280),k=new at(R,q);k.position.set(0,0,-210);const T=new rt;T.add(F),T.add(w),a.add(k),a.add(T),a.add(j);const I=()=>{const b=o?1:0;L.uniforms.uReducedMotion.value=b,S.uniforms.uReducedMotion.value=b,P.uniforms.uReducedMotion.value=b};I();const z=new we(0,0),m=new we(0,0),g=b=>{o||(z.x=b.clientX/window.innerWidth*2-1,z.y=-(b.clientY/window.innerHeight*2-1))};window.addEventListener("pointermove",g,{passive:!0});const f=()=>{const b=Math.min(window.devicePixelRatio||1,1.5);u.aspect=window.innerWidth/window.innerHeight,u.updateProjectionMatrix(),s.setPixelRatio(b),s.setSize(window.innerWidth,window.innerHeight),L.uniforms.uPixelRatio.value=b};window.addEventListener("resize",f,{passive:!0});let l=null,d=document.hidden,r=performance.now(),v=0;const C=b=>{if(o||(v+=b),m.lerp(z,Math.min(1,b*4.2)),Ce+=(be-Ce)*Math.min(1,b*6.5),be*=Math.pow(.08,b),Fe){pe-=b,pe<=0&&(Fe=!1,pe=0);const ae=1-pe/Xe,ye=ae<.16?ae/.16:Math.pow(Math.max(0,1-(ae-.16)/.84),2.1);re+=(ye-re)*Math.min(1,b*14)}else re*=Math.pow(.04,b),re<.001&&(re=0);const W=o?0:re,oe=o?0:Ce,K=p+oe*8.5+W*16.5;Math.abs(u.fov-K)>.04&&(u.fov+=(K-u.fov)*Math.min(1,b*7),u.updateProjectionMatrix()),o||(T.rotation.y=Math.sin(v*.08)*.075+m.x*.055,T.rotation.x=Math.cos(v*.065)*.038-m.y*.038,T.rotation.z=Math.sin(v*.045)*.02+W*.05),L.uniforms.uTime.value=v,L.uniforms.uMouse.value.copy(m),L.uniforms.uWarp.value=W,S.uniforms.uTime.value=v,S.uniforms.uMouse.value.copy(m),S.uniforms.uWarp.value=W,P.uniforms.uTime.value=v,P.uniforms.uVelocity.value=oe,P.uniforms.uWarp.value=W,q.uniforms.uTime.value=v,q.uniforms.uWarp.value=W,s.render(a,u)};function x(b){if(d){l=null;return}const W=Math.min(.05,Math.max(.001,(b-r)*.001));r=b,C(W),o?l=null:l=requestAnimationFrame(x)}const M=()=>{d=document.hidden,!d&&!o&&l===null&&(r=performance.now(),l=requestAnimationFrame(x))};document.addEventListener("visibilitychange",M);const H=b=>{o=b.matches,I(),o&&l!==null?(cancelAnimationFrame(l),l=null,C(0)):!o&&!d&&l===null&&(r=performance.now(),l=requestAnimationFrame(x))};(X=n==null?void 0:n.addEventListener)==null||X.call(n,"change",H);const D=[];return o||(document.getElementById("projects")&&D.push(le.to(u.position,{scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:1},z:-95,y:2,ease:"none"})),document.getElementById("explore")&&D.push(le.to(u.position,{scrollTrigger:{trigger:"#explore",start:"top bottom",end:"bottom top",scrub:1},x:6,z:-24,ease:"power2.inOut"}))),C(.016),!o&&!d&&(r=performance.now(),l=requestAnimationFrame(x)),ke=()=>{var b;l!==null&&(cancelAnimationFrame(l),l=null),window.removeEventListener("pointermove",g),window.removeEventListener("resize",f),document.removeEventListener("visibilitychange",M),(b=n==null?void 0:n.removeEventListener)==null||b.call(n,"change",H),D.forEach(W=>{var oe;(oe=W.scrollTrigger)==null||oe.kill(),W.kill()}),c.dispose(),E.dispose(),A.dispose(),R.dispose(),L.dispose(),S.dispose(),P.dispose(),q.dispose(),s.dispose(),Se=!1},ke}let de=null,te=!1,Le=null;function Te(){if(typeof window>"u")return null;const t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!de)try{de=new t}catch{return null}return de.state==="suspended"&&de.resume().catch(()=>{}),de}function ft(t){if(Le)return Le;const e=t.sampleRate,n=Math.floor(e*.9),o=t.createBuffer(1,n,e),i=o.getChannelData(0);for(let s=0;s<n;s++)i[s]=Math.random()*2-1;return Le=o,o}function Oe(){return te}function Be(){return te=!te,te&&(Te(),G()),te}function xe(){if(!te)return;const t=Te();if(t)try{const e=t.currentTime,n=t.createOscillator(),o=t.createBiquadFilter(),i=t.createGain();n.type="sine",n.frequency.setValueAtTime(1920,e),n.frequency.exponentialRampToValueAtTime(2480,e+.02),o.type="highpass",o.frequency.setValueAtTime(1200,e),i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.011,e+.003),i.gain.exponentialRampToValueAtTime(1e-4,e+.032),n.connect(o),o.connect(i),i.connect(t.destination),n.start(e),n.stop(e+.038)}catch{}}function G(){if(!te)return;const t=Te();if(t)try{const e=t.currentTime,n=t.createOscillator(),o=t.createBiquadFilter(),i=t.createGain();n.type="triangle",n.frequency.setValueAtTime(520,e),n.frequency.exponentialRampToValueAtTime(340,e+.036),o.type="lowpass",o.frequency.setValueAtTime(1600,e),o.frequency.exponentialRampToValueAtTime(620,e+.04),i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.032,e+.0035),i.gain.exponentialRampToValueAtTime(1e-4,e+.048),n.connect(o),o.connect(i),i.connect(t.destination);const s=t.createOscillator(),a=t.createGain();s.type="sine",s.frequency.setValueAtTime(1180,e),s.frequency.exponentialRampToValueAtTime(1320,e+.09),a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(.014,e+.008),a.gain.exponentialRampToValueAtTime(1e-4,e+.145),s.connect(a),a.connect(t.destination),n.start(e),s.start(e),n.stop(e+.055),s.stop(e+.155)}catch{}}function We(t=1){if(!te)return;const e=Te();if(e)try{const n=Math.max(.2,Math.min(2,Number(t)||1)),o=e.currentTime,i=.58+n*.16,s=e.createBufferSource();s.buffer=ft(e);const a=e.createBiquadFilter();a.type="bandpass",a.Q.setValueAtTime(2.6,o),a.frequency.setValueAtTime(240,o),a.frequency.exponentialRampToValueAtTime(1150*n,o+i*.36),a.frequency.exponentialRampToValueAtTime(200,o+i);const p=e.createGain(),u=Math.min(.042,.02*n);p.gain.setValueAtTime(1e-4,o),p.gain.linearRampToValueAtTime(u,o+i*.24),p.gain.exponentialRampToValueAtTime(1e-4,o+i);const c=e.createOscillator(),E=e.createGain();c.type="sine",c.frequency.setValueAtTime(110,o),c.frequency.exponentialRampToValueAtTime(195+n*32,o+i*.38),c.frequency.exponentialRampToValueAtTime(72,o+i),E.gain.setValueAtTime(1e-4,o),E.gain.linearRampToValueAtTime(u*.45,o+i*.22),E.gain.exponentialRampToValueAtTime(1e-4,o+i),s.connect(a),a.connect(p),p.connect(e.destination),c.connect(E),E.connect(e.destination),s.start(o),s.stop(o+i+.02),c.start(o),c.stop(o+i+.02)}catch{}}const se="tanishmittal2212@gmail.com",ht="https://github.com/tanish-ml",B={search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',nav:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',up:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',repo:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',warp:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/></svg>',audio:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',github:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',command:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 17 5-5-5-5"/><path d="M12 17h5"/></svg>'};let V=null,$=null,y=null,_=null,O=null,Pe=null,ie=!1,Re=!1,me=null,he={onWarp:null,onToggleSFX:null},Ye=[],Y=[],J=0;function h(t,e,n){const o=document.createElement(t);return e&&(o.className=e),n!==void 0&&(o.textContent=n),o}function ne(t,e=!1){O&&(Pe&&clearTimeout(Pe),O.textContent=t,O.classList.toggle("is-visible",!!t),O.classList.toggle("is-error",!!e),t&&(Pe=setTimeout(()=>{O==null||O.classList.remove("is-visible")},3200)))}async function $e(){let t=!1;try{navigator.clipboard&&window.isSecureContext&&(await navigator.clipboard.writeText(se),t=!0)}catch{t=!1}if(!t)try{const e=document.createElement("textarea");e.value=se,e.setAttribute("readonly",""),e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),t=document.execCommand("copy"),document.body.removeChild(e)}catch{t=!1}return ne(t?`Copied ${se}`:`Email: ${se}`,!t),t}function Ge(t){const e=document.querySelector(t);ee(),e?e.scrollIntoView({behavior:"smooth",block:"start"}):window.location.hash=t}function gt(){ee(),window.scrollTo({top:0,behavior:"smooth"})}function _e(){typeof he.onWarp=="function"&&he.onWarp(),We(1.3),ne("Hyperspace warp burst triggered"),setTimeout(()=>ee(),240)}function Ue(){const t=typeof he.onToggleSFX=="function"?!!he.onToggleSFX():Be();ne(t?"Ambient SFX enabled":"Ambient SFX muted"),ge((y==null?void 0:y.value)||"")}function vt(){return[{id:"nav-projects",group:"Navigation",title:"Go to Projects",meta:"Selected engineering & ML systems",keywords:"projects work repos portfolio section",shortcuts:["G","P"],icon:B.nav,action:()=>Ge("#projects")},{id:"nav-explore",group:"Navigation",title:"Go to Explore",meta:"Interactive lab modules & vault",keywords:"explore lab modules vault section",shortcuts:["G","E"],icon:B.nav,action:()=>Ge("#explore")},{id:"nav-skill-tree",group:"Navigation",title:"Open Skill Tree",meta:"D3 interactive capability graph",keywords:"skill tree d3 graph capabilities goto skill-tree",shortcuts:["G","S"],icon:B.nav,href:"skill-tree.html",external:!1},{id:"nav-dl",group:"Navigation",title:"Open Deep Learning",meta:"Architecture scrollytelling",keywords:"deep learning dl architecture neural networks goto dl",shortcuts:["G","D"],icon:B.nav,href:"deep-learning-architecture.html",external:!1},{id:"nav-fl",group:"Navigation",title:"Open Federated Edge AI",meta:"Distributed edge intelligence",keywords:"federated edge ai fl privacy distributed goto fl",shortcuts:["G","F"],icon:B.nav,href:"federated-learning.html",external:!1},{id:"nav-top",group:"Navigation",title:"Back to Top",meta:"Return to overview",keywords:"top home hero start scroll up",shortcuts:["G","T"],icon:B.up,action:()=>gt()},{id:"proj-fastresunet",group:"Projects",title:"FastResUNet",meta:"ResViT-Tiny · Lightweight hybrid segmentation",keywords:"resvit fastresunet segmentation pascal voc computer vision",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/ResViT-Tiny",external:!0},{id:"proj-documind",group:"Projects",title:"DocuMind",meta:"Local RAG analyst · LangChain + ChromaDB",keywords:"documind rag langchain chromadb chatbot llm nlp",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/DocuMind",external:!0},{id:"proj-tubeintel",group:"Projects",title:"TubeIntel",meta:"Multi-video AI researcher · Streamlit + OpenAI",keywords:"tubeintel youtube summarizer streamlit openai nlp",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/TubeIntel",external:!0},{id:"proj-quantum",group:"Projects",title:"Quantum Circuit Extractor",meta:"quantum-circuit-extraction · Literature dataset pipeline",keywords:"quantum circuit extraction dataset literature pipeline",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/quantum-circuit-extraction",external:!0},{id:"proj-edge-ml",group:"Projects",title:"Edge ML Regression",meta:"edge-device-ml-regression · Compact edge models",keywords:"edge device ml regression rule based quantization iot",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/edge-device-ml-regression",external:!0},{id:"proj-ble",group:"Projects",title:"BLE Localization",meta:"Cross-Device-BLE-Localization-System · Spatial positioning",keywords:"ble bluetooth localization cross device indoor positioning",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",external:!0},{id:"proj-netmamba",group:"Projects",title:"Netmamba+ XAI",meta:"netmambaplus_xai · Explainability & interpretability",keywords:"netmamba netmambaplus xai explainable interpretability",shortcuts:["↵"],icon:B.repo,href:"https://github.com/tanish-ml/netmambaplus_xai",external:!0},{id:"act-email",group:"Actions",title:`Copy Email (${se})`,meta:"Copy direct contact address to clipboard",keywords:"copy email mail contact address tanish",shortcuts:["C"],icon:B.copy,action:()=>$e()},{id:"act-warp",group:"Actions",title:"Trigger Hyperspace Warp",meta:"Accelerate WebGL telemetry field",keywords:"warp hyperspace burst webgl speed",shortcuts:["W"],icon:B.warp,action:()=>_e()},{id:"act-sfx",group:"Actions",title:"Toggle Ambient SFX",meta:()=>Oe()?"Currently enabled":"Currently muted",keywords:"sfx sound audio mute toggle ambient",shortcuts:["M"],icon:B.audio,action:()=>Ue()},{id:"act-github",group:"Actions",title:"Open GitHub",meta:"github.com/tanish-ml",keywords:"github profile code repositories open",shortcuts:["G","H"],icon:B.github,href:ht,external:!0}]}function Ke(t){const e=t.trim().toLowerCase().replace(/\s+/g," ");return e?e==="help"||e==="?"?{title:"Run: help",meta:"Available: help, ls projects, warp, sfx, copy email, whoami, exit",run:()=>{ne("Commands: help · ls projects · warp · sfx · copy email · whoami · exit")}}:e==="ls projects"||e==="ls"||e==="projects"?{title:"Run: ls projects",meta:"Show all 7 GitHub repositories",run:()=>{y&&(y.value=""),ge("projects"),ne("Showing 7 GitHub repositories")}}:e==="warp"?{title:"Run: warp",meta:"Trigger WebGL hyperspace burst",run:()=>_e()}:e==="sfx"||e==="audio"||e==="mute"?{title:"Run: sfx",meta:Oe()?"Mute ambient SFX":"Enable ambient SFX",run:()=>Ue()}:e==="copy email"||e==="email"||e==="contact"?{title:"Run: copy email",meta:`Copy ${se}`,run:()=>$e()}:e==="whoami"||e==="about"?{title:"Run: whoami",meta:"Tanish Mittal — Machine Learning Engineer",run:()=>{ne("Tanish Mittal · ML Engineer (Edge AI, Computer Vision, RAG & XAI)")}}:e==="exit"||e==="quit"||e==="close"?{title:"Run: exit",meta:"Close command palette",run:()=>ee()}:null:null}function He(t=[]){const e=h("span","cp-shortcuts");return t.forEach(n=>{e.appendChild(h("kbd","cp-kbd",n))}),e}function fe(t){if(Y.length===0){J=-1;return}const e=Y.length;J=(t%e+e)%e,Y.forEach((n,o)=>{const i=o===J;n.el.classList.toggle("is-active",i),n.el.setAttribute("aria-selected",i?"true":"false"),i&&(n.el.scrollIntoView({block:"nearest"}),y&&y.setAttribute("aria-activedescendant",n.el.id))})}function yt(t){var e;if(t){if(G(),t.el.tagName==="A"){t.el.click();return}(e=t.run)==null||e.call(t)}}function ge(t=""){if(!_)return;_.innerHTML="",Y=[];const e=t.trim().toLowerCase().replace(/\s+/g," "),n=Ke(e);if(n){const a=h("div","cp-group");a.setAttribute("role","group"),a.appendChild(h("div","cp-group-label","Command"));const p=h("button","cp-item cp-item-command");p.type="button",p.id="cp-opt-typed-cmd",p.setAttribute("role","option");const u=h("div","cp-item-left"),c=h("span","cp-item-icon");c.innerHTML=B.command;const E=h("div","cp-item-text");E.append(h("span","cp-item-title",n.title),h("span","cp-item-meta",n.meta)),u.append(c,E),p.append(u,He(["↵"]));const A=Y.length;p.addEventListener("mouseenter",()=>{xe(),fe(A)}),p.addEventListener("click",()=>{G(),n.run()}),a.appendChild(p),_.appendChild(a),Y.push({el:p,run:n.run})}const o=e?e.split(" ").filter(Boolean):[],i=Ye.filter(a=>{if(o.length===0)return!0;const p=typeof a.meta=="function"?a.meta():a.meta,u=`${a.group} ${a.title} ${p} ${a.keywords}`.toLowerCase();return o.every(c=>u.includes(c))});if(["Navigation","Projects","Actions"].forEach(a=>{const p=i.filter(c=>c.group===a);if(p.length===0)return;const u=h("div","cp-group");u.setAttribute("role","group"),u.setAttribute("aria-label",a),u.appendChild(h("div","cp-group-label",a)),p.forEach(c=>{const E=!!c.href,A=h(E?"a":"button","cp-item");A.id=`cp-opt-${c.id}`,A.setAttribute("role","option"),E?(A.href=c.href,c.external&&(A.target="_blank",A.rel="noopener noreferrer")):A.type="button";const L=h("div","cp-item-left"),S=h("span","cp-item-icon");S.innerHTML=c.icon;const P=h("div","cp-item-text"),q=typeof c.meta=="function"?c.meta():c.meta;P.append(h("span","cp-item-title",c.title),h("span","cp-item-meta",q)),L.append(S,P),A.append(L,He(c.shortcuts));const w=Y.length;A.addEventListener("mouseenter",()=>{xe(),fe(w)}),E?A.addEventListener("click",()=>{G(),c.external?ne(`Opened ${c.title}`):ee()}):A.addEventListener("click",()=>{var F;G(),(F=c.action)==null||F.call(c)}),u.appendChild(A),Y.push({el:A,run:c.action})}),_.appendChild(u)}),Y.length===0){const a=h("div","cp-empty");a.append(h("div","cp-empty-title",`No matches for "${t.trim()}"`),h("div","cp-empty-sub","Try searching projects, navigation, or commands like help, warp, sfx, or copy email.")),_.appendChild(a),J=-1,y==null||y.removeAttribute("aria-activedescendant");return}fe(0)}function wt(){return $?Array.from($.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(t=>t.offsetParent!==null):[]}function bt(t){if((t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"){t.preventDefault(),ie?ee():Je();return}if(ie){if(t.key==="Escape"){t.preventDefault(),ee();return}if(t.key==="Tab"){const e=wt();if(e.length===0)return;const n=e[0],o=e[e.length-1];t.shiftKey?(document.activeElement===n||!$.contains(document.activeElement))&&(t.preventDefault(),o.focus()):(document.activeElement===o||!$.contains(document.activeElement))&&(t.preventDefault(),n.focus())}}}function xt(){Ye=vt(),V=h("div","cp-overlay"),V.id="terminal-cli-overlay",V.hidden=!0,V.setAttribute("aria-hidden","true"),$=h("div","cp-dialog"),$.setAttribute("role","dialog"),$.setAttribute("aria-modal","true"),$.setAttribute("aria-label","Command Palette");const t=h("div","cp-search-wrap"),e=h("span","cp-search-icon");e.innerHTML=B.search,y=h("input","cp-input"),y.id="tcli-input",y.type="text",y.autocomplete="off",y.spellcheck=!1,y.placeholder="Search commands, projects, pages...",y.setAttribute("role","combobox"),y.setAttribute("aria-expanded","true"),y.setAttribute("aria-controls","cp-listbox"),y.setAttribute("aria-autocomplete","list");const n=h("button","cp-esc-btn","ESC");n.type="button",n.setAttribute("aria-label","Close command palette"),n.addEventListener("mouseenter",()=>xe()),n.addEventListener("click",()=>{G(),ee()}),t.append(e,y,n),_=h("div","cp-list"),_.id="cp-listbox",_.setAttribute("role","listbox"),_.setAttribute("aria-label","Commands");const o=h("div","cp-footer"),i=h("div","cp-footer-hints"),s=(a,p)=>{const u=h("span","cp-footer-hint");return a.forEach(c=>u.appendChild(h("kbd","cp-kbd cp-kbd-sm",c))),u.appendChild(h("span","",p)),u};i.append(s(["↑","↓"],"Navigate"),s(["↵"],"Select"),s(["ESC"],"Close")),O=h("div","cp-status"),O.setAttribute("role","status"),O.setAttribute("aria-live","polite"),o.append(i,O),y.addEventListener("input",()=>{ge(y.value)}),y.addEventListener("keydown",a=>{if(a.key==="ArrowDown")a.preventDefault(),fe(J+1);else if(a.key==="ArrowUp")a.preventDefault(),fe(J-1);else if(a.key==="Enter")if(a.preventDefault(),J>=0&&Y[J])yt(Y[J]);else{const p=Ke(y.value);p&&(G(),p.run())}}),$.append(t,_,o),V.appendChild($),V.addEventListener("mousedown",a=>{a.target===V&&ee()}),document.body.appendChild(V),ge("")}function Ze({onWarp:t,onToggleSFX:e}={}){he={onWarp:t||null,onToggleSFX:e||null},!Re&&(Re=!0,xt(),document.addEventListener("keydown",bt))}function Je(){Re||Ze(),!(!V||ie)&&(me=document.activeElement instanceof HTMLElement?document.activeElement:null,ie=!0,V.hidden=!1,V.setAttribute("aria-hidden","false"),y&&(y.value=""),ge(""),ne(""),requestAnimationFrame(()=>{V.classList.add("is-open"),y==null||y.focus({preventScroll:!0})}),G())}function ee(){var n,o;if(!V||!ie)return;ie=!1,V.classList.remove("is-open"),V.setAttribute("aria-hidden","true");const t=()=>{!ie&&V&&(V.hidden=!0)};((o=(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)"))==null?void 0:o.matches)?t():setTimeout(t,180),me&&typeof me.focus=="function"&&me.focus({preventScroll:!0}),me=null}le.registerPlugin(Ne);const U=window.matchMedia("(prefers-reduced-motion: reduce)").matches,ve=window.matchMedia("(hover: none) and (pointer: coarse)").matches;function Ie(t){const e=document.getElementById("sidebar"),n=document.getElementById("menu-toggle");e&&(e.classList.toggle("open",t),e.setAttribute("aria-hidden",String(!t)),e.toggleAttribute("inert",!t),n&&n.setAttribute("aria-expanded",String(t)))}window.toggleMenu=function(){const t=document.getElementById("sidebar");t&&Ie(!t.classList.contains("open"))};window.openGame=function(t){const e=document.getElementById("game-frame"),n=document.getElementById("game-modal");!e||!n||(e.src=t,n.style.display="block",document.body.style.overflow="hidden",document.body.classList.add("modal-active"))};window.closeGame=function(){const t=document.getElementById("game-frame"),e=document.getElementById("game-modal");!t||!e||(e.style.display="none",t.src="",document.body.style.overflow="",document.body.classList.remove("modal-active"))};function De(t){const e=document.getElementById("sfx-toggle");if(!e)return;const n=!!t;e.setAttribute("aria-pressed",String(n)),e.title=n?"Sound effects: On":"Sound effects: Off"}function Mt(){const t=document.getElementById("terminal-toggle"),e=document.getElementById("hero-cmd-btn"),n=document.getElementById("sfx-toggle"),o=()=>{G(),Je()};t&&t.addEventListener("click",o),e&&e.addEventListener("click",o),n&&n.addEventListener("click",()=>{const i=Be();De(i),i&&G()}),document.querySelectorAll(".interactive").forEach(i=>{i.addEventListener("pointerenter",()=>{ve||xe()}),i.addEventListener("click",()=>{i.id==="sfx-toggle"||i.id==="terminal-toggle"||i.id==="hero-cmd-btn"||G()})}),Ze({onWarp:()=>{st(),We(1)},onToggleSFX:()=>{const i=Be();De(i),i&&G()}})}function At(){const t=document.getElementById("copy-email-btn"),e=document.getElementById("copy-email-badge");if(!t||!e)return;const n=e.innerHTML;let o=null;const i=s=>{const a=document.createElement("textarea");a.value=s,a.setAttribute("readonly",""),a.style.position="fixed",a.style.opacity="0",document.body.appendChild(a),a.select();try{document.execCommand("copy")}catch{}document.body.removeChild(a)};t.addEventListener("click",async()=>{const s=t.dataset.email||"tanishmittal2212@gmail.com";try{navigator.clipboard&&navigator.clipboard.writeText?await navigator.clipboard.writeText(s):i(s)}catch{i(s)}t.classList.add("is-copied"),e.textContent="Copied ✓",clearTimeout(o),o=setTimeout(()=>{t.classList.remove("is-copied"),e.innerHTML=n},2e3)})}function Tt(){let t=!1,e=null;const n=o=>{if(!o)return!1;const i=o.tagName;return i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||o.isContentEditable};document.addEventListener("keydown",o=>{if(o.metaKey||o.ctrlKey||o.altKey||n(o.target))return;const i=o.key.toLowerCase();if(i==="g"){t=!0,clearTimeout(e),e=setTimeout(()=>{t=!1},900);return}if(!t)return;t=!1,clearTimeout(e);const s={p:()=>{var a;(a=document.getElementById("projects"))==null||a.scrollIntoView({behavior:U?"auto":"smooth"})},e:()=>{var a;(a=document.getElementById("explore"))==null||a.scrollIntoView({behavior:U?"auto":"smooth"})},s:()=>{window.location.href="skill-tree.html"},d:()=>{window.location.href="deep-learning-architecture.html"},f:()=>{window.location.href="federated-learning.html"},t:()=>{window.scrollTo({top:0,behavior:U?"auto":"smooth"})}};s[i]&&(o.preventDefault(),G(),s[i]())})}function Et(){document.body.addEventListener("click",t=>{const e=t.target.closest("a");if(e&&e.hostname===window.location.hostname&&e.target!=="_blank"&&e.href.includes(".html")){if(e.hash&&e.pathname===window.location.pathname)return;t.preventDefault(),document.body.classList.add("page-leaving"),setTimeout(()=>{window.location.href=e.href},260)}})}function Ct(){if(U||ve)return;const t=document.getElementById("cyber-cursor");if(!t)return;t.style.display="block";let e=-100,n=-100,o=-100,i=-100;window.addEventListener("mousemove",a=>{e=a.clientX,n=a.clientY;const p=!!a.target.closest(".interactive, a, button, [role='button']");t.classList.toggle("is-hover",p)},{passive:!0}),window.addEventListener("mousedown",()=>t.classList.add("is-down"),{passive:!0}),window.addEventListener("mouseup",()=>t.classList.remove("is-down"),{passive:!0});const s=()=>{o+=(e-o)*.24,i+=(n-i)*.24,t.style.transform=`translate3d(${o.toFixed(1)}px, ${i.toFixed(1)}px, 0)`,requestAnimationFrame(s)};requestAnimationFrame(s)}function St(){if(U||ve)return;const t=document.getElementById("hero-cta");t&&(t.addEventListener("mousemove",e=>{const n=t.getBoundingClientRect(),o=e.clientX-(n.left+n.width/2),i=e.clientY-(n.top+n.height/2),s=Math.max(-7,Math.min(7,o*.14)),a=Math.max(-5,Math.min(5,i*.16));t.style.transform=`translate3d(${s.toFixed(1)}px, ${a.toFixed(1)}px, 0)`}),t.addEventListener("mouseleave",()=>{t.style.transform="translate3d(0px, 0px, 0px)"}))}function kt(){const t=document.getElementById("circuit-spine-fill"),e=document.getElementById("circuit-spine-node"),n=()=>{const o=document.documentElement.scrollHeight-window.innerHeight,i=o>0?Math.min(1,Math.max(0,window.scrollY/o)):0;if(t&&(t.style.transform=`scaleY(${i.toFixed(4)})`),e&&t&&t.parentElement){const s=t.parentElement.clientHeight;e.style.transform=`translate3d(0, ${(i*s).toFixed(1)}px, 0)`}};window.addEventListener("scroll",n,{passive:!0}),window.addEventListener("resize",n,{passive:!0}),n()}function Lt(){U||le.utils.toArray("#explore .card, #explore .section-header, #contact .contact-inner").forEach(t=>{le.from(t,{scrollTrigger:{trigger:t,start:"top 88%",toggleActions:"play none none reverse"},y:32,opacity:0,duration:.7,ease:"power3.out"})})}function Pt(){const t=document.getElementById("projects"),e=document.getElementById("depth-world"),n=document.getElementById("projects-perspective"),o=document.getElementById("tunnel-current"),i=Array.from(document.querySelectorAll(".tunnel-dot")),s=Array.from(document.querySelectorAll(".depth-slot")).map(w=>({el:w,index:Number(w.dataset.index||0),x:Number(w.dataset.x||0),y:Number(w.dataset.y||0),z:Number(w.dataset.z||0)}));if(!t||!e||s.length===0)return;const p=(s.length-1)*950;let u=window.scrollY,c=0,E=1200,A=-1,L=!0;const S=()=>window.innerWidth<=768;i.forEach(w=>{w.addEventListener("click",()=>{if(S())return;const F=Number(w.dataset.index||0),j=s[F];if(!j)return;const R=t.offsetHeight-window.innerHeight;if(R<=0)return;const k=Math.min(1,Math.max(0,-j.z/p)),I=t.getBoundingClientRect().top+window.scrollY+k*R;We(.45),window.scrollTo({top:I,behavior:U?"auto":"smooth"})})});const P=()=>{e.style.transform="",n&&(n.style.perspective=""),s.forEach(({el:w})=>{w.style.opacity="1",w.style.pointerEvents="auto",w.removeAttribute("aria-hidden"),w.classList.remove("is-active")})},q=()=>{if(S()){P(),ze(0),L&&requestAnimationFrame(q);return}const w=window.scrollY,F=w-u;u=w,c+=(F-c)*.2;const j=Math.min(1,Math.abs(c)/85);ze(j*Math.sign(c||1));const R=U?1200:1200-j*380;E+=(R-E)*.14,n&&(n.style.perspective=`${E.toFixed(0)}px`);const k=t.getBoundingClientRect(),T=k.height-window.innerHeight;let I=0;T>0&&(k.top<=0&&k.bottom>=window.innerHeight?I=Math.abs(k.top)/T:k.bottom<window.innerHeight&&(I=1));const z=I*p;e.style.transform=`translate3d(0px, 0px, ${z.toFixed(1)}px)`;let m=0,g=1/0;for(const f of s){const l=f.z+z,d=Math.abs(l);d<g&&(g=d,m=f.index);let r=0,v=!1,C="none";if(l>280)r=0;else if(l>180)r=Math.max(0,1-(l-180)/100);else if(l>=-480)r=1,v=!0,C="auto";else if(l>=-1520){const x=(-480-l)/470;if(l>=-950)r=1-x*.72;else{const M=(-950-l)/570;r=Math.max(0,.28*(1-M))}}else r=0;f.el.style.opacity=r.toFixed(3),f.el.style.pointerEvents=C,f.el.setAttribute("aria-hidden",String(!v)),f.el.classList.toggle("is-active",v)}m!==A&&(A=m,o&&(o.textContent=String(m+1).padStart(2,"0")),i.forEach((f,l)=>{f.classList.toggle("active",l===m)})),L&&requestAnimationFrame(q)};window.addEventListener("resize",()=>{S()&&P()}),document.addEventListener("visibilitychange",()=>{document.hidden?L=!1:L||(L=!0,u=window.scrollY,requestAnimationFrame(q))}),requestAnimationFrame(q)}function Ft(){const t=document.getElementById("ascii-canvas");if(!t)return;const e=t.getContext("2d");if(!e)return;const n=new Image;n.onload=()=>{const i=n.height/n.width,s=Math.floor(78*i*.62),a=document.createElement("canvas");a.width=78,a.height=s;const p=a.getContext("2d",{willReadFrequently:!0});p.drawImage(n,0,0,78,s);const u=p.getImageData(0,0,78,s).data,c=()=>{let g=0,f=0,l=0,d=0;const r=Math.max(4,Math.floor(s*.14));for(let v=0;v<r;v++)for(let C=0;C<78;C++){if(C>78*.18&&C<78*.82)continue;const x=(v*78+C)*4;g+=u[x],f+=u[x+1],l+=u[x+2],d++}return d>0?[g/d,f/d,l/d]:[148,162,174]},[E,A,L]=c(),S=560,P=S/(78*.62),q=P*.62,w=Math.ceil(s*P),F=Math.min(window.devicePixelRatio||1,2);t.width=Math.ceil(S*F),t.height=Math.ceil(w*F),e.setTransform(F,0,0,F,0,0);const j=" .:-=+*#%@",R=j.length-1,k=[];for(let g=0;g<s;g++){const f=g/s;for(let l=0;l<78;l++){const d=l/78,r=(g*78+l)*4,v=u[r],C=u[r+1],x=u[r+2],M=(.2126*v+.7152*C+.0722*x)/255,H=Math.hypot(v-E,C-A,x-L)/255,D=(v-x)/255,N=Math.pow((d-.49)/.25,2)+Math.pow((f-.42)/.3,2),X=f>.55&&Math.pow((d-.44)/.46,2)+Math.pow((f-.94)/.44,2)<1,b=M<.46&&(N<1.35||X),W=D>.08&&M>.2&&N<1.05,oe=H>.22&&(N<1.2||X);if(!b&&!W&&!oe)continue;let K=1;if(f<.14&&(K*=f/.14),d<.04&&(K*=d/.04),d>.96&&(K*=(1-d)/.04),f>.94&&(K*=(1-f)/.06),K<.18)continue;const ae=Math.min(1,Math.max(0,W?.58+M*.42:.95-M*.95)),ye=j[Math.floor(ae*R)];if(ye===" ")continue;let ce="#8BA0B4";W&&M>.48?ce="#F2F5F8":H>.34&&M>.56?ce="#00F0B5":M<.22?ce="#4B6073":W&&(ce="#C8D4E0");const Ve=l*q+q*.5,qe=g*P+P*.5;k.push({char:ye,color:ce,alpha:Math.min(.96,K*(.45+ae*.55)),homeX:Ve,homeY:qe,x:Ve,y:qe,vx:0,vy:0})}}e.font=`500 ${P.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`,e.textAlign="center",e.textBaseline="middle";const T={x:-9999,y:-9999,active:!1};let I=null;const z=()=>{e.clearRect(0,0,S,w);const g=84,f=g*g;let l=0;for(let d=0;d<k.length;d++){const r=k[d];if(T.active&&!U&&!ve){const M=r.x-T.x,H=r.y-T.y,D=M*M+H*H;if(D<f&&D>.01){const N=Math.sqrt(D),X=(1-N/g)*2.15;r.vx+=M/N*X,r.vy+=H/N*X}}const v=(r.homeX-r.x)*.09,C=(r.homeY-r.y)*.09;r.vx=(r.vx+v)*.78,r.vy=(r.vy+C)*.78,r.x+=r.vx,r.y+=r.vy;const x=Math.abs(r.homeX-r.x)+Math.abs(r.homeY-r.y)+Math.abs(r.vx)+Math.abs(r.vy);x>l&&(l=x),e.globalAlpha=r.alpha,e.fillStyle=r.color,e.fillText(r.char,r.x,r.y)}if(e.globalAlpha=1,T.active||l>.08)I=requestAnimationFrame(z);else{for(let d=0;d<k.length;d++){const r=k[d];r.x=r.homeX,r.y=r.homeY,r.vx=0,r.vy=0}e.clearRect(0,0,S,w);for(let d=0;d<k.length;d++){const r=k[d];e.globalAlpha=r.alpha,e.fillStyle=r.color,e.fillText(r.char,r.homeX,r.homeY)}e.globalAlpha=1,I=null}},m=()=>{I===null&&(I=requestAnimationFrame(z))};if(z(),!U&&!ve){const g=f=>{const l=t.getBoundingClientRect();l.width<=0||l.height<=0||(T.x=(f.clientX-l.left)/l.width*S,T.y=(f.clientY-l.top)/l.height*w,T.active=!0,m())};t.addEventListener("pointermove",g,{passive:!0}),t.addEventListener("pointerenter",g,{passive:!0}),t.addEventListener("pointerleave",()=>{T.active=!1,T.x=-9999,T.y=-9999,m()},{passive:!0})}},n.onerror=()=>console.error("Failed to load ascii-portrait.webp"),n.src="/ascii-portrait.webp"}document.addEventListener("DOMContentLoaded",()=>{requestAnimationFrame(()=>mt()),Mt(),At(),Tt(),Et(),Ct(),St(),kt(),Lt(),Pt(),Ft(),document.addEventListener("click",t=>{const e=document.getElementById("sidebar");!e||!e.classList.contains("open")||t.target.closest("#menu-toggle")||e.contains(t.target)||Ie(!1)}),document.addEventListener("keydown",t=>{if(t.key!=="Escape")return;const e=document.getElementById("sidebar");e&&e.classList.contains("open")&&Ie(!1);const n=document.getElementById("game-modal");n&&n.style.display==="block"&&window.closeGame()})});
