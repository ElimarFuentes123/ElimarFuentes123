// RULE TOWN: "In this town, every lost dog comes home in 24 hours." (US audience, real-life story)
import * as E from '../engine/engine.js';
const { THREE, cam, ease, clamp01, lerp, show, makeChar, makeDog, handPos, headPos, face, effects, sparkles, box, cyl, mat, canvasTex, signTex } = E;

const T = await (await fetch('build/timings.json')).json();

// ---------- cast ----------
const kid = makeChar({ shirt: '#ff7a1c', pants: '#2b4a86', hairType: 'kid', hair: '#2e1d12', hood: true });
const walt = makeChar({ shirt: '#5b7fa6', pants: '#34495e', shoes: '#222', hairType: 'police', cap: '#2c4a73', mustache: '#d0d0d0', glasses: true, stripe: '#c62828' });
const young = makeChar({ shirt: '#2e7d32', pants: '#5d4037', hairType: 'cap', cap: '#c62828' });
const mom = makeChar({ shirt: '#8e44ad', pants: '#3b3f5c', hairType: 'mom', hair: '#6b3a1e' });
const kim = makeChar({ shirt: '#ffb74d', pants: '#455a64', hairType: 'bob', hair: '#1c1c1c', glasses: true });
const hend = makeChar({ shirt: '#c62828', pants: '#34495e', hairType: 'dad', hair: '#8a4b2a', beard: '#8a4b2a' });
const hkid = makeChar({ shirt: '#1e88e5', pants: '#2b2b33', hairType: 'bob', hair: '#c9a04a' });
const crowd = E.makeExtras(10, 52);
// mailbag on Walt's hip
const bag = new THREE.Group(); walt.body.add(bag); box(0.25, 0.8, 0.8, mat('#6d4c41'), -0.66, 1.25, 0.05, bag); box(0.1, 1.2, 0.1, mat('#4e342e'), -0.3, 1.8, 0.2, bag).rotation.z = 0.7;

// ---------- dogs ----------
const beagle = makeDog({ body: '#c8913f', patch: '#ffffff', ear: '#6b3f1a', size: 1.1 });
const poodle = makeDog({ body: '#f5f5f5', patch: '#ffffff', ear: '#e0e0e0', size: 0.9, collar: '#ec407a' });
const pepper = makeDog({ body: '#2b2b2b', patch: '#f0f0f0', ear: '#1a1a1a', size: 1.0, collar: '#1e88e5' });
const buddy = makeDog({ body: '#d9a441', patch: '#f0cf86', ear: '#b37d2a', size: 1.25, collar: '#c62828' });
const extraDogs = [makeDog({ body: '#8d6e63', patch: '#d7ccc8', ear: '#5d4037', size: 1.2 }), makeDog({ body: '#fafafa', patch: '#212121', ear: '#212121', size: 0.95 }), makeDog({ body: '#e0a96d', patch: '#fff3e0', ear: '#8d5524', size: 0.8 })];

// ---------- posters ----------
function poster({ title = 'LOST DOG', name, breed, line2, color = '#d32f2f', fur = '#c8913f', old = false, stamp = null }) {
  return canvasTex(400, 540, (g) => {
    g.fillStyle = old ? '#efe2b8' : '#ffffff'; g.fillRect(0, 0, 400, 540);
    g.fillStyle = color; g.font = '800 64px Cap'; g.textAlign = 'center'; g.fillText(title, 200, 78);
    g.fillStyle = old ? '#d9cba0' : '#e3f2fd'; g.fillRect(70, 105, 260, 210);
    g.fillStyle = fur; g.fillRect(140, 190, 150, 80); g.fillRect(255, 150, 70, 70); g.fillStyle = '#222'; g.fillRect(300, 170, 10, 10); g.fillRect(318, 190, 10, 8);
    g.fillStyle = fur; g.fillRect(150, 268, 22, 40); g.fillRect(255, 268, 22, 40);
    g.fillStyle = '#222'; g.font = '800 50px Cap'; g.fillText(name, 200, 372); g.font = '600 26px Cap'; g.fillText(breed, 200, 410); g.fillText(line2, 200, 446);
    g.font = '600 22px Cap'; g.fillStyle = '#444'; g.fillText('CALL 555-0142', 200, 495);
    if (old) { g.fillStyle = 'rgba(120,90,30,0.18)'; g.fillRect(0, 0, 400, 540); }
    if (stamp) { g.save(); g.translate(200, 250); g.rotate(-0.25); g.strokeStyle = '#2e7d32'; g.lineWidth = 12; g.strokeRect(-150, -55, 300, 110); g.fillStyle = '#2e7d32'; g.font = '800 72px Cap'; g.fillText(stamp, 0, 25); g.restore(); }
  });
}
const buddyTex = poster({ name: 'BUDDY', breed: 'Golden Retriever', line2: 'Missing since June 1994', fur: '#d9a441', old: true });
const foundTex = canvasTex(400, 540, (g) => {
  g.fillStyle = '#fffdf5'; g.fillRect(0, 0, 400, 540); g.fillStyle = '#c62828'; g.font = '800 46px Cap'; g.textAlign = 'center';
  g.fillText('NOT LOST.', 200, 90); g.fillStyle = '#2e7d32'; g.font = '800 84px Cap'; g.fillText('FOUND.', 200, 190);
  g.fillStyle = '#1a237e'; g.font = '800 40px Cap'; g.fillText('Thank you,', 200, 300); g.fillText('Mr. Walt', 200, 352);
  g.font = '120px "Noto Color Emoji"'; g.fillText('❤️', 200, 480);
});
const foundPosters = [['MAX', 'Lab Mix', '#8d6e63'], ['DAISY', 'Poodle', '#f5f5f5'], ['ROCKY', 'Beagle', '#c8913f'], ['LUNA', 'Husky', '#9e9e9e'], ['BELLA', 'Corgi', '#e0a96d'], ['COOPER', 'Dalmatian', '#fafafa']].map(([n, b, f]) => poster({ name: n, breed: b, line2: 'Last seen Elm St.', fur: f, stamp: 'FOUND!' }));
const plane = (tex, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('#fff', { map: tex, emissive: '#fff', emissiveMap: tex, emissiveIntensity: 0.22 }));

// ---------- sets ----------
const town = E.buildTown('town', { seed: 9 });
const rain = E.prop(E.rainCloud({ size: 4, dark: true, drops: 700, width: 2.2, fall: 3.6 }));
// Main Street: post office, bulletin board, flag
const mainst = new THREE.Group();
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat('#6cbf4f')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; mainst.add(ground);
  box(400, 0.18, 5, mat('#dcd8d0'), 0, 0.09, 3, mainst, false); box(400, 0.05, 9, mat('#4a5266'), 0, 0.025, 10, mainst, false);
  for (let x = -60; x < 60; x += 7) box(3, 0.06, 0.22, mat('#f7f1d4'), x, 0.03, 10, mainst, false);
  const brick = canvasTex(256, 256, (g) => { const r = E.rng(4); g.fillStyle = '#e0d3c2'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { const c = 140 + r() * 40; g.fillStyle = `rgb(${c},${c * 0.4},${c * 0.32})`; g.fillRect(x * 64 + (y % 2) * 32 + 3, y * 32 + 3, 58, 26); } }, [6, 3]);
  box(16, 8, 8, mat('#fff', { map: brick }), 0, 4, -4.5, mainst); box(17, 0.6, 9, mat('#eceff1'), 0, 8.3, -4.5, mainst);
  const sg = plane(signTex('POST OFFICE', { w: 1200, h: 200, bg: '#1a237e', fg: '#ffffff', font: '800 120px Cap' }), 8, 1.3); sg.position.set(0, 6.8, -0.45); mainst.add(sg);
  box(2.2, 3.2, 0.2, mat('#5d4037'), 2.5, 1.6, -0.45, mainst);
  box(3.6, 2.8, 0.2, mat('#fff'), -3.5, 2.6, -0.45, mainst, false); box(3.2, 2.4, 0.22, mat('#cfe8f5', { emissive: '#bfe3ff', emissiveIntensity: 0.25, roughness: 0.1 }), -3.5, 2.6, -0.43, mainst, false);
  const bp = plane(buddyTex, 1.1, 1.48); bp.position.set(-3.2, 2.6, -0.3); bp.rotation.z = 0.04; mainst.add(bp); mainst.userData.buddyPoster = bp;
  const clk = plane(canvasTex(200, 200, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(100, 100, 96, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 8; g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(100, 100); g.lineTo(100, 30); g.moveTo(100, 100); g.lineTo(158, 132); g.stroke(); }), 1.3, 1.3); clk.position.set(5.5, 5.2, -0.42); mainst.add(clk); mainst.userData.clock = clk;
  // bulletin board with FOUND posters
  const bb = new THREE.Group(); bb.position.set(6, 0, 1.4); mainst.add(bb); mainst.userData.board = bb;
  box(4.2, 2.8, 0.15, mat('#a1887f'), 0, 2.4, 0, bb); for (const x of [-1.9, 1.9]) box(0.15, 3.8, 0.15, mat('#5d4037'), x, 1.9, -0.1, bb);
  foundPosters.forEach((tx, i) => { const p = plane(tx, 1.05, 1.18); p.position.set(-1.35 + (i % 3) * 1.35, 3.05 - Math.floor(i / 3) * 1.3, 0.09); p.rotation.z = (i % 2 ? 1 : -1) * 0.04; bb.add(p); });
  box(0.12, 9, 0.12, mat('#cfd8dc', { metalness: 0.6 }), -9, 4.5, 1, mainst);
  const flag = plane(canvasTex(380, 200, (g) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#fff' : '#b22234'; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, 152, 108); g.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(14 + x * 25, 12 + y * 21, 4, 0, 7); g.fill(); } }), 2.6, 1.4); flag.position.set(-7.6, 8.1, 1); mainst.add(flag);
  E.roundTree(mainst, -12, 1, 1.2); E.roundTree(mainst, 12, 0.5, 1.1);
}
E.addSet('mainst', mainst);
// woods + creek
const woods = new THREE.Group();
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat('#3f6e35')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; woods.add(ground);
  for (let z = 30; z > -30; z -= 1.5) box(2.2, 0.04, 1.6, mat('#8d6e4f'), Math.sin(z * 0.15) * 2.5, 0.02, z, woods, false);
  box(400, 0.06, 3.2, mat('#4fa3d9', { emissive: '#2a7fb8', emissiveIntensity: 0.25, roughness: 0.15 }), 0, 0.03, -12, woods, false);
  for (let i = 0; i < 9; i++) E.sphere(0.35 + (i % 3) * 0.15, mat('#90a4ae'), -6 + i * 1.6, 0.15, -10.4 + (i % 2) * 0.3, woods, 8);
  const r = E.rng(8);
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 60, z = (r() - 0.5) * 60; if (Math.abs(x - Math.sin(z * 0.15) * 2.5) < 3.5 || Math.abs(z + 12) < 2.5) continue; (r() < 0.6 ? E.pine : E.roundTree)(woods, x, z, 1 + r() * 0.8); }
}
E.addSet('woods', woods);
// porch steps for the talk (left house i=0, front at x=-11)
box(1.6, 0.4, 3, mat('#a1887f'), -10.2, 0.2, 2, town); box(1.0, 0.4, 3, mat('#a1887f'), -10.6, 0.6, 2, town);

// ---------- props ----------
const flash = E.prop(new THREE.Group()); E.scene.add(flash);
{ cyl(0.07, 0.09, 0.4, mat('#333'), 0, 0, 0, flash, 10).rotation.x = Math.PI / 2; const beam = new THREE.Mesh(new THREE.ConeGeometry(1.4, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })); beam.rotation.x = -Math.PI / 2; beam.position.z = 3.1; flash.add(beam);
  const sl = new THREE.SpotLight('#fff3c4', 6, 22, 0.35, 0.5, 0); sl.position.set(0, 0, 0.2); sl.target.position.set(0, 0, 6); flash.add(sl, sl.target); }
const treat = E.prop(new THREE.Group()); E.scene.add(treat);
for (let i = 0; i < 7; i++) { const b = new THREE.Group(); b.position.set((i % 4) * 0.16 - 0.24, Math.floor(i / 4) * 0.07, (i % 2) * 0.05); b.rotation.y = i; treat.add(b); box(0.16, 0.05, 0.05, mat('#c8915a'), 0, 0, 0, b); for (const s of [-1, 1]) { E.sphere(0.04, mat('#c8915a'), s * 0.09, 0, 0.025, b, 6); E.sphere(0.04, mat('#c8915a'), s * 0.09, 0, -0.025, b, 6); } }
const squirrel = E.prop(new THREE.Group()); E.scene.add(squirrel); box(0.3, 0.22, 0.18, mat('#8d6e63'), 0, 0.15, 0, squirrel); box(0.1, 0.4, 0.14, mat('#8d6e63'), -0.2, 0.32, 0, squirrel).rotation.z = 0.4;
const newPoster = E.prop(plane(foundTex, 1.0, 1.35)); E.scene.add(newPoster);
const oldPoster = E.prop(plane(buddyTex, 1.0, 1.35)); E.scene.add(oldPoster);
const pole = E.prop(new THREE.Group()); E.scene.add(pole); cyl(0.16, 0.2, 9, mat('#6d4c41'), 0, 4.5, 0, pole, 10); box(2.4, 0.15, 0.15, mat('#6d4c41'), 0, 8.4, 0, pole);
// fireworks
const FW = 5, fwN = 70; const fwGeo = new THREE.BufferGeometry(); fwGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FW * fwN * 3), 3)); fwGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(FW * fwN * 3), 3));
const fireworks = E.prop(new THREE.Points(fwGeo, new THREE.PointsMaterial({ size: 0.5, vertexColors: true, map: E.dotTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); fireworks.frustumCulled = false; E.scene.add(fireworks);
function setFireworks(t, center) { const p = fwGeo.attributes.position.array, c = fwGeo.attributes.color.array; const cols = ['#ff5252', '#40c4ff', '#ffd740', '#69f0ae', '#ffffff'].map((h) => new THREE.Color(h));
  for (let b = 0; b < FW; b++) { const ph = ((t * 0.7 + b * 0.37) % 1), o = new THREE.Vector3(center.x + (b - 2) * 7, center.y + 18 + (b % 2) * 5, center.z - 25 - b * 3); for (let i = 0; i < fwN; i++) { const a = i / fwN * 6.283, el = Math.sin(i * 7.3), rr = ph * 6; const k = (b * fwN + i) * 3; p[k] = o.x + Math.cos(a) * rr * Math.cos(el); p[k + 1] = o.y + Math.sin(el) * rr - ph * ph * 3; p[k + 2] = o.z + Math.sin(a) * rr * Math.cos(el); const col = cols[b % 5], f = 1 - ph; c[k] = col.r * f; c[k + 1] = col.g * f; c[k + 2] = col.b * f; } }
  fwGeo.attributes.position.needsUpdate = fwGeo.attributes.color.needsUpdate = true; fireworks.visible = true; }

// ---------- helpers ----------
function holdDog(ch, dog) { const a = handPos(ch, 0).add(handPos(ch, 1)).multiplyScalar(0.5); dog.place(a.x - 0.1, a.y - 0.75, a.z + 0.25, ch.root.rotation.y - Math.PI / 2); dog.pose({ wag: performance.now ? 0 : 0 }); return a; }
function flashIn(ch, i = 1) { const p = handPos(ch, i); flash.position.copy(p); flash.rotation.set(0, ch.root.rotation.y, 0); flash.visible = true; }
const S = {
  posters_wall(t, d, k) { show('mainst', 'day'); const b = mainst.userData.board.position; cam([b.x - 1.2, 2.6, b.z + 4.2], [b.x + 0.6, 2.6, b.z + 3.6], [b.x - 0.6, 2.5, b.z], [b.x + 0.6, 2.5, b.z], ease(k), 46); },
  dog_return(t, d, k) { show('town', 'day'); const x = lerp(5.4, 5.5, k), z = lerp(-8, -1.4, ease(k)); extraDogs[0].place(x, 0.18, z, -Math.PI / 2).pose({ walk: t * 14, amp: 0.7, wag: t }); hkid.place(5.4, 0.18, 0.6, Math.PI); hkid.expr = 'happy'; hkid.pose({ t, armL: [-1.4, 0, 0.5], armR: [-1.4, 0, -0.5] }); cam([2.0, 1.7, -3.4], [2.3, 1.6, -2.6], [5.4, 1.0, -1.5], [5.4, 1.1, -0.2], ease(k), 50); },
  fireworks(t, d, k) { show('town', 'night'); setFireworks(t, new THREE.Vector3(0, 0, 0)); beagle.place(5.4, 0.18, lerp(2, -8, k), Math.PI / 2).pose({ walk: t * 16, amp: 0.8 }); if (Math.sin(t * 9) > 0.92) effects.flash(0.15, '255,230,200'); cam([1.5, 1.4, 8], [1.8, 1.6, 7], [3, 6, -14], [3, 7, -16], ease(k), 56); },
  beagle_home(t, d, k) { show('town', 'golden'); beagle.place(-9.8, 0, 3.2, Math.PI / 2 + 0.6).pose({ sit: true, wag: t }); hend.place(-10.5, 0, 2.0, Math.PI / 2); hend.expr = k > 0.4 ? 'happy' : 'shock'; hend.pose({ t, armL: [-2.6, 0, 0.3], armR: [-2.6, 0, -0.3] }); cam([-6.2, 2.0, 6.2], [-6.6, 2.0, 5.6], [-10, 1.3, 2.6], [-10, 1.3, 2.6], ease(k), 50); },
  poodle_chase(t, d, k) { show('town', 'day'); const x = lerp(-6, 7, k); squirrel.position.set(x + 1.6, 0.05, 4 + Math.sin(t * 9) * 0.2); squirrel.rotation.y = -Math.PI / 2; squirrel.visible = true; poodle.place(x, 0.05, 4, -Math.PI / 2 + Math.PI).pose({ walk: t * 18, amp: 0.9, wag: t }); poodle.root.rotation.y = 0; cam([0, 1.6, 12], [0.5, 1.6, 11.5], [x, 0.6, 4], [x, 0.6, 4], 0, 50); },
  poodle_home(t, d, k) { show('town', 'day'); kim.place(5.6, 0.18, 0, Math.PI / 2 + 0.3); kim.expr = 'happy'; kim.pose({ t, armL: [-1.2, 0, 0.4], armR: [-1.2, 0, -0.4], lean: 0.2 }); poodle.place(6.4, 0.18, 0.4, Math.PI).pose({ wag: t, headY: 0.3 }); cam([8.6, 1.9, 3.0], [8.2, 1.8, 2.6], [6.0, 1.1, 0.2], [6.0, 1.1, 0.2], ease(k), 48); },
  old_poster_wide(t, d, k) { show('mainst', 'day'); const p = mainst.userData.buddyPoster.position; cam([p.x + 2.5, 2.4, p.z + 9], [p.x + 0.8, 2.6, p.z + 4.5], [p.x, 2.6, p.z], [p.x, 2.6, p.z], ease(k), 48); },
  poster_close(t, d, k) { show('mainst', 'day'); const p = mainst.userData.buddyPoster.position; cam([p.x, p.y, p.z + 2.2], [p.x, p.y + 0.05, p.z + 1.7], [p.x, p.y, p.z], [p.x, p.y + 0.05, p.z], ease(k), 44); },
  walt_route(t, d, k) { show('town', 'day'); const z = lerp(-10, -2, k); walt.place(5.5, 0.18, z, 0); walt.expr = 'smile'; walt.pose({ walk: t * 6, amp: 0.45, t, armR: [-2.5 + Math.sin(t * 5) * 0.2, 0, -0.3] }); const h = headPos(walt); cam([h.x - 2.6, h.y - 0.3, h.z + 3.6], [h.x - 2.6, h.y - 0.3, h.z + 3.6], [h.x, h.y - 0.6, h.z], [h.x, h.y - 0.6, h.z], 0, 50); },
  walt_clock(t, d, k) { show('mainst', 'golden'); walt.place(lerp(2, 9, k), 0.18, 3.2, Math.PI / 2); walt.expr = 'determined'; walt.pose({ walk: t * 6, amp: 0.45, t }); const c = mainst.userData.clock.position; cam([1.0, 2.8, 12], [3.5, 3.2, 11], [c.x, 3.6, c.z], [c.x + 1.5, 3.0, c.z + 2], ease(k), 50); },
  walt_woods(t, d, k) { show('woods', 'night'); const z = lerp(8, 2, k), x = Math.sin(z * 0.15) * 2.5; walt.place(x, 0, z, Math.PI + 0.2 * Math.sin(t)); walt.expr = 'worried'; walt.pose({ walk: t * 5, amp: 0.3, t, armR: [-1.4, 0, 0.1], headY: Math.sin(t * 1.3) * 0.4 }); flashIn(walt); cam([x + 2.4, 2.2, z + 5.5], [x + 2.2, 2.2, z + 5.0], [x, 1.6, z - 2], [x, 1.6, z - 2], ease(k), 52); },
  treats(t, d, k) { show('town', 'day'); walt.place(5.5, 0.18, 0, Math.PI / 2); walt.expr = 'smile'; walt.pose({ t, armR: [-1.4, 0, 0.3] }); const p = handPos(walt, 1); treat.position.set(p.x + 0.2, p.y + 0.12, p.z); treat.visible = true; cam([p.x + 1.2, p.y + 0.6, p.z + 1.0], [p.x + 0.95, p.y + 0.5, p.z + 0.75], treat.position.toArray(), treat.position.toArray(), ease(k), 44); },
  storm_run(t, d, k) { show('town', 'storm'); rain.position.set(0, 14, 0); rain.visible = true; pepper.place(5.4, 0.18, lerp(1, -14, k), Math.PI / 2).pose({ walk: t * 18, amp: 0.9 }); kid.place(-9.8, 0, 2.6, Math.PI / 2); kid.expr = 'shock'; kid.pose({ t, armR: [-1.6, 0, 0] }); if (k > 0.25 && k < 0.33) { effects.flash(0.7); effects.shake(0.12); } cam([-4, 2.0, 7], [-3.6, 2.2, 6], [3, 1.0, -4], [4, 1.0, -8], ease(k), 54); },
  search_night(t, d, k) { show('woods', 'night'); rain.position.set(0, 14, 4); rain.visible = true; kid.place(-1, 0, lerp(10, 6, k), Math.PI); kid.expr = 'cry'; kid.pose({ walk: t * 5, amp: 0.3, t, armR: [-1.4, 0, 0.1] }); flashIn(kid); mom.place(1.6, 0, lerp(11, 7, k), Math.PI - 0.3); mom.expr = 'worried'; mom.pose({ walk: t * 5, amp: 0.3, t, armR: [-2.4, 0, -0.4] }); cam([0.3, 2.3, 1.0], [0.3, 2.3, 0.0], [0, 1.8, 9], [0, 1.8, 7], ease(k), 52); },
  knock_door(t, d, k) { show('town', 'day'); kid.place(-10.0, 0.8, 2.0, Math.PI / 2); kid.expr = 'worried'; kid.pose({ t }); cam([-5.5, 2.2, 6.4], [-6.2, 2.2, 5.6], [-10.6, 2.2, 2.0], [-10.6, 2.2, 2.0], ease(k), 48); },
  walt_pepper(t, d, k) { show('town', 'day'); walt.place(-8.8, 0.18, 2.2, -Math.PI / 2); walt.expr = 'smile'; walt.pose({ t, armL: [-1.1, 0, 0.35], armR: [-1.1, 0, -0.35] }); holdDog(walt, pepper); pepper.pose({ wag: t }); kid.place(-10.0, 0.8, 2.0, Math.PI / 2); kid.expr = k > 0.3 ? 'happy' : 'shock'; kid.pose({ t, jump: k > 0.3 ? t * 7 : 0 }); cam([-6.6, 2.4, 6.4], [-7.0, 2.4, 5.8], [-9.3, 2.0, 2.1], [-9.3, 2.0, 2.1], ease(k), 50); },
  pepper_close(t, d, k) { show('town', 'day'); pepper.place(-8.6, 0.18, 2.6, 0.25).pose({ wag: t, headY: Math.sin(t * 4) * 0.15, headX: 0.15 }); kid.place(-10.0, 0.8, 2.0, Math.PI / 2); kid.expr = 'happy'; kid.pose({ t }); const p = pepper.root.position; cam([p.x + 2.9, 1.35, p.z + 1.7], [p.x + 2.5, 1.3, p.z + 1.4], [p.x + 0.75, 1.1, p.z + 0.15], [p.x + 0.75, 1.1, p.z + 0.15], ease(k), 46); },
  creek(t, d, k) { show('woods', 'golden'); walt.place(-1, 0, -9.6, Math.PI); walt.expr = 'happy'; walt.pose({ t, armR: [-1.0, 0, 0.2], lean: 0.25 }); pepper.place(0.2, 0, -10.4, Math.PI / 2 + 0.4).pose({ wag: t, walk: t * 8, amp: 0.3 }); cam([0.6, 2.2, -15.6], [0.4, 2.1, -15.0], [-0.4, 1.1, -10], [-0.4, 1.1, -10], ease(k), 50); },
  ask_buddy(t, d, k) { show('town', 'golden'); walt.place(-9.7, 0.4 - 0.75 + 0.75, 1.3, Math.PI / 2); walt.expr = 'smile'; walt.pose({ sit: true, t }); walt.root.position.y = -0.35; kid.place(-9.7, -0.35, 2.7, Math.PI / 2); kid.say(t, 'talk', 'worried'); kid.pose({ sit: true, t, headY: -0.5 }); pepper.place(-8.4, 0, 2.0, Math.PI / 2).pose({ sit: true, wag: t }); cam([-5.6, 1.7, 2.0], [-6.2, 1.7, 2.0], [-9.6, 1.2, 2.0], [-9.6, 1.2, 2.0], ease(k), 50); },
  flashback(t, d, k) { show('woods', 'day'); young.place(-1.5, 0, 6, Math.PI - 0.3); young.expr = k < 0.6 ? 'happy' : 'shock'; young.pose({ t, armR: k < 0.6 ? [-2.6, 0, -0.2] : [-1.6, 0, 0] }); buddy.place(lerp(0, 4, k), 0, lerp(4, -4, k), -Math.PI / 2 + 0.6).pose({ walk: t * 12, amp: 0.7, wag: t }); cam([-4, 2.2, 11], [-3.4, 2.4, 10], [0, 1.2, 3], [2, 1.2, 0], ease(k), 50); },
  walt_sad(t, d, k) { show('town', 'golden'); walt.place(-9.7, -0.35, 1.3, Math.PI / 2); walt.expr = 'sad'; walt.pose({ sit: true, t, headX: 0.3 }); const h = headPos(walt); cam([h.x + 2.4, h.y - 0.1, h.z + 0.8], [h.x + 2.0, h.y, h.z + 0.6], h.toArray(), h.toArray(), ease(k), 44); },
  dogs_montage(t, d, k) {
    show('town', 'day'); const i = Math.min(2, Math.floor(k * 3)), sub = (k * 3) % 1; const z = [-26, 0, 26][i] + 2, s = i === 1 ? 1 : -1;
    const owner = [hkid, kim, hend][i]; owner.place(s * 10.0, 0, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); owner.expr = 'happy'; owner.pose({ t, armL: [-2.6, 0, 0.3], armR: [-2.6, 0, -0.3] });
    walt.place(s * 8.2, 0.18, z, s > 0 ? Math.PI / 2 : -Math.PI / 2); walt.expr = 'smile'; walt.pose({ t, armL: [-1.1, 0, 0.35], armR: [-1.1, 0, -0.35] }); holdDog(walt, extraDogs[i]); extraDogs[i].pose({ wag: t });
    effects.flash(sub < 0.08 && i > 0 ? 0.5 : 0); cam([s * 3.2, 2.6, z + 6.5], [s * 3.6, 2.6, z + 6.0], [s * 9.1, 1.8, z], [s * 9.1, 1.8, z], ease(sub), 50);
  },
  street_poster(t, d, k) { show('town', 'night'); pole.position.set(6.6, 0.18, 4); pole.visible = true; newPoster.position.set(6.6, 2.3, 4.22); newPoster.visible = true; crowd.slice(0, 8).forEach((c, i) => { c.place(4.6 + (i % 4) * 0.9 - 1.3, 0.18, 6.2 + Math.floor(i / 4) * 1.2, Math.PI - 0.2 + (i % 3) * 0.2); c.expr = 'smile'; c.pose({ t }); }); kid.place(6.0, 0.18, 4.9, Math.PI - 0.3); kid.expr = 'determined'; kid.pose({ t, armR: [-2.0 + Math.sin(t * 8) * 0.1, 0, -0.4] }); flashIn(crowd[1], 1); cam([9.2, 2.4, 8.0], [8.8, 2.4, 7.4], [6.5, 2.0, 4.4], [6.5, 2.1, 4.4], ease(k), 50); },
  poster_found(t, d, k) { show('town', 'night'); pole.position.set(6.6, 0.18, 4); pole.visible = true; newPoster.position.set(6.6, 2.3, 4.22); newPoster.visible = true; oldPoster.position.set(6.6, 3.8, 4.22); oldPoster.rotation.z = 0.06; oldPoster.visible = true; const p = newPoster.position; cam([p.x, p.y + 0.2, p.z + 2.6], [p.x, p.y + 0.1, p.z + 1.8], [p.x, p.y + 0.25, p.z], [p.x, p.y + 0.05, p.z], ease(k), 46); },
  walt_smile(t, d, k) { show('town', 'golden'); pole.position.set(6.6, 0.18, 4); pole.visible = true; newPoster.position.set(6.6, 2.3, 4.22); newPoster.visible = true; walt.place(6.4, 0.18, 5.6, Math.PI); walt.expr = k > 0.3 ? 'happy' : 'smile'; walt.pose({ t, headX: -0.1 }); pepper.place(7.4, 0.18, 6.2, Math.PI / 2 + 0.5).pose({ sit: true, wag: t }); const h = headPos(walt); cam([h.x + 1.8, h.y - 0.1, h.z - 1.5], [h.x + 1.5, h.y, h.z - 1.2], h.toArray(), h.toArray(), ease(k), 46); },
  end_pull(t, d, k) { show('town', 'golden'); walt.place(5.5, 0.18, lerp(0, 5, k), 0); walt.expr = 'happy'; walt.pose({ walk: t * 5, amp: 0.4, t }); kid.place(4.6, 0.18, lerp(0.4, 5.4, k), 0); kid.expr = 'happy'; kid.pose({ walk: t * 6, amp: 0.45, t }); pepper.place(6.4, 0.18, lerp(1.2, 6.2, k), -Math.PI / 2).pose({ walk: t * 12, amp: 0.6, wag: t }); buddy.hide(); [beagle, poodle].forEach((dg, i) => dg.place(4.2 + i * 2.4, 0.18, lerp(-1, 4, k), -Math.PI / 2).pose({ walk: t * 12 + i, amp: 0.6, wag: t })); cam([1.5, 2.2, 12], [-6, 14, 24], [5.4, 1.4, 2], [5, 1, 0], ease(k), 52); },
};
const wrapped = Object.fromEntries(Object.entries(S).map(([n, f]) => [n, (...a) => { oldPoster.rotation.z = 0; f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'lime' });
