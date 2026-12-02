// Paredão 3D: cavalo cromado girando, crina na cor do tema, fumaça saindo do nariz
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const MODELS = { final: { nose: [0.5, 0.45, 0.99], face: [0, -0.3, 1], shift: 0, yaw: 0, swing: 0.4 }, cavalo: { nose: [0.536, 0.43, 0.99], face: [0, -0.3, 1], shift: 1, yaw: 0 }, unicornio: { nose: [0.712, 0.468, 0.99], face: [0.5, -0.3, 0.86], shift: 0, yaw: -0.25 } };
const CACHE = {};
const loadModel = url => CACHE[url] || (CACHE[url] = new Promise((ok, no) => { const l = new GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); l.load(url, ok, undefined, e => { delete CACHE[url]; no(e); }); }));
const cssColor = v => { try { return new THREE.Color(v.trim() || '#3ee8ff'); } catch (e) { return new THREE.Color('#3ee8ff'); } };

function mount(host, o = {}) {
  const url = o.url || 'cavalo3d.glb', MD = MODELS[/unicornio/.test(url) ? 'unicornio' : /paredao3d/.test(url) ? 'final' : 'cavalo'];
  const NOSE = new THREE.Vector3(...MD.nose), FACE = new THREE.Vector3(...MD.face).normalize();
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = /unicornio|paredao3d/.test(o.url || '') && !/paredao3d/.test(o.url || '') ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; R.toneMappingExposure = 0.95;
  R.domElement.className = 'pd3d'; host.appendChild(R.domElement);
  const S = new THREE.Scene(); const pm = new THREE.PMREMGenerator(R);
  const envS = new THREE.Scene(); envS.background = new THREE.Color(0x030406);
  const strip = (w, h, x, y, z, k, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envS.add(m); };
  strip(7, .7, 0, 4.5, 2.5, 5, '#ffffff'); strip(.6, 6, -4.5, 1, 1.5, 4, '#ffffff'); strip(.6, 6, 4.5, .5, -1, 3, '#d8ecff');
  strip(9, 1.2, 0, -3.5, 3.5, 1.4, '#8fa6c8'); strip(3, 3, 0, 1, -5, 1.8, '#ffffff'); strip(.4, 4, 2.5, 2, 4, 3.5, '#ffffff'); strip(5, 2.2, 0, 2.2, 4.5, 2.4, '#eef6ff'); strip(2.5, 5, -3, 0, 4, 1.6, '#cfe0ff');
  const envChrome = pm.fromScene(envS, 0.015).texture, envRoom = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  S.environment = /unicornio/.test(o.url || '') ? envRoom : envChrome;
  const C = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(1.2, 1.6, 2); S.add(key); S.add(new THREE.AmbientLight(0xffffff, 0.25));
  const rimA = new THREE.PointLight(0x3ee8ff, 5, 3), rimB = new THREE.PointLight(0x3ee8ff, 3.5, 3); rimA.position.set(-0.7, 0.45, -0.5); rimB.position.set(0.75, 0.1, -0.35); S.add(rimA, rimB);
  const pivot = new THREE.Group(); S.add(pivot);
  const U = { uC: { value: new THREE.Color('#3ee8ff') }, uRain: { value: 0 }, uT: { value: 0 }, uP: { value: .7 }, uWave: { value: 0 }, uInt: { value: 0.6 }, uOn: { value: 1 }, uMode: { value: 1 }, uBeat: { value: 0 } };
  const CV = { yMin: { value: 0 }, yMax: { value: 1 } };
  let model = null, center = new THREE.Vector3(), nose = NOSE.clone();
  // fumaça: bolinhas de luz que saem do nariz, sobem um pouco e se espalham
  const N = 36, sg = new THREE.BufferGeometry(), sp = new Float32Array(N * 3), sa = new Float32Array(N), sc = new Float32Array(N * 3);
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('a', new THREE.BufferAttribute(sa, 1)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uS: { value: 1 } },
    vertexShader: 'attribute float a; varying float va; varying vec3 vc; void main(){ va=a; vc=color; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(5.0+26.0*(1.0-a))*uS/-mv.z; }'.replace('uS', 'uS').replace('void main', 'uniform float uS; void main'),
    fragmentShader: 'varying float va; varying vec3 vc; void main(){ float d=length(gl_PointCoord-.5); float k=smoothstep(.5,.0,d); gl_FragColor=vec4(vc*k*va*.9,k*va); }' });
  const smoke = new THREE.Points(sg, sm); smoke.frustumCulled = false; S.add(smoke);
  const parts = Array.from({ length: N }, (_, i) => ({ life: 1 + i / N, v: new THREE.Vector3(), p: new THREE.Vector3(), h: 0 }));

  loadModel(url).then(g => {
    model = g.scene.clone(true);
    if (MD === MODELS.final) {
      const PART = { 0: 'letreiro', 12: 'letreiro', 1: 'crina', 2: 'crina', 6: 'crina', 8: 'crina', 3: 'crina', 4: 'crina', 5: 'crina', 9: 'crina', 13: 'olhos', 14: 'olhos' }, FULL = new Set([1, 3, 4, 9, 13, 14]);
      model.traverse(n => { if (!n.isMesh) return; const mm = /tripo_part_(\d+)/.exec(n.name || '') || /tripo_part_(\d+)/.exec((n.parent && n.parent.name) || ''); const idx = mm ? +mm[1] : -1;
        const old = n.material; const mat = new THREE.MeshBasicMaterial({ map: old.map, toneMapped: false }); n.material = mat;
        const on = PART[idx] ? 1 : 0;
        mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { uZoneOn: { value: on }, uFull: { value: FULL.has(idx) ? 1 : 0 }, uYMin: CV.yMin, uYMax: CV.yMax });
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWY;').replace('#include <project_vertex>', '#include <project_vertex>\nvWY=(modelMatrix*vec4(transformed,1.0)).y;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vWY;uniform float uT,uRain,uInt,uP,uOn,uYMin,uYMax,uMode,uBeat,uZoneOn,uFull;uniform vec3 uC;
vec3 hsvC(float h){vec3 k=clamp(abs(mod(h*6.0+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return k*k*(3.-2.*k);}`).replace('#include <opaque_fragment>', `
vec3 base=diffuseColor.rgb;
vec3 sc=pow(max(base,vec3(0.)),vec3(1./2.2));
float mxv=max(sc.r,max(sc.g,sc.b)),mnv=min(sc.r,min(sc.g,sc.b));
float sat=(mxv-mnv)/(mxv+1e-4);
float cy=smoothstep(.05,.14,min(sc.g,sc.b)-sc.r);
float msk=mix(max(smoothstep(.34,.52,sat)*smoothstep(.16,.34,mxv),cy),smoothstep(.02,.12,mxv),uFull);
float hh=clamp((vWY-uYMin)/(uYMax-uYMin),0.,1.);
float gK=msk*uZoneOn*uOn;
float p=uP;
if(uMode>2.5){float w=fract(hh*2.2-uBeat*.5);p=.15+1.4*pow(smoothstep(.0,.18,w)*(1.-smoothstep(.18,.45,w)),1.5);}
vec3 gGlow=mix(uC,hsvC(fract(hh*1.6-uBeat*.25)),uRain);
float lum=dot(base,vec3(.2126,.7152,.0722));
float tint=gK*clamp(uInt*1.6,0.,1.);
vec3 col=base*.86;
col=mix(col,gGlow*(.15+lum*1.5),tint*(.55+.45*min(p,1.)));
col=mix(col,col*.28,tint*(1.-min(p,1.)));
col+=gGlow*gK*uInt*p*.9;
outgoingLight=col;
#include <opaque_fragment>`);
        }; mat.customProgramCacheKey = () => 'cv' + idx; });
    } else
    model.traverse(n => { if (!n.isMesh) return; const t = n.material.map;
      // acabamento do logo 2D: a própria textura do modelo, sem cromo
      const vc = !!(n.geometry && n.geometry.attributes.color);
      const m = new THREE.MeshStandardMaterial({ map: t || null, vertexColors: vc, metalness: vc ? 1.0 : 0.25, roughness: vc ? 0.16 : 0.5, envMapIntensity: vc ? 1.25 : 1.0 });
      if (vc) { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
        // Crina viva: o prata continua prata; só a crina, os olhos, a marca e o letreiro acendem na cor do tema, pulsando
        sh.vertexShader = 'varying float vY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vY=position.y;');
        sh.fragmentShader = 'uniform vec3 uC; uniform float uRain; uniform float uT; uniform float uP; uniform float uWave; varying float vY;\n' +
          'vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}\n' +
          sh.fragmentShader.replace('#include <color_fragment>', `
  float lum = vColor.r, gm = vColor.g, zl = vColor.b;
  vec3 tint = mix(uC, hsv2rgb(vec3(fract(vY*1.6 - uT*.12), .85, 1.)), uRain);
  float w = fract(vY*2.2 - uWave); float wave = .55 + .9*pow(smoothstep(0.,.18,w)*(1.-smoothstep(.18,.45,w)), 1.5);
  float pul = uP*(.45 + .55*wave);
  vec3 silver = vec3(.93,.95,.98);
  diffuseColor.rgb = mix(silver, tint*.18, gm);
  float gK = gm * pul;`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += tint * gm * (.35 + 1.25*gK);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, .0, gm);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .35, gm);');
      }; m.customProgramCacheKey = () => 'pd3dv'; n.material = m; return; }
      m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { uShift: { value: MD.shift } });
        sh.fragmentShader = 'uniform vec3 uC; uniform float uRain; uniform float uT; uniform float uShift;\n' +
          'vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}\n' +
          'vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}\n' +
          sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  if (uShift > .5) {
    vec3 hv = rgb2hsv(diffuseColor.rgb); vec3 th = rgb2hsv(uC);
    float glow = smoothstep(.2,.4,hv.y);      // o que é azul (crina, marca, letras, olhos) vai para a cor do tema
    vec3 metal = diffuseColor.rgb;
    vec3 col = hsv2rgb(vec3(th.x, max(hv.y, .7), hv.z));
    diffuseColor.rgb = mix(metal, col, glow);
  }`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if (uShift > .5) { vec3 h2 = rgb2hsv(diffuseColor.rgb); totalEmissiveRadiance += diffuseColor.rgb * smoothstep(.3,.55,h2.y) * .35; }`);
      };
      m.customProgramCacheKey = () => 'pd3d' + MD.shift + (vc ? 'v' : 't'); n.material = m; });
    const bx = new THREE.Box3().setFromObject(model); bx.getCenter(center); model.position.sub(center); CV.yMin.value = bx.min.y - center.y; CV.yMax.value = bx.max.y - center.y;
    { const sz0 = bx.getSize(new THREE.Vector3()); nose.set(bx.min.x + sz0.x * MD.nose[0], bx.min.y + sz0.y * MD.nose[1], bx.min.z + sz0.z * MD.nose[2]).sub(center); }
    const sz = bx.getSize(new THREE.Vector3()); fitH = Math.max(sz.y, sz.x * 0.9); pivot.add(model); resize(); if (o.onload) o.onload();
  }).catch(e => { host.classList.add('pd3d-fail'); if (o.onfail) o.onfail(e); });

  let W = 1, H = 1, fitH = 0.35;
  function resize() { const r = host.getBoundingClientRect(); W = Math.max(10, r.width); H = Math.max(10, r.height); R.setSize(W, H, false); C.aspect = W / H; C.position.set(0, 0.01, (o.dist || 0.8) * (fitH / 0.35) * Math.max(1, 1.1 / C.aspect)); C.lookAt(0, 0, 0); C.updateProjectionMatrix(); sm.uniforms.uS.value = H / 260 * (fitH / 0.35); }
  const ro = new ResizeObserver(resize); ro.observe(host);
  // girar: devagar sozinho; arrastar gira com a mão e solta com inércia
  let yaw = MD.yaw, vel = 0, drag = null, t0 = performance.now(), last = t0, run = true, vis = true;
  host.addEventListener('pointerdown', e => { if (o.noDrag) return; drag = { x: e.clientX, y: yaw }; host.setPointerCapture(e.pointerId); e.stopPropagation(); });
  host.addEventListener('pointermove', e => { if (!drag) return; const ny = drag.y + (e.clientX - drag.x) * 0.012; vel = (ny - yaw) * 60; yaw = ny; });
  const up = () => { drag = null; }; host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up);
  const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(host);
  const rs = getComputedStyle(document.documentElement); let cc = '';
  function frame(now) {
    if (!run) return; requestAnimationFrame(frame);
    if (!vis || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = (now - t0) / 1000;
    const col = (o.color && o.color()) || rs.getPropertyValue('--neon') || rs.getPropertyValue('--a'); if (col !== cc) { cc = col; const c = cssColor(col); U.uC.value.copy(c); rimA.color.copy(c); rimB.color.copy(c); }
    const dc = document.documentElement.classList, rain = (dc.contains('pride') || dc.contains('rain')) ? 1 : 0; U.uRain.value += (rain - U.uRain.value) * 0.1; U.uT.value = t;
    { const pl = o.playing ? o.playing() : true, b = t * 2; U.uBeat.value = b; U.uMode.value = 1; U.uInt.value = pl ? 0.6 : 0.42; const target = pl ? .25 + .85 * (0.5 - 0.5 * Math.cos(b * Math.PI)) : .45; U.uP.value += (target - U.uP.value) * 0.2; U.uWave.value = pl ? b * .5 : 0; }
    if (!drag) { vel *= 0.94; const target = (o.yaw0 != null ? o.yaw0 : MD.yaw) + Math.sin(t * 0.35) * (o.swing != null ? o.swing : (MD.swing != null ? MD.swing : 0.55)); yaw += vel * dt + (target - yaw) * 0.015; }
    pivot.rotation.y = yaw; pivot.position.y = Math.sin(t * 0.9) * 0.008;
    // fumaça
    const beat = o.beat ? o.beat() : 0.5, np = nose.clone().applyMatrix4(pivot.matrixWorld.clone().multiply(new THREE.Matrix4())) ;
    pivot.updateMatrixWorld(); const nw = nose.clone().applyMatrix4(pivot.matrixWorld); const fwd = FACE.clone().applyQuaternion(pivot.quaternion);
    parts.forEach((q, i) => { q.life += dt * (0.55 + beat * 0.3);
      if (q.life >= 1) { q.life = Math.random() * 0.1; q.p.copy(nw); q.v.copy(fwd).multiplyScalar(0.05 + Math.random() * 0.04).add(new THREE.Vector3((Math.random() - .5) * .03, .02 + Math.random() * .02, (Math.random() - .5) * .03)).multiplyScalar(fitH / 0.35); q.h = Math.random(); }
      q.p.addScaledVector(q.v, dt); q.v.y += dt * 0.02 * (fitH / 0.35); q.v.multiplyScalar(0.985);
      sp[i * 3] = q.p.x; sp[i * 3 + 1] = q.p.y; sp[i * 3 + 2] = q.p.z; const a = Math.sin(Math.min(1, q.life) * Math.PI) * (q.life < 1 ? 1 : 0); sa[i] = a * 0.55;
      const c = U.uRain.value > 0.5 ? new THREE.Color().setHSL((q.h + t * 0.05) % 1, 0.9, 0.62) : U.uC.value.clone().lerp(new THREE.Color(1, 1, 1), 0.35);
      sc[i * 3] = c.r; sc[i * 3 + 1] = c.g; sc[i * 3 + 2] = c.b; });
    sg.attributes.position.needsUpdate = sg.attributes.a.needsUpdate = sg.attributes.color.needsUpdate = true;
    smoke.visible = o.smoke !== false;
    R.render(S, C);
  }
  requestAnimationFrame(frame);
  return { destroy() { run = false; ro.disconnect(); io.disconnect(); R.dispose(); R.domElement.remove(); } };
}
const ok = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
window.PD3D = { ok, mount };
