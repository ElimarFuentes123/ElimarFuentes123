// THE LAST SIGNAL — Part 1 "The Alert". Interactive disaster-survival series (Cebu City, Category 5 super typhoon).
import * as E from '../engine/engine.js';
const { THREE, cam, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, sphere, mat, canvasTex, rng, camera, W, H } = E;

const T = await (await fetch('build/timings.json')).json();
const S = await (await fetch('script.json')).json();
const WORLD = await (await fetch('/node_modules/world-atlas/countries-50m.json')).json();
await document.fonts.load('700 80px Osw'); await document.fonts.load('400 80px Anton');

// ---------- cast ----------
const SKIN = '#b07a52';
const me = makeChar({ shirt: '#3c4b5e', pants: '#2a2f3a', skin: SKIN, hair: '#141414', hairType: 'kid', hood: true });
const mom = makeChar({ shirt: '#b4687e', pants: '#4a3a48', skin: SKIN, hair: '#1a1210', hairType: 'mom' });
const sis = makeChar({ shirt: '#f3a6c3', pants: '#7b5ea7', skin: SKIN, hair: '#1a1210', hairType: 'long' }); sis.root.scale.setScalar(0.68);
const dad = makeChar({ shirt: '#2f8f8a', pants: '#2f8f8a', shoes: '#f0f0f0', skin: SKIN, hair: '#141414', hairType: 'dad', mustache: '#1a1a1a' });
const tonyo = makeChar({ shirt: '#f2f2ee', pants: '#3a3a40', shoes: '#6b4a30', skin: '#9c6a48', hair: '#d8d8d8', hairType: 'grandpa', mustache: '#d8d8d8' });
const extras = E.makeExtras(8, 23); extras.forEach((c) => (c.o.skin = SKIN));
const glow = (r, g, b) => canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(0.4, `rgba(${r},${g},${b},0.4)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
const glowTex = glow(255, 255, 255);
const sprite = (color, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); E.scene.add(s); E.prop(s); return s; };

// Bantay the dog
const dog = new THREE.Group(); E.scene.add(dog); E.prop(dog);
{ const fur = mat('#b98a52'), dark = mat('#5a3d22');
  box(0.7, 0.45, 1.2, fur, 0, 0.32, 0, dog); const hd = new THREE.Group(); hd.position.set(0, 0.55, 0.7); dog.add(hd); dog.userData.head = hd;
  box(0.55, 0.5, 0.5, fur, 0, 0, 0, hd); box(0.3, 0.22, 0.3, mat('#d8b07a'), 0, -0.08, 0.36, hd); box(0.1, 0.08, 0.06, mat('#111'), 0, -0.02, 0.52, hd);
  for (const s of [-1, 1]) { box(0.14, 0.3, 0.1, dark, s * 0.2, 0.32, -0.05, hd); const e = box(0.08, 0.08, 0.04, mat('#111'), s * 0.13, 0.08, 0.26, hd); e.castShadow = false; }
  const tail = box(0.1, 0.1, 0.5, fur, 0, 0.5, -0.75, dog); tail.rotation.x = 0.6; dog.userData.tail = tail;
  for (const [x, z] of [[-0.24, 0.4], [0.24, 0.4], [-0.24, -0.4], [0.24, -0.4]]) box(0.16, 0.16, 0.4, fur, x, 0.1, z + 0.15, dog); }

// props
const phone = box(0.2, 0.42, 0.05, mat('#111', { emissive: '#ff4040', emissiveIntensity: 0.6 }), 0, 0, 0, null, false); E.scene.add(phone); E.prop(phone);
const phoneGlow = sprite('#ff5a4a', 2.2);
const bag = new THREE.Group(); E.scene.add(bag); E.prop(bag);
{ const bm = mat('#d9822b'); box(0.9, 1.1, 0.5, bm, 0, 0.55, 0, bag); box(0.7, 0.45, 0.18, mat('#b86a1f'), 0, 0.4, 0.32, bag); box(0.92, 0.12, 0.52, mat('#333'), 0, 0.9, 0, bag); }

// ---------- textures ----------
const tinTex = canvasTex(256, 256, (g) => { const r = rng(8); g.fillStyle = '#9aa1a6'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 16) { g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, 0, 5, 256); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 9, 0, 4, 256); } for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(${140 + r() * 40},${60 + r() * 30},20,${0.25 + r() * 0.3})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 30, 4 + r() * 14, r(), 0, 7); g.fill(); } }, [2, 1]);
const grillTex = canvasTex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.strokeStyle = '#222'; g.lineWidth = 5; for (let x = 8; x < 128; x += 20) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(128, 64); g.stroke(); g.beginPath(); g.arc(64, 64, 26, 0, 7); g.stroke(); });
const grillMat = new THREE.MeshStandardMaterial({ map: grillTex, transparent: true, alphaTest: 0.3, roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide });
const textTex = (lines, { w = 1024, h = 256, bg = '#c62828', fg = '#fff', font = '700 110px Osw' } = {}) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((s, i) => g.fillText(s, w / 2, h * (i + 0.5) / lines.length + 6)); });

// ---------- street set (Cebu barangay near the sea) ----------
const st = new THREE.Group();
const roofSheets = [], litWins = [], palms = [], houses = [];
const SEAWALL_Z = -58;
{
  const r = rng(31);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), mat('#4a5140', { roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; st.add(ground);
  box(7, 0.05, 420, mat('#3a3d44', { roughness: 0.9 }), 0, 0.025, 150, st, false);
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(7, 420), mat('#2a2d33', { roughness: 0.15, metalness: 0.4 })); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.055, 150); wet.receiveShadow = true; st.add(wet); st.userData.wet = wet;
  for (const s of [-1, 1]) { box(2.4, 0.16, 420, mat('#8f8b82'), s * 4.7, 0.08, 150, st, false); box(0.6, 0.06, 420, mat('#2a2a2a'), s * 3.6, 0.03, 150, st, false); }
  const dash = mat('#e9e2c4'); for (let z = -50; z < 300; z += 7) box(0.18, 0.06, 2.6, dash, 0, 0.04, z, st, false);
  const walls = ['#e2d3ae', '#9fc2ba', '#dfae98', '#d4cec0', '#b2c3da', '#e8cf72', '#bfd69e', '#e1bccb', '#c9b79a', '#a9b7a0'];
  const doors = ['#2f5d8a', '#7a3b2c', '#3a6b4a', '#6b4128', '#8a2f4a'];
  const winLit = mat('#ffd59a', { emissive: '#ffb860', emissiveIntensity: 1.4 }), winDark = mat('#1b2230', { roughness: 0.2, metalness: 0.3 });
  const winDay = mat('#9fb8c8', { roughness: 0.15, metalness: 0.4 });
  const frameM = mat('#ece9e0');
  let idx = 0;
  for (const s of [-1, 1]) for (let z = -45; z <= 200; z += 11) {
    const g = new THREE.Group(); g.position.set(s * 11.5, 0, z); g.rotation.y = s < 0 ? 0 : Math.PI; st.add(g);
    const wm = mat(walls[Math.floor(r() * walls.length)], { roughness: 0.95 });
    box(8, 6.2, 8.6, wm, 0, 3.1, 0, g); box(8.15, 0.25, 8.75, mat('#cfc8b8'), 0, 3.1, 0, g);
    const sheets = [];
    for (let k = -1; k <= 1; k++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.1, 3.0), mat('#ffffff', { map: tinTex, roughness: 0.5, metalness: 0.5 })); sh.position.set(0, 6.55, k * 2.95); sh.rotation.z = -0.13; sh.castShadow = true; sh.receiveShadow = true; g.add(sh); sh.userData.base = { p: sh.position.clone(), r: sh.rotation.clone() }; sheets.push(sh); roofSheets.push({ sh, g, s, z }); }
    const lit = r() < 0.45; const wins = [];
    for (const wz of [-2.2, 2.2]) { box(0.15, 1.6, 1.8, frameM, 4.05, 4.6, wz, g, false); const gl = box(0.18, 1.3, 1.5, lit && wz < 0 ? winLit : winDark, 4.06, 4.6, wz, g, false); wins.push(gl); const gr = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), grillMat); gr.rotation.y = Math.PI / 2; gr.position.set(4.2, 4.6, wz); g.add(gr); }
    const store = (s > 0 && Math.abs(z - -12) < 3) ;
    if (store) {
      box(0.15, 2.0, 3.6, frameM, 4.05, 1.9, -2.0, g, false); box(0.18, 1.8, 3.4, mat('#2b2418'), 4.0, 1.9, -2.0, g, false);
      const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#ffffff'];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 9; b++) box(0.25, 0.32, 0.28, mat(cols[(a * 3 + b) % cols.length]), 3.85, 1.2 + a * 0.55, -3.4 + b * 0.35, g);
      box(0.9, 0.12, 3.6, mat('#7a5233'), 4.5, 1.1, -2.0, g);
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.8), grillMat); gr.rotation.y = Math.PI / 2; gr.position.set(4.25, 1.9, -2.0); g.add(gr);
      const shutter = box(0.12, 2.0, 3.6, mat('#ffffff', { map: canvasTex(512, 256, (c) => { c.fillStyle = '#7d8790'; c.fillRect(0, 0, 512, 256); c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < 256; y += 16) c.fillRect(0, y, 512, 4); c.fillStyle = '#fff'; c.fillRect(110, 70, 290, 120); c.fillStyle = '#c62828'; c.font = '700 54px Osw'; c.textAlign = 'center'; c.fillText('CLOSED', 255, 125); c.fillStyle = '#222'; c.font = '700 36px Osw'; c.fillText('OPEN 7AM', 255, 172); }), roughness: 0.6 }), 4.32, 1.9, -2.0, g, false);
      shutter.rotation.y = 0; st.userData.shutter = shutter;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.8), mat('#ffffff', { map: textTex(['SARI-SARI STORE'], { bg: '#f2c230', fg: '#b3261e', font: '700 130px Osw' }) })); sign.rotation.y = Math.PI / 2; sign.position.set(4.2, 3.4, -2.0); g.add(sign);
      st.userData.store = g;
    } else { box(0.15, 1.6, 1.8, frameM, 4.05, 1.9, -2.2, g, false); wins.push(box(0.18, 1.3, 1.5, winDark, 4.06, 1.9, -2.2, g, false)); }
    box(0.15, 2.6, 1.3, mat(doors[Math.floor(r() * doors.length)]), 4.06, 1.3, 2.2, g, false);
    // front fence with gate gap
    box(0.25, 1.2, 5.5, mat('#d8d2c6'), 4.9, 0.6, -1.55, g); box(0.25, 1.2, 1.2, mat('#d8d2c6'), 4.9, 0.6, 3.7, g);
    const hh = { g, s, z, wins, lit, sheets, wm }; houses.push(hh); idx++;
    if (r() < 0.55) palms.push(makePalm(st, s * (8.3 + r() * 0.6), z + 5.2, 0.85 + r() * 0.25, r() * 6));
  }
  // power poles + tangled wires
  const pm = mat('#6f6a62', { roughness: 1 }), wm = mat('#111', { roughness: 0.6 });
  const wire = (a, b, sag = 0.5) => { const m = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5); m.y -= sag; for (const [p, q] of [[a, m], [m, b]]) { const len = p.distanceTo(q); const c = cyl(0.025, 0.025, len, wm, 0, 0, 0, st, 4); c.position.copy(p).add(q).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()); c.castShadow = false; } };
  for (const s of [-1, 1]) {
    const zs = []; for (let z = -48; z <= 200; z += 22) zs.push(z + (s > 0 ? 8 : 0));
    zs.forEach((z, i) => { cyl(0.17, 0.22, 9, pm, s * 6.2, 4.5, z, st, 8); box(0.16, 0.16, 2.4, pm, s * 6.2, 8.4, z, st); if (i % 2 === 0) cyl(0.35, 0.35, 0.9, mat('#5d6a6e'), s * 6.2 + s * 0.4, 7.4, z, st, 12);
      for (let k = 0; k < 6; k++) { const coil = new THREE.Mesh(new THREE.TorusGeometry(0.25 + k * 0.04, 0.025, 4, 12), wm); coil.position.set(s * 6.2 - s * 0.3, 6.6 - k * 0.12, z + (k - 3) * 0.08); coil.rotation.y = k; st.add(coil); }
      if (i + 1 < zs.length) for (let w = 0; w < 5; w++) wire(new THREE.Vector3(s * 6.2, 7.0 + w * 0.32, z + (w - 2) * 0.35), new THREE.Vector3(s * 6.2, 7.0 + w * 0.32, zs[i + 1] + (w - 2) * 0.35), 0.4 + w * 0.12); });
    if (s > 0) for (let z = -30; z < 200; z += 44) wire(new THREE.Vector3(-6.2, 8.0, z), new THREE.Vector3(6.2, 7.6, z + 8), 0.7);
  }
  // seawall + sea
  box(160, 1.6, 1.6, mat('#9a968c'), 0, 0.8, SEAWALL_Z, st); box(160, 0.3, 2.0, mat('#b3aea2'), 0, 1.65, SEAWALL_Z, st);
  for (let x = -60; x <= 60; x += 9) palms.push(makePalm(st, x + 3, SEAWALL_Z + 3.5, 1.0, x));
}
function makePalm(parent, x, z, s = 1, ph = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  const trunk = new THREE.Group(); g.add(trunk);
  for (let k = 0; k < 8; k++) { const seg = cyl(0.2, 0.24, 1.3, mat('#6b5a44'), Math.sin(k * 0.25) * 0.5, 0.65 + k * 1.25, 0, trunk, 7); seg.rotation.z = -0.06; }
  const crown = new THREE.Group(); crown.position.set(1.0, 10.2, 0); trunk.add(crown);
  const lm = mat('#3f6b30', { side: THREE.DoubleSide });
  const fronds = []; for (let k = 0; k < 8; k++) { const p = new THREE.Group(); p.rotation.y = k * 0.785; crown.add(p); const l = box(0.6, 0.03, 3.6, lm, 0, -0.5, 1.6, p); l.rotation.x = 0.45; fronds.push(p); }
  sphere(0.35, mat('#5a6a2a'), 0, -0.3, 0, crown, 8);
  return { g, trunk, crown, fronds, ph };
}
// jeepney
const jeep = new THREE.Group(); st.add(jeep);
{
  const side = canvasTex(1024, 256, (g) => { g.fillStyle = '#e8e4da'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#c62828'; g.fillRect(0, 150, 1024, 26); g.fillStyle = '#1565c0'; g.fillRect(0, 180, 1024, 18); g.fillStyle = '#f2c230'; g.fillRect(0, 202, 1024, 12); g.fillStyle = '#1b1b1b'; for (let i = 0; i < 7; i++) g.fillRect(70 + i * 128, 26, 104, 96); g.fillStyle = '#c62828'; g.font = '700 46px Osw'; g.textAlign = 'center'; g.fillText('CARBON · TALAMBAN', 512, 244); });
  const silver = mat('#cfd3d8', { metalness: 0.7, roughness: 0.25 });
  const bm = [mat('#ffffff', { map: side }), mat('#ffffff', { map: side }), mat('#e8e4da'), mat('#e8e4da'), mat('#e8e4da'), mat('#e8e4da')];
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.55, 6.0), [bm[2], bm[3], bm[4], bm[5], bm[2], bm[3]]); body.position.set(0, 1.5, 0); body.castShadow = true; jeep.add(body);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 1.5), bm[0]); p.position.set(s * 1.16, 1.5, 0); p.rotation.y = s * Math.PI / 2; jeep.add(p); }
  box(2.45, 0.16, 6.6, silver, 0, 2.35, 0.1, jeep); box(2.0, 0.9, 1.7, silver, 0, 1.05, 3.8, jeep); box(1.6, 0.5, 0.06, mat('#222'), 0, 1.0, 4.66, jeep);
  box(2.1, 0.7, 0.08, mat('#8fb3c9', { roughness: 0.1, metalness: 0.4 }), 0, 1.95, 3.05, jeep, false);
  for (const s of [-0.7, 0.7]) box(0.32, 0.32, 0.06, mat('#fff8d0', { emissive: '#fff3b0', emissiveIntensity: 1 }), s, 1.15, 4.68, jeep, false);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.38), mat('#ffffff', { map: textTex(['CEBU'], { bg: '#111', fg: '#ffd23a', w: 512, h: 128, font: '700 96px Osw' }), emissive: '#ffffff', emissiveIntensity: 0.3 })); sign.position.set(0, 2.62, 3.25); jeep.add(sign); box(2.0, 0.42, 0.1, mat('#222'), 0, 2.62, 3.19, jeep);
  for (const [a, b] of [[-1, 3.4], [1, 3.4], [-1, -1.9], [1, -1.9]]) { const w = cyl(0.45, 0.45, 0.35, mat('#1d1d22'), a * 1.05, 0.45, b, jeep, 16); w.rotation.z = Math.PI / 2; }
  box(2.3, 0.1, 6.0, mat('#333'), 0, 0.68, 0, jeep);
}
// sea
const seaGeo = new THREE.PlaneGeometry(320, 180, 96, 54); seaGeo.rotateX(-Math.PI / 2);
const sea = new THREE.Mesh(seaGeo, mat('#4a6a7c', { roughness: 0.3, metalness: 0.2, flatShading: true, emissive: '#16242c', emissiveIntensity: 0.6 })); sea.position.set(0, 0, SEAWALL_Z - 92); st.add(sea);
const seaBase = seaGeo.attributes.position.array.slice();
function seaUpdate(time, level = 0, swell = 1) {
  const a = seaGeo.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) { const x = seaBase[i], z = seaBase[i + 2]; a[i + 1] = level + swell * (Math.sin(x * 0.12 + time * 1.4) * 0.5 + Math.sin(z * 0.18 + time * 2.1 + x * 0.05) * 0.6 + Math.sin((x + z) * 0.4 + time * 3) * 0.15); }
  seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
}
// spray over the seawall
const spray = (() => { const N = 300, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.35, map: glowTex, color: '#dfe9f2', transparent: true, opacity: 0.7, depthWrite: false })); p.frustumCulled = false; E.scene.add(p); E.prop(p);
  const r = rng(5), seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]);
  p.userData.set = (time, amt) => { p.visible = amt > 0; seeds.forEach(([a, b, c, d], i) => { const burst = (time * 0.7 + d) % 1; const x = (a - 0.5) * 50, y = 1.5 + Math.sin(burst * Math.PI) * (3 + b * 5) * amt, z = SEAWALL_Z - 1 + burst * (4 + c * 6); pos.set([x, y, z], i * 3); }); geo.attributes.position.needsUpdate = true; };
  return p; })();
E.addSet('street', st);

// rain (slanted by wind) + flying leaves around the camera
let WIND = 1;
const rain = (() => {
  const N = 2400, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 6); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#a9bfdf', transparent: true, opacity: 0.5, fog: false })); l.frustumCulled = false; E.scene.add(l); E.prop(l);
  const r = rng(17), seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]);
  l.userData.update = (time) => { const c = E.camAt(), p = camera.position, cx = (c.x + p.x) / 2, cz = (c.z + p.z) / 2; const sl = 0.35 * WIND;
    seeds.forEach(([a, b, d, e], i) => { const ph = ((b - time * (1.3 + e * 0.6)) % 1 + 1) % 1; const y = ph * 16; const x = cx + (a - 0.5) * 26 - (1 - ph) * sl * 8, z = cz + (d - 0.5) * 26; pos.set([x, y, z, x + sl * 0.7, y + 0.75, z + 0.02], i * 6); });
    geo.attributes.position.needsUpdate = true; };
  return l;
})();
const leaves = (() => { const N = 90, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.22, color: '#4c6b2e', transparent: true, opacity: 0.9 })); p.frustumCulled = false; E.scene.add(p); E.prop(p);
  const r = rng(9), seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]);
  p.userData.update = (time) => { const c = E.camAt(); seeds.forEach(([a, b, d, e], i) => { const ph = (time * (0.25 + e * 0.3) + a) % 1; pos.set([c.x - 14 + ph * 28, 0.5 + b * 8 + Math.sin(time * 5 + i) * 0.5, c.z + (d - 0.5) * 20], i * 3); }); geo.attributes.position.needsUpdate = true; };
  return p; })();

// ---------- interiors ----------
function room(name, o) {
  const g = E.buildRoom(name, { kind: 'bedroom', windowX: -4, ...o });
  // rain on the glass + a lightning plane in the window
  const streak = canvasTex(256, 512, (c) => { c.clearRect(0, 0, 256, 512); const r = rng(o.seed || 3); for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(200,220,255,${0.15 + r() * 0.35})`; c.lineWidth = 1 + r() * 2; const x = r() * 256, y = r() * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y + 30 + r() * 60); c.stroke(); } }, [1, 1]);
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.3), new THREE.MeshBasicMaterial({ map: streak, transparent: true, depthWrite: false })); rg.position.set(-4, 4, -6.58); g.add(rg); g.userData.streak = streak;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.3), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0, depthWrite: false })); fl.position.set(-4, 4, -6.6); g.add(fl); g.userData.flash = fl;
  const duvet = box(2.3, 0.45, 2.1, mat(o.blanket || '#3f6fb0'), 1.5, 1.6, -3.7, g); g.userData.duvet = duvet;
  const night = box(1.0, 1.2, 1.0, mat('#8d6e4f'), -0.4, 0.6, -5.6, g); // nightstand
  g.userData.lights = []; g.traverse((c) => c.isLight && g.userData.lights.push(c));
  stormWindow(g);
  return g;
}
function stormWindow(g) { g.userData.stars = []; g.traverse((c) => { if (c.isMesh && c.geometry.parameters && c.geometry.parameters.width === 0.05) g.userData.stars.push(c); if (c.isMesh && c.geometry.parameters && c.geometry.parameters.width === 3.1 && c.geometry.parameters.height === 3.3 && c.geometry.type === 'BoxGeometry') g.userData.pane = c; }); }
const myroom = room('myroom', { wallA: '#c3d0c0', wallB: '#b6c4b3', curtain: '#5c7c9e', blanket: '#3f6fb0', seed: 3 });
const momroom = room('momroom', { wallA: '#e8d6c8', wallB: '#ddc7b5', curtain: '#b5677a', blanket: '#a983c4', seed: 5 });
const sisroom = room('sisroom', { wallA: '#f2d8e4', wallB: '#ebc9d8', curtain: '#f0a0c0', blanket: '#ffcf4a', seed: 7 });
const hosp = E.buildRoom('hosp', { kind: 'hospital', wallA: '#cfe0e6', wallB: '#c3d6dd', curtain: '#7aa6b8', windowX: -5 });
const kitchen0 = 0; const kitchen = E.buildRoom('kitchen', { kind: 'living', wallA: '#efe1c4', wallB: '#e6d5b3', curtain: '#d98c5f', sofa: '#7d6b5a', windowX: -4, lampX: 6 });
kitchen.userData.lights = []; kitchen.traverse((c) => c.isLight && kitchen.userData.lights.push(c)); stormWindow(kitchen); stormWindow(hosp);
const TABLE = new THREE.Vector3(2.5, 1.5, 1.5);
{ box(4.2, 0.14, 2.2, mat('#a5713f'), 2.5, 1.5, 1.5, kitchen); for (const [x, z] of [[0.7, 0.6], [4.3, 0.6], [0.7, 2.4], [4.3, 2.4]]) box(0.14, 1.5, 0.14, mat('#6b4128'), x, 0.75, z, kitchen);
  // flashlight
  const fl = new THREE.Group(); fl.position.set(1.3, 1.7, 1.4); fl.rotation.y = 0.5; kitchen.add(fl); const b = cyl(0.12, 0.12, 0.8, mat('#e0a020'), 0, 0, 0, fl, 12); b.rotation.z = Math.PI / 2; const hd = cyl(0.2, 0.14, 0.25, mat('#333'), 0.5, 0, 0, fl, 12); hd.rotation.z = Math.PI / 2;
  // half pack of water: 6 bottles in a 12-slot tray
  box(1.5, 0.08, 1.0, mat('#c9d6e0', { transparent: true, opacity: 0.6 }), 2.6, 1.62, 1.4, kitchen);
  for (let i = 0; i < 6; i++) { const x = 2.05 + (i % 3) * 0.36, z = 1.15 + Math.floor(i / 3) * 0.36; cyl(0.15, 0.15, 0.7, mat('#bfe3ff', { transparent: true, opacity: 0.75, roughness: 0.1 }), x, 2.0, z, kitchen, 12); cyl(0.07, 0.07, 0.1, mat('#1e88e5'), x, 2.4, z, kitchen, 8); }
  // phone at 23%
  const ph = box(0.45, 0.04, 0.85, mat('#111'), 3.9, 1.6, 1.5, kitchen); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.78), mat('#ffffff', { map: canvasTex(200, 390, (c) => { c.fillStyle = '#0b0f18'; c.fillRect(0, 0, 200, 390); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(40, 150, 110, 56); c.fillStyle = '#ff3b30'; c.fillRect(46, 156, 24, 44); c.fillStyle = '#fff'; c.fillRect(150, 166, 10, 24); c.font = '700 54px Osw'; c.textAlign = 'center'; c.fillStyle = '#ff3b30'; c.fillText('23%', 100, 280); }), emissive: '#ffffff', emissiveIntensity: 0.7 })); scr.rotation.x = -Math.PI / 2; scr.position.set(3.9, 1.63, 1.5); kitchen.add(scr);
}

// ---------- state helpers ----------
let GRADE = '', fxState = {};
const STRIKES = []; // lightning times from thunder cues + extra
T.lines.forEach((l) => (l.sfx || []).forEach(([k, f]) => k === 'thunder' && STRIKES.push(l.start + f * (l.end - l.start) - 0.15)));
for (let t0 = 15; t0 < T.duration; t0 += 9.5) STRIKES.push(t0 + Math.sin(t0) * 2);
function lightning(time) { let a = 0; for (const s of STRIKES) { const d = time - s; if (d >= 0 && d < 0.5) a = Math.max(a, (d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.8 : 0) * (1 - d / 0.5)); } return a; }
let NOW = 0;
function storm(t, { light = 'storm', wind = 1, rainOn = true, lit = 0.5, sea = 0, swell = 1 } = {}) {
  show('street', light); WIND = wind;
  rain.visible = rainOn; leaves.visible = wind > 0.6; st.userData.wet.visible = light !== 'golden';
  palms.forEach((p) => { const sw = Math.sin(NOW * 2.2 + p.ph) * 0.06 * wind + Math.sin(NOW * 5.3 + p.ph) * 0.025 * wind; p.trunk.rotation.z = -0.08 * wind + sw * 0.5; p.fronds.forEach((f, k) => (f.rotation.z = -0.25 * wind * Math.cos(f.rotation.y) + sw * 2 + Math.sin(NOW * 7 + k) * 0.05 * wind)); });
  houses.forEach((h, i) => h.wins.forEach((w, j) => { const on = j === 0 && ((i * 7) % 10) / 10 < lit; w.material = on ? WL : (light === 'golden' ? WDAY : WD); }));
  roofSheets.forEach(({ sh }) => { sh.position.copy(sh.userData.base.p); sh.rotation.copy(sh.userData.base.r); });
  st.userData.shutter.visible = false; jeep.visible = false;
  seaUpdate(NOW, sea, swell); spray.userData.set(NOW, 0);
  if (light === 'storm') { const a = lightning(NOW); effects.flash(0.55 * a, '205,220,255'); E.hemi.intensity += a * 2.5; }
}
const WL = mat('#ffd59a', { emissive: '#ffb860', emissiveIntensity: 1.4 }), WD = mat('#1b2230', { roughness: 0.2, metalness: 0.3 }), WDAY = mat('#9fb8c8', { roughness: 0.15, metalness: 0.4 });
function inside(g, { flick = 0 } = {}) {
  show(g.name || g.userData.name, 'storm');
  const a = lightning(NOW);
  g.userData.stars?.forEach((m) => (m.visible = false));
  if (g.userData.pane) { const pm = g.userData.pane.material; pm.color.set('#2a3344'); pm.emissive.set('#3a4a66'); pm.emissiveIntensity = 0.35 + a * 2.5; }
  if (g.userData.flash) { g.userData.flash.material.opacity = a * 0.9; g.userData.streak.offset.y = NOW * 0.35; }
  if (flick > 0) { const f = (Math.sin(NOW * 31) * Math.sin(NOW * 17.3) > 0.2 ? 0.15 : 1); const k = lerp(1, f, flick); g.userData.lights?.forEach((l) => (l.intensity *= k)); E.hemi.intensity *= lerp(1, k, 0.8); }
  E.hemi.intensity += a * 0.6;
}
[myroom, momroom, sisroom, hosp, kitchen].forEach((g, i) => (g.name = ['myroom', 'momroom', 'sisroom', 'hosp', 'kitchen'][i]));
const HOME = houses.find((h) => h.s < 0 && h.z === -23); const TONYO = houses.find((h) => h.s > 0 && h.z === -23); const STORE = houses.find((h) => h.s > 0 && h.z === -12);
const H0 = (ch, dy = 0.4) => headPos(ch, dy);
const T3 = (v) => v.toArray();
function lieOn(ch, x = 1.5, y = 1.45, z = -3.2, expr = 'sleep') { ch.place(x, y, z, 0, -Math.PI / 2); ch.pose({ t: NOW }); ch.expr = expr; }
function walker(ch, x, z, ry, t, o = {}) { ch.place(x, 0, z, ry); ch.pose({ walk: t * 7, amp: 0.6, t, ...o }); return ch; }

// ---------- shots ----------
const shots = {
  phone_wake(t, d, k) { inside(myroom); lieOn(me); phone.visible = true; phone.position.set(-0.4, 1.25, -5.5); phone.rotation.set(-Math.PI / 2, 0, 0.3); phone.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(NOW * 14); phoneGlow.visible = true; phoneGlow.position.set(-0.4, 1.4, -5.5); phoneGlow.material.opacity = 0.5 + 0.5 * Math.sin(NOW * 14);
    if (k > 0.55) me.expr = 'shock'; cam([-3.2, 3.6, -1.5], [-2.0, 2.9, -3.2], [0.2, 1.4, -5.0], [0.6, 1.6, -5.3], ease(k), 50); effects.flash(0.12 * (0.5 + 0.5 * Math.sin(NOW * 14)), '255,40,40'); GRADE = 'saturate(1.1) contrast(1.08)'; },
  phone_read(t, d, k) { inside(myroom); me.place(0.15, 0.78, -3.8, -Math.PI / 2); me.pose({ t, sit: true, armR: [-1.6, 0, -0.3], armL: [-1.4, 0, 0.3], headX: 0.35 }); me.expr = 'shock'; phoneGlow.visible = true; phoneGlow.position.copy(handPos(me, 1)); phoneGlow.material.opacity = 0.8; const h = H0(me); cam([h.x - 3.2, h.y + 0.2, h.z + 1.2], [h.x - 2.6, h.y + 0.1, h.z + 1.0], T3(h), T3(h), ease(k), 46); effects.darken(0.55); fxState.alert = k; GRADE = 'saturate(1.05)'; },
  sat_wide(t, d, k) { storm(t); cam([0, 40, 60], [0, 40, 60], [0, 40, 0], [0, 40, 0], 0); effects.darken(1); fxState.sat = { k, zoom: 0 }; },
  sat_cebu(t, d, k) { storm(t); cam([0, 40, 60], [0, 40, 60], [0, 40, 0], [0, 40, 0], 0); effects.darken(1); fxState.sat = { k: 1, zoom: ease(k * 1.4) }; },
  city_people(t, d, k) { storm(t, { wind: 0.6, lit: 0.85 }); cam([-26, 30, 120], [-18, 24, 60], [0, 2, 40], [0, 2, -10], ease(k), 52); fxState.metro = k; },
  city_storm(t, d, k) { storm(t, { wind: 1.1, lit: 0.4 }); cam([2, 3.2, 40], [1.2, 3.0, 26], [0, 3, -10], [0, 3.2, -20], ease(k), 54); effects.shake(0.02); },
  palms_bend(t, d, k) { storm(t, { wind: 1.5, lit: 0.4 }); const p = palms[3].g.position; cam([p.x + 6, 4, p.z + 10], [p.x + 5, 5, p.z + 8], [p.x, 7, p.z], [p.x, 8, p.z], ease(k), 50); effects.shake(0.03); },
  mom_sleep(t, d, k) { inside(momroom); lieOn(mom); cam([-2.6, 4.6, -1.0], [-2.0, 4.0, -1.8], [1.4, 1.6, -4.6], [1.4, 1.6, -4.8], ease(k), 48); fxState.tag = { ch: mom, name: 'MOM', sub: 'ASLEEP DOWN THE HALL', dy: 0.1 }; GRADE = 'saturate(0.95) brightness(1.05)'; },
  sister_dog(t, d, k) { inside(sisroom); lieOn(sis, 1.0, 1.32, -4.0); dog.visible = true; dog.position.set(2.25, 1.05, -4.3); dog.rotation.set(0, Math.PI + 0.4, 0); dog.userData.tail.rotation.y = Math.sin(NOW * 4) * 0.4; dog.userData.head.rotation.set(0.25, 0, 0);
    cam([-1.8, 4.0, -0.4], [-1.2, 3.6, -1.2], [1.6, 1.4, -4.6], [1.6, 1.4, -4.7], ease(k), 46); fxState.tag = k < 0.5 ? { ch: sis, name: 'MAYA', sub: 'YOUR LITTLE SISTER, 8', dy: 0.1 } : { pos: dog.position.clone().add(new THREE.Vector3(0, 0.9, 0.4)), name: 'BANTAY', sub: 'THE DOG' }; },
  dad_shift(t, d, k) { inside(hosp); dad.place(-1.2, 0, 0.2, 0.5); dad.pose({ t, armR: [-2.2, 0, -0.55], headX: 0.25 }); dad.expr = 'worried'; phone.visible = true; phone.material.emissiveIntensity = 0.6; phone.position.copy(handPos(dad, 1)).add(new THREE.Vector3(0, 0.2, 0.1)); const h = H0(dad); cam([h.x + 2.4, h.y + 0.6, h.z + 6.8], [h.x + 2.0, h.y + 0.5, h.z + 6.0], T3(h), T3(h), ease(k), 46); fxState.tag = { ch: dad, name: 'DAD', sub: 'NIGHT-SHIFT NURSE' }; },
  dad_text(t, d, k) { inside(myroom); me.place(0.15, 0.78, -3.8, -Math.PI / 2); me.pose({ t, sit: true, armR: [-1.6, 0, -0.3], armL: [-1.4, 0, 0.3], headX: 0.35 }); me.expr = 'worried'; const h = H0(me); cam([h.x - 2.4, h.y + 1.0, h.z - 1.5], [h.x - 2.0, h.y + 0.8, h.z - 1.2], T3(h), T3(h), ease(k), 44); effects.darken(0.6); fxState.text = k; },
  flash_street(t, d, k) { storm(t, { light: 'golden', wind: 0.15, rainOn: false, lit: 0 }); extras.slice(0, 5).forEach((c, i) => walker(c, (i % 2 ? 4.6 : -4.6), 20 - i * 6 + (i % 2 ? -1 : 1) * t * 1.2, i % 2 ? Math.PI : 0, t + i)); cam([-2, 2.2, 34], [-1, 2.4, 30], [0, 1.8, 10], [0, 1.8, 6], ease(k), 52); fxState.flash = true; GRADE = 'sepia(0.55) saturate(1.1) brightness(1.08) contrast(1.05)'; },
  flash_jeep(t, d, k) { storm(t, { light: 'golden', wind: 0.15, rainOn: false, lit: 0 }); jeep.visible = true; const z = lerp(40, 10, k); jeep.position.set(1.7, 0, z); jeep.rotation.y = Math.PI; cam([6, 2.0, z - 9], [6, 2.2, z - 6], [1.7, 1.6, z], [1.7, 1.6, z], 0.5, 50); fxState.flash = true; GRADE = 'sepia(0.55) saturate(1.1) brightness(1.08) contrast(1.05)'; },
  flash_talk(t, d, k) { storm(t, { light: 'golden', wind: 0.15, rainOn: false, lit: 0 }); const [a, b] = extras; a.place(-4.6, 0.16, -10, Math.PI / 2 - 0.4); a.pose({ t }); a.say(t, 'laugh', 'grin'); b.place(-3.2, 0.16, -9.4, -Math.PI / 2 - 0.3); b.pose({ t, armR: [-0.8, 0, -0.3] }); b.say(t + 0.5, 'talk', 'smile'); const h = H0(a); cam([h.x + 5.2, h.y + 0.6, h.z + 6.0], [h.x + 4.6, h.y + 0.5, h.z + 5.2], [h.x + 0.7, h.y - 0.6, h.z], [h.x + 0.7, h.y - 0.6, h.z], ease(k), 46); fxState.flash = true; GRADE = 'sepia(0.55) saturate(1.1) brightness(1.08) contrast(1.05)'; },
  flash_tonyo(t, d, k) { storm(t, { light: 'golden', wind: 0.15, rainOn: false, lit: 0 }); tonyo.place(5.2, 0.16, -23, -Math.PI / 2 + 0.3); tonyo.pose({ t, armL: [-0.4, 0, 0.6], headX: k > 0.35 ? -0.25 : 0 }); tonyo.say(t, k > 0.35 ? 'laugh' : 'talk', 'grin'); me.place(3.4, 0.16, -25.8, 0.6); me.pose({ t }); me.expr = 'worried'; const h = H0(tonyo); cam([h.x - 6.0, h.y + 0.4, h.z + 3.6], [h.x - 5.2, h.y + 0.3, h.z + 3.0], [h.x - 0.9, h.y - 0.4, h.z + 0.4], [h.x - 0.7, h.y - 0.4, h.z + 0.4], ease(k), 48); fxState.flash = true; fxState.tag = { ch: tonyo, name: 'MANG TONYO', sub: 'NEIGHBOR · 68' }; GRADE = 'sepia(0.55) saturate(1.1) brightness(1.08) contrast(1.05)'; },
  flash_store(t, d, k) { storm(t, { light: 'golden', wind: 0.15, rainOn: false, lit: 0 }); [extras[2], extras[3], extras[4]].forEach((c, i) => { c.place(5.4 + 0.3 * i, 0.16, -11.4 + i * 1.3, Math.PI / 2 - 0.7); c.pose({ t: t + i }); c.expr = 'smile'; }); cam([-3.2, 3.6, -0.5], [-2.6, 3.4, -2.0], [7.2, 2.0, -10], [7.2, 2.0, -10], ease(k), 48); fxState.flash = true; GRADE = 'sepia(0.55) saturate(1.1) brightness(1.08) contrast(1.05)'; },
  flash_dark(t, d, k) { storm(t, { light: 'night', wind: 0.1, rainOn: false, lit: 0.05 }); cam([0, 6, 40], [0, 5.5, 34], [0, 2, -10], [0, 2, -12], ease(k), 52); fxState.flash = true; GRADE = 'sepia(0.4) saturate(0.9)'; },
  room_flicker(t, d, k) { inside(myroom, { flick: k > 0.3 ? 1 : 0 }); me.place(0.15, 0.78, -3.8, -Math.PI / 2); me.pose({ t, sit: true, headX: -0.35, headY: Math.sin(t * 2) * 0.2 }); me.expr = 'shock'; const h = H0(me); cam([h.x - 5.2, h.y - 0.2, h.z + 2.8], [h.x - 4.6, h.y - 0.1, h.z + 2.4], [h.x, h.y - 0.4, h.z], [h.x, h.y + 0.2, h.z], ease(k), 48); },
  window_push(t, d, k) { inside(myroom); E.sets.myroom.children.forEach(() => {}); cam([-3.4, 3.8, -0.5], [-3.8, 4.0, -3.4], [-4, 4, -6.8], [-4, 4, -6.8], ease(k), 50); effects.shake(0.012 + 0.03 * Math.max(0, Math.sin(NOW * 3))); },
  street_quiet(t, d, k) { storm(t, { wind: 0.5, lit: 0.2 }); cam([0.5, 1.4, 30], [0.5, 1.4, 22], [0, 1.6, -10], [0, 1.6, -14], ease(k), 50); effects.darken(0.15); },
  roofs_rattle(t, d, k) { storm(t, { wind: 1.4, lit: 0.3 }); roofSheets.forEach(({ sh }, i) => { sh.rotation.x = Math.sin(NOW * 40 + i * 3) * 0.04; sh.position.y = sh.userData.base.p.y + Math.abs(Math.sin(NOW * 33 + i)) * 0.08; }); cam([0, 9, 10], [0, 9.5, -2], [-11, 6.5, -2], [-11, 6.5, -14], ease(k), 50); effects.shake(0.02); },
  supplies_wide(t, d, k) { inside(kitchen); me.place(2.5, 0, 4.0, Math.PI); me.pose({ t, lean: 0.15, headX: 0.35 }); me.expr = 'worried'; cam([-2.5, 4.2, 7], [-1.6, 3.8, 6], [2.5, 1.7, 1.6], [2.5, 1.7, 1.5], ease(k), 50); },
  supplies_close(t, d, k) { inside(kitchen); cam([2.6, 6.2, 4.6], [2.6, 5.6, 4.0], [2.6, 1.6, 1.3], [2.6, 1.6, 1.3], ease(k), 50); fxState.inv = true; },
  store_closed(t, d, k) { storm(t, { wind: 1.0, lit: 0.25 }); st.userData.shutter.visible = true; cam([-1.5, 2.4, -3.5], [-0.5, 2.2, -5.0], [7.6, 2.0, -10], [7.6, 2.0, -10], ease(k), 46); },
  ocean_surge(t, d, k) { storm(t, { wind: 1.3, lit: 0.2, sea: lerp(-0.4, 0.9, ease(k)), swell: 1.8 }); spray.userData.set(NOW, 0.6 + k); cam([4, 3.0, SEAWALL_Z + 9], [3, 3.6, SEAWALL_Z + 6], [0, 1.6, SEAWALL_Z - 30], [0, 2.5, SEAWALL_Z - 30], ease(k), 52); effects.shake(0.02); GRADE = 'saturate(0.9) contrast(1.1)'; },
  house_sea(t, d, k) { storm(t, { wind: 1.1, lit: 0.3, sea: 0.4, swell: 1.4 }); spray.userData.set(NOW, 0.8); cam([18, 30, SEAWALL_Z - 20], [14, 26, SEAWALL_Z - 14], [-6, 2, -20], [-8, 2, -22], ease(k), 50); fxState.pin = true; },
  odette_street(t, d, k) { storm(t, { light: 'rainy', wind: 1.6, lit: 0 }); cam([1, 3.5, 30], [0.5, 3.2, 22], [0, 4, -10], [0, 4, -12], ease(k), 52); effects.shake(0.03); fxState.odette = true; GRADE = 'grayscale(0.85) contrast(1.15) brightness(1.05)'; },
  odette_roof(t, d, k) { storm(t, { light: 'rainy', wind: 1.8, lit: 0 }); const h = houses.find((x) => x.s > 0 && x.z === 10); roofSheets.filter((r) => r.g === h.g).forEach(({ sh }, i) => { const kk = clamp01((k - 0.15 - i * 0.12) * 2.2); sh.position.set(sh.userData.base.p.x - kk * 6, sh.userData.base.p.y + kk * kk * 9, sh.userData.base.p.z + kk * 8 * (i - 1)); sh.rotation.set(kk * 3.1 * (i - 0.5), kk * 2, sh.userData.base.r.z + kk * 4); }); cam([0, 4, 22], [-1, 4.5, 18], [9, 6.5, 10], [9, 9, 10], ease(k), 50); effects.shake(0.04); fxState.odette = true; GRADE = 'grayscale(0.85) contrast(1.15) brightness(1.05)'; },
  odette_dark(t, d, k) { storm(t, { light: 'night', wind: 0.3, rainOn: false, lit: 0 }); cam([0, 4, 30], [0, 3.6, 24], [0, 2, -10], [0, 2, -10], ease(k), 52); effects.darken(0.25); fxState.odette = true; GRADE = 'grayscale(0.85) contrast(1.15)'; },
  bed_warm(t, d, k) { inside(myroom); lieOn(me, 1.5, 1.45, -3.2, k > 0.5 ? 'sleep' : 'worried'); const h = H0(me, 0.1); cam([h.x - 1.6, h.y + 3.4, h.z + 1.6], [h.x - 1.2, h.y + 2.8, h.z + 1.2], T3(h), T3(h), ease(k), 44); GRADE = 'sepia(0.25) saturate(1.1) brightness(1.06)'; },
  bed_doubt(t, d, k) { inside(myroom); lieOn(me, 1.5, 1.45, -3.2, 'worried'); me.o.look = Math.sin(t * 1.2) > 0 ? 1 : -1; const h = H0(me, 0.1); cam([h.x + 0.2, h.y + 3.2, h.z + 0.4], [h.x + 0.1, h.y + 2.7, h.z + 0.2], T3(h), T3(h), ease(k), 44); camera.rotateZ(0.12); GRADE = 'saturate(0.9)'; },
  countdown(t, d, k) { inside(myroom); lieOn(me, 1.5, 1.45, -3.2, 'worried'); cam([-3.5, 5, 1], [-3.2, 4.8, 0.5], [1.5, 1.4, -4], [1.5, 1.4, -4], ease(k), 50); effects.darken(0.72); fxState.clock = true; },
  countdown_2(t, d, k) { inside(myroom); lieOn(me, 1.5, 1.45, -3.2, 'shock'); const h = H0(me, 0.1); cam([h.x - 1.4, h.y + 3.0, h.z + 1.4], [h.x - 1.0, h.y + 2.4, h.z + 1.0], T3(h), T3(h), ease(k), 44); effects.darken(0.72); fxState.clock = true; },
  choice_dark(t, d, k) { storm(t, { wind: 1.3, lit: 0.35 }); const p = HOME.g.position; cam([2.0, 2.0, p.z + 12], [1.6, 2.4, p.z + 10], [p.x + 2, 4.5, p.z], [p.x + 2, 4.8, p.z], ease(k), 50); effects.darken(0.35); },
  choice_a(t, d, k) { inside(myroom); me.place(-1.0, 0, -2.0, -0.4); me.pose({ t, lean: 0.35, armR: [-0.9, 0, -0.2], armL: [-0.9, 0, 0.2] }); me.expr = 'determined'; bag.visible = true; bag.position.set(-0.8, 0, -0.9); bag.rotation.y = -0.3; cam([-4.2, 3.4, 3.2], [-3.6, 3.2, 2.6], [-0.9, 1.4, -1.2], [-0.9, 1.4, -1.2], ease(k), 48); GRADE = 'saturate(1.1) hue-rotate(10deg)'; fxState.pick = 'A'; },
  choice_b(t, d, k) { inside(myroom); lieOn(me, 1.5, 1.45, -3.2, 'sleep'); me.headP.visible = false; myroom.userData.duvet.scale.z = 1.9; myroom.userData.duvet.position.z = -4.4; cam([-2.6, 4.2, -0.6], [-2.2, 3.8, -1.2], [1.5, 1.4, -4.2], [1.5, 1.4, -4.2], ease(k), 46); GRADE = 'saturate(0.85) hue-rotate(-12deg)'; fxState.pick = 'B'; },
  title_drop(t, d, k) { storm(t, { wind: 1.5, lit: 0.3 }); const p = HOME.g.position; cam([1.5, 4, p.z + 26], [2.5, 7, p.z + 32], [p.x + 2, 4, p.z], [p.x + 2, 4, p.z], ease(k), 52); effects.darken(0.4); fxState.title = k; },
  choice_end(t, d, k) { storm(t, { wind: 1.4, lit: 0.35 }); const p = HOME.g.position; cam([1.0, 2.2, p.z + 10], [2.5, 8, p.z + 26], [p.x + 2, 4.5, p.z], [p.x + 2, 4, p.z], ease(k), 52); effects.darken(0.4); fxState.end = k; },
};

// ---------- overlays ----------
const RED = '#ff3b30', YEL = '#ffd23a', GREEN = '#2ecc71';
const lineT = (i) => T.lines[i];
const fadeIn = (time, a, b = a + 0.25) => clamp01((time - a) / (b - a));
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pill(ctx, x, y, text, { bg = RED, fg = '#fff', size = 30, dot = false } = {}) {
  ctx.textAlign = 'left'; ctx.font = `700 ${size}px Osw`; const w = ctx.measureText(text).width + size * 0.9 + (dot ? size * 0.7 : 0);
  ctx.fillStyle = bg; rr(ctx, x, y, w, size * 1.45, 8); ctx.fill();
  if (dot) { ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x + size * 0.55, y + size * 0.72, size * 0.16, 0, 7); ctx.fill(); }
  ctx.fillStyle = fg; ctx.textBaseline = 'middle'; ctx.fillText(text, x + size * 0.45 + (dot ? size * 0.6 : 0), y + size * 0.75); return w;
}
function bigText(ctx, lines, y, { size = 90, colors = ['#fff', YEL], font = 'Anton', a = 1 } = {}) {
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = `400 ${size}px ${font}`;
  lines.forEach((s, i) => { ctx.lineWidth = size * 0.14; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.strokeText(s, W / 2, y + i * size * 1.08); ctx.fillStyle = colors[i % colors.length]; ctx.fillText(s, W / 2, y + i * size * 1.08); });
  ctx.restore();
}
// words -> caption chunks
const chunks = []; { let wi = 0;
  S.lines.forEach((ln, li) => { const toks = ln.text.split(/\s+/); let c = null;
    toks.forEach((tok) => { const w = T.words[wi++]; if (!w) return; const word = tok.replace(/\*/g, '').toUpperCase();
      if (!c || c.ws.length >= 3 || c.len + word.length > 16) { c = { line: li, ws: [], len: 0, start: w.start }; chunks.push(c); }
      c.ws.push({ t: word, emph: tok.includes('*') }); c.len += word.length + 1; if (/[.,?!]$/.test(tok.replace(/\*/g, ''))) c = null; }); });
  chunks.forEach((c, i) => { const nx = chunks[i + 1], ln = T.lines[c.line]; c.end = nx && nx.line === c.line ? nx.start : ln.end + 0.3; }); }
const CAP_Y = 0.70;
const KEYW = new Set(['TYPHOON', 'KALOS.', 'CEBU', 'SIGNAL', 'FIVE', 'ODETTE', 'GO-BAG.', 'SLEEP.', 'A.', 'B.', 'A', 'B', 'A,']);
function caption(ctx, time) {
  const c = chunks.find((x) => time >= x.start && time < x.end); if (!c) return;
  const size = 96, pop = 1 + 0.12 * Math.max(0, 1 - (time - c.start) / 0.09);
  ctx.save(); ctx.translate(W / 2, H * CAP_Y); ctx.scale(pop, pop); ctx.font = `400 ${size}px Anton`; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'left';
  const parts = c.ws.map((w) => ({ ...w, wd: ctx.measureText(w.t).width })), gap = size * 0.24;
  const tw = parts.reduce((a, p) => a + p.wd, 0) + gap * (parts.length - 1); const sc = Math.min(1, W * 0.86 / tw); ctx.scale(sc, sc);
  let x = -tw / 2;
  for (const p of parts) { const col = p.emph ? YEL : KEYW.has(p.t) || KEYW.has(p.t.replace(/[,.!?]$/, '')) ? RED : '#fff';
    ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(0,0,0,0.92)'; ctx.strokeText(p.t, x, 0);
    ctx.shadowColor = 'transparent'; ctx.fillStyle = col; ctx.fillText(p.t, x, 0); x += p.wd + gap; }
  ctx.restore();
}
function nameTag(ctx, tag) {
  if (!tag) return; const wp = tag.pos ? tag.pos.clone() : headPos(tag.ch, 1.05 + (tag.dy || 0)); const p = wp.project(camera); const x = Math.min(W - 220, Math.max(220, (p.x * 0.5 + 0.5) * W)), y = (-p.y * 0.5 + 0.5) * H;
  const ty = y - 190; ctx.save(); ctx.globalAlpha = 0.95; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, ty + 82); ctx.lineTo(x, y - 20); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 20, 6, 0, 7); ctx.fill();
  ctx.font = '700 46px Osw'; const w1 = ctx.measureText(tag.name).width; ctx.font = '700 22px Osw'; const w = Math.max(w1, ctx.measureText(tag.sub).width) + 40;
  ctx.fillStyle = 'rgba(10,10,14,0.85)'; rr(ctx, x - w / 2, ty, w, 84, 8); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.font = '700 46px Osw'; ctx.fillText(tag.name, x, ty + 32); ctx.font = '700 22px Osw'; ctx.fillStyle = '#c9ccd4'; ctx.fillText(tag.sub, x, ty + 66); ctx.restore();
}
function phoneFrame(ctx, a, y0 = 300, h = 1000) { const w = 580, x = (W - w) / 2; ctx.globalAlpha = a; ctx.fillStyle = '#0b0d12'; rr(ctx, x - 18, y0 - 18, w + 36, h + 36, 70); ctx.fill(); ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 6; ctx.stroke(); const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#1d2a44'); g.addColorStop(1, '#090c14'); ctx.fillStyle = g; rr(ctx, x, y0, w, h, 56); ctx.fill(); return { x, y: y0, w, h }; }
function alertUI(ctx, time, k) {
  ctx.save(); const a = clamp01(k * 6); const f = phoneFrame(ctx, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8ecf5'; ctx.font = '700 110px Osw'; ctx.fillText('4:47', W / 2, f.y + 130); ctx.font = '600 28px Osw'; ctx.fillStyle = '#9aa4ba'; ctx.fillText('THURSDAY, DECEMBER 3', W / 2, f.y + 210);
  const by = f.y + 290, pulse = 0.85 + 0.15 * Math.sin(time * 14); ctx.fillStyle = `rgba(200,25,25,${0.92 * pulse})`; rr(ctx, f.x + 26, by, f.w - 52, 520, 26); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '700 40px Osw'; ctx.fillText('⚠ EMERGENCY ALERT', W / 2, by + 56);
  const body = ['SUPER TYPHOON KALOS', 'WIND SIGNAL NO. 5', 'RAISED OVER CEBU', '', 'EXPECT STORM SURGE,', 'FLOODING, POWER LOSS.', 'PREPARE TO EVACUATE.'];
  body.forEach((s, i) => { const ta = clamp01((k - 0.1 - i * 0.07) * 6); ctx.globalAlpha = a * ta; ctx.font = i < 3 ? '700 44px Osw' : '600 32px Osw'; ctx.fillStyle = i === 1 ? YEL : '#fff'; ctx.fillText(s, W / 2, by + 130 + i * 54); });
  ctx.restore();
}
function textUI(ctx, time, k) {
  ctx.save(); const a = clamp01(k * 6); const f = phoneFrame(ctx, a); ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e8ecf5'; ctx.font = '700 44px Osw'; ctx.textAlign = 'center'; ctx.fillText('DAD', W / 2, f.y + 80); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(f.x + 30, f.y + 130, f.w - 60, 2);
  const msg = ['Dad, Signal 5 na.', 'Are you OK??', 'Come home pls']; const typed = clamp01(k * 2.2);
  ctx.font = '600 40px Osw'; ctx.textAlign = 'right';
  msg.forEach((m, i) => { if (typed * msg.length < i + 0.2) return; const tw = ctx.measureText(m).width + 50, y = f.y + 230 + i * 100; ctx.fillStyle = '#2f80ed'; rr(ctx, f.x + f.w - 40 - tw, y - 38, tw, 76, 30); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(m, f.x + f.w - 65, y); });
  if (k > 0.5) { ctx.font = '600 28px Osw'; ctx.fillStyle = '#9aa4ba'; ctx.fillText('Delivered', f.x + f.w - 50, f.y + 500); }
  if (k > 0.72) { ctx.textAlign = 'center'; ctx.font = '700 36px Osw'; ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillText('NO REPLY', W / 2, f.y + 760); }
  ctx.restore();
}
// satellite map: Philippines + typhoon spiral moving toward Cebu
const PH = topojson.feature(WORLD, WORLD.objects.countries).features.find((f) => f.id === '608');
const LON0 = 114, LON1 = 134, LAT0 = 3, LAT1 = 22;
const mpx = (lo) => 40 + (lo - LON0) / (LON1 - LON0) * (W - 80), mpy = (la) => 380 + (LAT1 - la) / (LAT1 - LAT0) * ((W - 80) * 19 / 20);
const CEBU = [123.89, 10.32];
function satMap(ctx, time, { k, zoom }) {
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#061423'); g.addColorStop(1, '#0b2236'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const cx = mpx(CEBU[0]), cy = mpy(CEBU[1]); const z = 1 + zoom * 1.6; ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy);
  ctx.strokeStyle = 'rgba(120,170,220,0.12)'; ctx.lineWidth = 1; for (let lo = 114; lo <= 134; lo += 2) { ctx.beginPath(); ctx.moveTo(mpx(lo), 0); ctx.lineTo(mpx(lo), H); ctx.stroke(); } for (let la = 4; la <= 22; la += 2) { ctx.beginPath(); ctx.moveTo(0, mpy(la)); ctx.lineTo(W, mpy(la)); ctx.stroke(); }
  ctx.fillStyle = '#2f4a3a'; ctx.strokeStyle = '#7fb08a'; ctx.lineWidth = 2 / z; ctx.beginPath();
  for (const poly of PH.geometry.coordinates) for (const ring of poly) { ring.forEach(([lo, la], i) => (i ? ctx.lineTo(mpx(lo), mpy(la)) : ctx.moveTo(mpx(lo), mpy(la)))); ctx.closePath(); }
  ctx.fill(); ctx.stroke();
  // typhoon spiral
  const tk = lerp(0, 0.6, ease(clamp01(k + zoom * 0.4))); const tx = lerp(mpx(131.5), cx, tk), ty = lerp(mpy(11.5), cy, tk);
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(-time * 1.2);
  for (let arm = 0; arm < 4; arm++) { ctx.rotate(Math.PI / 2); for (let i = 0; i < 46; i++) { const a = i * 0.13, r0 = 18 + i * 5.2; ctx.fillStyle = `rgba(235,242,250,${0.55 * (1 - i / 46)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * r0, Math.sin(a) * r0, 26 - i * 0.35, 0, 7); ctx.fill(); } }
  ctx.fillStyle = '#0b2236'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.restore();
  // path arrow
  ctx.setLineDash([16 / z, 12 / z]); ctx.strokeStyle = RED; ctx.lineWidth = 6 / z; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]);
  // Cebu pin
  const pr = 14 + 10 * Math.abs(Math.sin(time * 4)); ctx.strokeStyle = RED; ctx.lineWidth = 4 / z; ctx.beginPath(); ctx.arc(cx, cy, pr / z * 1.4, 0, 7); ctx.stroke(); ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(cx, cy, 10 / z, 0, 7); ctx.fill();
  ctx.font = `700 ${40 / z}px Osw`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText('CEBU CITY', cx + 26 / z, cy - 26 / z);
  ctx.restore();
  ctx.save(); pill(ctx, 60, 200, 'SATELLITE · 4:48 AM', { bg: 'rgba(10,10,14,0.8)', size: 30, dot: true }); ctx.font = '700 56px Osw'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText('SUPER TYPHOON KALOS', 60, 320); ctx.fillStyle = RED; ctx.font = '700 40px Osw'; ctx.fillText('CATEGORY 5 · 160 MPH WINDS', 60, 380); ctx.restore();
}
function metroCard(ctx, time, k) {
  const L = lineT(4); const a = fadeIn(time, L.start + 0.1); const n = Math.floor(3000000 * easeOut(clamp01((time - L.start) / 1.6)));
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,10,16,0.85)'; rr(ctx, 70, 230, W - 140, 220, 16); ctx.fill(); ctx.strokeStyle = YEL; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 34px Osw'; ctx.fillStyle = YEL; ctx.fillText('PEOPLE IN METRO CEBU', W / 2, 285); ctx.font = '400 110px Anton'; ctx.fillStyle = '#fff'; ctx.fillText(n.toLocaleString('en-US') + (n >= 3000000 ? '+' : ''), W / 2, 380); ctx.restore();
}
const GLOSS = [[4, 0.55, 'METRO CEBU', "THE PHILIPPINES' 2ND-BIGGEST CITY AREA"], [7, 0.55, 'BANTAY', '"GUARD" · A CLASSIC FILIPINO DOG NAME'], [9, 0.1, 'NA', '"ALREADY" IN FILIPINO'], [12, 0.12, 'MANG', '"MISTER" FOR AN OLDER MAN'], [13, 0.05, 'SARI-SARI STORE', 'A TINY CORNER SHOP']];
function gloss(ctx, time) {
  for (const [i, at, word, mean] of GLOSS) { const L = lineT(i), t0 = L.start + (L.end - L.start) * at; if (time < t0 || time > L.end + 0.4) continue;
    const a = fadeIn(time, t0, t0 + 0.15) * (1 - clamp01((time - L.end - 0.1) / 0.3)); ctx.save(); ctx.globalAlpha = a;
    ctx.font = '700 38px Osw'; const w1 = ctx.measureText(word).width; ctx.font = '600 28px Osw'; const w2 = ctx.measureText('= ' + mean).width; const w = Math.min(W - 60, w1 + w2 + 64), x = (W - w) / 2, y = H * CAP_Y - 190;
    ctx.fillStyle = 'rgba(8,10,16,0.85)'; rr(ctx, x, y, w, 62, 31); ctx.fill(); ctx.strokeStyle = 'rgba(255,210,58,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = '700 38px Osw'; ctx.fillStyle = YEL; ctx.fillText(word, x + 26, y + 32); ctx.font = '600 28px Osw'; ctx.fillStyle = '#e8ecf5'; ctx.fillText('= ' + mean, x + 38 + w1, y + 33); ctx.restore(); }
}
const LANDFALL_T0 = lineT(5).start;
function hud(ctx, time) {
  if (time < lineT(1).start + 1.5 || fxState.flash || fxState.odette || fxState.sat || fxState.clock || fxState.alert !== undefined || fxState.text !== undefined || time > lineT(28).start) return;
  ctx.save(); pill(ctx, 50, 120, 'SIGNAL NO. 5', { bg: 'rgba(200,25,25,0.92)', size: 28 });
  if (time > LANDFALL_T0) { const rem = 6 * 3600 - (time - LANDFALL_T0) * 37; const hh = Math.floor(rem / 3600), mm = Math.floor(rem % 3600 / 60), ss = Math.floor(rem % 60);
    pill(ctx, 50, 172, `LANDFALL IN 0${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, { bg: 'rgba(10,10,14,0.82)', size: 28, dot: true }); }
  ctx.restore();
}
function bigClock(ctx, time) {
  const rem = 6 * 3600 - 1 - Math.floor((time - lineT(26).start) * 1); const hh = Math.floor(rem / 3600), mm = Math.floor(rem % 3600 / 60), ss = rem % 60; const beat = Math.max(0, 1 - ((time - lineT(26).start) % 0.86) / 0.25);
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(W / 2, 560); ctx.scale(1 + beat * 0.05, 1 + beat * 0.05);
  ctx.font = '700 40px Osw'; ctx.fillStyle = '#fff'; ctx.fillText('TIME UNTIL LANDFALL', 0, -130);
  ctx.font = '400 190px Anton'; ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(0,0,0,0.9)'; const s = `0${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; ctx.strokeText(s, 0, 20); ctx.fillStyle = RED; ctx.fillText(s, 0, 20); ctx.restore();
}
function inventory(ctx, time) {
  const L = lineT(17); const rows = [['FLASHLIGHT', 'x1', '#fff', 0.2], ['WATER', '½ PACK', '#fff', 0.42], ['PHONE', '23%', RED, 0.68]];
  ctx.save(); ctx.fillStyle = 'rgba(8,10,16,0.86)'; rr(ctx, 70, 200, W - 140, 340, 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '700 34px Osw'; ctx.fillStyle = YEL; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('YOUR SUPPLIES', 100, 250);
  rows.forEach(([k, v, c, at], j) => { const t0 = L.start + (L.end - L.start) * at; if (time < t0) return; const a = fadeIn(time, t0, t0 + 0.15); ctx.globalAlpha = a; const y = 320 + j * 74;
    ctx.font = '700 46px Osw'; ctx.fillStyle = '#e8ecf5'; ctx.fillText(k, 100, y); ctx.textAlign = 'right'; ctx.fillStyle = c; ctx.fillText(v, W - 100, y); ctx.textAlign = 'left';
    if (k === 'PHONE') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeRect(W - 330, y - 20, 90, 40); ctx.fillStyle = RED; ctx.fillRect(W - 326, y - 16, 20, 32); } });
  ctx.globalAlpha = 1; ctx.font = '700 30px Osw'; ctx.fillStyle = '#ff8a80'; ctx.textAlign = 'center'; if (time > L.start + (L.end - L.start) * 0.85) ctx.fillText('NOT ENOUGH FOR A FAMILY OF 4', W / 2, 515); ctx.restore();
}
function homePin(ctx, time) {
  const wp = HOME.g.position.clone().add(new THREE.Vector3(0, 9, 0)); const p = wp.project(camera); const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
  const sw = new THREE.Vector3(HOME.g.position.x, 2, SEAWALL_Z).project(camera); const x2 = (sw.x * 0.5 + 0.5) * W, y2 = (-sw.y * 0.5 + 0.5) * H;
  ctx.save(); const a = fadeIn(time, lineT(20).start + 0.2); ctx.globalAlpha = a; ctx.setLineDash([14, 10]); ctx.strokeStyle = YEL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  const w = pill(ctx, -999, 0, 'YOUR HOUSE', { size: 36 }); pill(ctx, x - w / 2, y - 90, 'YOUR HOUSE', { size: 36 });
  const mx = (x + x2) / 2, my = (y + y2) / 2; const w2 = pill(ctx, -999, 0, '2 BLOCKS', { size: 30 }); pill(ctx, Math.min(W - w2 - 40, mx + 20), my - 22, '2 BLOCKS', { size: 30, bg: 'rgba(10,10,14,0.85)', fg: YEL });
  ctx.restore();
}
function choiceCard(ctx, time, letter, text, color, y, t0, dim) {
  if (time < t0) return; const p = easeOut((time - t0) / 0.35); const x = letter === 'A' ? lerp(-W, 70, p) : lerp(W, 70, p);
  ctx.save(); ctx.globalAlpha = dim ? 0.55 : 1; ctx.fillStyle = 'rgba(8,10,16,0.9)'; rr(ctx, x, y, W - 140, 150, 20); ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 85, y + 75, 52, 0, 7); ctx.fill(); ctx.fillStyle = '#0b0d12'; ctx.font = '400 72px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, x + 85, y + 80);
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '400 58px Anton'; ctx.fillText(text, x + 165, y + 80); ctx.restore();
}
const grain = canvasTex(256, 256, (g) => { const d = g.createImageData(256, 256); const r = rng(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }).image;
function overlay(ctx, time) {
  if (location.search.includes('clean')) return;
  ctx.save(); ctx.globalAlpha = fxState.odette ? 0.16 : 0.07; ctx.globalCompositeOperation = 'overlay'; const ox = (Math.floor(time * 24) * 97) % 256, oy = (Math.floor(time * 24) * 61) % 256;
  for (let x = -ox; x < W; x += 256) for (let y = -oy; y < H; y += 256) ctx.drawImage(grain, x, y); ctx.restore();
  if (fxState.sat) satMap(ctx, time, fxState.sat);
  const g = ctx.createLinearGradient(0, H * 0.52, 0, H * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); ctx.fillStyle = g; ctx.fillRect(0, H * 0.52, W, H * 0.48);
  // opening hook
  { const a = 1 - clamp01((time - (lineT(0).end + 0.2)) / 0.4); if (a > 0) { ctx.save(); ctx.globalAlpha = a; const lab = `${S.series} · PART 1`; ctx.font = '700 30px Osw'; const w = ctx.measureText(lab).width + 28; pill(ctx, (W - w) / 2, 150, lab); ctx.restore(); bigText(ctx, ['YOU HAVE', '6 HOURS'], 290, { size: 110, colors: ['#fff', RED], a }); } }
  if (fxState.alert !== undefined) alertUI(ctx, time, fxState.alert);
  if (fxState.text !== undefined) textUI(ctx, time, fxState.text);
  if (fxState.metro !== undefined) metroCard(ctx, time, fxState.metro);
  if (fxState.flash) { ctx.save(); pill(ctx, 50, 120, 'YESTERDAY · 5:30 PM', { bg: 'rgba(10,10,14,0.82)', size: 30, dot: true }); ctx.restore(); }
  if (fxState.odette) { ctx.save(); pill(ctx, 50, 120, 'DECEMBER 2021 · TYPHOON ODETTE', { bg: 'rgba(10,10,14,0.82)', size: 30, dot: true }); pill(ctx, 50, 178, 'REAL EVENT', { bg: RED, size: 26 }); ctx.restore(); }
  if (fxState.inv) inventory(ctx, time);
  if (fxState.pin) homePin(ctx, time);
  if (fxState.clock) bigClock(ctx, time);
  hud(ctx, time); nameTag(ctx, fxState.tag); gloss(ctx, time);
  // choice section
  const cq = lineT(28), ca = lineT(29), cb = lineT(30), td = lineT(31), ce = lineT(32);
  if (time >= cq.start && time < ca.start) bigText(ctx, ['WHAT DO', 'YOU DO?'], 360, { size: 130, colors: ['#fff', YEL], a: fadeIn(time, cq.start) });
  if (time >= ca.start && time < td.start) { choiceCard(ctx, time, 'A', 'PACK THE GO-BAG', GREEN, 260, ca.start, time >= cb.start); choiceCard(ctx, time, 'B', 'GO BACK TO SLEEP', RED, 440, cb.start, false); }
  if (fxState.title !== undefined) { const k = fxState.title; const a = fadeIn(time, td.start + 0.6, td.start + 0.9); if (a > 0 && Math.floor(time * 20) % 7 !== 0) bigText(ctx, ['THE LAST', 'SIGNAL'], 380, { size: 150, colors: ['#fff', RED], a }); }
  if (time >= ce.start) { const a = fadeIn(time, ce.start); ctx.save(); ctx.globalAlpha = a; choiceCard(ctx, time, 'A', 'PACK THE GO-BAG', GREEN, 230, ce.start - 0.35, false); choiceCard(ctx, time, 'B', 'GO BACK TO SLEEP', RED, 410, ce.start - 0.35, false); ctx.restore();
    bigText(ctx, ['COMMENT A OR B'], 680, { size: 92, colors: [YEL], a }); ctx.save(); ctx.globalAlpha = a; ctx.font = '700 38px Osw'; const lab = 'PART 2 NEXT · FOLLOW'; const w = ctx.measureText(lab).width + 40; pill(ctx, (W - w) / 2, 760, lab, { size: 38 }); ctx.restore(); }
  if (!(time >= ca.start && time < td.start)) caption(ctx, time); else if (time >= ca.start) caption(ctx, time);
}
// ---------- editing pack ----------
const sfxTimes = (kind) => T.lines.flatMap((l) => (l.sfx || []).filter(([k]) => k === kind).map(([, f]) => l.start + f * (l.end - l.start)));
const HITS = sfxTimes('hit'), BEATS = sfxTimes('heartbeat'), FLICK = sfxTimes('flicker');
const EMPH = chunks.filter((c) => c.ws.some((w) => w.emph));
function perFrame(time) {
  if (GRADE) effects.grade(GRADE);
  for (const c of EMPH) { const dt = time - c.start; if (dt >= 0 && dt < 0.9) effects.zoom(1 + 0.085 * easeOut(dt / 0.12) * (1 - clamp01((dt - 0.3) / 0.6)), 0.5, 0.45); }
  for (const th of HITS) { const dt = time - th; if (dt >= -0.02 && dt < 0.38) { const a = 1 - clamp01(dt / 0.38); effects.glitch(a * 0.8); effects.rgb(a); effects.flash(0.22 * a, '200,0,0'); effects.zoom(1 + 0.1 * a, 0.5, 0.45); effects.shake(0.04 * a); } }
  for (const th of BEATS) for (const o of [0, 0.28]) { const dt = time - th - o; if (dt >= 0 && dt < 0.2) effects.zoom(1 + 0.05 * (1 - dt / 0.2)); }
  for (const th of FLICK) { const dt = time - th; if (dt >= 0 && dt < 1.2 && Math.sin(dt * 47) > 0.3) effects.darken(0.75); }
  if (fxState.title !== undefined) { const dt = time - lineT(31).start - 0.6; if (dt > 0 && dt < 0.4) { effects.glitch(1 - dt / 0.4); effects.rgb(1 - dt / 0.4); } }
}
const reset = () => { fxState = {}; GRADE = ''; me.headP.visible = true; myroom.userData.duvet.scale.z = 1; myroom.userData.duvet.position.z = -3.7; dog.visible = false; phoneGlow.visible = false; me.o.look = 0; camera.rotation.z = 0; };
const wrapped = Object.fromEntries(Object.entries(shots).map(([n, f]) => [n, (t, d, k, info) => { NOW = info.time; reset(); f(t, d, k, info); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'none', overlay, perFrame, transitions: true, quality: 0.97 });
