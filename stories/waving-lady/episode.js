// RULE TOWN: "In this town, Mrs. June waves at every single car." (US audience, real-life story)
import * as E from '../engine/engine.js';
const { THREE, cam, ease, clamp01, lerp, show, makeChar, handPos, headPos, face, effects, sparkles, box, cyl, mat, canvasTex, signTex } = E;

const T = await (await fetch('build/timings.json')).json();

// ---------- cast ----------
const kid = makeChar({ shirt: '#ff7a1c', pants: '#2b4a86', hairType: 'kid', hair: '#2e1d12', hood: true });
const june = makeChar({ shirt: '#7e57c2', pants: '#5d4037', shoes: '#4e342e', hairType: 'mom', hair: '#e0e0e0', glasses: true });
const youngJune = makeChar({ shirt: '#ef9a9a', pants: '#5d4037', hairType: 'mom', hair: '#8a4b2a' });
const frank = makeChar({ shirt: '#556b2f', pants: '#556b2f', shoes: '#3e2723', hairType: 'cap', cap: '#556b2f' });
const dad = makeChar({ shirt: '#1e88e5', pants: '#34495e', hairType: 'dad', hair: '#2e1d12', beard: '#2e1d12' });
const neighbors = E.makeExtras(10, 77);
// red scarf
for (const ch of [june, youngJune]) { const r = mat('#c62828'); box(1.1, 0.2, 0.62, r, 0, 2.0, 0, ch.body); box(0.22, 0.6, 0.08, r, 0.25, 1.65, 0.3, ch.body); }

// ---------- vehicles ----------
const V = (fn) => { const g = E.prop(new THREE.Group()); E.scene.add(g); fn(g); return g; };
const wheels = (g, pts, r = 0.5) => pts.forEach(([x, z]) => { const w = cyl(r, r, 0.4, mat('#1d1d22'), x, r, z, g, 16); w.rotation.z = Math.PI / 2; });
function pickup(g, color) { const m = mat(color, { roughness: 0.35, metalness: 0.2 }); box(2.2, 0.9, 5.2, m, 0, 0.95, 0, g); box(2.0, 0.85, 1.9, m, 0, 1.8, 0.9, g); box(2.02, 0.6, 1.7, mat('#9cc9ef', { roughness: 0.1 }), 0, 1.85, 0.9, g, false); box(2.2, 0.6, 0.12, m, 0, 1.6, -2.55, g); for (const s of [-1, 1]) box(0.12, 0.6, 2.6, m, s * 1.04, 1.6, -1.25, g); wheels(g, [[-1.05, 1.7], [1.05, 1.7], [-1.05, -1.7], [1.05, -1.7]], 0.48); for (const x of [-0.7, 0.7]) box(0.4, 0.22, 0.06, mat('#fff8d0', { emissive: '#fff3b0', emissiveIntensity: 0.8 }), x, 1.05, 2.61, g, false); }
const bluePickup = V((g) => pickup(g, '#1e5fbf'));
const oldPickup = V((g) => pickup(g, '#2b5aa8'));
const delivery = V((g) => { box(2.4, 2.8, 4.4, mat('#8d6e4f'), 0, 2.0, -0.6, g); box(2.3, 1.8, 1.6, mat('#8d6e4f'), 0, 1.5, 2.4, g); box(2.32, 0.8, 0.06, mat('#9cc9ef'), 0, 1.9, 3.21, g, false); wheels(g, [[-1.1, 2.2], [1.1, 2.2], [-1.1, -2], [1.1, -2]]); });
const schoolbus = V((g) => { box(2.6, 2.4, 9, mat('#f9a825'), 0, 1.9, 0, g); box(2.62, 0.12, 9, mat('#222'), 0, 1.2, 0, g); for (const s of [-1, 1]) for (let z = -3.5; z <= 3; z += 1.2) box(0.06, 0.7, 0.9, mat('#cfe9ff'), s * 1.31, 2.4, z, g, false); wheels(g, [[-1.2, 3], [1.2, 3], [-1.2, -3], [1.2, -3]]); });
const garbage = V((g) => { box(2.5, 2.8, 5, mat('#2e7d32'), 0, 2.0, -1, g); box(2.4, 2.0, 1.8, mat('#e0e0e0'), 0, 1.6, 2.4, g); wheels(g, [[-1.2, 2.2], [1.2, 2.2], [-1.2, -2.4], [1.2, -2.4]]); });
const flagTex = canvasTex(380, 200, (g) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#fff' : '#b22234'; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); } g.fillStyle = '#3c3b6e'; g.fillRect(0, 0, 152, 108); g.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { g.beginPath(); g.arc(14 + x * 25, 12 + y * 21, 4, 0, 7); g.fill(); } });
const PARADE_COLORS = ['#e53935', '#fafafa', '#1e88e5', '#ffb300', '#43a047', '#8e24aa', '#546e7a', '#f4511e'];
const parade = PARADE_COLORS.map((c) => V((g) => { E.car(g, 0, 0, 0, c); box(0.04, 1.4, 0.04, mat('#ccc'), 0.9, 2.6, -1.6, g); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.4), mat('#fff', { map: flagTex, side: THREE.DoubleSide })); f.position.set(0.9, 3.1, -1.95); f.rotation.y = Math.PI / 2; g.add(f); }));
const bike = V((g) => { for (const z of [-0.55, 0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 8, 20), mat('#222')); w.position.set(0, 0.35, z); w.rotation.y = Math.PI / 2; g.add(w); } const fm = mat('#e53935'); box(0.06, 0.06, 1.0, fm, 0, 0.62, 0, g); const a = box(0.06, 0.6, 0.06, fm, 0, 0.6, -0.25, g); a.rotation.x = 0.3; box(0.06, 0.55, 0.06, fm, 0, 0.75, 0.5, g); box(0.5, 0.05, 0.05, mat('#333'), 0, 1.03, 0.5, g); box(0.25, 0.06, 0.12, mat('#333'), 0, 0.93, -0.3, g); });
const lemon = V((g) => { cyl(0.11, 0.1, 0.3, new THREE.MeshStandardMaterial({ color: '#fff59d', transparent: true, opacity: 0.85 }), 0, 0.15, 0, g, 14); E.sphere(0.04, mat('#fdd835'), 0.08, 0.31, 0, g, 8); });
const phone = (ch) => { const p = handPos(ch, 1); const b = box(0.12, 0.24, 0.04, mat('#111'), p.x, p.y + 0.15, p.z, null, false); return b; };
const phones = Array.from({ length: 4 }, () => { const b = E.prop(box(0.14, 0.26, 0.05, mat('#111'), 0, 0, 0, null, false)); E.scene.add(b); return b; });

// ---------- sets ----------
const town = E.buildTown('town', { seed: 21 });
// Mrs. June's porch + window flag (left house i=0, front at x=-11, door z=2)
box(2.6, 0.45, 6.6, mat('#a1887f'), -9.75, 0.22, 0, town); box(2.8, 0.2, 6.9, mat('#f4f1ea'), -9.7, 4.1, 0, town);
for (const z of [-3.1, 3.1]) box(0.24, 3.7, 0.24, mat('#f4f1ea'), -8.6, 2.3, z, town);
E.bench(town, -10.6, 0.45, -1.4, Math.PI / 2);
const starFlag = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), mat('#fff', { map: canvasTex(150, 210, (g) => { g.fillStyle = '#c62828'; g.fillRect(0, 0, 150, 210); g.fillStyle = '#ffffff'; g.fillRect(18, 18, 114, 174); g.fillStyle = '#1e3a8a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 40, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(75 + Math.cos(a) * r, 105 + Math.sin(a) * r); } g.fill(); g.fillStyle = '#f2c94c'; g.fillRect(70, 0, 10, 18); }), emissive: '#fff', emissiveIntensity: 0.15 }));
starFlag.position.set(-10.74, 1.85, -2); starFlag.rotation.y = Math.PI / 2; town.add(starFlag);
const mailbox = new THREE.Group(); mailbox.position.set(-7.6, 0, 3.5); town.add(mailbox); box(0.12, 1.2, 0.12, mat('#5d4037'), 0, 0.6, 0, mailbox); box(0.45, 0.4, 0.7, mat('#1e5fbf'), 0, 1.35, 0, mailbox);
const msign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), mat('#fff', { map: signTex('JUNE & FRANK', { w: 600, h: 200, bg: '#fff', fg: '#1e3a8a', font: '800 80px Cap' }) })); msign.position.set(-7.36, 1.35, 3.5); msign.rotation.y = Math.PI / 2; town.add(msign);
const streetSign = new THREE.Group(); streetSign.position.set(-6.8, 0.18, 10); town.add(streetSign); box(0.1, 3.2, 0.1, mat('#666'), 0, 1.6, 0, streetSign);
const ss = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.45), mat('#fff', { map: signTex('MAPLE ST', { w: 600, h: 120, bg: '#1b7a3a', fg: '#fff', font: '800 80px Cap' }) })); ss.position.y = 3.2; streetSign.add(ss);
const home = E.buildRoom('home', { kind: 'living', wallA: '#e3d5c3', wallB: '#d9cab6', curtain: '#90a4ae', sofa: '#8d6e63', windowX: -4, lampX: 5 });

// ---------- helpers ----------
const JP = [-9.4, 0.45, 1.2];
function juneWave(t, expr = 'smile', both = false) { june.place(JP[0], JP[1], JP[2], Math.PI / 2); june.expr = expr; june.pose({ t, armR: [-2.7 + Math.sin(t * 6) * 0.25, 0, -0.3], armL: both ? [-2.7 - Math.sin(t * 6) * 0.25, 0, 0.3] : null }); }
function drive(v, x, z, ry = 0) { v.position.set(x, 0, z); v.rotation.set(0, ry, 0); v.visible = true; }
const S = {
  maple_wide(t, d, k) { show('town', 'day'); juneWave(t); drive(parade[2], 2.3, lerp(-25, 5, k)); cam([1.5, 6, 26], [0.5, 4.5, 18], [-6, 1.5, 0], [-7, 1.6, 0.5], ease(k), 50); },
  june_wave(t, d, k) { show('town', 'day'); juneWave(t); const h = headPos(june); cam([h.x + 3.2, h.y - 0.2, h.z + 1.4], [h.x + 2.6, h.y - 0.15, h.z + 1.1], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], ease(k), 46); },
  truck_wave(t, d, k) { show('town', 'day'); juneWave(t); drive(delivery, -2.3, lerp(-14, 8, k), 0); cam([3.5, 2.4, 10], [3.2, 2.4, 9], [-6, 2, 0], [-6, 2, 0.5], ease(k), 52); },
  bus_wave(t, d, k) { show('town', 'day'); juneWave(t, 'happy'); drive(schoolbus, -2.3, lerp(-12, 10, k), 0); cam([-4.4, 2.0, 9], [-4.2, 2.0, 8.5], [-2, 2, -2], [-2, 2, 4], ease(k), 52); },
  garbage_wave(t, d, k) { show('town', 'day'); juneWave(t, 'happy'); drive(garbage, -2.3, lerp(-14, 6, k), 0); cam([2.5, 3.0, 11], [2.0, 3.0, 10], [-5.5, 2, 1], [-5.5, 2, 1], ease(k), 52); },
  kid_ignores(t, d, k) { show('town', 'day'); juneWave(t); kid.place(-5.6, 0.18, lerp(-3, 4, k), 0); kid.expr = 'smirk'; kid.pose({ walk: t * 6, amp: 0.45, t, headY: 0.5 }); cam([-1.5, 2.2, lerp(6, 10, k)], [-1.5, 2.2, lerp(6, 10, k)], [-6.5, 1.8, lerp(-1, 3, k)], [-6.5, 1.8, lerp(-1, 3, k)], 0, 50); },
  kid_notice(t, d, k) { show('town', 'day'); juneWave(t); kid.place(-5.4, 0.18, 5.2, -Math.PI / 2 - 0.5); kid.expr = 'worried'; kid.pose({ t }); const h = headPos(kid); cam([h.x - 2.3, h.y + 0.1, h.z - 0.2], [h.x - 1.9, h.y + 0.1, h.z - 0.1], h.toArray(), h.toArray(), ease(k), 46); },
  blue_pickup(t, d, k) { show('town', 'day'); juneWave(t, 'smile', true); june.pose({ t, armR: [-2.7 + Math.sin(t * 10) * 0.35, 0, -0.3] }); drive(bluePickup, -2.3, lerp(-10, 8, k), 0); cam([1.6, 1.5, 6], [1.4, 1.6, 5], [-2.3, 1.5, -2], [-5, 2, 1], ease(k), 54); },
  scarf_close(t, d, k) { show('town', 'day'); juneWave(t); const h = headPos(june, 0.0); cam([h.x + 2.0, h.y - 0.2, h.z + 0.4], [h.x + 1.6, h.y - 0.15, h.z + 0.3], [h.x, h.y - 0.1, h.z], [h.x, h.y - 0.1, h.z], ease(k), 44); },
  star_flag(t, d, k) { show('town', 'day'); const p = starFlag.position; cam([p.x + 2.8, p.y + 0.2, p.z + 0.6], [p.x + 1.8, p.y + 0.1, p.z + 0.3], p.toArray(), p.toArray(), ease(k), 44); },
  bike_break(t, d, k) { show('town', 'day'); const stop = k > 0.55; const z = stop ? 2.0 : lerp(-6, 2, k / 0.55); drive(bike, -5.4, z, 0); bike.position.y = 0.18; kid.place(-5.4, stop ? 0.18 : 0.75, stop ? 1.0 : z, stop ? Math.PI / 2 : 0); kid.expr = stop ? 'shock' : 'happy'; kid.pose(stop ? { t, armL: [-1.2, 0, 0.3], headX: 0.4 } : { sit: true, t, armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }); if (k > 0.55 && k < 0.62) effects.shake(0.08); cam([-1.5, 1.6, z + 4], [-1.5, 1.6, z + 4], [-5.4, 1.0, z], [-5.4, 1.0, z], 0, 50); },
  lemonade(t, d, k) { show('town', 'day'); june.place(-6.6, 0.18, 1.5, Math.PI / 2); june.expr = 'smile'; june.pose({ t, armR: [-1.4, 0, -0.1] }); const p = handPos(june, 1); drive(lemon, p.x + 0.15, p.z); lemon.position.y = p.y + 0.05; kid.place(-5.2, 0.18, 1.6, -Math.PI / 2); kid.expr = 'smile'; kid.pose({ t, armL: [-1.3 * ease(k), 0, 0.2] }); drive(bike, -5.0, 3.5, 0.3); bike.position.y = 0.18; bike.rotation.z = 1.4; cam([-5.9, 2.2, 5.6], [-5.9, 2.1, 4.8], [-5.9, 1.8, 1.5], [-5.9, 1.8, 1.5], ease(k), 48); },
  porch_talk(t, d, k) { show('town', 'golden'); june.place(-10.4, 0.45 - 0.75 + 0.75, -1.4, Math.PI / 2); june.root.position.y = 0.42; june.say(t, 'talk', 'smile'); june.pose({ sit: true, t }); kid.place(-10.4, 0.42, -0.2, Math.PI / 2); kid.expr = 'worried'; kid.pose({ sit: true, t, headY: -0.6 }); cam([-6.2, 2.2, 1.2], [-6.8, 2.1, 0.8], [-10.2, 1.6, -0.8], [-10.2, 1.6, -0.8], ease(k), 50); },
  flashback_leave(t, d, k) { show('town', 'golden'); drive(oldPickup, -2.3, 2, 0); frank.place(-4.0, 0.18, 2.6, -Math.PI / 2 + 0.4); frank.expr = 'smile'; frank.pose({ t, armR: [-2.7 + Math.sin(t * 6) * 0.25, 0, -0.3] }); youngJune.place(-6.2, 0.18, 2.4, Math.PI / 2 - 0.3); youngJune.expr = 'sad'; youngJune.pose({ t, armR: [-2.6, 0, -0.3] }); cam([0.6, 2.2, 9], [0.2, 2.2, 8], [-4.6, 1.8, 2.4], [-4.6, 1.8, 2.4], ease(k), 50); },
  flashback_drive(t, d, k) { show('town', 'golden'); drive(oldPickup, -2.3, lerp(2, 30, ease(k)), 0); youngJune.place(-6.2, 0.18, 2.4, 0.3); youngJune.expr = 'sad'; youngJune.pose({ t, armR: [-2.7 + Math.sin(t * 6) * 0.25, 0, -0.3] }); cam([-8.4, 2.0, 5.8], [-8.2, 2.0, 6.2], [-3, 1.6, 12], [-2.5, 1.6, 18], ease(k), 50); },
  june_sad(t, d, k) { show('town', 'golden'); june.place(-10.4, 0.42, -1.4, Math.PI / 2); june.expr = 'cry'; june.pose({ sit: true, t, headX: 0.25 }); const h = headPos(june); cam([h.x + 2.4, h.y - 0.1, h.z + 0.8], [h.x + 2.0, h.y, h.z + 0.6], h.toArray(), h.toArray(), ease(k), 44); },
  june_window(t, d, k) { show('town', 'golden'); juneWave(t, 'sad'); drive(parade[6], 2.3, lerp(-12, 10, k), 0); cam([-2, 2.8, -6], [-2.5, 2.8, -5], [-9.4, 2.2, 1.2], [-9.4, 2.2, 1.2], ease(k), 50); },
  tell_dad(t, d, k) { show('home', 'night'); dad.place(-0.95, 0.12, -4.0, 0); dad.expr = k > 0.5 ? 'determined' : 'shock'; dad.pose({ sit: true, t, headY: 0.45 }); kid.place(1.0, 0.12, -4.0, 0); kid.say(t, 'talk', 'worried'); kid.pose({ sit: true, t, headY: -0.45, armR: [-1.0, 0, -0.3] }); cam([0.6, 2.6, 3.2], [0.3, 2.4, 2.0], [0, 2.0, -4], [0, 2.0, -4], ease(k), 50); },
  phones(t, d, k) { show('town', 'night'); neighbors.slice(0, 4).forEach((c, i) => { const z = -1 + i * 2.2; c.place(5.6 + (i % 2) * 0.5, 0.18, z, -Math.PI / 2 + 0.6); c.expr = 'shock'; c.pose({ t, armR: [-2.4, 0, -0.9] }); const p = handPos(c, 1); phones[i].position.set(p.x, p.y + 0.1, p.z); phones[i].visible = true; }); cam([1.8, 2.3, 11.5], [2.2, 2.3, 10.5], [5.7, 1.9, 2.5], [5.7, 1.9, 2.5], ease(k), 52); },
  parade_wide(t, d, k) { show('town', 'day'); juneWave(t, 'shock', true); parade.forEach((v, i) => drive(v, -2.3, lerp(-30, -10, k) + i * 6, 0)); neighbors.forEach((c, i) => { c.place(5.6 + (i % 2) * 0.6, 0.18, -12 + i * 2.6, -Math.PI / 2); c.expr = 'happy'; c.pose({ t, armR: [-2.7 + Math.sin(t * 6 + i) * 0.25, 0, -0.3], jump: t * 6 + i }); }); cam([6, 9, 24], [3, 7, 18], [-3, 1, 0], [-4, 1.5, 0], ease(k), 52); },
  parade_cars(t, d, k) { show('town', 'day'); juneWave(t, 'shock', true); parade.forEach((v, i) => drive(v, -2.3, lerp(-14, 4, k) + i * 6 - 18, 0)); cam([-0.2, 1.4, 6], [-0.4, 1.5, 5], [-2.3, 1.2, -6], [-3, 1.6, 0], ease(k), 54); },
  parade_pickup(t, d, k) { show('town', 'day'); juneWave(t, 'cry', true); drive(bluePickup, -2.3, lerp(-8, 6, k), 0); const f = new THREE.Vector3(); if (k > 0.25 && k < 0.33) effects.flash(0.25); cam([-5.6, 2.4, -6], [-5.8, 2.4, -4], [-2.3, 1.6, 0], [-4, 2, 1.2], ease(k), 50); },
  june_cry(t, d, k) { show('town', 'day'); juneWave(t, k > 0.5 ? 'happy' : 'cry', true); const h = headPos(june); sparkles.userData.set(new THREE.Vector3(h.x, h.y + 0.8, h.z), clamp01(k), 0.9); cam([h.x + 3.0, h.y - 0.3, h.z - 0.6], [h.x + 2.4, h.y - 0.2, h.z - 0.5], [h.x, h.y - 0.2, h.z], [h.x, h.y - 0.2, h.z], ease(k), 48); },
  end_pull(t, d, k) { show('town', 'golden'); juneWave(t, 'happy'); kid.place(-8.4, 0.45, 2.0, Math.PI / 2); kid.expr = 'happy'; kid.pose({ t, armR: [-2.7 + Math.sin(t * 6 + 1) * 0.25, 0, -0.3] }); parade.slice(0, 3).forEach((v, i) => drive(v, -2.3, lerp(-8, 10, k) + i * 7 - 7, 0)); cam([-1, 2.4, 9], [8, 14, 22], [-8.6, 2, 1.4], [-6, 1, -4], ease(k), 52); },
};
const wrapped = Object.fromEntries(Object.entries(S).map(([n, f]) => [n, (...a) => { bike.rotation.z = 0; f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'lime' });
