// Jota five-shape studio: one procedural sunglasses frame that morphs between the five shapes.
// Built in code (no model files). Sizes in millimetres, from common lens/bridge sizes.
import * as THREE from './vendor/three.module.min.js';

const ORDER = ['aviator', 'square', 'bold', 'round', 'geometric'];
const N = 128;   // outline samples per lens
const M = 12;    // sides of the rim tube
const K = 28;    // bridge samples
const BR = 18;   // bridge gap
const LR = [.2, .4, .6, .75, .87, .95, .985].map(sc => [sc, 2.6 * (1 - sc * sc)]);  // lens rings: scale, dome height
const SPEC = {
  aviator:   { w: 60, h: 50, n: 2.2, avi: 1, rim: 1.1, deep: 1.0, sq: 1, col: 0x6e7176, metal: 1, rough: .26, lens: 0x3a3d42 },
  square:    { w: 52, h: 42, n: 7.5, rim: 1.6, deep: 1.5, sq: .45, col: 0x15191e, metal: 0, rough: .12, lens: 0x20262f },
  bold:      { w: 58, h: 50, n: 3.6, rim: 3.8, deep: 2.6, sq: .4, col: 0x1a1a1c, metal: 0, rough: .55, lens: 0x262b33 },
  round:     { w: 48, h: 48, n: 2.0, rim: 1.3, deep: 1.0, sq: 1, col: 0xd6b26c, metal: 1, rough: .24, lens: 0x6a4a2c },
  geometric: { w: 52, h: 46, hex: 1, rim: 1.2, deep: 1.0, sq: 1, col: 0xd9a08c, metal: 1, rough: .28, lens: 0x3a3d42 }
};

function outline(s) {
  const P = [];
  for (let i = 0; i < N; i++) {
    const t = i / N * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
    let x, y;
    if (s.hex) {
      const R = s.w / 2, a = ((t % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3);
      const r = R * Math.cos(Math.PI / 6) / Math.cos(a - Math.PI / 6);
      const rr = r * .86 + R * .9 * .14;            // soften the corners a little
      x = rr * c; y = rr * sn * (s.h / s.w) * 1.15;
    } else {
      const e = 2 / s.n;
      x = s.w / 2 * Math.sign(c) * Math.abs(c) ** e;
      y = s.h / 2 * Math.sign(sn) * Math.abs(sn) ** e;
      if (s.avi) {                                    // teardrop: flat brow, drop toward the nose
        if (y > 0) { y *= .74; if (x > 0) y -= 3 * (x / (s.w / 2)) ** 3; }   // outer top corner falls away: aviator, not cat-eye
        else { const k = -y / (s.h / 2); y *= 1.22; x = x * (1 - .14 * k) - 5 * k; }
      }
    }
    P.push([x, y]);
  }
  return P;
}

// one shape -> {rim positions, lens positions, hinge}
function build(s) {
  const P = outline(s);
  let minX = Infinity, maxX = -Infinity, hy = 0;
  for (const [x, y] of P) { if (x < minX) minX = x; if (x > maxX) { maxX = x; hy = y; } }
  const off = BR / 2 - minX;
  const R = P.map(([x, y]) => [x + off, y]);
  const rim = [], lens = [];
  const ring = (pts, closed, r, deep, mirror, sq = 1) => {
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i - 1 + n) % n : Math.max(i - 1, 0)], b = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = ty, ny = -tx;
      for (let j = 0; j < M; j++) {
        const f = j / M * Math.PI * 2;
        const cf = Math.sign(Math.cos(f)) * Math.abs(Math.cos(f)) ** sq, sf = Math.sign(Math.sin(f)) * Math.abs(Math.sin(f)) ** sq;
        const x = pts[i][0] + r * cf * nx, y = pts[i][1] + r * cf * ny, z = r * deep * sf;
        rim.push(mirror ? -x : x, y, z);
      }
    }
  };
  ring(R, true, s.rim, s.deep, false, s.sq);
  ring(R, true, s.rim, s.deep, true, s.sq);
  // bridge: from the upper inner point of each lens, arched
  const bi = R.reduce((best, p, i) => (p[1] > s.h * .12 && (best < 0 || p[0] < R[best][0])) ? i : best, -1);
  const [bx, by] = R[bi];
  const B = [];
  for (let k = 0; k < K; k++) { const u = k / (K - 1), x = bx * (1 - 2 * u); B.push([x, by + 5 * (1 - (2 * u - 1) ** 2)]); }
  ring(B, false, Math.max(s.rim * .8, 1), s.deep * .8, false);
  // lens: centre + two rings, gently domed
  for (const mir of [1, -1]) {
    const cx = (minX + maxX) / 2 + off;
    lens.push(mir * cx, 0, 2.6);
    for (const [sc, z] of LR)
      for (const [x, y] of R) lens.push(mir * (cx + (x - cx) * sc), y * sc, z);
  }
  const top = R.reduce((b, p) => p[1] > b[1] ? p : b, [0, -1e9]);
  return { rimW: s.rim, brow: [bx, top[1] + s.rim], rim: new Float32Array(rim), lens: new Float32Array(lens), hinge: [maxX + off + s.rim * .4, hy * .6, -s.rim * s.deep * .5] };
}

function tubeIndex(rings, closed, flip, base) {
  const I = [];
  const segs = closed ? rings : rings - 1;
  for (let i = 0; i < segs; i++) for (let j = 0; j < M; j++) {
    const a = base + i * M + j, b = base + ((i + 1) % rings) * M + j, c = base + ((i + 1) % rings) * M + (j + 1) % M, d = base + i * M + (j + 1) % M;
    if (flip) I.push(a, d, b, b, d, c); else I.push(a, b, d, b, c, d);
  }
  return I;
}
function lensIndex() {
  const I = [], per = 1 + LR.length * N;
  for (let L = 0; L < 2; L++) {
    const o = L * per, flip = L === 1;
    for (let i = 0; i < N; i++) {
      const a = o + 1 + i, b = o + 1 + (i + 1) % N;
      flip ? I.push(o, b, a) : I.push(o, a, b);
      for (let r = 0; r < LR.length - 1; r++) {
        const p = a + r * N, q = b + r * N, c = p + N, d = q + N;
        flip ? I.push(p, q, d, p, d, c) : I.push(p, d, q, p, c, d);
      }
    }
  }
  return I;
}

function morphGeo(arrays, index) {
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  const normals = arrays.map(a => {
    const t = new THREE.BufferGeometry(); t.setIndex(index);
    t.setAttribute('position', new THREE.BufferAttribute(a, 3)); t.computeVertexNormals();
    return t.getAttribute('normal');
  });
  g.setAttribute('position', new THREE.BufferAttribute(arrays[0].slice(), 3));
  g.setAttribute('normal', normals[0].clone());
  g.morphAttributes.position = arrays.map(a => new THREE.BufferAttribute(a, 3));
  g.morphAttributes.normal = normals;
  g.morphTargetsRelative = false;
  g.computeBoundingSphere(); g.boundingSphere.radius = 200;
  return g;
}

function envTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#9cc8ea'); g.addColorStop(1, '#f4f1e8');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 256);
  g = x.createLinearGradient(0, 256, 0, 512);
  g.addColorStop(0, '#3f86b8'); g.addColorStop(.4, '#1d4f78'); g.addColorStop(1, '#0f2c4a');
  x.fillStyle = g; x.fillRect(0, 256, 1024, 256);
  x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(120, 60, 240, 70); x.fillRect(640, 90, 120, 40);   // soft boxes
  const s = x.createRadialGradient(520, 120, 0, 520, 120, 70);
  s.addColorStop(0, 'rgba(255,246,210,1)'); s.addColorStop(1, 'rgba(255,246,210,0)');
  x.fillStyle = s; x.fillRect(420, 20, 200, 200);
  x.fillStyle = 'rgba(30,70,45,.55)';                                        // evergreen shoreline
  for (let i = 0; i < 1024; i += 6) x.fillRect(i, 236 - 14 * Math.abs(Math.sin(i * .031) * Math.sin(i * .007)), 6, 30);
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function blob() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(15,44,74,.45)'); g.addColorStop(1, 'rgba(15,44,74,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function mount(stage, { onShape } = {}) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  stage.appendChild(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(envTexture()).texture;
  const cam = new THREE.PerspectiveCamera(26, 1, 10, 2000);
  cam.position.set(0, 20, 430); cam.lookAt(0, -6, 0);
  const sun = new THREE.DirectionalLight(0xfff3dc, 1.4); sun.position.set(120, 200, 160); scene.add(sun);

  const shapes = ORDER.map(k => build(SPEC[k]));
  const rimIndex = [...tubeIndex(N, true, false, 0), ...tubeIndex(N, true, true, N * M), ...tubeIndex(K, false, false, 2 * N * M)];
  const frameMat = new THREE.MeshPhysicalMaterial({ clearcoat: .6, clearcoatRoughness: .2, envMapIntensity: 1.3 });
  const lensMat = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: .95, roughness: .2, metalness: .2, envMapIntensity: 1.2, side: THREE.DoubleSide });
  const rim = new THREE.Mesh(morphGeo(shapes.map(s => s.rim), rimIndex), frameMat);
  const lens = new THREE.Mesh(morphGeo(shapes.map(s => s.lens), lensIndex()), lensMat);
  // temples: straight arm, bend over the ear
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(2, 0, -60), new THREE.Vector3(3, -1, -128), new THREE.Vector3(2, -8, -150)]);
  const armGeo = new THREE.TubeGeometry(path, 48, 1.6, 10, false);
  const arms = [1, -1].map(sx => { const m = new THREE.Mesh(armGeo, frameMat); m.scale.x = sx; return m; });
  // aviator brow bar: only shown for the aviator, scales in and out with its weight
  const [bwx, bwy] = shapes[0].brow;
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, bwx * 2 + 44, 12), frameMat);
  bar.rotation.z = Math.PI / 2; bar.position.set(0, bwy - shapes[0].rimW - 2, 0);  // sits on the rim tops
  const glasses = new THREE.Group(); glasses.add(rim, lens, bar, ...arms);
  glasses.rotation.x = .08;
  scene.add(glasses);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(260, 150), new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -50, -50); scene.add(shadow);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, target = 0, auto = !reduce, last = performance.now(), autoAt = last + 4200, visible = false, raf = 0;
  let yaw = -.42, yawV = 0, drag = null, tiltX = 0, tiltY = 0;
  const A = new THREE.Color(), B = new THREE.Color();

  function apply(t) {
    if (!isFinite(t)) return;
    const fl = Math.floor(t), f = t - fl, i = ((fl % 5) + 5) % 5, a = ORDER[i], b = ORDER[(i + 1) % 5];  // ponytail: wrap any t into 0..4
    const w = [0, 0, 0, 0, 0]; w[i % 5] += 1 - f; w[(i + 1) % 5] += f;
    rim.morphTargetInfluences.splice(0, 5, ...w); lens.morphTargetInfluences.splice(0, 5, ...w);
    const sa = SPEC[a], sb = SPEC[b], ha = shapes[i % 5].hinge, hb = shapes[(i + 1) % 5].hinge;
    frameMat.color.copy(A.setHex(sa.col).lerp(B.setHex(sb.col), f));
    frameMat.metalness = sa.metal + (sb.metal - sa.metal) * f;
    frameMat.roughness = sa.rough + (sb.rough - sa.rough) * f;
    lensMat.color.copy(A.setHex(sa.lens).lerp(B.setHex(sb.lens), f));
    const hx = ha[0] + (hb[0] - ha[0]) * f, hy = ha[1] + (hb[1] - ha[1]) * f, hz = ha[2] + (hb[2] - ha[2]) * f;
    const wa = w[0]; bar.visible = wa > .02; bar.scale.set(wa, wa, wa);
    const th = (sa.rim + (sb.rim - sa.rim) * f) / 1.6;
    arms.forEach((m, k) => { m.position.set(k ? -hx : hx, hy, hz); m.scale.set(k ? -Math.max(th, .7) : Math.max(th, .7), Math.max(th * 1.4, .8), 1); });
  }
  function size() {
    const r = stage.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height;
    cam.position.z = 470 * Math.max(1, 1.25 / Math.max(cam.aspect, .62));  // keep temples in frame on narrow stages
    cam.updateProjectionMatrix();
  }
  let scrollAt = 0; addEventListener('scroll', () => { scrollAt = performance.now(); }, { passive: true });
  function frame(now) {
    if (now - scrollAt < 120) { last = now; raf = visible ? requestAnimationFrame(frame) : 0; return; }  // ponytail: skip GL work mid-scroll so scroll reveals never stall on slow phones
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (auto && now > autoAt && Math.abs(target - cur) < .01) { set((Math.round(target) + 1) % 5, true); }
    const d = target - cur;
    cur += reduce ? d : d * (1 - Math.exp(-dt * 3.2));
    if (Math.abs(d) < .0005) cur = target;
    if (cur >= 5) { cur -= 5; target -= 5; }
    apply(cur);
    if (!drag) { yawV *= Math.exp(-dt * 2.5); yaw += yawV * dt; yaw += ((-.42 + Math.sin(now / 2600) * .26) - yaw) * (1 - Math.exp(-dt * .8)) * (Math.abs(yawV) < .2 ? 1 : 0); }
    const spin = reduce ? 0 : (Math.abs(target - cur) > .002 ? Math.sin((cur % 1) * Math.PI) * .9 : 0);  // swing, never a full turn: edge-on read as a line (judge 7 Dec)
    glasses.rotation.y = yaw + spin;
    glasses.position.x = 45 * Math.sin(glasses.rotation.y);  // temples trail to one side: shift so the whole frame sits centred
    glasses.rotation.x = .08 + tiltY * .12;
    glasses.rotation.z = tiltX * .04;
    glasses.position.y = reduce ? 0 : Math.sin(now / 1400) * 2.2;
    renderer.render(scene, cam);
    raf = visible ? requestAnimationFrame(frame) : 0;
  }
  function set(k, fromAuto) {
    if (!(k >= 0)) return;
    if (!fromAuto) { auto = false; }
    let t = k; if (fromAuto && k === 0 && Math.round(target) % 5 === 4) t = 5;
    target = t; autoAt = performance.now() + 4200;
    onShape && onShape(ORDER[k], !!fromAuto);
  }
  // drag to turn
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y0: yaw, t: performance.now() }; canvas.setPointerCapture(e.pointerId); auto = false; });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    tiltX = (e.clientX - r.left) / r.width * 2 - 1; tiltY = (e.clientY - r.top) / r.height * 2 - 1;
    if (drag) { const nx = drag.y0 + (e.clientX - drag.x) / r.width * Math.PI * 1.6; yawV = (nx - yaw) / Math.max((performance.now() - drag.t) / 1000, .016); drag.t = performance.now(); yaw = nx; drag.y0 = yaw; drag.x = e.clientX; }
  });
  const up = () => { drag = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { tiltX = tiltY = 0; });
  canvas.style.touchAction = 'pan-y';

  new ResizeObserver(size).observe(stage); size();
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }, { rootMargin: '100px' }).observe(stage);
  apply(0); renderer.render(scene, cam);
  stage.classList.add('gl');
  return { set: k => set(ORDER.indexOf(k), false), order: ORDER };
}
