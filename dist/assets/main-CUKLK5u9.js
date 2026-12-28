import"./adaptive-fps-b15lSVGD.js";import{g as Q,S as Be,W as qe,o as Ge,a as Ye,P as je,h as He,p as Le,q as Xe,c as Oe,j as $e,V as ce,B as ve,e as Y,l as oe,m as me,C as O,A as pe}from"./ScrollTrigger-1GpQqcU2.js";Q.registerPlugin(Be);let de=0,ye=0,ie=0,Ee=!1,J=0,we=!1,be=null;const We=1.5;function Fe(e){const t=Number.isFinite(e)?e:0,n=Math.min(Math.abs(t)*.025,1.5);de=Math.max(de,n)}function _e(){Ee=!0,ie=We}function Ue(e){return new me({transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uPixelRatio:{value:e},uMouse:{value:new ce(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uCyan:{value:new O(65484)},uEmerald:{value:new O(3073658)},uMagenta:{value:new O(16711765)}},vertexShader:`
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
    `,fragmentShader:`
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
    `})}function Ke(){return new me({transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uMouse:{value:new ce(0,0)},uWarp:{value:0},uReducedMotion:{value:0},uCyan:{value:new O(65484)},uEmerald:{value:new O(3073658)},uMagenta:{value:new O(16711765)}},vertexShader:`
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
    `,fragmentShader:`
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
    `})}function Ze(){return new me({transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uVelocity:{value:0},uWarp:{value:0},uReducedMotion:{value:0},uCyan:{value:new O(65484)},uMagenta:{value:new O(16711765)}},vertexShader:`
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
    `,fragmentShader:`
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
    `})}function Je(){return new me({transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uWarp:{value:0}},vertexShader:`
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
        float d = length(c * vec2(1.0, 1.25));
        float pulse = 0.92 + sin(uTime * 0.45) * 0.08;
        float glow = smoothstep(0.65, 0.0, d) * 0.14 * pulse;
        vec3 emerald = vec3(0.03, 0.42, 0.30);
        vec3 warpTint = vec3(0.08, 0.55, 0.48);
        vec3 col = mix(emerald, warpTint, uWarp * 0.6);
        gl_FragColor = vec4(col, glow + glow * uWarp * 0.9);
      }
    `})}function Qe(e){const t=e?260:620,n=e?420:1250,o=e?38:34,i=new Float32Array(t*3),r=new Float32Array(t),a=new Float32Array(t),l=new Float32Array(t),c=new Float32Array(t);for(let m=0;m<t;m++){const P=Math.random()*Math.PI*2,k=14+Math.pow(Math.random(),.72)*(e?88:118),v=Math.cos(P)*k*1.25,h=Math.sin(P)*k*.72,f=(Math.random()-.5)*320-80;i[m*3]=v,i[m*3+1]=h,i[m*3+2]=f;const A=Math.random();r[m]=A>.94?5.8+Math.random()*2.8:2.1+Math.random()*2.6,a[m]=Math.random(),l[m]=.55+Math.random()*.9,c[m]=Math.random()}const s=new ve;s.setAttribute("position",new Y(i,3)),s.setAttribute("aSize",new Y(r,1)),s.setAttribute("aPhase",new Y(a,1)),s.setAttribute("aSpeed",new Y(l,1)),s.setAttribute("aType",new Y(c,1));const u=[],E=[],b=[],W=[],L=[],R=o*o;let V=0;for(let m=0;m<t&&V<n;m++){const P=i[m*3],k=i[m*3+1],v=i[m*3+2];let h=0;for(let f=m+1;f<t&&V<n&&h<3;f++){const A=i[f*3],B=i[f*3+1],T=i[f*3+2],C=P-A,K=k-B,Z=v-T;if(C*C+K*K+Z*Z<R){u.push(P,k,v,A,B,T),E.push(a[m],a[f]),b.push(l[m],l[f]),W.push(0,1);const te=c[m]>.85||c[f]>.85?.9:Math.random()*.7;L.push(te,te),h++,V++}}}const z=new ve;z.setAttribute("position",new oe(u,3)),z.setAttribute("aPhase",new oe(E,1)),z.setAttribute("aSpeed",new oe(b,1)),z.setAttribute("aSide",new oe(W,1)),z.setAttribute("aEdgeType",new oe(L,1));const M=e?90:220,p=new Float32Array(M*6),y=new Float32Array(M*2),x=new Float32Array(M*2),S=new Float32Array(M*2);for(let m=0;m<M;m++){const P=Math.random()*Math.PI*2,k=18+Math.random()*115,v=Math.cos(P)*k*1.25,h=Math.sin(P)*k*.78,f=(Math.random()-.5)*360-60,A=.5+Math.random()*1.1,B=Math.random(),T=m*6;p[T]=v,p[T+1]=h,p[T+2]=f,p[T+3]=v,p[T+4]=h,p[T+5]=f;const C=m*2;y[C]=0,y[C+1]=1,x[C]=A,x[C+1]=A,S[C]=B,S[C+1]=B}const F=new ve;return F.setAttribute("position",new Y(p,3)),F.setAttribute("aEnd",new Y(y,1)),F.setAttribute("aSpeed",new Y(x,1)),F.setAttribute("aSeed",new Y(S,1)),{nodeGeometry:s,synapseGeometry:z,streakGeometry:F}}function et(){var he,te;if(we)return be;const e=document.getElementById("webgl-container");if(!e)return null;const t=window.innerWidth<768,n=(he=window.matchMedia)==null?void 0:he.call(window,"(prefers-reduced-motion: reduce)");let o=n?n.matches:!1;const i=Math.min(window.devicePixelRatio||1,1.5);let r;try{r=new qe({antialias:!1,alpha:!0,powerPreference:t?"low-power":"high-performance",stencil:!1})}catch{return null}we=!0,r.outputColorSpace=Ge,r.setClearColor(66309,1),r.setPixelRatio(i),r.setSize(window.innerWidth,window.innerHeight),e.innerHTML="",e.appendChild(r.domElement);const a=new Ye,l=t?64:60,c=new je(l,window.innerWidth/window.innerHeight,.5,600);c.position.set(0,6,78);const{nodeGeometry:s,synapseGeometry:u,streakGeometry:E}=Qe(t),b=Ue(i),W=Ke(),L=Ze(),R=Je(),V=new He(s,b),z=new Le(u,W),M=new Le(E,L),p=new Xe(460,280),y=new Oe(p,R);y.position.set(0,0,-210);const x=new $e;x.add(z),x.add(V),a.add(y),a.add(x),a.add(M);const S=()=>{const g=o?1:0;b.uniforms.uReducedMotion.value=g,W.uniforms.uReducedMotion.value=g,L.uniforms.uReducedMotion.value=g};S();const F=new ce(0,0),m=new ce(0,0),P=g=>{o||(F.x=g.clientX/window.innerWidth*2-1,F.y=-(g.clientY/window.innerHeight*2-1))};window.addEventListener("pointermove",P,{passive:!0});const k=()=>{const g=Math.min(window.devicePixelRatio||1,1.5);c.aspect=window.innerWidth/window.innerHeight,c.updateProjectionMatrix(),r.setPixelRatio(g),r.setSize(window.innerWidth,window.innerHeight),b.uniforms.uPixelRatio.value=g};window.addEventListener("resize",k,{passive:!0});let v=null,h=document.hidden,f=performance.now(),A=0;const B=g=>{if(o||(A+=g),m.lerp(F,Math.min(1,g*4.5)),ye+=(de-ye)*Math.min(1,g*6.5),de*=Math.pow(.08,g),Ee){ie-=g,ie<=0&&(Ee=!1,ie=0);const ge=1-ie/We,Ne=ge<.16?ge/.16:Math.pow(Math.max(0,1-(ge-.16)/.84),2.1);J+=(Ne-J)*Math.min(1,g*14)}else J*=Math.pow(.04,g),J<.001&&(J=0);const D=o?0:J,ne=o?0:ye,Ce=l+ne*9.5+D*19;Math.abs(c.fov-Ce)>.04&&(c.fov+=(Ce-c.fov)*Math.min(1,g*7),c.updateProjectionMatrix()),o||(x.rotation.y=Math.sin(A*.09)*.08+m.x*.06,x.rotation.x=Math.cos(A*.07)*.04-m.y*.04,x.rotation.z=Math.sin(A*.05)*.025+D*.06),b.uniforms.uTime.value=A,b.uniforms.uMouse.value.copy(m),b.uniforms.uWarp.value=D,W.uniforms.uTime.value=A,W.uniforms.uMouse.value.copy(m),W.uniforms.uWarp.value=D,L.uniforms.uTime.value=A,L.uniforms.uVelocity.value=ne,L.uniforms.uWarp.value=D,R.uniforms.uTime.value=A,R.uniforms.uWarp.value=D,r.render(a,c)};function T(g){if(h){v=null;return}const D=Math.min(.05,Math.max(.001,(g-f)*.001));f=g,B(D),o?v=null:v=requestAnimationFrame(T)}const C=()=>{h=document.hidden,!h&&!o&&v===null&&(f=performance.now(),v=requestAnimationFrame(T))};document.addEventListener("visibilitychange",C);const K=g=>{o=g.matches,S(),o&&v!==null?(cancelAnimationFrame(v),v=null,B(0)):!o&&!h&&v===null&&(f=performance.now(),v=requestAnimationFrame(T))};(te=n==null?void 0:n.addEventListener)==null||te.call(n,"change",K);const Z=[];return o||(document.getElementById("projects")&&Z.push(Q.to(c.position,{scrollTrigger:{trigger:"#projects",start:"top bottom",end:"bottom top",scrub:1},z:-95,y:2,ease:"none"})),document.getElementById("explore")&&Z.push(Q.to(c.position,{scrollTrigger:{trigger:"#explore",start:"top bottom",end:"bottom top",scrub:1},x:6,z:-24,ease:"power2.inOut"}))),B(.016),!o&&!h&&(f=performance.now(),v=requestAnimationFrame(T)),be=()=>{var g;v!==null&&(cancelAnimationFrame(v),v=null),window.removeEventListener("pointermove",P),window.removeEventListener("resize",k),document.removeEventListener("visibilitychange",C),(g=n==null?void 0:n.removeEventListener)==null||g.call(n,"change",K),Z.forEach(D=>{var ne;(ne=D.scrollTrigger)==null||ne.kill(),D.kill()}),s.dispose(),u.dispose(),E.dispose(),p.dispose(),b.dispose(),W.dispose(),L.dispose(),R.dispose(),r.dispose(),we=!1},be}let ae=null,$=!1,xe=null;function fe(){if(typeof window>"u")return null;const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;if(!ae)try{ae=new e}catch{return null}return ae.state==="suspended"&&ae.resume().catch(()=>{}),ae}function tt(e){if(xe)return xe;const t=e.sampleRate,n=Math.floor(t*.9),o=e.createBuffer(1,n,t),i=o.getChannelData(0);for(let r=0;r<n;r++)i[r]=Math.random()*2-1;return xe=o,o}function Me(){return $=!$,$&&(fe(),j()),$}function ue(){if(!$)return;const e=fe();if(e)try{const t=e.currentTime,n=e.createOscillator(),o=e.createGain();n.type="sine",n.frequency.setValueAtTime(1650,t),n.frequency.exponentialRampToValueAtTime(2400,t+.022),o.gain.setValueAtTime(1e-4,t),o.gain.linearRampToValueAtTime(.022,t+.004),o.gain.exponentialRampToValueAtTime(1e-4,t+.028),n.connect(o),o.connect(e.destination),n.start(t),n.stop(t+.032)}catch{}}function j(){if(!$)return;const e=fe();if(e)try{const t=e.currentTime,n=e.createOscillator(),o=e.createOscillator(),i=e.createGain();n.type="triangle",o.type="sine",n.frequency.setValueAtTime(640,t),n.frequency.exponentialRampToValueAtTime(880,t+.055),o.frequency.setValueAtTime(960,t),o.frequency.exponentialRampToValueAtTime(1320,t+.065),i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(.045,t+.008),i.gain.exponentialRampToValueAtTime(1e-4,t+.11),n.connect(i),o.connect(i),i.connect(e.destination),n.start(t),o.start(t),n.stop(t+.12),o.stop(t+.12)}catch{}}function Te(e=1){if(!$)return;const t=fe();if(t)try{const n=Math.max(.2,Math.min(2,Number(e)||1)),o=t.currentTime,i=.55+n*.18,r=t.createBufferSource();r.buffer=tt(t);const a=t.createBiquadFilter();a.type="bandpass",a.Q.setValueAtTime(3.2,o),a.frequency.setValueAtTime(180,o),a.frequency.exponentialRampToValueAtTime(1400*n,o+i*.38),a.frequency.exponentialRampToValueAtTime(220,o+i);const l=t.createGain(),c=Math.min(.065,.028*n);l.gain.setValueAtTime(1e-4,o),l.gain.linearRampToValueAtTime(c,o+i*.22),l.gain.exponentialRampToValueAtTime(1e-4,o+i);const s=t.createOscillator(),u=t.createGain();s.type="sine",s.frequency.setValueAtTime(90,o),s.frequency.exponentialRampToValueAtTime(180+n*45,o+i*.4),s.frequency.exponentialRampToValueAtTime(55,o+i),u.gain.setValueAtTime(1e-4,o),u.gain.linearRampToValueAtTime(c*.6,o+i*.2),u.gain.exponentialRampToValueAtTime(1e-4,o+i),r.connect(a),a.connect(l),l.connect(t.destination),s.connect(u),u.connect(t.destination),r.start(o),r.stop(o+i+.02),s.start(o),s.stop(o+i+.02)}catch{}}const ke=[{id:"SYS.01",name:"ResViT-Tiny",desc:"Lightweight Hybrid Segmentation (FastResUNet) on Pascal VOC 2012",url:"https://github.com/tanish-ml/ResViT-Tiny"},{id:"SYS.02",name:"DocuMind",desc:"Local RAG Document Analyst Chatbot (LangChain + ChromaDB)",url:"https://github.com/tanish-ml/DocuMind"},{id:"SYS.03",name:"TubeIntel",desc:"AI YouTube Summarizer & Multi-Video Researcher (Streamlit + OpenAI)",url:"https://github.com/tanish-ml/TubeIntel"},{id:"SYS.04",name:"quantum-circuit-extraction",desc:"Quantum Circuit Dataset extraction pipeline from scientific literature",url:"https://github.com/tanish-ml/quantum-circuit-extraction"},{id:"SYS.05",name:"edge-device-ml-regression",desc:"ML Regression & Rule-Based models optimized for Edge Devices",url:"https://github.com/tanish-ml/edge-device-ml-regression"},{id:"SYS.06",name:"Cross-Device-BLE-Localization-System",desc:"Cross-Device Bluetooth Low Energy Localization System",url:"https://github.com/tanish-ml/Cross-Device-BLE-Localization-System"},{id:"SYS.07",name:"netmambaplus_xai",desc:"Explainable AI (XAI) interpretability applied to Netmamba+",url:"https://github.com/tanish-ml/netmambaplus_xai"}],nt=["help","whoami","about","ls projects","skills","goto about","goto projects","goto explore","goto skill-tree","goto dl","goto fl","warp","sfx","contact","clear","exit"];let I=null,G=null,N=null,w=null,U=!1,Se=!1,re=null,se={onWarp:null,onToggleSFX:null};const _=[];let X=-1;function d(e,t,n){const o=document.createElement(e);return t&&(o.className=t),n!==void 0&&(o.textContent=n),o}function q(e,t=""){if(!N)return;const n=d("div",`tcli-line ${t}`.trim());typeof e=="string"?n.textContent=e:n.appendChild(e),N.appendChild(n),N.scrollTop=N.scrollHeight}function ot(e){const t=d("div","tcli-echo"),n=d("span","tcli-prompt","tanish@edge:~$"),o=d("span","tcli-echo-cmd",e);t.append(n,o),q(t)}function ze(){if(!N)return;const e=d("div","tcli-banner");e.append(d("div","tcli-banner-title","TANISH_OS v2.6 // NEURAL_MAINFRAME CLI"),d("div","tcli-banner-sub",'Connected via encrypted edge relay. Type "help" for available commands or tap a chip below.')),N.appendChild(e)}function Ie(e,t,n="tcli-link"){const o=d("a",n,e);return o.href=t,o.target="_blank",o.rel="noopener noreferrer",o.addEventListener("mouseenter",()=>ue()),o.addEventListener("click",()=>j()),o}function Pe(e){const t=e.trim();if(!t)return;j(),_.unshift(t),_.length>40&&_.pop(),X=-1,ot(t);const n=t.toLowerCase().replace(/\s+/g," "),[o,...i]=n.split(" "),r=i.join(" ");if(n==="help"||n==="?"){const a=d("div","tcli-help-grid");[["help","Show this command directory"],["whoami / about","Profile & research focus"],["ls projects","List all 7 GitHub repositories"],["skills","Core ML, Edge AI & Systems stack"],["goto <target>","about | projects | explore | skill-tree | dl | fl"],["warp","Trigger WebGL hyperspace warp burst"],["sfx","Toggle procedural Web Audio SFX"],["contact","Email, GitHub, LinkedIn & Instagram"],["clear","Clear terminal output buffer"],["exit","Close neural terminal overlay"]].forEach(([c,s])=>{const u=d("div","tcli-help-row");u.append(d("span","tcli-cmd-tag",c),d("span","tcli-cmd-desc",s)),a.appendChild(u)}),q(a);return}if(n==="whoami"||n==="about"){const a=d("div","tcli-block");a.append(d("div","tcli-accent-cyan","TANISH MITTAL // MACHINE LEARNING ENGINEER"),d("div","tcli-text","Architecting lightweight neural networks, RAG pipelines, explainable AI tooling, and edge-ready computer vision systems."),d("div","tcli-muted","[ FOCUS: EDGE_AI | COMPUTER_VISION | GENERATIVE_NLP | XAI ]")),q(a);return}if(n==="ls projects"||n==="ls -la projects"||n==="projects"||n==="ls"){const a=d("div","tcli-project-list");a.appendChild(d("div","tcli-muted",`total ${ke.length} active repositories`)),ke.forEach(l=>{const c=d("div","tcli-project-row"),s=d("div","tcli-project-top");s.append(d("span","tcli-sys-id",l.id),Ie(l.name,l.url,"tcli-link tcli-project-link")),c.append(s,d("div","tcli-project-desc",l.desc)),a.appendChild(c)}),q(a);return}if(n==="skills"){const a=d("div","tcli-block");[["ML / AI","PyTorch, Transformers, LangChain, ChromaDB, OpenCV, XAI, Scikit-learn"],["EDGE / IOT","Quantization, BLE Localization, Regression & Rule-Based Edge Models"],["SYSTEMS","Python, C++, JavaScript/ES6+, Three.js, GLSL, D3.js, Vite, Git"],["VISUAL","Interactive Scrollytelling, Neural Architecture Visualization, Shaders"]].forEach(([c,s])=>{const u=d("div","tcli-kv");u.append(d("span","tcli-cmd-tag",`[${c}]`),d("span","tcli-text",s)),a.appendChild(u)}),q(a);return}if(o==="goto"||o==="cd"||o==="open"){const l={about:{type:"hash",target:"#about",label:"About / Hero"},projects:{type:"hash",target:"#projects",label:"Projects Tunnel"},explore:{type:"hash",target:"#explore",label:"Explore Vault"},"skill-tree":{type:"page",target:"skill-tree.html",label:"Skill Tree (D3)"},skills:{type:"page",target:"skill-tree.html",label:"Skill Tree (D3)"},dl:{type:"page",target:"deep-learning-architecture.html",label:"Deep Learning Scrollytelling"},"deep-learning":{type:"page",target:"deep-learning-architecture.html",label:"Deep Learning Scrollytelling"},fl:{type:"page",target:"federated-learning.html",label:"Federated Edge AI"},federated:{type:"page",target:"federated-learning.html",label:"Federated Edge AI"}}[r];if(!l){q(`Invalid target "${r||"(empty)"}". Try: goto about | projects | explore | skill-tree | dl | fl`,"tcli-error");return}if(q(`> Routing to ${l.label}...`,"tcli-accent-cyan"),l.type==="hash"){const c=document.querySelector(l.target);ee(),c?c.scrollIntoView({behavior:"smooth",block:"start"}):window.location.hash=l.target}else setTimeout(()=>{window.location.href=l.target},220);return}if(n==="warp"){typeof se.onWarp=="function"&&se.onWarp(),Te(1.45),q("> HYPERSPACE ENGAGED :: neural velocity spike active for 1.5s","tcli-accent-magenta");return}if(n==="sfx"){const a=typeof se.onToggleSFX=="function"?!!se.onToggleSFX():Me();q(`> AUDIO_SYNTH :: ${a?"ONLINE [SFX: ON]":"MUTED [SFX: OFF]"}`,a?"tcli-accent-cyan":"tcli-muted");return}if(n==="contact"){const a=d("div","tcli-block");[["EMAIL","tanishmittal2212@gmail.com","https://mail.google.com/mail/?view=cm&fs=1&to=tanishmittal2212@gmail.com"],["GITHUB","github.com/tanish-ml","https://github.com/tanish-ml"],["LINKEDIN","linkedin.com/in/tanish-mittal-42318924a","https://www.linkedin.com/in/tanish-mittal-42318924a/"],["INSTAGRAM","@nottanishmittal","https://www.instagram.com/nottanishmittal/"]].forEach(([c,s,u])=>{const E=d("div","tcli-kv");E.append(d("span","tcli-cmd-tag",c),Ie(s,u)),a.appendChild(E)}),q(a);return}if(n==="clear"||n==="cls"){N&&(N.innerHTML=""),ze();return}if(n==="exit"||n==="quit"||n==="close"){ee();return}q(`command not found: "${t}". Type "help" for valid commands.`,"tcli-error")}function at(){return G?Array.from(G.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(e=>e.offsetParent!==null):[]}function it(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault(),U?ee():De();return}if(U){if(e.key==="Escape"){e.preventDefault(),ee();return}if(e.key==="Tab"){const t=at();if(t.length===0)return;const n=t[0],o=t[t.length-1];e.shiftKey?(document.activeElement===n||!G.contains(document.activeElement))&&(e.preventDefault(),o.focus()):(document.activeElement===o||!G.contains(document.activeElement))&&(e.preventDefault(),n.focus())}}}function rt(){I=d("div","tcli-overlay"),I.id="terminal-cli-overlay",I.hidden=!0,I.setAttribute("aria-hidden","true"),G=d("div","tcli-modal"),G.setAttribute("role","dialog"),G.setAttribute("aria-modal","true"),G.setAttribute("aria-label","Cyberpunk Terminal CLI");const e=d("div","tcli-header"),t=d("div","tcli-title-wrap"),n=d("span","tcli-status-dot");n.setAttribute("aria-hidden","true");const o=d("span","tcli-title","TANISH_OS // NEURAL_TERMINAL");t.append(n,o);const i=d("div","tcli-header-controls");i.appendChild(d("span","tcli-hint","ESC"));const r=d("button","tcli-close-btn","[X]");r.type="button",r.setAttribute("aria-label","Close terminal"),r.addEventListener("mouseenter",()=>ue()),r.addEventListener("click",()=>{j(),ee()}),i.appendChild(r),e.append(t,i);const a=d("div","tcli-chips");["help","ls projects","skills","warp","sfx","contact"].forEach(s=>{const u=d("button","tcli-chip",s);u.type="button",u.addEventListener("mouseenter",()=>ue()),u.addEventListener("click",()=>{Pe(s),w==null||w.focus()}),a.appendChild(u)}),N=d("div","tcli-output"),N.setAttribute("role","log"),N.setAttribute("aria-live","polite");const l=d("form","tcli-input-row"),c=d("label","tcli-prompt","tanish@edge:~$");c.htmlFor="tcli-input",w=d("input","tcli-input"),w.id="tcli-input",w.type="text",w.autocomplete="off",w.spellcheck=!1,w.placeholder="type a command (e.g. ls projects, warp, help)",l.addEventListener("submit",s=>{s.preventDefault();const u=w.value;w.value="",Pe(u)}),w.addEventListener("keydown",s=>{if(s.key==="ArrowUp"){if(s.preventDefault(),_.length===0)return;X=Math.min(_.length-1,X+1),w.value=_[X]}else if(s.key==="ArrowDown")s.preventDefault(),X<=0?(X=-1,w.value=""):(X--,w.value=_[X]);else if(s.key==="Tab"&&!s.shiftKey&&w.value.trim()){const u=w.value.trim().toLowerCase(),E=nt.find(b=>b.startsWith(u));E&&E!==u&&(s.preventDefault(),w.value=E)}}),l.append(c,w),G.append(e,a,N,l),I.appendChild(G),I.addEventListener("mousedown",s=>{s.target===I&&ee()}),document.body.appendChild(I),ze()}function Ve({onWarp:e,onToggleSFX:t}={}){se={onWarp:e||null,onToggleSFX:t||null},!Se&&(Se=!0,rt(),document.addEventListener("keydown",it))}function De(){Se||Ve(),!(!I||U)&&(re=document.activeElement instanceof HTMLElement?document.activeElement:null,U=!0,I.hidden=!1,I.setAttribute("aria-hidden","false"),requestAnimationFrame(()=>{I.classList.add("is-open"),w==null||w.focus({preventScroll:!0})}),j())}function ee(){var n,o;if(!I||!U)return;U=!1,I.classList.remove("is-open"),I.setAttribute("aria-hidden","true");const e=()=>{!U&&I&&(I.hidden=!0)};((o=(n=window.matchMedia)==null?void 0:n.call(window,"(prefers-reduced-motion: reduce)"))==null?void 0:o.matches)?e():setTimeout(e,220),re&&typeof re.focus=="function"&&re.focus({preventScroll:!0}),re=null}Q.registerPlugin(Be);const H=window.matchMedia("(prefers-reduced-motion: reduce)").matches,le=window.matchMedia("(hover: none) and (pointer: coarse)").matches;function Ae(e){const t=document.getElementById("sidebar"),n=document.getElementById("menu-toggle");t&&(t.classList.toggle("open",e),t.setAttribute("aria-hidden",String(!e)),t.toggleAttribute("inert",!e),n&&n.setAttribute("aria-expanded",String(e)))}window.toggleMenu=function(){const e=document.getElementById("sidebar");e&&Ae(!e.classList.contains("open"))};window.openGame=function(e){const t=document.getElementById("game-frame"),n=document.getElementById("game-modal");!t||!n||(t.src=e,n.style.display="block",document.body.style.overflow="hidden",document.body.classList.add("modal-active"))};window.closeGame=function(){const e=document.getElementById("game-frame"),t=document.getElementById("game-modal");!e||!t||(t.style.display="none",e.src="",document.body.style.overflow="",document.body.classList.remove("modal-active"))};function Re(e){const t=document.getElementById("sfx-toggle");t&&(t.textContent=e?"[SFX: ON]":"[SFX: OFF]",t.setAttribute("aria-pressed",String(!!e)))}function st(){const e=document.getElementById("terminal-toggle"),t=document.getElementById("sfx-toggle");e&&e.addEventListener("click",()=>{j(),De()}),t&&t.addEventListener("click",()=>{const n=Me();Re(n),n&&j()}),document.querySelectorAll(".interactive").forEach(n=>{n.addEventListener("pointerenter",()=>{le||ue()}),n.addEventListener("click",()=>{n.id==="sfx-toggle"||n.id==="terminal-toggle"||j()})}),Ve({onWarp:()=>{_e(),Te(1)},onToggleSFX:()=>{const n=Me();Re(n),n&&j()}})}function lt(){document.body.addEventListener("click",e=>{const t=e.target.closest("a");if(t&&t.hostname===window.location.hostname&&t.target!=="_blank"&&t.href.includes(".html")){if(t.hash&&t.pathname===window.location.pathname)return;e.preventDefault(),document.body.classList.add("page-leaving"),setTimeout(()=>{window.location.href=t.href},300)}})}function ct(){if(H||le)return;const e=document.getElementById("cyber-cursor");if(!e)return;e.style.display="block";let t=-100,n=-100,o=-100,i=-100;const r=document.getElementById("hud-coords");window.addEventListener("mousemove",l=>{if(t=l.clientX,n=l.clientY,r){const s=String(Math.round(l.clientX)).padStart(3,"0"),u=String(Math.round(l.clientY)).padStart(3,"0");r.textContent=`X:${s} Y:${u}`}const c=!!l.target.closest(".interactive, a, button, [role='button']");e.classList.toggle("is-hover",c)},{passive:!0}),window.addEventListener("mousedown",()=>e.classList.add("is-down"),{passive:!0}),window.addEventListener("mouseup",()=>e.classList.remove("is-down"),{passive:!0});const a=()=>{o+=(t-o)*.22,i+=(n-i)*.22,e.style.transform=`translate3d(${o.toFixed(1)}px, ${i.toFixed(1)}px, 0)`,requestAnimationFrame(a)};requestAnimationFrame(a)}function dt(){if(H||le)return;const e=document.getElementById("hero-cta");e&&(e.addEventListener("mousemove",t=>{const n=e.getBoundingClientRect(),o=t.clientX-(n.left+n.width/2),i=t.clientY-(n.top+n.height/2),r=Math.max(-8,Math.min(8,o*.14)),a=Math.max(-6,Math.min(6,i*.18));e.style.transform=`translate3d(${r.toFixed(1)}px, ${a.toFixed(1)}px, 0)`}),e.addEventListener("mouseleave",()=>{e.style.transform="translate3d(0px, 0px, 0px)"}))}function ut(){if(H||le)return;const e=document.getElementById("ascii-frame");e&&(e.addEventListener("mousemove",t=>{const n=e.getBoundingClientRect(),o=(t.clientX-n.left)/n.width-.5,i=(t.clientY-n.top)/n.height-.5,r=o*8,a=-i*8;e.style.transform=`rotateX(${a.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg)`}),e.addEventListener("mouseleave",()=>{e.style.transform="rotateX(0deg) rotateY(0deg)"}))}function mt(){H||le||document.querySelectorAll(".explore-card, #arcade .card").forEach(e=>{e.addEventListener("mousemove",t=>{const n=e.getBoundingClientRect(),o=t.clientX-n.left,i=t.clientY-n.top,r=n.width/2,a=n.height/2,l=(i-a)/a*-4.5,c=(o-r)/r*4.5;e.style.transform=`perspective(1000px) rotateX(${l.toFixed(2)}deg) rotateY(${c.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`}),e.addEventListener("mouseleave",()=>{e.style.transform="perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)"})})}function pt(){const e=document.getElementById("circuit-spine-fill"),t=document.getElementById("circuit-spine-node"),n=document.getElementById("hud-depth"),o=()=>{const i=document.documentElement.scrollHeight-window.innerHeight,r=i>0?Math.min(1,Math.max(0,window.scrollY/i)):0;if(e&&(e.style.transform=`scaleY(${r.toFixed(4)})`),t&&e&&e.parentElement){const a=e.parentElement.clientHeight;t.style.transform=`translate3d(0, ${(r*a).toFixed(1)}px, 0)`}n&&(n.textContent=`DEPTH: ${String(Math.round(r*100)).padStart(2,"0")}%`)};window.addEventListener("scroll",o,{passive:!0}),window.addEventListener("resize",o,{passive:!0}),o()}function ft(){H||Q.utils.toArray("#explore .card, #explore .section-header").forEach(e=>{Q.from(e,{scrollTrigger:{trigger:e,start:"top 90%",toggleActions:"play none none reverse"},y:50,opacity:0,duration:.8,ease:"back.out(1.2)"})})}function ht(){const e=document.getElementById("projects"),t=document.getElementById("depth-world"),n=document.getElementById("projects-perspective"),o=document.getElementById("tunnel-marquee-track"),i=document.getElementById("tunnel-current"),r=Array.from(document.querySelectorAll(".tunnel-dot")),a=Array.from(document.querySelectorAll(".depth-slot")).map(p=>({el:p,index:Number(p.dataset.index||0),x:Number(p.dataset.x||0),y:Number(p.dataset.y||0),z:Number(p.dataset.z||0)}));if(!e||!t||a.length===0)return;const l=8400;let c=window.scrollY,s=0,u=1200,E=1200,b=0,W=-1,L=-1,R=!0;const V=()=>window.innerWidth<=768;r.forEach(p=>{p.addEventListener("click",()=>{if(V())return;const y=Number(p.dataset.index||0),x=a[y];if(!x)return;const S=e.offsetHeight-window.innerHeight;if(S<=0)return;const F=Math.min(1,Math.max(0,-x.z/l)),P=e.getBoundingClientRect().top+window.scrollY+F*S;Te(.45),window.scrollTo({top:P,behavior:H?"auto":"smooth"})})});const z=()=>{t.style.transform="",n&&(n.style.perspective=""),a.forEach(({el:p})=>{p.style.opacity="1",p.style.pointerEvents="auto",p.removeAttribute("aria-hidden"),p.classList.remove("is-active")})},M=()=>{if(V()){z(),Fe(0),R&&requestAnimationFrame(M);return}const p=window.scrollY,y=p-c;c=p,s+=(y-s)*.2;const x=Math.min(1,Math.abs(s)/85);if(Math.abs(y)>2&&(W=y>0?-1:1),Fe(x*Math.sign(s||1)),u=H?1200:1200-x*450,E+=(u-E)*.14,n&&(n.style.perspective=`${E.toFixed(0)}px`),o&&!H){b+=W*(.65+x*3.8);const h=o.scrollWidth/2;h>0&&(b<=-h&&(b+=h),b>=0&&(b-=h),o.style.transform=`translate3d(${b.toFixed(1)}px, 0, 0)`)}const S=e.getBoundingClientRect(),F=S.height-window.innerHeight;let m=0;F>0&&(S.top<=0&&S.bottom>=window.innerHeight?m=Math.abs(S.top)/F:S.bottom<window.innerHeight&&(m=1));const P=m*l;t.style.transform=`translate3d(0px, 0px, ${P.toFixed(1)}px)`;let k=0,v=1/0;for(const h of a){const f=h.z+P,A=Math.abs(f);A<v&&(v=A,k=h.index);let B=0,T=!1,C="none";f>350?(B=0,C="none"):f>250?(B=Math.max(0,1-(f-250)/100),C="none"):f>=-500?(B=1,T=!0,C="auto"):(B=.12+Math.max(0,Math.min(1,1-(-500-f)/3400))*.43,C="none"),h.el.style.opacity=B.toFixed(3),h.el.style.pointerEvents=C,h.el.setAttribute("aria-hidden",String(!T)),h.el.classList.toggle("is-active",T)}k!==L&&(L=k,i&&(i.textContent=`SYS.${String(k+1).padStart(2,"0")}`),r.forEach((h,f)=>{h.classList.toggle("active",f===k)})),R&&requestAnimationFrame(M)};window.addEventListener("resize",()=>{V()&&z()}),document.addEventListener("visibilitychange",()=>{document.hidden?R=!1:R||(R=!0,c=window.scrollY,requestAnimationFrame(M))}),requestAnimationFrame(M)}function gt(){const e=document.getElementById("ascii-canvas");if(!e)return;const t=e.getContext("2d");if(!t)return;const n=new Image;n.onload=()=>{const i=n.height/n.width,r=Math.floor(92*i*.6),a=document.createElement("canvas");a.width=92,a.height=r;const l=a.getContext("2d",{willReadFrequently:!0});l.drawImage(n,0,0,92,r);const c=l.getImageData(0,0,92,r).data,s=800/92,u=s*.6;e.width=Math.ceil(92*u),e.height=Math.ceil(r*s),t.clearRect(0,0,e.width,e.height),t.font=`bold ${s}px "Courier New", monospace`,t.textBaseline="top";const E=' .\\`^",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',b=E.length-1,W=10;let L=0;const R=()=>{const V=Math.min(L+W,r),z={"#ffffff":[],"#33ff33":[],"#009933":[]};for(let M=L;M<V;M++){const p=M*s;for(let y=0;y<92;y++){const x=(M*92+y)*4,S=(.2126*c[x]+.7152*c[x+1]+.0722*c[x+2])/255,F=E[Math.floor(S*b)];if(F!==" "){const m=S>.6?"#ffffff":S>.3?"#33ff33":"#009933";z[m].push(F,y*u,p)}}}for(const[M,p]of Object.entries(z))if(p.length!==0){t.fillStyle=M;for(let y=0;y<p.length;y+=3)t.fillText(p[y],p[y+1],p[y+2])}L=V,L<r&&requestAnimationFrame(R)};requestAnimationFrame(R)},n.onerror=()=>console.error("Failed to load ascii-portrait.webp"),n.src="/ascii-portrait.webp"}function vt(){const e=document.getElementById("decoder");if(!e||H)return;const t="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!";let n=null;function o(){let i=0;clearInterval(n);const r=e.dataset.value||"";n=setInterval(()=>{e.innerText=r.split("").map((a,l)=>l<i?a:t[Math.floor(Math.random()*t.length)]).join(""),i>=r.length&&clearInterval(n),i+=1/3},30)}o(),e.addEventListener("mouseenter",o)}document.addEventListener("DOMContentLoaded",()=>{requestAnimationFrame(()=>et()),st(),lt(),ct(),dt(),ut(),mt(),pt(),ft(),ht(),vt(),gt(),document.addEventListener("click",e=>{const t=document.getElementById("sidebar");!t||!t.classList.contains("open")||e.target.closest("#menu-toggle")||t.contains(e.target)||Ae(!1)}),document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const t=document.getElementById("sidebar");t&&t.classList.contains("open")&&Ae(!1);const n=document.getElementById("game-modal");n&&n.style.display==="block"&&window.closeGame()})});
