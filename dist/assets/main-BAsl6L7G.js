import"./adaptive-fps-b15lSVGD.js";import{g as le,S as Xe,W as et,k as tt,a as nt,P as ot,h as it,l as je,m as at,c as rt,j as st,n as ye,B as Ee,e as Z,o as ue,p as Ae,C as N,A as Te}from"./ScrollTrigger-ClEsGYp0.js";le.registerPlugin(Xe);let we=0,Se=0,pe=0,Be=!1,re=0,ke=!1,Ce=null;const Oe=1.5;function ze(t){const e=Number.isFinite(t)?t:0,n=Math.min(Math.abs(e)*.022,1.5);we=Math.max(we,n)}function lt(){Be=!0,pe=Oe}function ct(t){return new Ae({transparent:!0,depthWrite:!1,blending:Te,uniforms:{uTime:{value:0},uPixelRatio:{value:t},uMouse:{value:new ye(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new N(15921386)},uGraphite:{value:new N(4935512)},uAmber:{value:new N(16752412)},uVermilion:{value:new N(16726832)}},vertexShader:`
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
    `})}function ut(){return new Ae({transparent:!0,depthWrite:!1,blending:Te,uniforms:{uTime:{value:0},uMouse:{value:new ye(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new N(15921386)},uGraphite:{value:new N(4935512)},uAmber:{value:new N(16752412)},uVermilion:{value:new N(16726832)}},vertexShader:`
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
    `})}function dt(){return new Ae({transparent:!0,depthWrite:!1,blending:Te,uniforms:{uTime:{value:0},uVelocity:{value:0},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new N(15921386)},uGraphite:{value:new N(4935512)},uAmber:{value:new N(16752412)},uVermilion:{value:new N(16726832)}},vertexShader:`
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
    `})}function pt(){return new Ae({transparent:!0,depthWrite:!1,blending:Te,uniforms:{uTime:{value:0},uWarp:{value:0}},vertexShader:`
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
    `})}function mt(t){const e=t?220:540,n=t?360:1080,o=t?38:34,i=new Float32Array(e*3),s=new Float32Array(e),a=new Float32Array(e),l=new Float32Array(e),c=new Float32Array(e);for(let f=0;f<e;f++){const y=Math.random()*Math.PI*2,g=16+Math.pow(Math.random(),.74)*(t?86:118),d=Math.cos(y)*g*1.25,m=Math.sin(y)*g*.72,r=(Math.random()-.5)*320-80;i[f*3]=d,i[f*3+1]=m,i[f*3+2]=r;const w=Math.random();s[f]=w>.94?3.8+Math.random()*1.9:1.5+Math.random()*1.8,a[f]=Math.random(),l[f]=.48+Math.random()*.82,c[f]=Math.random()}const u=new Ee;u.setAttribute("position",new Z(i,3)),u.setAttribute("aSize",new Z(s,1)),u.setAttribute("aPhase",new Z(a,1)),u.setAttribute("aSpeed",new Z(l,1)),u.setAttribute("aType",new Z(c,1));const S=[],p=[],v=[],M=[],C=[],G=o*o;let x=0;for(let f=0;f<e&&x<n;f++){const y=i[f*3],g=i[f*3+1],d=i[f*3+2];let m=0;for(let r=f+1;r<e&&x<n&&m<3;r++){const w=i[r*3],L=i[r*3+1],T=i[r*3+2],E=y-w,D=g-L,H=d-T;if(E*E+D*D+H*H<G){S.push(y,g,d,w,L,T),p.push(a[f],a[r]),v.push(l[f],l[r]),M.push(0,1);const O=c[f]>.955||c[r]>.955?.97:Math.random()*.8;C.push(O,O),m++,x++}}}const B=new Ee;B.setAttribute("position",new ue(S,3)),B.setAttribute("aPhase",new ue(p,1)),B.setAttribute("aSpeed",new ue(v,1)),B.setAttribute("aSide",new ue(M,1)),B.setAttribute("aEdgeType",new ue(C,1));const q=t?70:170,R=new Float32Array(q*6),F=new Float32Array(q*2),k=new Float32Array(q*2),V=new Float32Array(q*2);for(let f=0;f<q;f++){const y=Math.random()*Math.PI*2,g=18+Math.random()*115,d=Math.cos(y)*g*1.25,m=Math.sin(y)*g*.78,r=(Math.random()-.5)*360-60,w=.45+Math.random()*1.05,L=Math.random(),T=f*6;R[T]=d,R[T+1]=m,R[T+2]=r,R[T+3]=d,R[T+4]=m,R[T+5]=r;const E=f*2;F[E]=0,F[E+1]=1,k[E]=w,k[E+1]=w,V[E]=L,V[E+1]=L}const j=new Ee;return j.setAttribute("position",new Z(R,3)),j.setAttribute("aEnd",new Z(F,1)),j.setAttribute("aSpeed",new Z(k,1)),j.setAttribute("aSeed",new Z(V,1)),{nodeGeometry:u,synapseGeometry:B,streakGeometry:j}}function ft(){var X,O;if(ke)return Ce;const t=document.getElementById("webgl-container");if(!t)return null;const e=window.innerWidth<768,n=(X=window.matchMedia)==null?void 0:X.call(window,"(prefers-reduced-motion: reduce)");let o=n?n.matches:!1;const i=Math.min(window.devicePixelRatio||1,1.5);let s;try{s=new et({antialias:!1,alpha:!0,powerPreference:e?"low-power":"high-performance",stencil:!1})}catch{return null}ke=!0,s.outputColorSpace=tt,s.setClearColor(921361,1),s.setPixelRatio(i),s.setSize(window.innerWidth,window.innerHeight),t.innerHTML="",t.appendChild(s.domElement);const a=new nt,l=e?64:60,c=new ot(l,window.innerWidth/window.innerHeight,.5,600);c.position.set(0,6,78);const{nodeGeometry:u,synapseGeometry:S,streakGeometry:p}=mt(e),v=ct(i),M=ut(),C=dt(),G=pt(),x=new it(u,v),B=new je(S,M),q=new je(p,C),R=new at(460,280),F=new rt(R,G);F.position.set(0,0,-210);const k=new st;k.add(B),k.add(x),a.add(F),a.add(k),a.add(q);const V=()=>{const A=o?1:0;v.uniforms.uReducedMotion.value=A,M.uniforms.uReducedMotion.value=A,C.uniforms.uReducedMotion.value=A};V();const j=new ye(0,0),f=new ye(0,0),y=A=>{o||(j.x=A.clientX/window.innerWidth*2-1,j.y=-(A.clientY/window.innerHeight*2-1))};window.addEventListener("pointermove",y,{passive:!0});const g=()=>{const A=Math.min(window.devicePixelRatio||1,1.5);c.aspect=window.innerWidth/window.innerHeight,c.updateProjectionMatrix(),s.setPixelRatio(A),s.setSize(window.innerWidth,window.innerHeight),v.uniforms.uPixelRatio.value=A};window.addEventListener("resize",g,{passive:!0});let d=null,m=document.hidden,r=performance.now(),w=0;const L=A=>{if(o||(w+=A),f.lerp(j,Math.min(1,A*4.2)),Se+=(we-Se)*Math.min(1,A*6.5),we*=Math.pow(.08,A),Be){pe-=A,pe<=0&&(Be=!1,pe=0);const ae=1-pe/Oe,ve=ae<.16?ae/.16:Math.pow(Math.max(0,1-(ae-.16)/.84),2.1);re+=(ve-re)*Math.min(1,A*14)}else re*=Math.pow(.04,A),re<.001&&(re=0);const I=o?0:re,oe=o?0:Se,K=l+oe*8.5+I*16.5;Math.abs(c.fov-K)>.04&&(c.fov+=(K-c.fov)*Math.min(1,A*7),c.updateProjectionMatrix()),o||(k.rotation.y=Math.sin(w*.08)*.075+f.x*.055,k.rotation.x=Math.cos(w*.065)*.038-f.y*.038,k.rotation.z=Math.sin(w*.045)*.02+I*.05),v.uniforms.uTime.value=w,v.uniforms.uMouse.value.copy(f),v.uniforms.uWarp.value=I,M.uniforms.uTime.value=w,M.uniforms.uMouse.value.copy(f),M.uniforms.uWarp.value=I,C.uniforms.uTime.value=w,C.uniforms.uVelocity.value=oe,C.uniforms.uWarp.value=I,G.uniforms.uTime.value=w,G.uniforms.uWarp.value=I,s.render(a,c)};function T(A){if(m){d=null;return}const I=Math.min(.05,Math.max(.001,(A-r)*.001));r=A,L(I),o?d=null:d=requestAnimationFrame(T)}const E=()=>{m=document.hidden,!m&&!o&&d===null&&(r=performance.now(),d=requestAnimationFrame(T))};document.addEventListener("visibilitychange",E);const D=A=>{o=A.matches,V(),o&&d!==null?(cancelAnimationFrame(d),d=null,L(0)):!o&&!m&&d===null&&(r=performance.now(),d=requestAnimationFrame(T))};(O=n==null?void 0:n.addEventListener)==null||O.call(n,"change",D);const H=[];return o||(document.getElementById("projects")&&H.push(le.to(c.position,{scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:1},z:-95,y:2,ease:"none"})),document.getElementById("explore")&&H.push(le.to(c.position,{scrollTrigger:{trigger:"#explore",start:"top bottom",end:"bottom top",scrub:1},x:6,z:-24,ease:"power2.inOut"}))),L(.016),!o&&!m&&(r=performance.now(),d=requestAnimationFrame(T)),Ce=()=>{var A;d!==null&&(cancelAnimationFrame(d),d=null),window.removeEventListener("pointermove",y),window.removeEventListener("resize",g),document.removeEventListener("visibilitychange",E),(A=n==null?void 0:n.removeEventListener)==null||A.call(n,"change",D),H.forEach(I=>{var oe;(oe=I.scrollTrigger)==null||oe.kill(),I.kill()}),u.dispose(),S.dispose(),p.dispose(),R.dispose(),v.dispose(),M.dispose(),C.dispose(),G.dispose(),s.dispose(),ke=!1},Ce}let de=null,te=!1,Le=null;function Me(){if(typeof window>"u")return null;const t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!de)try{de=new t}catch{return null}return de.state==="suspended"&&de.resume().catch(()=>{}),de}function Ie(t){if(Le)return Le;const e=t.sampleRate,n=Math.floor(e*.9),o=t.createBuffer(1,n,e),i=o.getChannelData(0);for(let s=0;s<n;s++)i[s]=Math.random()*2-1;return Le=o,o}function Ye(){return te}function Pe(){return te=!te,te&&(Me(),z()),te}function be(){if(!te)return;const t=Me();if(t)try{const e=t.currentTime,n=t.createBufferSource();n.buffer=Ie(t);const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(3400,e),o.Q.setValueAtTime(3.2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.018,e+.0012),i.gain.exponentialRampToValueAtTime(1e-4,e+.014),n.connect(o),o.connect(i),i.connect(t.destination),n.start(e,Math.random()*.4,.018)}catch{}}function z(){if(!te)return;const t=Me();if(t)try{const e=t.currentTime,n=t.createBufferSource();n.buffer=Ie(t);const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(2600,e),o.Q.setValueAtTime(2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.045,e+.001),i.gain.exponentialRampToValueAtTime(1e-4,e+.018),n.connect(o),o.connect(i),i.connect(t.destination);const s=t.createOscillator(),a=t.createBiquadFilter(),l=t.createGain();s.type="triangle",s.frequency.setValueAtTime(320,e),s.frequency.exponentialRampToValueAtTime(145,e+.026),a.type="lowpass",a.frequency.setValueAtTime(980,e),a.frequency.exponentialRampToValueAtTime(360,e+.032),l.gain.setValueAtTime(1e-4,e),l.gain.linearRampToValueAtTime(.036,e+.0018),l.gain.exponentialRampToValueAtTime(1e-4,e+.036),s.connect(a),a.connect(l),l.connect(t.destination);const c=t.createOscillator(),u=t.createGain();c.type="sine",c.frequency.setValueAtTime(960,e+.003),c.frequency.exponentialRampToValueAtTime(940,e+.085),u.gain.setValueAtTime(1e-4,e+.003),u.gain.linearRampToValueAtTime(.009,e+.007),u.gain.exponentialRampToValueAtTime(1e-4,e+.095),c.connect(u),u.connect(t.destination),n.start(e,.05,.022),s.start(e),c.start(e+.003),s.stop(e+.042),c.stop(e+.105)}catch{}}function We(t=1){if(!te)return;const e=Me();if(e)try{const n=Math.max(.2,Math.min(2,Number(t)||1)),o=e.currentTime,i=.52+n*.14,s=e.createOscillator(),a=e.createGain();s.type="square",s.frequency.setValueAtTime(180,o),s.frequency.exponentialRampToValueAtTime(95,o+.022),a.gain.setValueAtTime(1e-4,o),a.gain.linearRampToValueAtTime(.012,o+.002),a.gain.exponentialRampToValueAtTime(1e-4,o+.025),s.connect(a),a.connect(e.destination);const l=e.createBufferSource();l.buffer=Ie(e);const c=e.createBiquadFilter();c.type="bandpass",c.Q.setValueAtTime(2.4,o),c.frequency.setValueAtTime(210,o),c.frequency.exponentialRampToValueAtTime(980*n,o+i*.34),c.frequency.exponentialRampToValueAtTime(180,o+i);const u=e.createGain(),S=Math.min(.04,.019*n);u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(S,o+i*.2),u.gain.exponentialRampToValueAtTime(1e-4,o+i);const p=e.createOscillator(),v=e.createGain();p.type="sine",p.frequency.setValueAtTime(92,o),p.frequency.exponentialRampToValueAtTime(165+n*26,o+i*.36),p.frequency.exponentialRampToValueAtTime(64,o+i),v.gain.setValueAtTime(1e-4,o),v.gain.linearRampToValueAtTime(S*.42,o+i*.2),v.gain.exponentialRampToValueAtTime(1e-4,o+i),l.connect(c),c.connect(u),u.connect(e.destination),p.connect(v),v.connect(e.destination),s.start(o),s.stop(o+.03),l.start(o),l.stop(o+i+.02),p.start(o),p.stop(o+i+.02)}catch{}}const se="tanishmittal2212@gmail.com",ht="https://github.com/tanish-ml",P={search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',nav:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',up:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',repo:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',warp:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/></svg>',audio:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',github:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',command:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 17 5-5-5-5"/><path d="M12 17h5"/></svg>'};let W=null,_=null,b=null,U=null,Y=null,Fe=null,ie=!1,Re=!1,me=null,he={onWarp:null,onToggleSFX:null},$e=[],$=[],J=0;function h(t,e,n){const o=document.createElement(t);return e&&(o.className=e),n!==void 0&&(o.textContent=n),o}function ne(t,e=!1){Y&&(Fe&&clearTimeout(Fe),Y.textContent=t,Y.classList.toggle("is-visible",!!t),Y.classList.toggle("is-error",!!e),t&&(Fe=setTimeout(()=>{Y==null||Y.classList.remove("is-visible")},3200)))}async function _e(){let t=!1;try{navigator.clipboard&&window.isSecureContext&&(await navigator.clipboard.writeText(se),t=!0)}catch{t=!1}if(!t)try{const e=document.createElement("textarea");e.value=se,e.setAttribute("readonly",""),e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),t=document.execCommand("copy"),document.body.removeChild(e)}catch{t=!1}return ne(t?`Copied ${se}`:`Email: ${se}`,!t),t}function De(t){const e=document.querySelector(t);ee(),e?e.scrollIntoView({behavior:"smooth",block:"start"}):window.location.hash=t}function gt(){ee(),window.scrollTo({top:0,behavior:"smooth"})}function Ue(){typeof he.onWarp=="function"&&he.onWarp(),We(1.3),ne("Hyperspace warp burst triggered"),setTimeout(()=>ee(),240)}function Ke(){const t=typeof he.onToggleSFX=="function"?!!he.onToggleSFX():Pe();ne(t?"Ambient SFX enabled":"Ambient SFX muted"),ge((b==null?void 0:b.value)||"")}function vt(){return[{id:"nav-projects",group:"Navigation",title:"Go to Projects",meta:"Selected engineering & ML systems",keywords:"projects work repos portfolio section",shortcuts:["G","P"],icon:P.nav,action:()=>De("#projects")},{id:"nav-explore",group:"Navigation",title:"Go to Explore",meta:"Interactive lab modules & vault",keywords:"explore lab modules vault section",shortcuts:["G","E"],icon:P.nav,action:()=>De("#explore")},{id:"nav-skill-tree",group:"Navigation",title:"Open Skill Tree",meta:"D3 interactive capability graph",keywords:"skill tree d3 graph capabilities goto skill-tree",shortcuts:["G","S"],icon:P.nav,href:"skill-tree.html",external:!1},{id:"nav-dl",group:"Navigation",title:"Open Deep Learning",meta:"Architecture scrollytelling",keywords:"deep learning dl architecture neural networks goto dl",shortcuts:["G","D"],icon:P.nav,href:"deep-learning-architecture.html",external:!1},{id:"nav-fl",group:"Navigation",title:"Open Federated Edge AI",meta:"Distributed edge intelligence",keywords:"federated edge ai fl privacy distributed goto fl",shortcuts:["G","F"],icon:P.nav,href:"federated-learning.html",external:!1},{id:"nav-top",group:"Navigation",title:"Back to Top",meta:"Return to overview",keywords:"top home hero start scroll up",shortcuts:["G","T"],icon:P.up,action:()=>gt()},{id:"proj-fastresunet",group:"Projects",title:"FastResUNet",meta:"ResViT-Tiny · Lightweight hybrid segmentation",keywords:"resvit fastresunet segmentation pascal voc computer vision",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/ResViT-Tiny",external:!0},{id:"proj-documind",group:"Projects",title:"DocuMind",meta:"Local RAG analyst · LangChain + ChromaDB",keywords:"documind rag langchain chromadb chatbot llm nlp",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/DocuMind",external:!0},{id:"proj-tubeintel",group:"Projects",title:"TubeIntel",meta:"Multi-video AI researcher · Streamlit + OpenAI",keywords:"tubeintel youtube summarizer streamlit openai nlp",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/TubeIntel",external:!0},{id:"proj-quantum",group:"Projects",title:"Quantum Circuit Extractor",meta:"quantum-circuit-extraction · Literature dataset pipeline",keywords:"quantum circuit extraction dataset literature pipeline",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/quantum-circuit-extraction",external:!0},{id:"proj-edge-ml",group:"Projects",title:"Edge ML Regression",meta:"edge-device-ml-regression · Compact edge models",keywords:"edge device ml regression rule based quantization iot",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/edge-device-ml-regression",external:!0},{id:"proj-ble",group:"Projects",title:"BLE Localization",meta:"Cross-Device-BLE-Localization-System · Spatial positioning",keywords:"ble bluetooth localization cross device indoor positioning",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",external:!0},{id:"proj-netmamba",group:"Projects",title:"Netmamba+ XAI",meta:"netmambaplus_xai · Explainability & interpretability",keywords:"netmamba netmambaplus xai explainable interpretability",shortcuts:["↵"],icon:P.repo,href:"https://github.com/tanish-ml/netmambaplus_xai",external:!0},{id:"act-email",group:"Actions",title:`Copy Email (${se})`,meta:"Copy direct contact address to clipboard",keywords:"copy email mail contact address tanish",shortcuts:["C"],icon:P.copy,action:()=>_e()},{id:"act-warp",group:"Actions",title:"Trigger Hyperspace Warp",meta:"Accelerate WebGL telemetry field",keywords:"warp hyperspace burst webgl speed",shortcuts:["W"],icon:P.warp,action:()=>Ue()},{id:"act-sfx",group:"Actions",title:"Toggle Ambient SFX",meta:()=>Ye()?"Currently enabled":"Currently muted",keywords:"sfx sound audio mute toggle ambient",shortcuts:["M"],icon:P.audio,action:()=>Ke()},{id:"act-github",group:"Actions",title:"Open GitHub",meta:"github.com/tanish-ml",keywords:"github profile code repositories open",shortcuts:["G","H"],icon:P.github,href:ht,external:!0}]}function Ze(t){const e=t.trim().toLowerCase().replace(/\s+/g," ");return e?e==="help"||e==="?"?{title:"Run: help",meta:"Available: help, ls projects, warp, sfx, copy email, whoami, exit",run:()=>{ne("Commands: help · ls projects · warp · sfx · copy email · whoami · exit")}}:e==="ls projects"||e==="ls"||e==="projects"?{title:"Run: ls projects",meta:"Show all 7 GitHub repositories",run:()=>{b&&(b.value=""),ge("projects"),ne("Showing 7 GitHub repositories")}}:e==="warp"?{title:"Run: warp",meta:"Trigger WebGL hyperspace burst",run:()=>Ue()}:e==="sfx"||e==="audio"||e==="mute"?{title:"Run: sfx",meta:Ye()?"Mute ambient SFX":"Enable ambient SFX",run:()=>Ke()}:e==="copy email"||e==="email"||e==="contact"?{title:"Run: copy email",meta:`Copy ${se}`,run:()=>_e()}:e==="whoami"||e==="about"?{title:"Run: whoami",meta:"Tanish Mittal — Machine Learning Engineer",run:()=>{ne("Tanish Mittal · ML Engineer (Edge AI, Computer Vision, RAG & XAI)")}}:e==="exit"||e==="quit"||e==="close"?{title:"Run: exit",meta:"Close command palette",run:()=>ee()}:null:null}function He(t=[]){const e=h("span","cp-shortcuts");return t.forEach(n=>{e.appendChild(h("kbd","cp-kbd",n))}),e}function fe(t){if($.length===0){J=-1;return}const e=$.length;J=(t%e+e)%e,$.forEach((n,o)=>{const i=o===J;n.el.classList.toggle("is-active",i),n.el.setAttribute("aria-selected",i?"true":"false"),i&&(n.el.scrollIntoView({block:"nearest"}),b&&b.setAttribute("aria-activedescendant",n.el.id))})}function yt(t){var e;if(t){if(z(),t.el.tagName==="A"){t.el.click();return}(e=t.run)==null||e.call(t)}}function ge(t=""){if(!U)return;U.innerHTML="",$=[];const e=t.trim().toLowerCase().replace(/\s+/g," "),n=Ze(e);if(n){const a=h("div","cp-group");a.setAttribute("role","group"),a.appendChild(h("div","cp-group-label","Command"));const l=h("button","cp-item cp-item-command");l.type="button",l.id="cp-opt-typed-cmd",l.setAttribute("role","option");const c=h("div","cp-item-left"),u=h("span","cp-item-icon");u.innerHTML=P.command;const S=h("div","cp-item-text");S.append(h("span","cp-item-title",n.title),h("span","cp-item-meta",n.meta)),c.append(u,S),l.append(c,He(["↵"]));const p=$.length;l.addEventListener("mouseenter",()=>{be(),fe(p)}),l.addEventListener("click",()=>{z(),n.run()}),a.appendChild(l),U.appendChild(a),$.push({el:l,run:n.run})}const o=e?e.split(" ").filter(Boolean):[],i=$e.filter(a=>{if(o.length===0)return!0;const l=typeof a.meta=="function"?a.meta():a.meta,c=`${a.group} ${a.title} ${l} ${a.keywords}`.toLowerCase();return o.every(u=>c.includes(u))});if(["Navigation","Projects","Actions"].forEach(a=>{const l=i.filter(u=>u.group===a);if(l.length===0)return;const c=h("div","cp-group");c.setAttribute("role","group"),c.setAttribute("aria-label",a),c.appendChild(h("div","cp-group-label",a)),l.forEach(u=>{const S=!!u.href,p=h(S?"a":"button","cp-item");p.id=`cp-opt-${u.id}`,p.setAttribute("role","option"),S?(p.href=u.href,u.external&&(p.target="_blank",p.rel="noopener noreferrer")):p.type="button";const v=h("div","cp-item-left"),M=h("span","cp-item-icon");M.innerHTML=u.icon;const C=h("div","cp-item-text"),G=typeof u.meta=="function"?u.meta():u.meta;C.append(h("span","cp-item-title",u.title),h("span","cp-item-meta",G)),v.append(M,C),p.append(v,He(u.shortcuts));const x=$.length;p.addEventListener("mouseenter",()=>{be(),fe(x)}),S?p.addEventListener("click",()=>{z(),u.external?ne(`Opened ${u.title}`):ee()}):p.addEventListener("click",()=>{var B;z(),(B=u.action)==null||B.call(u)}),c.appendChild(p),$.push({el:p,run:u.action})}),U.appendChild(c)}),$.length===0){const a=h("div","cp-empty");a.append(h("div","cp-empty-title",`No matches for "${t.trim()}"`),h("div","cp-empty-sub","Try searching projects, navigation, or commands like help, warp, sfx, or copy email.")),U.appendChild(a),J=-1,b==null||b.removeAttribute("aria-activedescendant");return}fe(0)}function wt(){return _?Array.from(_.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(t=>t.offsetParent!==null):[]}function bt(t){if((t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"){t.preventDefault(),ie?ee():Qe();return}if(ie){if(t.key==="Escape"){t.preventDefault(),ee();return}if(t.key==="Tab"){const e=wt();if(e.length===0)return;const n=e[0],o=e[e.length-1];t.shiftKey?(document.activeElement===n||!_.contains(document.activeElement))&&(t.preventDefault(),o.focus()):(document.activeElement===o||!_.contains(document.activeElement))&&(t.preventDefault(),n.focus())}}}function xt(){$e=vt(),W=h("div","cp-overlay"),W.id="terminal-cli-overlay",W.hidden=!0,W.setAttribute("aria-hidden","true"),_=h("div","cp-dialog"),_.setAttribute("role","dialog"),_.setAttribute("aria-modal","true"),_.setAttribute("aria-label","Command Palette");const t=h("div","cp-header"),e=h("div","cp-header-id"),n=h("span","led-pip is-amber cp-led");n.setAttribute("aria-hidden","true");const o=h("span","cp-deck-label","CMD DECK // SYS.01");e.append(n,o);const i=h("button","hw-key cp-esc-btn","ESC");i.type="button",i.setAttribute("aria-label","Close command palette"),i.addEventListener("mouseenter",()=>be()),i.addEventListener("click",()=>{z(),ee()}),t.append(e,i);const s=h("div","cp-search-wrap"),a=h("div","cp-search-well"),l=h("span","cp-search-icon");l.innerHTML=P.search,b=h("input","cp-input"),b.id="tcli-input",b.type="text",b.autocomplete="off",b.spellcheck=!1,b.placeholder="Search commands, projects, pages...",b.setAttribute("role","combobox"),b.setAttribute("aria-expanded","true"),b.setAttribute("aria-controls","cp-listbox"),b.setAttribute("aria-autocomplete","list"),a.append(l,b),s.append(a),U=h("div","cp-list"),U.id="cp-listbox",U.setAttribute("role","listbox"),U.setAttribute("aria-label","Commands");const c=h("div","cp-footer"),u=h("div","cp-footer-hints"),S=(p,v)=>{const M=h("span","cp-footer-hint");return p.forEach(C=>M.appendChild(h("kbd","cp-kbd cp-kbd-sm",C))),M.appendChild(h("span","",v)),M};u.append(S(["↑","↓"],"Navigate"),S(["↵"],"Select"),S(["ESC"],"Close")),Y=h("div","cp-status"),Y.setAttribute("role","status"),Y.setAttribute("aria-live","polite"),c.append(u,Y),b.addEventListener("input",()=>{ge(b.value)}),b.addEventListener("keydown",p=>{if(p.key==="ArrowDown")p.preventDefault(),fe(J+1);else if(p.key==="ArrowUp")p.preventDefault(),fe(J-1);else if(p.key==="Enter")if(p.preventDefault(),J>=0&&$[J])yt($[J]);else{const v=Ze(b.value);v&&(z(),v.run())}}),_.append(t,s,U,c),W.appendChild(_),W.addEventListener("mousedown",p=>{p.target===W&&ee()}),document.body.appendChild(W),ge("")}function Je({onWarp:t,onToggleSFX:e}={}){he={onWarp:t||null,onToggleSFX:e||null},!Re&&(Re=!0,xt(),document.addEventListener("keydown",bt))}function Qe(){Re||Je(),!(!W||ie)&&(me=document.activeElement instanceof HTMLElement?document.activeElement:null,ie=!0,W.hidden=!1,W.setAttribute("aria-hidden","false"),b&&(b.value=""),ge(""),ne(""),requestAnimationFrame(()=>{W.classList.add("is-open"),b==null||b.focus({preventScroll:!0})}),z())}function ee(){var n,o;if(!W||!ie)return;ie=!1,W.classList.remove("is-open"),W.setAttribute("aria-hidden","true");const t=()=>{!ie&&W&&(W.hidden=!0)};((o=(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)"))==null?void 0:o.matches)?t():setTimeout(t,180),me&&typeof me.focus=="function"&&me.focus({preventScroll:!0}),me=null}le.registerPlugin(Xe);const Q=window.matchMedia("(prefers-reduced-motion: reduce)").matches,xe=window.matchMedia("(hover: none) and (pointer: coarse)").matches;function Ve(t){const e=document.getElementById("sidebar"),n=document.getElementById("menu-toggle");e&&(e.classList.toggle("open",t),e.setAttribute("aria-hidden",String(!t)),e.toggleAttribute("inert",!t),n&&n.setAttribute("aria-expanded",String(t)))}window.toggleMenu=function(){const t=document.getElementById("sidebar");t&&Ve(!t.classList.contains("open"))};window.openGame=function(t){const e=document.getElementById("game-frame"),n=document.getElementById("game-modal");!e||!n||(e.src=t,n.style.display="block",document.body.style.overflow="hidden",document.body.classList.add("modal-active"))};window.closeGame=function(){const t=document.getElementById("game-frame"),e=document.getElementById("game-modal");!t||!e||(e.style.display="none",t.src="",document.body.style.overflow="",document.body.classList.remove("modal-active"))};function Ne(t){const e=document.getElementById("sfx-toggle");if(!e)return;const n=!!t;e.setAttribute("aria-pressed",String(n)),e.title=n?"Sound effects: On":"Sound effects: Off"}function At(){const t=document.getElementById("terminal-toggle"),e=document.getElementById("hero-cmd-btn"),n=document.getElementById("sfx-toggle"),o=()=>{z(),Qe()};t&&t.addEventListener("click",o),e&&e.addEventListener("click",o),n&&n.addEventListener("click",()=>{const i=Pe();Ne(i),i&&z()}),document.querySelectorAll(".interactive").forEach(i=>{i.addEventListener("pointerenter",()=>{xe||be()}),i.addEventListener("click",()=>{i.id==="sfx-toggle"||i.id==="terminal-toggle"||i.id==="hero-cmd-btn"||z()})}),Je({onWarp:()=>{lt(),We(1)},onToggleSFX:()=>{const i=Pe();Ne(i),i&&z()}})}function Tt(){const t=Array.from(document.querySelectorAll(".nav-link[data-section]"));if(t.length===0)return;const e=t.map(s=>{const a=s.dataset.section,l=document.getElementById(a);return l?{id:a,el:l,link:s}:null}).filter(Boolean);if(e.length===0)return;let n="";const o=s=>{s!==n&&(n=s,e.forEach(a=>{const l=a.id===s;a.link.classList.toggle("active",l),l?a.link.setAttribute("aria-current","location"):a.link.removeAttribute("aria-current")}))},i=()=>{const s=window.scrollY+Math.min(220,window.innerHeight*.28);let a=e[0].id;for(const l of e){const c=l.el.getBoundingClientRect().top+window.scrollY;s>=c&&(a=l.id)}o(a)};window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i,{passive:!0}),i()}function Mt(){const t=document.getElementById("copy-email-btn"),e=document.getElementById("copy-email-badge");if(!t||!e)return;const n=e.querySelector(".copy-label"),o=n?n.textContent:"COPY_EMAIL";let i=null;const s=a=>{const l=document.createElement("textarea");l.value=a,l.setAttribute("readonly",""),l.style.position="fixed",l.style.opacity="0",document.body.appendChild(l),l.select();try{document.execCommand("copy")}catch{}document.body.removeChild(l)};t.addEventListener("click",async()=>{const a=t.dataset.email||"tanishmittal2212@gmail.com";try{navigator.clipboard&&navigator.clipboard.writeText?await navigator.clipboard.writeText(a):s(a)}catch{s(a)}t.classList.add("is-copied"),n&&(n.textContent="COPIED ●"),clearTimeout(i),i=setTimeout(()=>{t.classList.remove("is-copied"),n&&(n.textContent=o)},2e3)})}function Et(){let t=!1,e=null;const n=o=>{if(!o)return!1;const i=o.tagName;return i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||o.isContentEditable};document.addEventListener("keydown",o=>{if(o.metaKey||o.ctrlKey||o.altKey||n(o.target))return;const i=o.key.toLowerCase();if(i==="g"){t=!0,clearTimeout(e),e=setTimeout(()=>{t=!1},900);return}if(!t)return;t=!1,clearTimeout(e);const s={p:()=>{var a;(a=document.getElementById("projects"))==null||a.scrollIntoView({behavior:Q?"auto":"smooth"})},e:()=>{var a;(a=document.getElementById("explore"))==null||a.scrollIntoView({behavior:Q?"auto":"smooth"})},s:()=>{window.location.href="skill-tree.html"},d:()=>{window.location.href="deep-learning-architecture.html"},f:()=>{window.location.href="federated-learning.html"},t:()=>{window.scrollTo({top:0,behavior:Q?"auto":"smooth"})}};s[i]&&(o.preventDefault(),z(),s[i]())})}function St(){document.body.addEventListener("click",t=>{const e=t.target.closest("a");if(e&&e.hostname===window.location.hostname&&e.target!=="_blank"&&e.href.includes(".html")){if(e.hash&&e.pathname===window.location.pathname)return;t.preventDefault(),document.body.classList.add("page-leaving"),setTimeout(()=>{window.location.href=e.href},180)}})}function kt(){if(Q||xe)return;const t=document.getElementById("cyber-cursor");if(!t)return;t.style.display="block";let e=-100,n=-100,o=-100,i=-100;window.addEventListener("mousemove",a=>{e=a.clientX,n=a.clientY;const l=!!a.target.closest(".interactive, a, button, [role='button']");t.classList.toggle("is-hover",l)},{passive:!0}),window.addEventListener("mousedown",()=>t.classList.add("is-down"),{passive:!0}),window.addEventListener("mouseup",()=>t.classList.remove("is-down"),{passive:!0});const s=()=>{o+=(e-o)*.28,i+=(n-i)*.28,t.style.transform=`translate3d(${o.toFixed(1)}px, ${i.toFixed(1)}px, 0)`,requestAnimationFrame(s)};requestAnimationFrame(s)}function Ct(){const t=document.getElementById("circuit-spine-fill"),e=document.getElementById("circuit-spine-node"),n=()=>{const o=document.documentElement.scrollHeight-window.innerHeight,i=o>0?Math.min(1,Math.max(0,window.scrollY/o)):0;if(t&&(t.style.transform=`scaleY(${i.toFixed(4)})`),e&&t&&t.parentElement){const s=t.parentElement.clientHeight;e.style.transform=`translate3d(0, ${(i*s).toFixed(1)}px, 0)`}};window.addEventListener("scroll",n,{passive:!0}),window.addEventListener("resize",n,{passive:!0}),n()}function Lt(){Q||le.utils.toArray("#explore .lab-bay, #contact .patch-bay").forEach(t=>{le.from(t,{scrollTrigger:{trigger:t,start:"top 90%",toggleActions:"play none none reverse"},y:16,opacity:0,duration:.35,ease:"power2.out"})})}function Ft(){const t=document.getElementById("projects"),e=document.getElementById("depth-world"),n=document.getElementById("projects-perspective"),o=document.getElementById("tunnel-current"),i=Array.from(document.querySelectorAll(".tunnel-dot")),s=Array.from(document.querySelectorAll(".depth-slot")).map(x=>({el:x,index:Number(x.dataset.index||0),x:Number(x.dataset.x||0),y:Number(x.dataset.y||0),z:Number(x.dataset.z||0)}));if(!t||!e||s.length===0)return;const l=(s.length-1)*950;let c=window.scrollY,u=0,S=1200,p=-1,v=!0;const M=()=>window.innerWidth<=768;i.forEach(x=>{x.addEventListener("click",()=>{if(M())return;const B=Number(x.dataset.index||0),q=s[B];if(!q)return;const R=t.offsetHeight-window.innerHeight;if(R<=0)return;const F=Math.min(1,Math.max(0,-q.z/l)),V=t.getBoundingClientRect().top+window.scrollY+F*R;We(.45),window.scrollTo({top:V,behavior:Q?"auto":"smooth"})})});const C=()=>{e.style.transform="",n&&(n.style.perspective=""),s.forEach(({el:x})=>{x.style.opacity="1",x.style.pointerEvents="auto",x.removeAttribute("aria-hidden"),x.classList.remove("is-active")})},G=()=>{if(M()){C(),ze(0),v&&requestAnimationFrame(G);return}const x=window.scrollY,B=x-c;c=x,u+=(B-u)*.2;const q=Math.min(1,Math.abs(u)/85);ze(q*Math.sign(u||1));const R=Q?1200:1200-q*340;S+=(R-S)*.16,n&&(n.style.perspective=`${S.toFixed(0)}px`);const F=t.getBoundingClientRect(),k=F.height-window.innerHeight;let V=0;k>0&&(F.top<=0&&F.bottom>=window.innerHeight?V=Math.abs(F.top)/k:F.bottom<window.innerHeight&&(V=1));const j=V*l;e.style.transform=`translate3d(0px, 0px, ${j.toFixed(1)}px)`;let f=0,y=1/0;for(const g of s){const d=g.z+j,m=Math.abs(d);m<y&&(y=m,f=g.index);let r=0,w=!1,L="none";if(d>280)r=0;else if(d>180)r=Math.max(0,1-(d-180)/100);else if(d>=-480)r=1,w=!0,L="auto";else if(d>=-1520){const T=(-480-d)/470;if(d>=-950)r=1-T*.72;else{const E=(-950-d)/570;r=Math.max(0,.28*(1-E))}}else r=0;g.el.style.opacity=r.toFixed(3),g.el.style.pointerEvents=L,g.el.setAttribute("aria-hidden",String(!w)),g.el.classList.toggle("is-active",w)}f!==p&&(p=f,o&&(o.textContent=String(f+1).padStart(3,"0")),i.forEach((g,d)=>{g.classList.toggle("active",d===f)})),v&&requestAnimationFrame(G)};window.addEventListener("resize",()=>{M()&&C()}),document.addEventListener("visibilitychange",()=>{document.hidden?v=!1:v||(v=!0,c=window.scrollY,requestAnimationFrame(G))}),requestAnimationFrame(G)}function Bt(){const t=document.getElementById("ascii-canvas");if(!t)return;const e=t.getContext("2d");if(!e)return;const n=new Image;n.onload=()=>{const i=n.height/n.width,s=Math.floor(78*i*.62),a=document.createElement("canvas");a.width=78,a.height=s;const l=a.getContext("2d",{willReadFrequently:!0});l.drawImage(n,0,0,78,s);const c=l.getImageData(0,0,78,s).data,u=()=>{let y=0,g=0,d=0,m=0;const r=Math.max(4,Math.floor(s*.14));for(let w=0;w<r;w++)for(let L=0;L<78;L++){if(L>78*.18&&L<78*.82)continue;const T=(w*78+L)*4;y+=c[T],g+=c[T+1],d+=c[T+2],m++}return m>0?[y/m,g/m,d/m]:[148,162,174]},[S,p,v]=u(),M=560,C=M/(78*.62),G=C*.62,x=Math.ceil(s*C),B=Math.min(window.devicePixelRatio||1,2);t.width=Math.ceil(M*B),t.height=Math.ceil(x*B),e.setTransform(B,0,0,B,0,0);const q=" .:-=+*#%@",R=q.length-1,F=[];for(let y=0;y<s;y++){const g=y/s;for(let d=0;d<78;d++){const m=d/78,r=(y*78+d)*4,w=c[r],L=c[r+1],T=c[r+2],E=(.2126*w+.7152*L+.0722*T)/255,D=Math.hypot(w-S,L-p,T-v)/255,H=(w-T)/255,X=Math.pow((m-.49)/.25,2)+Math.pow((g-.42)/.3,2),O=g>.55&&Math.pow((m-.44)/.46,2)+Math.pow((g-.94)/.44,2)<1,A=E<.46&&(X<1.35||O),I=H>.08&&E>.2&&X<1.05,oe=D>.22&&(X<1.2||O);if(!A&&!I&&!oe)continue;let K=1;if(g<.14&&(K*=g/.14),m<.04&&(K*=m/.04),m>.96&&(K*=(1-m)/.04),g>.94&&(K*=(1-g)/.06),K<.18)continue;const ae=Math.min(1,Math.max(0,I?.58+E*.42:.95-E*.95)),ve=q[Math.floor(ae*R)];if(ve===" ")continue;let ce="#8E929B";I&&E>.48?ce="#F2F0EA":D>.34&&E>.56?ce="#FF9F1C":E<.22?ce="#5A5E68":I&&(ce="#C5C7CE");const Ge=d*G+G*.5,qe=y*C+C*.5;F.push({char:ve,color:ce,alpha:Math.min(.96,K*(.45+ae*.55)),homeX:Ge,homeY:qe,x:Ge,y:qe,vx:0,vy:0})}}e.font=`500 ${C.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`,e.textAlign="center",e.textBaseline="middle";const k={x:-9999,y:-9999,active:!1};let V=null;const j=()=>{e.clearRect(0,0,M,x);const y=84,g=y*y;let d=0;for(let m=0;m<F.length;m++){const r=F[m];if(k.active&&!Q&&!xe){const E=r.x-k.x,D=r.y-k.y,H=E*E+D*D;if(H<g&&H>.01){const X=Math.sqrt(H),O=(1-X/y)*2.15;r.vx+=E/X*O,r.vy+=D/X*O}}const w=(r.homeX-r.x)*.1,L=(r.homeY-r.y)*.1;r.vx=(r.vx+w)*.78,r.vy=(r.vy+L)*.78,r.x+=r.vx,r.y+=r.vy;const T=Math.abs(r.homeX-r.x)+Math.abs(r.homeY-r.y)+Math.abs(r.vx)+Math.abs(r.vy);T>d&&(d=T),e.globalAlpha=r.alpha,e.fillStyle=r.color,e.fillText(r.char,r.x,r.y)}if(e.globalAlpha=1,k.active||d>.08)V=requestAnimationFrame(j);else{for(let m=0;m<F.length;m++){const r=F[m];r.x=r.homeX,r.y=r.homeY,r.vx=0,r.vy=0}e.clearRect(0,0,M,x);for(let m=0;m<F.length;m++){const r=F[m];e.globalAlpha=r.alpha,e.fillStyle=r.color,e.fillText(r.char,r.homeX,r.homeY)}e.globalAlpha=1,V=null}},f=()=>{V===null&&(V=requestAnimationFrame(j))};if(j(),!Q&&!xe){const y=g=>{const d=t.getBoundingClientRect();d.width<=0||d.height<=0||(k.x=(g.clientX-d.left)/d.width*M,k.y=(g.clientY-d.top)/d.height*x,k.active=!0,f())};t.addEventListener("pointermove",y,{passive:!0}),t.addEventListener("pointerenter",y,{passive:!0}),t.addEventListener("pointerleave",()=>{k.active=!1,k.x=-9999,k.y=-9999,f()},{passive:!0})}},n.onerror=()=>console.error("Failed to load ascii-portrait.webp"),n.src="/ascii-portrait.webp"}document.addEventListener("DOMContentLoaded",()=>{requestAnimationFrame(()=>ft()),At(),Tt(),Mt(),Et(),St(),kt(),Ct(),Lt(),Ft(),Bt(),document.addEventListener("click",t=>{const e=document.getElementById("sidebar");!e||!e.classList.contains("open")||t.target.closest("#menu-toggle")||e.contains(t.target)||Ve(!1)}),document.addEventListener("keydown",t=>{if(t.key!=="Escape")return;const e=document.getElementById("sidebar");e&&e.classList.contains("open")&&Ve(!1);const n=document.getElementById("game-modal");n&&n.style.display==="block"&&window.closeGame()})});
