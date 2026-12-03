// Episode 1: THE WOODS CALLER — "If the woods call your name at night, don't answer." (FOLKLORE AT 3AM, West Virginia)
// Opening 0–2 s is the Earth intro (rendered separately by intro.py and swapped in by build).
import * as E from '../engine/engine.js';
const { THREE, cam: camRaw, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, sphere, mat, canvasTex, rng, camera, W, H } = E;

const T = await (await fetch('build/timings.json')).json();
const S = await (await fetch('script.json')).json();
await document.fonts.load('700 80px Osw');
function cam(p0, p1, l0, l1, k, fov = 50) {
  const back = (p, l) => { const v = new THREE.Vector3(...p).sub(new THREE.Vector3(...l)); const d = v.length(); if (d < 4.5) v.setLength(lerp(d * 1.5, 4.5, clamp01((d - 3) / 1.5))); return new THREE.Vector3(...l).add(v).toArray(); };
  camRaw(back(p0, l0), back(p1, l1), l0, l1, k, Math.min(58, fov + 4));
}
const T3 = (v) => v.toArray();
const H0 = (ch, dy = 0.4) => headPos(ch, dy);

// ---------- textures ----------
const soft = (r, g, b) => canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(0.4, `rgba(${r},${g},${b},0.45)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
const smokeTex = soft(170, 180, 200), glowTex = soft(255, 190, 120), eyeTex = soft(220, 235, 255), flyTex = soft(220, 255, 140);
const glowSprite = (tex, color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); return s; };

// ---------- cast ----------
const SKIN = '#f0c6a0';
const danny = makeChar({ shirt: '#3d6fb6', pants: '#2b3a55', shoes: '#e9e9e9', skin: SKIN, hair: '#6b3a1e', hairType: 'kid', stripe: '#f2f2f2' });
danny.root.scale.setScalar(0.72);
const dannyPj = makeChar({ shirt: '#8fb3d9', pants: '#5d7fa8', shoes: '#cfd8e3', skin: SKIN, hair: '#6b3a1e', hairType: 'kid' });
dannyPj.root.scale.setScalar(0.72);
const ruth = makeChar({ shirt: '#7c4f6e', pants: '#4b4350', shoes: '#3b2a22', skin: '#eab995', hair: '#d9d9d9', hairType: 'bob', glasses: true, vest: '#5a3550' });
const adult = makeChar({ shirt: '#4a4f5a', pants: '#24272e', shoes: '#2a2a2a', skin: SKIN, hair: '#6b3a1e', hairType: 'dad', hood: true });
const phone = box(0.2, 0.42, 0.05, mat('#111', { emissive: '#9fc2ff', emissiveIntensity: 0.9 }), 0, 0, 0, null, false); E.scene.add(phone); E.prop(phone);

// ---------- the mountain set: log cabin facing a clearing, woods beyond ----------
const FIG = new THREE.Vector3(1.6, 0, 17.5);      // where the porch light ends
const set = new THREE.Group();
const logM = mat('#6e4a2e', { roughness: 1 }), logM2 = mat('#5b3c25', { roughness: 1 }), darkWood = mat('#3a281a', { roughness: 1 });
const porchLight = new THREE.PointLight('#ffb45e', 0, 15, 1.6); porchLight.position.set(1.6, 3.4, 4.6); set.add(porchLight);
const bulbM = mat('#fff1c4', { emissive: '#ffbf60', emissiveIntensity: 3 });
const bulb = sphere(0.16, bulbM, 1.6, 3.35, 4.25, set, 10);
const bulbGlow = glowSprite(glowTex, '#ffb560', 2.6); bulbGlow.position.copy(bulb.position); set.add(bulbGlow);
const winM = mat('#ffcf8a', { emissive: '#ffa64a', emissiveIntensity: 1.4 });
const chair = new THREE.Group();
{
  const r = rng(8);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat('#27321f', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; set.add(ground);
  // grass tufts in the clearing
  const tuft = new THREE.ConeGeometry(0.06, 0.8, 4); const gm = mat('#3c5229', { roughness: 1 });
  const im = new THREE.InstancedMesh(tuft, gm, 2200); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 2200; i++) { const x = (r() - 0.5) * 60, z = -10 + r() * 40, s = 0.5 + r(); if (Math.abs(x) < 7 && z < 8 && z > -5) { m4.makeTranslation(0, -9, 0); im.setMatrixAt(i, m4); continue; } q.setFromEuler(e.set((r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5)); m4.compose(new THREE.Vector3(x, 0.3 * s, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m4); }
  im.receiveShadow = true; set.add(im);
  // log cabin: horizontal logs, gable roof, chimney, porch
  const cab = new THREE.Group(); set.add(cab);
  for (let y = 0.35, k = 0; y < 4.4; y += 0.48, k++) {
    for (const z of [-4, 4]) { const l = cyl(0.26, 0.26, 12.6, k % 2 ? logM : logM2, 0, y, z, cab, 10); l.rotation.z = Math.PI / 2; }
    for (const x of [-6, 6]) { const l = cyl(0.26, 0.26, 8.6, k % 2 ? logM2 : logM, x, y + 0.24, 0, cab, 10); l.rotation.x = Math.PI / 2; }
  }
  box(11.8, 4.4, 7.8, logM2, 0, 2.2, 0, cab);
  const tri = new THREE.Shape(); tri.moveTo(-6.3, 0); tri.lineTo(6.3, 0); tri.lineTo(0, 3.1); tri.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 8.2, bevelEnabled: false }), logM); gable.position.set(0, 4.4, -4.1); gable.castShadow = true; cab.add(gable);
  for (const s of [-1, 1]) { const sl = box(7.6, 0.3, 9.6, mat('#2f2a26', { roughness: 1 }), s * 3.2, 6.05, 0.8, cab); sl.rotation.z = -s * 0.46; }
  box(1.2, 3.5, 1.2, mat('#5d5550', { roughness: 1 }), -3.6, 6.8, -1.5, cab);
  // front: door + two lit windows
  box(1.6, 3.0, 0.2, darkWood, 0, 1.6, 4.25, cab);
  sphere(0.08, mat('#c9a24a', { metalness: 0.6, roughness: 0.4 }), 0.55, 1.6, 4.4, cab, 8);
  for (const x of [-3.6, 3.6]) { box(2.0, 1.7, 0.2, darkWood, x, 2.4, 4.22, cab); box(1.6, 1.3, 0.22, winM, x, 2.4, 4.24, cab, false); box(0.1, 1.3, 0.25, darkWood, x, 2.4, 4.26, cab, false); }
  // porch deck, posts, roof, steps
  box(12.4, 0.5, 3.2, mat('#7a5a3c', { roughness: 1 }), 0, 0.3, 5.8, set);
  for (const x of [-5.9, -2, 2, 5.9]) box(0.3, 3.2, 0.3, darkWood, x, 2.1, 7.2, set);
  const pr = box(12.8, 0.25, 3.8, mat('#2f2a26', { roughness: 1 }), 0, 3.8, 5.8, set); pr.rotation.x = -0.12;
  box(2.4, 0.25, 0.9, mat('#6b4f35'), 0.3, 0.15, 7.8, set);
  // rocking chair on the porch
  chair.position.set(-3.6, 0.55, 5.6); chair.rotation.y = 0.35; set.add(chair);
  const cw = mat('#5a3d27', { roughness: 0.9 });
  box(1.1, 0.12, 1.0, cw, 0, 0.85, 0, chair); box(1.1, 1.4, 0.12, cw, 0, 1.6, -0.48, chair);
  for (const x of [-0.5, 0.5]) { box(0.08, 0.85, 0.08, cw, x, 0.42, 0.4, chair); box(0.08, 0.85, 0.08, cw, x, 0.42, -0.4, chair); const rk = box(0.08, 0.1, 1.6, cw, x, 0.02, 0, chair); rk.rotation.x = 0.05; box(0.08, 0.08, 1.0, cw, x, 1.25, 0, chair); }
  // the woods: pines all around the clearing, thicker toward the treeline in front
  const pineM = [mat('#1d3524', { roughness: 1 }), mat('#244230', { roughness: 1 }), mat('#18291d', { roughness: 1 })], trunkM = mat('#3b2b1e', { roughness: 1 });
  const bigPine = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); set.add(g); cyl(0.3, 0.4, 3, trunkM, 0, 1.5, 0, g, 7); [[2.6, 3.2, 2.6], [2.1, 2.8, 4.4], [1.5, 2.4, 6.0], [0.9, 2, 7.4]].forEach(([rr, h, y], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(rr, h, 7), pineM[k % 3]); c.position.y = y; c.castShadow = true; c.receiveShadow = true; g.add(c); }); return g; };
  const bare = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); set.add(g); cyl(0.18, 0.32, 9, trunkM, 0, 4.5, 0, g, 6); for (let k = 0; k < 5; k++) { const b = cyl(0.05, 0.1, 2.6, trunkM, 0, 4 + k * 1.1, 0, g, 5); b.rotation.z = (k % 2 ? 1 : -1) * (0.7 + r() * 0.4); b.rotation.y = r() * 6; b.position.x = Math.sin(b.rotation.z) * -1.2; } return g; };
  for (let i = 0; i < 260; i++) {
    const a = r() * Math.PI * 2; let x = Math.cos(a) * (22 + r() * 70), z = Math.sin(a) * (22 + r() * 70) + 4;
    if (z < 30 && z > -8 && Math.abs(x) < 16) continue; if (Math.abs(x - FIG.x) < 6 && z > 20 && z < 30) continue;
    if (r() < 0.22) bare(x, z, 0.9 + r() * 0.5); else bigPine(x, z, 1.1 + r() * 1.0);
  }
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 48, z = 21 + r() * 14; if (Math.abs(x - FIG.x) < 5 && z < 28) continue; if (r() < 0.3) bare(x, z, 0.8 + r() * 0.5); else bigPine(x, z, 1.0 + r() * 0.8); }
  // ridgelines far away
  const ridgeM = mat('#141c2c', { roughness: 1, fog: true });
  for (let i = 0; i < 16; i++) { const x = -260 + i * 36 + r() * 20, z = 150 + r() * 80, h = 50 + r() * 60; const c = new THREE.Mesh(new THREE.ConeGeometry(70 + r() * 40, h, 6), ridgeM); c.position.set(x, h / 2 - 8, z); set.add(c); }
}
E.addSet('mountain', set);
set.add(new THREE.Object3D());

// ---------- the thing at the treeline ----------
const fig = new THREE.Group(); set.add(fig);
const fp = {};
{
  const bm = mat('#07080b', { roughness: 1 });
  for (const s of [-1, 1]) { const l = box(0.32, 2.9, 0.32, bm, s * 0.28, 1.45, 0, fig); l.rotation.z = s * 0.03; }
  box(0.95, 1.9, 0.45, bm, 0, 3.75, 0, fig);
  for (const s of [-1, 1]) { const a = box(0.22, 2.9, 0.22, bm, s * 0.62, 3.2, 0.05, fig); a.rotation.z = s * 0.06; box(0.3, 0.5, 0.15, bm, s * 0.68, 1.75, 0.08, fig); }
  const head = new THREE.Group(); head.position.set(0.05, 5.05, 0); head.rotation.z = 0.32; fig.add(head); fp.head = head;
  box(0.62, 0.8, 0.55, bm, 0, 0, 0, head);
  const eyeM = new THREE.MeshBasicMaterial({ color: '#eaf2ff', fog: false, toneMapped: false });
  fp.eyes = [-0.15, 0.15].map((x) => { const e = sphere(0.055, eyeM, x, 0.08, 0.29, head, 8); e.castShadow = false; const g = glowSprite(eyeTex, '#cfe0ff', 0.26); g.position.set(x, 0.08, 0.34); head.add(g); return [e, g]; });
  fp.rim = new THREE.PointLight('#7f9cff', 5, 9, 1.4); fp.rim.position.set(0, 4.5, -2.2); fig.add(fp.rim);
}
function figState({ body = true, eyes = 1, at = FIG, ry = Math.PI, tilt = 0.32 } = {}) {
  fig.visible = body || eyes > 0; fig.position.copy(at); fig.rotation.y = ry; fp.head.rotation.z = tilt;
  fig.children.forEach((c) => { if (c !== fp.head && c !== fp.rim) c.visible = body; });
  fp.head.children.forEach((c) => { if (!fp.eyes.some(([e, g]) => e === c || g === c)) c.visible = body; });
  fp.rim.visible = body;
  fp.eyes.forEach(([e, g]) => { e.visible = eyes > 0; g.visible = eyes > 0; g.material.opacity = eyes; });
}
const eyesWorld = () => { fig.updateMatrixWorld(true); return fp.head.localToWorld(new THREE.Vector3(0, 0.08, 0.3)); };

// ground fog + fireflies
const fog = (() => {
  const N = 240, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 3.2, map: smokeTex, transparent: true, depthWrite: false, opacity: 0.16, color: '#aab4cc' }));
  p.frustumCulled = false; E.scene.add(p); E.prop(p);
  const r = rng(31), seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]);
  p.userData.update = (time) => { const c = E.camAt(); seeds.forEach(([a, b, cc, d], i) => pos.set([c.x + (a - 0.5) * 40 + Math.sin(time * 0.2 + cc * 9) * 2, 0.2 + b * 1.6, c.z + (cc - 0.5) * 40 + time * 0.3 * (d - 0.5)], i * 3)); geo.attributes.position.needsUpdate = true; };
  return p;
})();
const flies = (() => {
  const N = 50, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.24, map: flyTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#d8ff8a', fog: false }));
  p.frustumCulled = false; E.scene.add(p); E.prop(p);
  const r = rng(44), seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]);
  p.userData.update = (time) => { const c = E.camAt(); seeds.forEach(([a, b, cc, d], i) => pos.set([c.x + (a - 0.5) * 22 + Math.sin(time * 0.7 + d * 20) * 0.8, 0.4 + b * 3 + Math.sin(time * 1.3 + a * 30) * 0.3, c.z + (cc - 0.5) * 22 + Math.cos(time * 0.6 + b * 20) * 0.8], i * 3)); p.material.opacity = 0.5 + 0.4 * Math.sin(time * 4); geo.attributes.position.needsUpdate = true; };
  return p;
})();

// footprints in the mud: from the treeline to the porch steps, none going back
const prints = new THREE.Group(); set.add(prints);
{
  const pm = mat('#0d0906', { roughness: 1 }), mud = mat('#6a5038', { roughness: 0.6, metalness: 0.05 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 14), mud); path.rotation.x = -Math.PI / 2; path.position.set(1.0, 0.02, 13.5); path.rotation.z = 0.05; prints.add(path);
  const a = new THREE.Vector3(FIG.x + 0.2, 0, 20), b = new THREE.Vector3(0.4, 0, 8.4);
  for (let i = 0; i < 12; i++) { const p = a.clone().lerp(b, i / 11); const side = i % 2 ? 0.28 : -0.28; const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.15), pm); f.rotation.x = -Math.PI / 2; f.position.set(p.x + side, 0.035, p.z); prints.add(f); const toe = new THREE.Mesh(new THREE.CircleGeometry(0.1, 8), pm); toe.rotation.x = -Math.PI / 2; toe.position.set(p.x + side, 0.036, p.z - 0.62); prints.add(toe); }
}

// ---------- interiors ----------
const bedroom = E.buildRoom('bedroom', { kind: 'bedroom', wallA: '#8a6446', wallB: '#7a573b', curtain: '#8c3b3b', blanket: '#5a7a4a', windowX: -4 });
const clockTex = canvasTex(256, 128, (g) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ff2b2b'; g.font = '700 96px Osw'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3:00', 128, 70); });
const clock = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false }));
clock.position.set(4.2, 1.42, -5.08); bedroom.add(clock); box(0.9, 0.48, 0.3, mat('#1a1a1a'), 4.2, 1.42, -5.25, bedroom);
const living = E.buildRoom('living', { kind: 'living', wallA: '#7a573b', wallB: '#6e4d33', curtain: '#5a6b3a', sofa: '#6b4f3a', windowX: 4, lampX: 2 });
const DOOR = new THREE.Vector3(-4.5, 0, -6.8);
box(2.2, 4.2, 0.25, darkWood, DOOR.x, 2.1, DOOR.z + 0.05, living);
const knob = sphere(0.1, mat('#c9a24a', { metalness: 0.6, roughness: 0.4 }), DOOR.x + 0.75, 2.0, DOOR.z + 0.25, living, 10);
const gapM = new THREE.MeshBasicMaterial({ color: '#ffb45e', toneMapped: false });
box(2.0, 0.06, 0.05, gapM, DOOR.x, 0.04, DOOR.z + 0.2, living, false);
const feet = [-0.45, 0.45].map((x) => box(0.45, 0.07, 0.07, mat('#000'), DOOR.x + x, 0.04, DOOR.z + 0.24, living, false));

// ---------- shot helpers ----------
let GRADE = '', fxState = {};
function night(t, { porch = 1, body = true, eyes = 1, at = FIG, ry = Math.PI, firefly = true } = {}) {
  show('mountain', 'horror');
  porchLight.intensity = porch * 3.2; bulbGlow.visible = porch > 0; bulbM.emissiveIntensity = 3 * porch; winM.emissiveIntensity = 1.4;
  figState({ body, eyes, at, ry, tilt: 0.32 + Math.sin(t * 0.6) * 0.05 });
  fog.visible = true; flies.visible = firefly; prints.visible = false; chair.rotation.x = 0;
  GRADE = 'saturate(0.9) hue-rotate(8deg) contrast(1.08)';
}
function day(t, light = 'golden') { show('mountain', light); porchLight.intensity = 0; bulbGlow.visible = false; bulbM.emissiveIntensity = 0.2; winM.emissiveIntensity = 0.2; figState({ body: false, eyes: 0 }); fog.visible = light === 'rainy'; flies.visible = false; prints.visible = false; GRADE = 'sepia(0.25) saturate(1.05) brightness(1.03)'; }
const POV = [1.4, 1.8, 4.6];   // just outside the front window glass, looking out
const pastGrade = (g) => g + ' sepia(0.12)';

// ---------- shots ----------
const shots = {
  intro(t) { night(t); cam([0, 30, 80], [0, 30, 80], [0, 30, 0], [0, 30, 0], 0, 40); effects.darken(1); fxState.intro = true; },
  woods_wide(t, d, k) { night(t, { body: false, eyes: 0 }); cam([0.8, 1.3, 8], [1.0, 1.4, 11], [FIG.x, 3.6, 30], [FIG.x, 3.8, 30], ease(k), 54); fxState.title = true; },
  woods_push(t, d, k) { night(t, { body: false, eyes: clamp01((k - 0.55) * 4), at: new THREE.Vector3(FIG.x - 0.4, 0, 24) }); cam([1.2, 1.8, 12], [1.4, 2.0, 15.5], [FIG.x, 3.2, 26], [FIG.x - 0.4, 4.4, 24], ease(k), 46); fxState.title = true; },
  figure_eyes(t, d, k) { night(t, { body: true, eyes: 1, at: new THREE.Vector3(FIG.x - 0.4, 0, 24) }); const e = eyesWorld(); cam(T3(e.clone().add(new THREE.Vector3(0.6, -0.6, -5))), T3(e.clone().add(new THREE.Vector3(0.3, -0.3, -3.6))), T3(e), T3(e), easeOut(k), 40); GRADE = 'saturate(1.1) contrast(1.18)'; fxState.title = true; },
  cabin_day(t, d, k) { day(t); ruth.place(-3.6, 0.55, 5.6, 0.35); ruth.pose({ t, sit: true }); ruth.expr = 'smile'; danny.place(1.8, 0, 9.5, Math.PI + 0.2); danny.pose({ t, walk: t * 7, amp: 0.5 }); danny.expr = 'smile'; chair.rotation.x = Math.sin(t * 2) * 0.06; cam([10, 4.5, 24], [7, 3.6, 20], [0, 2.5, 3], [0, 2.4, 4], ease(k), 50); },
  grandma_porch(t, d, k) { day(t); ruth.place(-3.6, 0.55, 5.6, 0.35); ruth.pose({ t, sit: true, headX: 0.1 }); ruth.say(t, 'talk', 'smile'); chair.rotation.x = Math.sin(t * 2) * 0.06; const h = H0(ruth); cam([h.x + 2.2, h.y + 0.1, h.z + 3.2], [h.x + 1.8, h.y, h.z + 2.7], T3(h), T3(h), ease(k), 44); fxState.tag = { ch: ruth, name: 'GRANDMA RUTH', sub: 'LIVED HERE 50 YEARS' }; },
  danny_eyeroll(t, d, k) { day(t); danny.place(1.0, 0.55, 6.6, 0.4); danny.pose({ t, headZ: 0.12, armL: [-0.2, 0, 0.3], armR: [-0.2, 0, -0.3] }); danny.expr = 'smirk'; const h = H0(danny, 0.3); cam([h.x + 1.2, h.y + 0.2, h.z + 2.8], [h.x + 1.0, h.y + 0.15, h.z + 2.4], T3(h), T3(h), ease(k), 42); fxState.tag = { ch: danny, name: 'ME, DANNY', sub: 'AGE 10' }; },
  bed_clock(t, d, k) { show('bedroom', 'night'); dannyPj.place(1.5, 1.05, -3.0, 0, -Math.PI / 2); dannyPj.pose({ t }); dannyPj.expr = 'sleep'; cam([3.1, 1.7, -3.6], [3.4, 1.6, -4.1], [4.2, 1.42, -5.08], [4.2, 1.42, -5.08], ease(k), 38); GRADE = 'saturate(0.85) hue-rotate(10deg)'; },
  danny_wake(t, d, k) { show('bedroom', 'night'); dannyPj.place(1.5, 0.35, -4.4, 0); dannyPj.pose({ t, sit: true, headY: Math.sin(t * 3) * 0.15 }); dannyPj.expr = k > 0.15 ? 'shock' : 'sleep'; const h = H0(dannyPj, 0.3); cam([h.x - 0.6, h.y + 0.1, h.z + 3.2], [h.x - 0.4, h.y + 0.05, h.z + 2.6], T3(h), T3(h), ease(k), 42); GRADE = 'saturate(0.85) hue-rotate(10deg)'; effects.zoom(1 + 0.06 * easeOut(k * 3), 0.5, 0.42); },
  woods_call(t, d, k) { night(t, { body: false, eyes: 0 }); cam([FIG.x, 1.6, 9], [FIG.x, 1.7, 12], [FIG.x, 2.4, 26], [FIG.x, 2.6, 26], ease(k), 48); fxState.voice = true; },
  danny_shock(t, d, k) { show('bedroom', 'night'); dannyPj.place(1.5, 0.35, -4.4, -0.6); dannyPj.pose({ t, sit: true, headY: -0.4 }); dannyPj.expr = 'worried'; const h = H0(dannyPj, 0.3); cam([h.x + 1.8, h.y + 0.3, h.z + 2.2], [h.x + 1.5, h.y + 0.2, h.z + 1.8], T3(h), T3(h), ease(k), 40); GRADE = 'saturate(0.8) hue-rotate(10deg)'; fxState.stampOhio = true; },
  window_pov(t, d, k) { night(t, { body: true, eyes: 1 }); cam(POV, [POV[0], POV[1], POV[2] + 0.6], [FIG.x, 2.6, FIG.z], [FIG.x, 2.8, FIG.z], ease(k), 50); fxState.window = true; },
  figure_far(t, d, k) { night(t, { body: true, eyes: 1 }); cam([3.5, 1.2, 8], [3.2, 1.3, 9.5], [FIG.x, 3.0, FIG.z], [FIG.x, 3.6, FIG.z], ease(k), 44); },
  figure_closer(t, d, k) { night(t, { body: true, eyes: 1, at: FIG.clone().add(new THREE.Vector3(0, 0, -ease(k) * 4)) }); const e = eyesWorld(); cam(T3(e.clone().add(new THREE.Vector3(-0.8, -2.8, -9))), T3(e.clone().add(new THREE.Vector3(-0.4, -1.0, -4.2))), T3(e.clone().add(new THREE.Vector3(0, -1.2, 0))), T3(e), ease(k), 44); fxState.voice = true; GRADE = 'saturate(1.05) contrast(1.15)'; },
  door_hand(t, d, k) { show('living', 'night'); dannyPj.place(DOOR.x + 0.4, 0, DOOR.z + 1.6, Math.PI); dannyPj.pose({ t, armR: [-1.2 - k * 0.2, 0, 0.1] }); dannyPj.expr = 'worried'; cam([DOOR.x + 2.6, 1.6, DOOR.z + 3.2], [DOOR.x + 2.2, 1.6, DOOR.z + 2.8], [DOOR.x + 0.6, 1.4, DOOR.z + 0.6], [DOOR.x + 0.7, 1.5, DOOR.z + 0.4], ease(k), 42); feet.forEach((f) => (f.visible = true)); },
  grandma_grab(t, d, k) { show('living', 'night'); dannyPj.place(DOOR.x + 0.4, 0, DOOR.z + 1.6, Math.PI - 0.5 * easeOut(k * 2)); dannyPj.pose({ t, armR: [-1.3, 0, 0.1] }); dannyPj.expr = 'shock'; ruth.place(DOOR.x + 2.0, 0, DOOR.z + 2.3, -2.2); ruth.pose({ t, armL: [-1.4, 0, -0.2], lean: 0.1 }); ruth.expr = 'determined'; cam([DOOR.x - 1.8, 2.6, DOOR.z + 7.0], [DOOR.x - 1.4, 2.4, DOOR.z + 6.2], [DOOR.x + 1.2, 1.6, DOOR.z + 1.9], [DOOR.x + 1.2, 1.6, DOOR.z + 1.9], ease(k), 46); fxState.tag = k > 0.3 ? { ch: ruth, name: 'GRANDMA RUTH', sub: "DIDN'T LOOK OUTSIDE" } : null; },
  grandma_whisper(t, d, k) { show('living', 'night'); ruth.place(DOOR.x + 2.0, 0, DOOR.z + 2.3, -2.2); ruth.pose({ t, headX: 0.15 }); ruth.say(t, 'talk', 'worried'); const h = H0(ruth); cam([h.x - 2.0, h.y + 0.15, h.z - 1.2], [h.x - 1.7, h.y + 0.1, h.z - 1.0], T3(h), T3(h), ease(k), 40); GRADE = 'saturate(0.8) contrast(1.1)'; },
  floor_wait(t, d, k) { show('living', 'night'); ruth.place(-0.8, -0.72, -3.0, 0); ruth.pose({ t, sit: true }); ruth.expr = 'worried'; dannyPj.place(0.6, -0.52, -3.0, 0); dannyPj.pose({ t, sit: true, headY: -0.5 }); dannyPj.expr = 'worried'; cam([3.5, 3.0, 5.5], [2.8, 2.6, 4.6], [-1.6, 1.0, -4], [-2.0, 1.0, -4.6], ease(k), 50); fxState.file = true; },
  door_shadow(t, d, k) { show('living', 'night'); feet.forEach((f, i) => { f.visible = true; f.position.x = DOOR.x + (i ? 0.45 : -0.45) + Math.sin(t * 1.3) * 0.25; }); cam([DOOR.x + 0.6, 0.6, DOOR.z + 3.2], [DOOR.x + 0.4, 0.5, DOOR.z + 2.6], [DOOR.x, 0.3, DOOR.z], [DOOR.x, 0.4, DOOR.z], ease(k), 40); GRADE = 'saturate(0.9) contrast(1.15)'; },
  floor_close(t, d, k) { show('living', 'night'); ruth.place(-0.8, -0.72, -3.0, 0.1); ruth.pose({ t, sit: true }); ruth.expr = 'worried'; dannyPj.place(0.6, -0.52, -3.0, -0.3); dannyPj.pose({ t, sit: true, headY: 0.6 }); dannyPj.expr = 'worried'; const h = H0(dannyPj, 0.3); cam([h.x + 1.0, h.y + 0.2, h.z + 2.6], [h.x + 0.8, h.y + 0.1, h.z + 2.2], [h.x - 0.6, h.y, h.z], [h.x - 0.7, h.y, h.z], ease(k), 44); },
  figure_eyes2(t, d, k) { night(t, { body: true, eyes: 1, at: new THREE.Vector3(1.0, 0, 9.5), porch: 0.6 }); fp.head.rotation.z = 0.5 + k * 0.25; const e = eyesWorld(); cam(T3(e.clone().add(new THREE.Vector3(0.4, -0.5, -3.6))), T3(e.clone().add(new THREE.Vector3(0.2, -0.3, -2.6))), T3(e), T3(e), easeOut(k), 40); GRADE = 'saturate(1.1) contrast(1.2)'; },
  dawn_prints(t, d, k) { day(t, 'day'); prints.visible = true; cam([4.5, 6.5, 24], [3.5, 5.5, 21], [1.0, 0, 13], [0.8, 0, 11], ease(k), 50); GRADE = 'saturate(0.55) brightness(0.95) hue-rotate(12deg) contrast(1.05)'; fxState.dawn = true; },
  prints_door(t, d, k) { day(t, 'day'); prints.visible = true; cam([1.8, 0.9, 14.5], [1.2, 1.0, 12.0], [0.4, 0.2, 7.6], [0.2, 1.4, 4.3], ease(k), 46); GRADE = 'saturate(0.55) brightness(0.95) hue-rotate(12deg) contrast(1.05)'; fxState.dawn = true; },
  empty_chair(t, d, k) { day(t, 'day'); chair.rotation.x = Math.sin(t * 1.6) * 0.05; cam([-0.5, 2.0, 11], [-1.2, 1.9, 9.5], [-3.6, 1.4, 5.6], [-3.6, 1.4, 5.6], ease(k), 42); GRADE = 'grayscale(0.5) sepia(0.25) brightness(1.15)'; fxState.present = true; },
  phone_call(t, d, k) { show('bedroom', 'night'); cam([0, 30, 80], [0, 30, 80], [0, 30, 0], [0, 30, 0], 0, 40); effects.darken(0.94); fxState.phone = k; fxState.present = true; },
  adult_dark(t, d, k) { show('bedroom', 'night'); adult.place(1.5, 0.5, -3.4, 0.3); adult.pose({ t, sit: true, armR: [-1.6, 0, -0.35], headX: 0.35 }); adult.expr = 'worried'; phone.visible = true; phone.position.copy(handPos(adult, 1)).add(new THREE.Vector3(0, 0.15, 0.15)); phone.rotation.set(-0.6, 0.3, 0); const h = H0(adult); cam([h.x - 1.6, h.y + 0.2, h.z + 3.2], [h.x - 1.3, h.y + 0.1, h.z + 2.7], T3(h), T3(h), ease(k), 42); GRADE = 'saturate(0.7) hue-rotate(10deg) brightness(0.92)'; fxState.present = true; },
  end_woods(t, d, k) { night(t, { body: false, eyes: 1, at: new THREE.Vector3(FIG.x - 0.4, 0, 24), porch: 0 }); cam([1.2, 1.8, 10], [1.3, 1.9, 12], [FIG.x - 0.4, 4.6, 24], [FIG.x - 0.4, 4.8, 24], k, 44); effects.darken(0.25); fxState.present = true; },
};

// ---------- overlays ----------
const RED = '#ff2b2b', YEL = '#ffd23a';
const lineT = (i) => T.lines[i];
const fadeIn = (time, a, b = a + 0.25) => clamp01((time - a) / (b - a));
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pill(ctx, x, y, text, { bg = RED, fg = '#fff', size = 30, dot = false } = {}) {
  ctx.textAlign = 'left'; ctx.font = `700 ${size}px Osw`; const w = ctx.measureText(text).width + size * 0.9 + (dot ? size * 0.7 : 0);
  ctx.fillStyle = bg; rr(ctx, x, y, w, size * 1.45, 8); ctx.fill();
  if (dot) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + size * 0.55, y + size * 0.72, size * 0.16, 0, 7); ctx.fill(); }
  ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.fillText(text, x + size * 0.45 + (dot ? size * 0.6 : 0), y + size * 0.75); return w;
}
// caption chunks (1–3 words, break after punctuation)
const chunks = []; {
  let wi = 0;
  S.lines.forEach((ln, li) => {
    const toks = ln.text.split(/\s+/); let c = null;
    toks.forEach((tok) => {
      const w = T.words[wi++]; if (!w) return;
      const word = tok.replace(/\*/g, '').toUpperCase();
      if (!c || c.ws.length >= 3 || c.len + word.length > 16) { c = { line: li, ws: [], len: 0, start: w.start, eerie: !!ln.voicefx }; chunks.push(c); }
      c.ws.push({ t: word, emph: tok.includes('*') }); c.len += word.length + 1;
      if (/[.,?!]$/.test(tok.replace(/\*/g, ''))) c = null;
    });
  });
  chunks.forEach((c, i) => { const nx = chunks[i + 1], ln = T.lines[c.line]; c.end = nx && nx.line === c.line ? nx.start : ln.end + 0.3; });
}
const CAP_Y = 0.70;
const KEYW = new Set(['DANNY', 'DANNY...', 'GRANDMA', "GRANDMA'S", "GRANDMA'S.", 'VOICE.', 'MOM', "MOM'S", '3', 'A.M.', 'A.M.,', 'WOODS', 'WOODS,', 'DOOR.', 'FOOTPRINTS', 'NEVER', 'TALL']);
function caption2(ctx, time) {
  const c = chunks.find((x) => time >= x.start && time < x.end); if (!c || c.line === 0) return;
  const size = 100, pop = 1 + 0.12 * Math.max(0, 1 - (time - c.start) / 0.09);
  ctx.save(); ctx.translate(W / 2 + (c.eerie ? Math.sin(time * 31) * 3 : 0), H * CAP_Y); ctx.scale(pop, pop);
  ctx.font = `700 ${size}px Osw`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'left';
  const parts = c.ws.map((w) => ({ ...w, wd: ctx.measureText(w.t).width })), gap = size * 0.24;
  const tw = parts.reduce((a, p) => a + p.wd, 0) + gap * (parts.length - 1); const sc = Math.min(1, W * 0.86 / tw); ctx.scale(sc, sc);
  let x = -tw / 2;
  for (const p of parts) {
    const red = p.emph || KEYW.has(p.t);
    ctx.shadowColor = c.eerie ? 'rgba(120,160,255,0.9)' : 'rgba(0,0,0,0.75)'; ctx.shadowBlur = c.eerie ? 30 : 18; ctx.shadowOffsetY = c.eerie ? 0 : 5;
    ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(p.t, x, 0);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = c.eerie ? '#cfe0ff' : red ? RED : '#ffffff'; ctx.fillText(p.t, x, 0);
    x += p.wd + gap;
  }
  ctx.restore();
}
function titleTag(ctx, time) { // hook title over the opening lines
  const t0 = lineT(1).start - 0.1, t1 = lineT(2).end + 0.2; if (time < t0 || time > t1 + 0.4) return;
  const a = fadeIn(time, t0, t0 + 0.2) * (1 - clamp01((time - t1) / 0.4));
  ctx.save(); ctx.globalAlpha = a; const label = `${S.series} · EPISODE 1`; ctx.font = '700 30px Osw'; const w = ctx.measureText(label).width + 28;
  pill(ctx, (W - w) / 2, 150, label);
  ctx.textAlign = 'center'; ctx.font = '700 78px Osw'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineJoin = 'round';
  ctx.strokeText('IF THE WOODS CALL', W / 2, 262); ctx.fillStyle = '#fff'; ctx.fillText('IF THE WOODS CALL', W / 2, 262);
  ctx.strokeText("YOUR NAME...", W / 2, 350); ctx.fillStyle = YEL; ctx.fillText('YOUR NAME...', W / 2, 350);
  ctx.restore();
}
function stamp(ctx, time, from, to, text) { if (time < lineT(from).start - 0.05 || time > lineT(to).end + 0.2) return; ctx.save(); ctx.globalAlpha = fadeIn(time, lineT(from).start - 0.05); pill(ctx, 60, 70, text, { bg: 'rgba(10,10,14,0.8)', size: 30, dot: true }); ctx.restore(); }
function noteCard(ctx, time, i, head, lines, at = 0.35, rot = -0.03) {
  const L = lineT(i), t0 = L.start + (L.end - L.start) * at; if (time < t0 || time > L.end + 0.8) return;
  const a = fadeIn(time, t0, t0 + 0.15) * (1 - clamp01((time - L.end - 0.5) / 0.3)), pop = 1 + 0.15 * (1 - easeOut((time - t0) / 0.25));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, 300); ctx.rotate(rot); ctx.scale(pop, pop);
  const w = 800, h = 96 + lines.length * 74;
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.fillStyle = '#f6f3ec'; rr(ctx, -w / 2, -70, w, h, 10); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = RED; rr(ctx, -w / 2, -70, w, 52, [10, 10, 0, 0]); ctx.fill();
  ctx.font = '700 32px Osw'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(head, -w / 2 + 26, -44);
  lines.forEach((s, j) => { ctx.font = '700 60px Osw'; ctx.fillStyle = j === lines.length - 1 ? RED : '#16161a'; ctx.fillText(s, -w / 2 + 26, 24 + j * 74); });
  ctx.restore();
}
function infoCard(ctx, time, i, title, rows) {
  const L = lineT(i); if (time < L.start + 0.2 || time > L.end + 0.6) return;
  const a = fadeIn(time, L.start + 0.2) * (1 - clamp01((time - L.end - 0.3) / 0.3));
  ctx.save(); ctx.globalAlpha = a; const x = 70, y = 160, w = 700, h = 92 + rows.length * 68;
  ctx.fillStyle = 'rgba(8,8,12,0.84)'; rr(ctx, x, y, w, h, 10); ctx.fill(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = '700 34px Osw'; ctx.fillStyle = RED; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(title, x + 30, y + 46);
  rows.forEach(([kk, v], j) => { const ta = clamp01((time - L.start - 0.5 - j * 0.5) / 0.45); if (ta <= 0) return; ctx.font = '700 24px Osw'; ctx.fillStyle = '#9aa0ad'; ctx.fillText(kk, x + 30, y + 112 + j * 68); ctx.font = '700 40px Osw'; ctx.fillStyle = '#fff'; ctx.fillText(v.slice(0, Math.ceil(v.length * ta)), x + 170, y + 112 + j * 68); });
  ctx.restore();
}
function nameTag(ctx, time, tag) {
  if (!tag) return; const p = headPos(tag.ch, 1.05).project(camera); const x = Math.max(220, Math.min(W - 220, (p.x * 0.5 + 0.5) * W)), y = Math.max(320, (-p.y * 0.5 + 0.5) * H);
  const ty = y - 190; ctx.save(); ctx.globalAlpha = 0.95;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, ty + 82); ctx.lineTo(x, y - 20); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 20, 6, 0, 7); ctx.fill();
  ctx.font = '700 46px Osw'; const w1 = ctx.measureText(tag.name).width; ctx.font = '700 22px Osw'; const w = Math.max(w1, ctx.measureText(tag.sub).width) + 40;
  ctx.fillStyle = 'rgba(10,10,14,0.85)'; rr(ctx, x - w / 2, ty, w, 84, 8); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '700 46px Osw'; ctx.fillText(tag.name, x, ty + 32); ctx.font = '700 22px Osw'; ctx.fillStyle = '#c9ccd4'; ctx.fillText(tag.sub, x, ty + 66);
  ctx.restore();
}
function windowFrame(ctx) { // looking out through the cabin window
  ctx.save(); ctx.fillStyle = '#20150d'; const m = 90; ctx.fillRect(0, 0, W, m * 2.2); ctx.fillRect(0, H - m * 3, W, m * 3); ctx.fillRect(0, 0, m, H); ctx.fillRect(W - m, 0, m, H);
  ctx.fillRect(W / 2 - 18, 0, 36, H); ctx.fillRect(0, H * 0.47, W, 36);
  ctx.fillStyle = 'rgba(160,190,255,0.05)'; ctx.fillRect(m, m * 2.2, W - 2 * m, H - m * 5.2); ctx.restore();
}
function phoneUI(ctx, time, k) {
  const a = clamp01(k * 6); ctx.save(); ctx.globalAlpha = a; const w = 560, h = 980, x = (W - w) / 2, y = 330 + Math.sin(time * 40) * 3 * (k < 0.9 ? 1 : 0);
  ctx.fillStyle = '#0b0d12'; rr(ctx, x - 18, y - 18, w + 36, h + 36, 70); ctx.fill(); ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 6; ctx.stroke();
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2a44'); g.addColorStop(1, '#090c14'); ctx.fillStyle = g; rr(ctx, x, y, w, h, 56); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e8ecf5'; ctx.font = '700 120px Osw'; ctx.fillText('3:00', W / 2, y + 150);
  ctx.font = '600 30px Osw'; ctx.fillStyle = '#9aa4ba'; ctx.fillText('INCOMING CALL', W / 2, y + 330);
  ctx.font = '700 76px Osw'; ctx.fillStyle = '#fff'; ctx.fillText('GRANDMA', W / 2, y + 405);
  ctx.font = '600 28px Osw'; ctx.fillStyle = '#7f8aa3'; ctx.fillText('(304) 555-0147', W / 2, y + 465);
  const pr = 1 + 0.08 * Math.sin(time * 9); ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(W / 2 - 140, y + h - 160, 62, 0, 7); ctx.fill();
  ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.arc(W / 2 + 140, y + h - 160, 62 * pr, 0, 7); ctx.fill();
  ctx.restore();
}
function endCard(ctx, time) {
  const L = lineT(T.lines.length - 1), t0 = L.start + 0.5; if (time < t0) return; const a = fadeIn(time, t0, t0 + 0.3), p = easeOut((time - t0) / 0.4);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.font = '700 104px Osw'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText('WOULD YOU', W / 2, 330 - (1 - p) * 40); ctx.fillStyle = '#fff'; ctx.fillText('WOULD YOU', W / 2, 330 - (1 - p) * 40);
  ctx.strokeText('ANSWER?', W / 2, 440 - (1 - p) * 40); ctx.fillStyle = RED; ctx.fillText('ANSWER?', W / 2, 440 - (1 - p) * 40);
  ctx.font = '700 34px Osw'; ctx.fillStyle = '#c9ccd4'; ctx.fillText('WHICH COUNTRY IS NEXT?', W / 2, 530);
  ['JAPAN', 'MEXICO', 'BRAZIL', 'SCOTLAND'].forEach((c, i) => { const x = W / 2 + (i - 1.5) * 220, y = 570; ctx.font = '700 38px Osw'; ctx.fillStyle = 'rgba(8,10,16,0.85)'; rr(ctx, x - 100, y, 200, 62, 31); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(c, x, y + 33); });
  ctx.font = '700 40px Osw'; const lab = 'SUBSCRIBE · FOLKLORE AT 3AM', w = ctx.measureText(lab).width + 40; pill(ctx, (W - w) / 2, 690, lab, { size: 40 });
  ctx.restore();
}
const grain = canvasTex(256, 256, (g) => { const d = g.createImageData(256, 256); const r = rng(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }).image;

const sfxTimes = (kind) => T.lines.flatMap((l) => (l.sfx || []).filter(([kk]) => kk === kind).map(([, f]) => l.start + f * (l.end - l.start)));
const HITS = sfxTimes('hit'), STINGS = sfxTimes('sting');
const EMPH = chunks.filter((c) => c.ws.some((w) => w.emph));
function perFrame(time) {
  if (GRADE) effects.grade(GRADE);
  for (const c of EMPH) { const dt = time - c.start; if (dt >= 0 && dt < 0.9) effects.zoom(1 + 0.085 * easeOut(dt / 0.12) * (1 - clamp01((dt - 0.3) / 0.6)), 0.5, 0.45); }
  for (const th of HITS) { const dt = time - th; if (dt >= -0.02 && dt < 0.38) { const a = 1 - clamp01(dt / 0.38); effects.glitch(a); effects.rgb(a); effects.flash(0.28 * a, '200,0,0'); effects.zoom(1 + 0.1 * a, 0.5, 0.45); effects.shake(0.04 * a); } }
  for (const th of STINGS) { const dt = time - th; if (dt >= 0 && dt < 0.3) effects.rgb(0.7 * (1 - dt / 0.3)); }
  // eerie voice lines: slow breathing zoom + faint RGB
  for (const c of chunks) if (c.eerie && time >= c.start && time < c.end) { effects.rgb(0.25); effects.zoom(1.03 + 0.02 * Math.sin(time * 2), 0.5, 0.4); }
}
function overlay(ctx, time, s) {
  if (fxState.intro) return;
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; const ox = (Math.floor(time * 24) * 97) % 256, oy = (Math.floor(time * 24) * 61) % 256;
  for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(grain, x, y); ctx.restore();
  if (fxState.window) windowFrame(ctx);
  const g = ctx.createLinearGradient(0, H * 0.52, 0, H * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.52, W, H * 0.48);
  if (fxState.phone !== undefined) phoneUI(ctx, time, fxState.phone);
  nameTag(ctx, time, fxState.tag);
  titleTag(ctx, time);
  stamp(ctx, time, 1, 2, 'WEST VIRGINIA, USA');
  stamp(ctx, time, 3, 4, 'WEST VIRGINIA · 15 YEARS AGO'); stamp(ctx, time, 5, 14, '3:00 AM'); stamp(ctx, time, 15, 15, 'THE NEXT MORNING');
  stamp(ctx, time, 16, 16, 'TODAY'); stamp(ctx, time, 17, 18, 'LAST NIGHT · 3:00 AM');
  if (fxState.stampOhio) { const L = lineT(7), t0 = L.start + (L.end - L.start) * 0.45; if (time > t0) { ctx.save(); ctx.globalAlpha = fadeIn(time, t0); const lab = 'MOM: 400 MILES AWAY · OHIO', w = (ctx.font = '700 36px Osw', ctx.measureText(lab).width + 34); pill(ctx, (W - w) / 2, 300, lab, { bg: 'rgba(10,10,14,0.85)', size: 36 }); ctx.restore(); } }
  noteCard(ctx, time, 3, 'THE RULE', ['IF THE WOODS CALL', 'YOUR NAME AT NIGHT,', "DON'T ANSWER."], 0.5);
  infoCard(ctx, time, 12, 'FOLKLORE FILE', [['NAME', 'THE WOODS CALLER'], ['WHERE', 'APPALACHIA, USA'], ['IT CAN', "COPY VOICES YOU KNOW"], ['RULE', 'NEVER ANSWER']]);
  endCard(ctx, time);
  caption2(ctx, time);
}
const wrapped = Object.fromEntries(Object.entries(shots).map(([n, f]) => [n, (...a) => { fxState = {}; GRADE = ''; feet.forEach((ft) => (ft.visible = false)); f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'none', overlay, perFrame, transitions: true, quality: 0.97 });
