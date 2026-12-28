import"./adaptive-fps-b15lSVGD.js";import{g as je,S as At,W as Tt,k as Mt,a as Et,P as kt,h as St,l as nt,m as Ct,c as Lt,j as Ft,n as ke,B as Re,e as Q,o as ve,p as Le,C as Y,A as Fe}from"./ScrollTrigger-ClEsGYp0.js";je.registerPlugin(At);let Se=0,Ie=0,we=0,De=!1,fe=0,Ve=!1,We=null;const st=1.5;function it(t){const e=Number.isFinite(t)?t:0,n=Math.min(Math.abs(e)*.022,1.5);Se=Math.max(Se,n)}function Bt(){De=!0,we=st}function Pt(t){return new Le({transparent:!0,depthWrite:!1,blending:Fe,uniforms:{uTime:{value:0},uPixelRatio:{value:t},uMouse:{value:new ke(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new Y(15921386)},uGraphite:{value:new Y(4935512)},uAmber:{value:new Y(16752412)},uVermilion:{value:new Y(16726832)}},vertexShader:`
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
    `})}function Rt(){return new Le({transparent:!0,depthWrite:!1,blending:Fe,uniforms:{uTime:{value:0},uMouse:{value:new ke(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new Y(15921386)},uGraphite:{value:new Y(4935512)},uAmber:{value:new Y(16752412)},uVermilion:{value:new Y(16726832)}},vertexShader:`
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
    `})}function It(){return new Le({transparent:!0,depthWrite:!1,blending:Fe,uniforms:{uTime:{value:0},uVelocity:{value:0},uWarp:{value:0},uReducedMotion:{value:0},uBone:{value:new Y(15921386)},uGraphite:{value:new Y(4935512)},uAmber:{value:new Y(16752412)},uVermilion:{value:new Y(16726832)}},vertexShader:`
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
    `})}function Vt(){return new Le({transparent:!0,depthWrite:!1,blending:Fe,uniforms:{uTime:{value:0},uWarp:{value:0}},vertexShader:`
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
    `})}function Wt(t){const e=t?220:540,n=t?360:1080,o=t?38:34,i=new Float32Array(e*3),s=new Float32Array(e),a=new Float32Array(e),c=new Float32Array(e),l=new Float32Array(e);for(let h=0;h<e;h++){const k=Math.random()*Math.PI*2,S=16+Math.pow(Math.random(),.74)*(t?86:118),T=Math.cos(k)*S*1.25,R=Math.sin(k)*S*.72,y=(Math.random()-.5)*320-80;i[h*3]=T,i[h*3+1]=R,i[h*3+2]=y;const C=Math.random();s[h]=C>.94?3.8+Math.random()*1.9:1.5+Math.random()*1.8,a[h]=Math.random(),c[h]=.48+Math.random()*.82,l[h]=Math.random()}const u=new Re;u.setAttribute("position",new Q(i,3)),u.setAttribute("aSize",new Q(s,1)),u.setAttribute("aPhase",new Q(a,1)),u.setAttribute("aSpeed",new Q(c,1)),u.setAttribute("aType",new Q(l,1));const w=[],f=[],x=[],L=[],F=[],A=o*o;let j=0;for(let h=0;h<e&&j<n;h++){const k=i[h*3],S=i[h*3+1],T=i[h*3+2];let R=0;for(let y=h+1;y<e&&j<n&&R<3;y++){const C=i[y*3],_=i[y*3+1],q=i[y*3+2],r=k-C,m=S-_,p=T-q;if(r*r+m*m+p*p<A){w.push(k,S,T,C,_,q),f.push(a[h],a[y]),x.push(c[h],c[y]),L.push(0,1);const d=l[h]>.955||l[y]>.955?.97:Math.random()*.8;F.push(d,d),R++,j++}}}const B=new Re;B.setAttribute("position",new ve(w,3)),B.setAttribute("aPhase",new ve(f,1)),B.setAttribute("aSpeed",new ve(x,1)),B.setAttribute("aSide",new ve(L,1)),B.setAttribute("aEdgeType",new ve(F,1));const D=t?70:170,W=new Float32Array(D*6),H=new Float32Array(D*2),G=new Float32Array(D*2),P=new Float32Array(D*2);for(let h=0;h<D;h++){const k=Math.random()*Math.PI*2,S=18+Math.random()*115,T=Math.cos(k)*S*1.25,R=Math.sin(k)*S*.78,y=(Math.random()-.5)*360-60,C=.45+Math.random()*1.05,_=Math.random(),q=h*6;W[q]=T,W[q+1]=R,W[q+2]=y,W[q+3]=T,W[q+4]=R,W[q+5]=y;const r=h*2;H[r]=0,H[r+1]=1,G[r]=C,G[r+1]=C,P[r]=_,P[r+1]=_}const E=new Re;return E.setAttribute("position",new Q(W,3)),E.setAttribute("aEnd",new Q(H,1)),E.setAttribute("aSpeed",new Q(G,1)),E.setAttribute("aSeed",new Q(P,1)),{nodeGeometry:u,synapseGeometry:B,streakGeometry:E}}function Gt(){var M,d;if(Ve)return We;const t=document.getElementById("webgl-container");if(!t)return null;const e=window.innerWidth<768,n=(M=window.matchMedia)==null?void 0:M.call(window,"(prefers-reduced-motion: reduce)");let o=n?n.matches:!1;const i=Math.min(window.devicePixelRatio||1,1.5);let s;try{s=new Tt({antialias:!1,alpha:!0,powerPreference:e?"low-power":"high-performance",stencil:!1})}catch{return null}Ve=!0,s.outputColorSpace=Mt,s.setClearColor(921361,1),s.setPixelRatio(i),s.setSize(window.innerWidth,window.innerHeight),t.innerHTML="",t.appendChild(s.domElement);const a=new Et,c=e?64:60,l=new kt(c,window.innerWidth/window.innerHeight,.5,600);l.position.set(0,6,78);const{nodeGeometry:u,synapseGeometry:w,streakGeometry:f}=Wt(e),x=Pt(i),L=Rt(),F=It(),A=Vt(),j=new St(u,x),B=new nt(w,L),D=new nt(f,F),W=new Ct(460,280),H=new Lt(W,A);H.position.set(0,0,-210);const G=new Ft;G.add(B),G.add(j),a.add(H),a.add(G),a.add(D);const P=()=>{const v=o?1:0;x.uniforms.uReducedMotion.value=v,L.uniforms.uReducedMotion.value=v,F.uniforms.uReducedMotion.value=v};P();const E=new ke(0,0),h=new ke(0,0),k=v=>{o||(E.x=v.clientX/window.innerWidth*2-1,E.y=-(v.clientY/window.innerHeight*2-1))};window.addEventListener("pointermove",k,{passive:!0});const S=()=>{const v=Math.min(window.devicePixelRatio||1,1.5);l.aspect=window.innerWidth/window.innerHeight,l.updateProjectionMatrix(),s.setPixelRatio(v),s.setSize(window.innerWidth,window.innerHeight),x.uniforms.uPixelRatio.value=v};window.addEventListener("resize",S,{passive:!0});let T=null,R=document.hidden,y=performance.now(),C=0;const _=v=>{if(o||(C+=v),h.lerp(E,Math.min(1,v*4.2)),Ie+=(Se-Ie)*Math.min(1,v*6.5),Se*=Math.pow(.08,v),De){we-=v,we<=0&&(De=!1,we=0);const K=1-we/st,le=K<.16?K/.16:Math.pow(Math.max(0,1-(K-.16)/.84),2.1);fe+=(le-fe)*Math.min(1,v*14)}else fe*=Math.pow(.04,v),fe<.001&&(fe=0);const I=o?0:fe,N=o?0:Ie,X=c+N*8.5+I*16.5;Math.abs(l.fov-X)>.04&&(l.fov+=(X-l.fov)*Math.min(1,v*7),l.updateProjectionMatrix()),o||(G.rotation.y=Math.sin(C*.08)*.075+h.x*.055,G.rotation.x=Math.cos(C*.065)*.038-h.y*.038,G.rotation.z=Math.sin(C*.045)*.02+I*.05),x.uniforms.uTime.value=C,x.uniforms.uMouse.value.copy(h),x.uniforms.uWarp.value=I,L.uniforms.uTime.value=C,L.uniforms.uMouse.value.copy(h),L.uniforms.uWarp.value=I,F.uniforms.uTime.value=C,F.uniforms.uVelocity.value=N,F.uniforms.uWarp.value=I,A.uniforms.uTime.value=C,A.uniforms.uWarp.value=I,s.render(a,l)};function q(v){if(R){T=null;return}const I=Math.min(.05,Math.max(.001,(v-y)*.001));y=v,_(I),o?T=null:T=requestAnimationFrame(q)}const r=()=>{R=document.hidden,!R&&!o&&T===null&&(y=performance.now(),T=requestAnimationFrame(q))};document.addEventListener("visibilitychange",r);const m=v=>{o=v.matches,P(),o&&T!==null?(cancelAnimationFrame(T),T=null,_(0)):!o&&!R&&T===null&&(y=performance.now(),T=requestAnimationFrame(q))};(d=n==null?void 0:n.addEventListener)==null||d.call(n,"change",m);const p=[];return o||(document.getElementById("projects")&&p.push(je.to(l.position,{scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:1},z:-95,y:2,ease:"none"})),document.getElementById("explore")&&p.push(je.to(l.position,{scrollTrigger:{trigger:"#explore",start:"top bottom",end:"bottom top",scrub:1},x:6,z:-24,ease:"power2.inOut"}))),_(.016),!o&&!R&&(y=performance.now(),T=requestAnimationFrame(q)),We=()=>{var v;T!==null&&(cancelAnimationFrame(T),T=null),window.removeEventListener("pointermove",k),window.removeEventListener("resize",S),document.removeEventListener("visibilitychange",r),(v=n==null?void 0:n.removeEventListener)==null||v.call(n,"change",m),p.forEach(I=>{var N;(N=I.scrollTrigger)==null||N.kill(),I.kill()}),u.dispose(),w.dispose(),f.dispose(),W.dispose(),x.dispose(),L.dispose(),F.dispose(),A.dispose(),s.dispose(),Ve=!1},We}let ye=null,ae=!1,Ge=null;function Be(){if(typeof window>"u")return null;const t=window.AudioContext||window.webkitAudioContext;if(!t)return null;if(!ye)try{ye=new t}catch{return null}return ye.state==="suspended"&&ye.resume().catch(()=>{}),ye}function _e(t){if(Ge)return Ge;const e=t.sampleRate,n=Math.floor(e*.9),o=t.createBuffer(1,n,e),i=o.getChannelData(0);for(let s=0;s<n;s++)i[s]=Math.random()*2-1;return Ge=o,o}function lt(){return ae}function Ne(){return ae=!ae,ae&&(Be(),O()),ae}function Ce(){if(!ae)return;const t=Be();if(t)try{const e=t.currentTime,n=t.createBufferSource();n.buffer=_e(t);const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(3400,e),o.Q.setValueAtTime(3.2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.018,e+.0012),i.gain.exponentialRampToValueAtTime(1e-4,e+.014),n.connect(o),o.connect(i),i.connect(t.destination),n.start(e,Math.random()*.4,.018)}catch{}}function O(){if(!ae)return;const t=Be();if(t)try{const e=t.currentTime,n=t.createBufferSource();n.buffer=_e(t);const o=t.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(2600,e),o.Q.setValueAtTime(2,e);const i=t.createGain();i.gain.setValueAtTime(1e-4,e),i.gain.linearRampToValueAtTime(.045,e+.001),i.gain.exponentialRampToValueAtTime(1e-4,e+.018),n.connect(o),o.connect(i),i.connect(t.destination);const s=t.createOscillator(),a=t.createBiquadFilter(),c=t.createGain();s.type="triangle",s.frequency.setValueAtTime(320,e),s.frequency.exponentialRampToValueAtTime(145,e+.026),a.type="lowpass",a.frequency.setValueAtTime(980,e),a.frequency.exponentialRampToValueAtTime(360,e+.032),c.gain.setValueAtTime(1e-4,e),c.gain.linearRampToValueAtTime(.036,e+.0018),c.gain.exponentialRampToValueAtTime(1e-4,e+.036),s.connect(a),a.connect(c),c.connect(t.destination);const l=t.createOscillator(),u=t.createGain();l.type="sine",l.frequency.setValueAtTime(960,e+.003),l.frequency.exponentialRampToValueAtTime(940,e+.085),u.gain.setValueAtTime(1e-4,e+.003),u.gain.linearRampToValueAtTime(.009,e+.007),u.gain.exponentialRampToValueAtTime(1e-4,e+.095),l.connect(u),u.connect(t.destination),n.start(e,.05,.022),s.start(e),l.start(e+.003),s.stop(e+.042),l.stop(e+.105)}catch{}}function Ye(t=1){if(!ae)return;const e=Be();if(e)try{const n=Math.max(.2,Math.min(2,Number(t)||1)),o=e.currentTime,i=.52+n*.14,s=e.createOscillator(),a=e.createGain();s.type="square",s.frequency.setValueAtTime(180,o),s.frequency.exponentialRampToValueAtTime(95,o+.022),a.gain.setValueAtTime(1e-4,o),a.gain.linearRampToValueAtTime(.012,o+.002),a.gain.exponentialRampToValueAtTime(1e-4,o+.025),s.connect(a),a.connect(e.destination);const c=e.createBufferSource();c.buffer=_e(e);const l=e.createBiquadFilter();l.type="bandpass",l.Q.setValueAtTime(2.4,o),l.frequency.setValueAtTime(210,o),l.frequency.exponentialRampToValueAtTime(980*n,o+i*.34),l.frequency.exponentialRampToValueAtTime(180,o+i);const u=e.createGain(),w=Math.min(.04,.019*n);u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(w,o+i*.2),u.gain.exponentialRampToValueAtTime(1e-4,o+i);const f=e.createOscillator(),x=e.createGain();f.type="sine",f.frequency.setValueAtTime(92,o),f.frequency.exponentialRampToValueAtTime(165+n*26,o+i*.36),f.frequency.exponentialRampToValueAtTime(64,o+i),x.gain.setValueAtTime(1e-4,o),x.gain.linearRampToValueAtTime(w*.42,o+i*.2),x.gain.exponentialRampToValueAtTime(1e-4,o+i),c.connect(l),l.connect(u),u.connect(e.destination),f.connect(x),x.connect(e.destination),s.start(o),s.stop(o+.03),c.start(o),c.stop(o+i+.02),f.start(o),f.stop(o+i+.02)}catch{}}const he="tanishmittal2212@gmail.com",qt="https://github.com/tanish-ml",V={search:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',nav:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',up:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',repo:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',warp:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z"/></svg>',audio:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',github:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',command:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 17 5-5-5-5"/><path d="M12 17h5"/></svg>'};let z=null,Z=null,b=null,J=null,$=null,qe=null,ue=!1,He=!1,be=null,Ae={onWarp:null,onToggleSFX:null},ct=[],U=[],ee=0;function g(t,e,n){const o=document.createElement(t);return e&&(o.className=e),n!==void 0&&(o.textContent=n),o}function se(t,e=!1){$&&(qe&&clearTimeout(qe),$.textContent=t,$.classList.toggle("is-visible",!!t),$.classList.toggle("is-error",!!e),t&&(qe=setTimeout(()=>{$==null||$.classList.remove("is-visible")},3200)))}async function ut(){let t=!1;try{navigator.clipboard&&window.isSecureContext&&(await navigator.clipboard.writeText(he),t=!0)}catch{t=!1}if(!t)try{const e=document.createElement("textarea");e.value=he,e.setAttribute("readonly",""),e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.select(),t=document.execCommand("copy"),document.body.removeChild(e)}catch{t=!1}return se(t?`Copied ${he}`:`Email: ${he}`,!t),t}function ze(t){const e=document.querySelector(t);te(),e?e.scrollIntoView({behavior:"smooth",block:"start"}):window.location.hash=t}function zt(){te(),window.scrollTo({top:0,behavior:"smooth"})}function dt(){typeof Ae.onWarp=="function"&&Ae.onWarp(),Ye(1.3),se("Hyperspace warp burst triggered"),setTimeout(()=>te(),240)}function pt(){const t=typeof Ae.onToggleSFX=="function"?!!Ae.onToggleSFX():Ne();se(t?"Ambient SFX enabled":"Ambient SFX muted"),Te((b==null?void 0:b.value)||"")}function jt(){return[{id:"nav-projects",group:"Navigation",title:"Go to Projects",meta:"Selected engineering & ML systems",keywords:"projects work repos portfolio section",shortcuts:["G","P"],icon:V.nav,action:()=>ze("#projects")},{id:"nav-experience",group:"Navigation",title:"Go to Experience",meta:"OTH Amberg-Weiden & AI Think Tank",keywords:"experience education field log leadership oth amberg weiden aittank",shortcuts:["G","X"],icon:V.nav,action:()=>ze("#experience")},{id:"nav-explore",group:"Navigation",title:"Go to Explore",meta:"Interactive lab modules & vault",keywords:"explore lab modules vault section",shortcuts:["G","E"],icon:V.nav,action:()=>ze("#explore")},{id:"nav-skill-tree",group:"Navigation",title:"Open Skill Tree",meta:"D3 interactive capability graph",keywords:"skill tree d3 graph capabilities goto skill-tree",shortcuts:["G","S"],icon:V.nav,href:"skill-tree.html",external:!1},{id:"nav-dl",group:"Navigation",title:"Open Deep Learning",meta:"Architecture scrollytelling",keywords:"deep learning dl architecture neural networks goto dl",shortcuts:["G","D"],icon:V.nav,href:"deep-learning-architecture.html",external:!1},{id:"nav-fl",group:"Navigation",title:"Open Federated Edge AI",meta:"Distributed edge intelligence",keywords:"federated edge ai fl privacy distributed goto fl",shortcuts:["G","F"],icon:V.nav,href:"federated-learning.html",external:!1},{id:"nav-top",group:"Navigation",title:"Back to Top",meta:"Return to overview",keywords:"top home hero start scroll up",shortcuts:["G","T"],icon:V.up,action:()=>zt()},{id:"proj-fastresunet",group:"Projects",title:"FastResUNet",meta:"ResViT-Tiny · Lightweight hybrid segmentation",keywords:"resvit fastresunet segmentation pascal voc computer vision",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/ResViT-Tiny",external:!0},{id:"proj-documind",group:"Projects",title:"DocuMind",meta:"Local RAG analyst · LangChain + ChromaDB",keywords:"documind rag langchain chromadb chatbot llm nlp",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/DocuMind",external:!0},{id:"proj-tubeintel",group:"Projects",title:"TubeIntel",meta:"Multi-video AI researcher · Streamlit + OpenAI",keywords:"tubeintel youtube summarizer streamlit openai nlp",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/TubeIntel",external:!0},{id:"proj-quantum",group:"Projects",title:"Quantum Circuit Extractor",meta:"quantum-circuit-extraction · Literature dataset pipeline",keywords:"quantum circuit extraction dataset literature pipeline",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/quantum-circuit-extraction",external:!0},{id:"proj-edge-ml",group:"Projects",title:"Edge ML Regression",meta:"edge-device-ml-regression · Compact edge models",keywords:"edge device ml regression rule based quantization iot",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/edge-device-ml-regression",external:!0},{id:"proj-ble",group:"Projects",title:"BLE Localization",meta:"Cross-Device-BLE-Localization-System · Spatial positioning",keywords:"ble bluetooth localization cross device indoor positioning",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/Cross-Device-BLE-Localization-System",external:!0},{id:"proj-netmamba",group:"Projects",title:"Netmamba+ XAI",meta:"netmambaplus_xai · Explainability & interpretability",keywords:"netmamba netmambaplus xai explainable interpretability",shortcuts:["↵"],icon:V.repo,href:"https://github.com/tanish-ml/netmambaplus_xai",external:!0},{id:"act-resume",group:"Actions",title:"Download Resume (PDF)",meta:"Tanish_Mittal_Resume.pdf",keywords:"resume cv pdf download",shortcuts:["R"],icon:V.repo,href:"/Tanish_Mittal_Resume.pdf",external:!1},{id:"act-email",group:"Actions",title:`Copy Email (${he})`,meta:"Copy direct contact address to clipboard",keywords:"copy email mail contact address tanish",shortcuts:["C"],icon:V.copy,action:()=>ut()},{id:"act-warp",group:"Actions",title:"Trigger Hyperspace Warp",meta:"Accelerate WebGL telemetry field",keywords:"warp hyperspace burst webgl speed",shortcuts:["W"],icon:V.warp,action:()=>dt()},{id:"act-sfx",group:"Actions",title:"Toggle Ambient SFX",meta:()=>lt()?"Currently enabled":"Currently muted",keywords:"sfx sound audio mute toggle ambient",shortcuts:["M"],icon:V.audio,action:()=>pt()},{id:"act-github",group:"Actions",title:"Open GitHub",meta:"github.com/tanish-ml",keywords:"github profile code repositories open",shortcuts:["G","H"],icon:V.github,href:qt,external:!0}]}function mt(t){const e=t.trim().toLowerCase().replace(/\s+/g," ");return e?e==="help"||e==="?"?{title:"Run: help",meta:"Available: help, ls projects, warp, sfx, copy email, whoami, exit",run:()=>{se("Commands: help · ls projects · warp · sfx · copy email · whoami · exit")}}:e==="ls projects"||e==="ls"||e==="projects"?{title:"Run: ls projects",meta:"Show all 7 GitHub repositories",run:()=>{b&&(b.value=""),Te("projects"),se("Showing 7 GitHub repositories")}}:e==="warp"?{title:"Run: warp",meta:"Trigger WebGL hyperspace burst",run:()=>dt()}:e==="sfx"||e==="audio"||e==="mute"?{title:"Run: sfx",meta:lt()?"Mute ambient SFX":"Enable ambient SFX",run:()=>pt()}:e==="copy email"||e==="email"||e==="contact"?{title:"Run: copy email",meta:`Copy ${he}`,run:()=>ut()}:e==="whoami"||e==="about"?{title:"Run: whoami",meta:"Tanish Mittal — Machine Learning Engineer",run:()=>{se("Tanish Mittal · ML Engineer (Edge AI, Computer Vision, RAG & XAI)")}}:e==="exit"||e==="quit"||e==="close"?{title:"Run: exit",meta:"Close command palette",run:()=>te()}:null:null}function at(t=[]){const e=g("span","cp-shortcuts");return t.forEach(n=>{e.appendChild(g("kbd","cp-kbd",n))}),e}function xe(t){if(U.length===0){ee=-1;return}const e=U.length;ee=(t%e+e)%e,U.forEach((n,o)=>{const i=o===ee;n.el.classList.toggle("is-active",i),n.el.setAttribute("aria-selected",i?"true":"false"),i&&(n.el.scrollIntoView({block:"nearest"}),b&&b.setAttribute("aria-activedescendant",n.el.id))})}function Dt(t){var e;if(t){if(O(),t.el.tagName==="A"){t.el.click();return}(e=t.run)==null||e.call(t)}}function Te(t=""){if(!J)return;J.innerHTML="",U=[];const e=t.trim().toLowerCase().replace(/\s+/g," "),n=mt(e);if(n){const a=g("div","cp-group");a.setAttribute("role","group"),a.appendChild(g("div","cp-group-label","Command"));const c=g("button","cp-item cp-item-command");c.type="button",c.id="cp-opt-typed-cmd",c.setAttribute("role","option");const l=g("div","cp-item-left"),u=g("span","cp-item-icon");u.innerHTML=V.command;const w=g("div","cp-item-text");w.append(g("span","cp-item-title",n.title),g("span","cp-item-meta",n.meta)),l.append(u,w),c.append(l,at(["↵"]));const f=U.length;c.addEventListener("mouseenter",()=>{Ce(),xe(f)}),c.addEventListener("click",()=>{O(),n.run()}),a.appendChild(c),J.appendChild(a),U.push({el:c,run:n.run})}const o=e?e.split(" ").filter(Boolean):[],i=ct.filter(a=>{if(o.length===0)return!0;const c=typeof a.meta=="function"?a.meta():a.meta,l=`${a.group} ${a.title} ${c} ${a.keywords}`.toLowerCase();return o.every(u=>l.includes(u))});if(["Navigation","Projects","Actions"].forEach(a=>{const c=i.filter(u=>u.group===a);if(c.length===0)return;const l=g("div","cp-group");l.setAttribute("role","group"),l.setAttribute("aria-label",a),l.appendChild(g("div","cp-group-label",a)),c.forEach(u=>{const w=!!u.href,f=g(w?"a":"button","cp-item");f.id=`cp-opt-${u.id}`,f.setAttribute("role","option"),w?(f.href=u.href,u.external&&(f.target="_blank",f.rel="noopener noreferrer")):f.type="button";const x=g("div","cp-item-left"),L=g("span","cp-item-icon");L.innerHTML=u.icon;const F=g("div","cp-item-text"),A=typeof u.meta=="function"?u.meta():u.meta;F.append(g("span","cp-item-title",u.title),g("span","cp-item-meta",A)),x.append(L,F),f.append(x,at(u.shortcuts));const j=U.length;f.addEventListener("mouseenter",()=>{Ce(),xe(j)}),w?f.addEventListener("click",()=>{O(),u.external?se(`Opened ${u.title}`):te()}):f.addEventListener("click",()=>{var B;O(),(B=u.action)==null||B.call(u)}),l.appendChild(f),U.push({el:f,run:u.action})}),J.appendChild(l)}),U.length===0){const a=g("div","cp-empty");a.append(g("div","cp-empty-title",`No matches for "${t.trim()}"`),g("div","cp-empty-sub","Try searching projects, navigation, or commands like help, warp, sfx, or copy email.")),J.appendChild(a),ee=-1,b==null||b.removeAttribute("aria-activedescendant");return}xe(0)}function Nt(){return Z?Array.from(Z.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(t=>t.offsetParent!==null):[]}function Ht(t){if((t.ctrlKey||t.metaKey)&&t.key.toLowerCase()==="k"){t.preventDefault(),ue?te():ht();return}if(ue){if(t.key==="Escape"){t.preventDefault(),te();return}if(t.key==="Tab"){const e=Nt();if(e.length===0)return;const n=e[0],o=e[e.length-1];t.shiftKey?(document.activeElement===n||!Z.contains(document.activeElement))&&(t.preventDefault(),o.focus()):(document.activeElement===o||!Z.contains(document.activeElement))&&(t.preventDefault(),n.focus())}}}function Xt(){ct=jt(),z=g("div","cp-overlay"),z.id="terminal-cli-overlay",z.hidden=!0,z.setAttribute("aria-hidden","true"),Z=g("div","cp-dialog"),Z.setAttribute("role","dialog"),Z.setAttribute("aria-modal","true"),Z.setAttribute("aria-label","Command Palette");const t=g("div","cp-header"),e=g("div","cp-header-id"),n=g("span","cp-deck-label","Command Palette");e.append(n);const o=g("button","hw-key cp-esc-btn","ESC");o.type="button",o.setAttribute("aria-label","Close command palette"),o.addEventListener("mouseenter",()=>Ce()),o.addEventListener("click",()=>{O(),te()}),t.append(e,o);const i=g("div","cp-search-wrap"),s=g("div","cp-search-well"),a=g("span","cp-search-icon");a.innerHTML=V.search,b=g("input","cp-input"),b.id="tcli-input",b.type="text",b.autocomplete="off",b.spellcheck=!1,b.placeholder="Search commands, projects, pages...",b.setAttribute("role","combobox"),b.setAttribute("aria-expanded","true"),b.setAttribute("aria-controls","cp-listbox"),b.setAttribute("aria-autocomplete","list"),s.append(a,b),i.append(s),J=g("div","cp-list"),J.id="cp-listbox",J.setAttribute("role","listbox"),J.setAttribute("aria-label","Commands");const c=g("div","cp-footer"),l=g("div","cp-footer-hints"),u=(w,f)=>{const x=g("span","cp-footer-hint");return w.forEach(L=>x.appendChild(g("kbd","cp-kbd cp-kbd-sm",L))),x.appendChild(g("span","",f)),x};l.append(u(["↑","↓"],"Navigate"),u(["↵"],"Select"),u(["ESC"],"Close")),$=g("div","cp-status"),$.setAttribute("role","status"),$.setAttribute("aria-live","polite"),c.append(l,$),b.addEventListener("input",()=>{Te(b.value)}),b.addEventListener("keydown",w=>{if(w.key==="ArrowDown")w.preventDefault(),xe(ee+1);else if(w.key==="ArrowUp")w.preventDefault(),xe(ee-1);else if(w.key==="Enter")if(w.preventDefault(),ee>=0&&U[ee])Dt(U[ee]);else{const f=mt(b.value);f&&(O(),f.run())}}),Z.append(t,i,J,c),z.appendChild(Z),z.addEventListener("mousedown",w=>{w.target===z&&te()}),document.body.appendChild(z),Te("")}function ft({onWarp:t,onToggleSFX:e}={}){Ae={onWarp:t||null,onToggleSFX:e||null},!He&&(He=!0,Xt(),document.addEventListener("keydown",Ht))}function ht(){He||ft(),!(!z||ue)&&(be=document.activeElement instanceof HTMLElement?document.activeElement:null,ue=!0,z.hidden=!1,z.setAttribute("aria-hidden","false"),b&&(b.value=""),Te(""),se(""),requestAnimationFrame(()=>{z.classList.add("is-open"),b==null||b.focus({preventScroll:!0})}),O())}function te(){var n,o;if(!z||!ue)return;ue=!1,z.classList.remove("is-open"),z.setAttribute("aria-hidden","true");const t=()=>{!ue&&z&&(z.hidden=!0)};((o=(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)"))==null?void 0:o.matches)?t():setTimeout(t,180),be&&typeof be.focus=="function"&&be.focus({preventScroll:!0}),be=null}const re=window.matchMedia("(prefers-reduced-motion: reduce)").matches,Xe=window.matchMedia("(hover: none) and (pointer: coarse)").matches;function Oe(t){const e=document.getElementById("sidebar"),n=document.getElementById("menu-toggle");e&&(e.classList.toggle("open",t),e.setAttribute("aria-hidden",String(!t)),e.toggleAttribute("inert",!t),n&&n.setAttribute("aria-expanded",String(t)))}window.toggleMenu=function(){const t=document.getElementById("sidebar");t&&Oe(!t.classList.contains("open"))};window.openGame=function(t){const e=document.getElementById("game-frame"),n=document.getElementById("game-modal");!e||!n||(e.src=t,n.style.display="block",document.body.style.overflow="hidden",document.body.classList.add("modal-active"))};window.closeGame=function(){const t=document.getElementById("game-frame"),e=document.getElementById("game-modal");!t||!e||(e.style.display="none",t.src="",document.body.style.overflow="",document.body.classList.remove("modal-active"))};function rt(t){const e=document.getElementById("sfx-toggle");if(!e)return;const n=!!t;e.setAttribute("aria-pressed",String(n)),e.title=n?"Sound effects: On":"Sound effects: Off"}function Ot(){const t=document.getElementById("terminal-toggle"),e=document.getElementById("hero-cmd-btn"),n=document.getElementById("sfx-toggle"),o=()=>{O(),ht()};t&&t.addEventListener("click",o),e&&e.addEventListener("click",o),n&&n.addEventListener("click",()=>{const i=Ne();rt(i),i&&O()}),document.querySelectorAll(".interactive").forEach(i=>{i.addEventListener("pointerenter",()=>{Xe||Ce()}),i.addEventListener("click",()=>{i.id==="sfx-toggle"||i.id==="terminal-toggle"||i.id==="hero-cmd-btn"||O()})}),ft({onWarp:()=>{Bt(),Ye(1)},onToggleSFX:()=>{const i=Ne();rt(i),i&&O()}})}function _t(){const t=Array.from(document.querySelectorAll(".nav-link[data-section]"));if(t.length===0)return;const e=t.map(s=>{const a=s.dataset.section,c=document.getElementById(a);return c?{id:a,el:c,link:s}:null}).filter(Boolean);if(e.length===0)return;let n="";const o=s=>{s!==n&&(n=s,e.forEach(a=>{const c=a.id===s;a.link.classList.toggle("active",c),c?a.link.setAttribute("aria-current","location"):a.link.removeAttribute("aria-current")}))},i=()=>{if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-28){o(e[e.length-1].id);return}const a=window.scrollY+Math.min(220,window.innerHeight*.28);let c=e[0].id;for(const l of e){const u=l.el.getBoundingClientRect().top+window.scrollY;a>=u&&(c=l.id)}o(c)};window.addEventListener("scroll",i,{passive:!0}),window.addEventListener("resize",i,{passive:!0}),i()}function Yt(){const t=document.getElementById("copy-email-btn"),e=document.getElementById("copy-email-badge");if(!t||!e)return;const n=e.querySelector(".copy-label"),o=n?n.textContent:"COPY_EMAIL";let i=null;const s=a=>{const c=document.createElement("textarea");c.value=a,c.setAttribute("readonly",""),c.style.position="fixed",c.style.opacity="0",document.body.appendChild(c),c.select();try{document.execCommand("copy")}catch{}document.body.removeChild(c)};t.addEventListener("click",async()=>{const a=t.dataset.email||"tanishmittal2212@gmail.com";try{navigator.clipboard&&navigator.clipboard.writeText?await navigator.clipboard.writeText(a):s(a)}catch{s(a)}t.classList.add("is-copied"),n&&(n.textContent="Copied"),clearTimeout(i),i=setTimeout(()=>{t.classList.remove("is-copied"),n&&(n.textContent=o)},2e3)})}function $t(){let t=!1,e=null;const n=o=>{if(!o)return!1;const i=o.tagName;return i==="INPUT"||i==="TEXTAREA"||i==="SELECT"||o.isContentEditable};document.addEventListener("keydown",o=>{if(o.metaKey||o.ctrlKey||o.altKey||n(o.target))return;const i=o.key.toLowerCase();if(i==="g"){t=!0,clearTimeout(e),e=setTimeout(()=>{t=!1},900);return}if(!t)return;t=!1,clearTimeout(e);const s={p:()=>{var a;(a=document.getElementById("projects"))==null||a.scrollIntoView({behavior:re?"auto":"smooth"})},x:()=>{var a;(a=document.getElementById("experience"))==null||a.scrollIntoView({behavior:re?"auto":"smooth"})},e:()=>{var a;(a=document.getElementById("explore"))==null||a.scrollIntoView({behavior:re?"auto":"smooth"})},s:()=>{window.location.href="skill-tree.html"},d:()=>{window.location.href="deep-learning-architecture.html"},f:()=>{window.location.href="federated-learning.html"},t:()=>{window.scrollTo({top:0,behavior:re?"auto":"smooth"})}};s[i]&&(o.preventDefault(),O(),s[i]())})}function Ut(){document.body.addEventListener("click",t=>{const e=t.target.closest("a");if(e&&e.hostname===window.location.hostname&&e.target!=="_blank"&&e.href.includes(".html")){if(e.hash&&e.pathname===window.location.pathname)return;t.preventDefault(),document.body.classList.add("page-leaving"),setTimeout(()=>{window.location.href=e.href},180)}})}function Kt(){const t=document.getElementById("projects"),e=document.getElementById("depth-world"),n=document.getElementById("projects-perspective"),o=Array.from(document.querySelectorAll(".tunnel-dot")),i=Array.from(document.querySelectorAll(".depth-slot")).map(A=>({el:A,index:Number(A.dataset.index||0),x:Number(A.dataset.x||0),y:Number(A.dataset.y||0),z:Number(A.dataset.z||0)}));if(!t||!e||i.length===0)return;const a=(i.length-1)*820;let c=window.scrollY,l=0,u=1200,w=-1,f=!0;const x=()=>window.innerWidth<=820;o.forEach(A=>{A.addEventListener("click",()=>{if(x())return;const j=Number(A.dataset.index||0),B=i[j];if(!B)return;const D=t.offsetHeight-window.innerHeight;if(D<=0)return;const W=Math.min(1,Math.max(0,-B.z/a)),G=t.getBoundingClientRect().top+window.scrollY+W*D;Ye(.45),window.scrollTo({top:G,behavior:re?"auto":"smooth"})})});const L=()=>{e.style.transform="",n&&(n.style.perspective=""),i.forEach(({el:A})=>{A.style.opacity="1",A.style.zIndex="",A.style.pointerEvents="auto",A.removeAttribute("aria-hidden"),A.classList.remove("is-active")})},F=()=>{if(x()){L(),it(0),f&&requestAnimationFrame(F);return}const A=window.scrollY,j=A-c;c=A,l+=(j-l)*.2;const B=Math.min(1,Math.abs(l)/85);it(B*Math.sign(l||1));const D=re?1200:1200-B*280;u+=(D-u)*.16,n&&(n.style.perspective=`${u.toFixed(0)}px`);const W=t.getBoundingClientRect(),H=W.height-window.innerHeight;let G=0;H>0&&(W.top<=0&&W.bottom>=window.innerHeight?G=Math.abs(W.top)/H:W.bottom<window.innerHeight&&(G=1));const P=G*a;e.style.transform=`translate3d(0px, 0px, ${P.toFixed(1)}px)`;let E=0,h=1/0;for(const k of i){const S=k.z+P,T=Math.abs(S);T<h&&(h=T,E=k.index);let R=0,y=!1,C="none";S>310||S<-470?R=0:S>120?R=Math.max(0,1-(S-120)/190):S>=-140?(R=1,y=!0,C="auto"):R=Math.max(0,1-(-140-S)/330),k.el.style.opacity=R.toFixed(3),k.el.style.zIndex=y?"20":R>0?"10":"1",k.el.style.pointerEvents=C,k.el.setAttribute("aria-hidden",String(!y)),k.el.classList.toggle("is-active",y)}E!==w&&(w=E,o.forEach((k,S)=>{k.classList.toggle("active",S===E)})),f&&requestAnimationFrame(F)};window.addEventListener("resize",()=>{x()&&L()}),document.addEventListener("visibilitychange",()=>{document.hidden?f=!1:f||(f=!0,c=window.scrollY,requestAnimationFrame(F))}),requestAnimationFrame(F)}function Zt(){const t=document.getElementById("ascii-canvas");if(!t)return;const e=t.getContext("2d");if(!e)return;const n=new Image;n.onload=()=>{const i=n.height/n.width,s=Math.floor(116*i*.62),a=document.createElement("canvas");a.width=116,a.height=s;const c=a.getContext("2d",{willReadFrequently:!0});c.imageSmoothingEnabled=!0,c.imageSmoothingQuality="high",c.drawImage(n,0,0,116,s);const l=c.getImageData(0,0,116,s).data,u=()=>{let r=0,m=0,p=0,M=0;const d=Math.max(6,Math.floor(s*.14));for(let v=0;v<d;v++)for(let I=0;I<116;I++){if(I>116*.18&&I<116*.82)continue;const N=(v*116+I)*4;r+=l[N],m+=l[N+1],p+=l[N+2],M++}return M>0?[r/M,m/M,p/M]:[148,162,174]},[w,f,x]=u(),L=760,F=L/(116*.62),A=F*.62,j=Math.ceil(s*F),B=Math.min(window.devicePixelRatio||1,2.5);t.width=Math.ceil(L*B),t.height=Math.ceil(j*B),e.setTransform(B,0,0,B,0,0);const D=" .'`^\",:;~-+*x=#%@",W=D.length-1,H=[],G=[],P=new Float32Array(116*s);for(let r=0;r<116*s;r++){const m=r*4;P[r]=(.2126*l[m]+.7152*l[m+1]+.0722*l[m+2])/255}const E=new Float32Array(116*s);for(let r=0;r<s;r++)for(let m=0;m<116;m++){const p=r*116+m;if(m===0||m===115||r===0||r===s-1){E[p]=P[p];continue}E[p]=(P[(r-1)*116+(m-1)]+2*P[(r-1)*116+m]+P[(r-1)*116+(m+1)]+2*P[r*116+(m-1)]+4*P[p]+2*P[r*116+(m+1)]+P[(r+1)*116+(m-1)]+2*P[(r+1)*116+m]+P[(r+1)*116+(m+1)])/16}for(let r=0;r<s;r++){const m=r/s;for(let p=0;p<116;p++){const M=p/116,d=(r*116+p)*4,v=l[d],I=l[d+1],N=l[d+2],X=P[r*116+p],K=Math.hypot(v-w,I-f,N-x)/255,le=(v-N)/255,ce=Math.pow((M-.49)/.25,2)+Math.pow((m-.42)/.3,2),ge=m>.55&&Math.pow((M-.44)/.46,2)+Math.pow((m-.94)/.44,2)<1,$e=X<.48&&(ce<1.35||ge),Me=le>.06&&X>.18&&ce<1.08,gt=K>.2&&(ce<1.25||ge);if(!$e&&!Me&&!gt)continue;let oe=1;if(m<.12&&(oe*=m/.12),M<.03&&(oe*=M/.03),M>.97&&(oe*=(1-M)/.03),m>.95&&(oe*=(1-m)/.05),oe<.15)continue;const de=p*A+A*.5,pe=r*F+F*.5,vt=Me?.42+X*.58:.96-X*.92,Ue=Math.min(1,Math.max(0,vt)),Ke=D[Math.floor(Ue*W)];if(Ke!==" "){let ne="#8E929B";Me&&X>.46?ne="#F2F0EA":K>.34&&X>.52?ne="#FF9F1C":X<.2?ne="#636874":Me&&(ne="#D5D7DE"),H.push({char:Ke,color:ne,alpha:Math.min(.98,oe*(.48+Ue*.52)),homeX:de,homeY:pe,x:de,y:pe,vx:0,vy:0})}if(p>0&&p<115&&r>0&&r<s-1){const ne=E[(r-1)*116+(p-1)],yt=E[(r-1)*116+p],Ze=E[(r-1)*116+(p+1)],wt=E[r*116+(p-1)],bt=E[r*116+(p+1)],Je=E[(r+1)*116+(p-1)],xt=E[(r+1)*116+p],Qe=E[(r+1)*116+(p+1)],et=-ne+Ze-2*wt+2*bt-Je+Qe,tt=-ne-2*yt-Ze+Je+2*xt+Qe,me=Math.hypot(et,tt);if(me>.11){const ot=Math.atan2(tt,et)*180/Math.PI,Ee=Math.abs(ot);let ie="+";Ee<22.5||Ee>157.5?ie="|":Ee>67.5&&Ee<112.5?ie="-":ot>0?ie="/":ie="\\";let Pe=ie;me>.52?Pe="#":me>.34&&(ie==="-"||ie==="|")&&(Pe=ie==="-"?"=":"|"),G.push({char:Pe,color:me>.3?"#FF9F1C":me>.19?"#F2F0EA":"#9DA2AD",alpha:Math.min(.98,oe*(.42+me*1.15)),homeX:de,homeY:pe,x:de,y:pe,vx:0,vy:0})}else $e&&(p+r)%3===0&&G.push({char:".",color:"#555A66",alpha:.3*oe,homeX:de,homeY:pe,x:de,y:pe,vx:0,vy:0})}}}let h=H;const k=document.getElementById("portrait-card"),S=document.getElementById("disp-hint"),T=Array.from(document.querySelectorAll("[data-portrait-mode]")),R=r=>{k&&(k.dataset.mode=r),T.forEach(m=>{const p=m.dataset.portraitMode===r;m.classList.toggle("is-active",p),m.setAttribute("aria-pressed",String(p))}),S&&(S.textContent=r==="edge"?"Sobel edge filter, move cursor":"Spring ASCII, move cursor"),h=r==="edge"?G:H,q()};T.forEach(r=>{r.addEventListener("click",()=>{const m=r.dataset.portraitMode||"ascii";O(),R(m)})}),e.font=`500 ${F.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`,e.textAlign="center",e.textBaseline="middle";const y={x:-9999,y:-9999,active:!1};let C=null;const _=()=>{e.clearRect(0,0,L,j);const r=104,m=r*r;let p=0;for(let M=0;M<h.length;M++){const d=h[M];if(y.active&&!re&&!Xe){const X=d.x-y.x,K=d.y-y.y,le=X*X+K*K;if(le<m&&le>.01){const ce=Math.sqrt(le),ge=(1-ce/r)*2.4;d.vx+=X/ce*ge,d.vy+=K/ce*ge}}const v=(d.homeX-d.x)*.1,I=(d.homeY-d.y)*.1;d.vx=(d.vx+v)*.78,d.vy=(d.vy+I)*.78,d.x+=d.vx,d.y+=d.vy;const N=Math.abs(d.homeX-d.x)+Math.abs(d.homeY-d.y)+Math.abs(d.vx)+Math.abs(d.vy);N>p&&(p=N),e.globalAlpha=d.alpha,e.fillStyle=d.color,e.fillText(d.char,d.x,d.y)}if(e.globalAlpha=1,y.active||p>.08)C=requestAnimationFrame(_);else{for(let M=0;M<h.length;M++){const d=h[M];d.x=d.homeX,d.y=d.homeY,d.vx=0,d.vy=0}e.clearRect(0,0,L,j);for(let M=0;M<h.length;M++){const d=h[M];e.globalAlpha=d.alpha,e.fillStyle=d.color,e.fillText(d.char,d.homeX,d.homeY)}e.globalAlpha=1,C=null}},q=()=>{C===null&&(C=requestAnimationFrame(_))};if(_(),!re&&!Xe){const r=m=>{const p=t.getBoundingClientRect();p.width<=0||p.height<=0||(y.x=(m.clientX-p.left)/p.width*L,y.y=(m.clientY-p.top)/p.height*j,y.active=!0,q())};t.addEventListener("pointermove",r,{passive:!0}),t.addEventListener("pointerenter",r,{passive:!0}),t.addEventListener("pointerleave",()=>{y.active=!1,y.x=-9999,y.y=-9999,q()},{passive:!0})}},n.onerror=()=>console.error("Failed to load portrait source"),n.src="/rsz_image.png"}function Jt(){const t=document.getElementById("bavaria-clock");if(!t)return;const e=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Berlin",hour:"2-digit",minute:"2-digit",hour12:!1,timeZoneName:"short"}),n=()=>{t.textContent=e.format(new Date)};n(),setInterval(n,3e4)}document.addEventListener("DOMContentLoaded",()=>{requestAnimationFrame(()=>Gt()),Ot(),_t(),Yt(),$t(),Ut(),Kt(),Zt(),Jt(),document.addEventListener("click",t=>{const e=document.getElementById("sidebar");!e||!e.classList.contains("open")||t.target.closest("#menu-toggle")||e.contains(t.target)||Oe(!1)}),document.addEventListener("keydown",t=>{if(t.key!=="Escape")return;const e=document.getElementById("sidebar");e&&e.classList.contains("open")&&Oe(!1);const n=document.getElementById("game-modal");n&&n.style.display==="block"&&window.closeGame()})});
