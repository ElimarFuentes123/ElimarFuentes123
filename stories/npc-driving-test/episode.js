// NPC Nico, episode 7: "The Driving Test". Edit style: whip transitions + ribbon pop-ups, driving-test checklist, speedometer.
import * as E from '../engine/engine.js';
import { makeNico, NICO_COLORS } from '../npc-world/nico.js';
import { makePlayer, makeMarkers, markOver, buildCity, storefront, palm, hud, txt, pill } from '../npc-world/world.js';
import { makeEditPack, GRADES } from '../npc-world/editpack.js';
const { THREE, cam, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, mat, signTex, canvasTex } = E;

await document.fonts.load('800 80px Cap');
const T = await (await fetch('build/timings.json')).json();
const SCRIPT = await (await fetch('script.json')).json();
const W = E.W, H = E.H;
const FX = makeEditPack({ T, SCRIPT, transition: 'whip', popStyle: 'ribbon', zoom: 0.07 });

// ---------- cast ----------
const nico = makeNico();
const player = makePlayer();
const pat = makeChar({ shirt: '#8a5aa8', pants: '#3a3a46', hairType: 'bob', hair: '#bdbdbd', glasses: true });
const helmet = E.sphere(0.52, mat('#e53935', { roughness: 0.3 }), 0, 0.82, 0, pat.headP, 16); helmet.scale.set(1, 0.55, 1);
const grandma = makeChar({ shirt: '#ff7ad0', pants: '#5a5a7a', hairType: 'bob', hair: '#e8e8e8', glasses: true });
const mom = makeChar({ shirt: '#c0392b', pants: '#3b3f5c', hairType: 'mom', hair: '#6b3a1e' });
const mia = makeChar({ shirt: '#ff7ad0', pants: '#5a3a8a', hairType: 'long', hair: '#6b3a1e' }); mia.root.scale.setScalar(0.8);
const extras = E.makeExtras(8, 707);
const marks = makeMarkers(2);
let mi = 0; const mark = (ch, t) => markOver(marks[mi++ % marks.length], ch, t, mi);
const clip = E.prop(new THREE.Group()); E.scene.add(clip); box(0.5, 0.65, 0.04, mat('#8a5a2a'), 0, 0, 0, clip); box(0.42, 0.52, 0.05, mat('#ffffff'), 0, -0.04, 0.01, clip);

// ---------- city ----------
const city = buildCity('city', { skipRight: [14], palmSkip: [[1, 14], [1, 9], [1, 19], [1, 10]] });
storefront(city, 1, 14, { wall: '#dfe6ee', text: 'DMV', bg: '#1f3a8a', fg: '#ffffff' });
// traffic light at the crosswalk (z=-24)
const tl = new THREE.Group(); tl.position.set(4.6, 0, -22.4); city.add(tl);
box(0.25, 5.2, 0.25, mat('#2b2f3a'), 0, 2.6, 0, tl); box(3.6, 0.2, 0.2, mat('#2b2f3a'), -1.8, 5.1, 0, tl); box(0.7, 1.9, 0.6, mat('#1d1d22'), -3.2, 4.4, 0, tl);
const LC = ['#ff2a2a', '#ffd23b', '#3cff8a'];
const lamps = [5.0, 4.4, 3.8].map((y, i) => { const m = mat(LC[i], { emissive: LC[i], emissiveIntensity: 0.1 }); E.sphere(0.22, m, -3.2, y, 0.32, tl, 10); E.sphere(0.22, m, -3.2, y, -0.32, tl, 10); return m; });
function light(state) { lamps.forEach((m, i) => { const on = i === state; m.color.set(on ? LC[i] : '#2a2a30'); m.emissive.set(on ? LC[i] : '#000000'); m.emissiveIntensity = on ? 3 : 0; }); }
// stop sign (z=10)
const stopTex = canvasTex(256, 256, (g) => { g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); } g.fill(); g.fillStyle = '#d62828'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); } g.fill(); g.fillStyle = '#fff'; g.font = '800 78px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('STOP', 128, 134); });
{ box(0.12, 3.2, 0.12, mat('#9aa4ad'), 4.6, 1.6, 4.5, city); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: stopTex, transparent: true })); s.position.set(4.6, 3.4, 4.56); city.add(s); for (let x = 0.3; x < 4; x += 1.2) box(0.9, 0.06, 0.4, mat('#ffffff'), x, 0.04, 4.0, city, false); }
// freeway sign + speed limit sign
{ for (const x of [-4.4, 4.4]) box(0.3, 7, 0.3, mat('#9aa4ad'), x, 3.5, -60, city); box(9, 0.3, 0.3, mat('#9aa4ad'), 0, 7, -60, city); const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.8), new THREE.MeshBasicMaterial({ map: signTex('FREEWAY NORTH', { w: 1024, h: 300, bg: '#1d7a3a', fg: '#ffffff', border: '#ffffff', font: '800 120px Cap' }) })); s.position.set(0, 6.0, -59.8); city.add(s);
  box(0.12, 3.0, 0.12, mat('#9aa4ad'), 4.6, 1.5, 24, city); const sl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.4), new THREE.MeshBasicMaterial({ map: canvasTex(220, 280, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 220, 280); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(10, 10, 200, 260); g.fillStyle = '#111'; g.font = '800 40px Cap'; g.textAlign = 'center'; g.fillText('SPEED', 110, 70); g.fillText('LIMIT', 110, 115); g.font = '800 110px Cap'; g.fillText('35', 110, 225); }) })); sl.position.set(4.6, 3.3, 24.06); city.add(sl); }
// cars
const NPC_COLS = ['#e53935', '#ffd23b', '#3b82ff', '#3cff8a', '#ff8a3d', '#a46bff', '#ffffff', '#ff7ad0', '#16C7C1', '#8d6e63', '#c0c4cc', '#1d1d22', '#e53935', '#3b82ff'];
const cars = NPC_COLS.map((c) => E.car(city, 0, -300, 0, c));
function studentCar() { const c = E.car(city, 0, 0, 0, '#16C7C1'); c.children[1].visible = false; c.children[2].visible = false;
  const w = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 8, 20), mat('#222')); w.position.set(-0.45, 1.55, 0.55); w.rotation.x = -0.9; c.add(w);
  box(0.06, 0.7, 0.06, mat('#333'), 0, 1.6, -1.9, c); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.5), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: signTex('STUDENT DRIVER', { w: 1024, h: 300, bg: '#ffd23b', fg: '#111111', font: '800 130px Cap' }) })); s.position.set(0, 2.15, -1.9); c.add(s);
  const bl = mat('#ff8a3d', { emissive: '#ff8a3d', emissiveIntensity: 0.1 }); box(0.4, 0.22, 0.06, bl, 0.75, 0.95, -2.22, c, false); c.userData.blink = bl; return c; }
const scar = studentCar();
const pcar = E.car(city, 0, -300, 0, '#e53935'); pcar.children[1].visible = false; pcar.children[2].visible = false; const pbl = mat('#ff8a3d', { emissive: '#ff8a3d', emissiveIntensity: 0.1 }); box(0.4, 0.22, 0.06, pbl, 0.75, 0.95, 2.22, pcar, false);
const gcar = E.car(city, 0, -300, 0, '#a5d6a7'); gcar.children[1].visible = false; gcar.children[2].visible = false;

// ---------- coast (bus into the ocean) ----------
const coast = new THREE.Group();
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#2bb5d6', { roughness: 0.15, emissive: '#0b4a66', emissiveIntensity: 0.25 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -1.5; coast.add(sea);
  box(30, 3, 400, mat('#6cc06a'), -11, -1.5, 0, coast); box(8, 0.05, 400, mat('#3b4050'), 0, 0.025, 0, coast, false); box(5, 1.6, 400, mat('#f2d9a0'), 6.5, -0.8, 0, coast);
  for (let z = -150; z < 150; z += 6) box(0.16, 0.06, 2.6, mat('#ffd23b'), 0, 0.03, z, coast, false); for (let z = -100; z < 100; z += 12) palm(coast, -6, z, 1, z); }
E.addSet('coast', coast);
const bus = new THREE.Group(); coast.add(bus);
{ box(2.8, 2.8, 9, mat('#ffffff'), 0, 1.9, 0, bus); box(2.82, 0.5, 9.02, mat('#16C7C1'), 0, 1.0, 0, bus, false); box(2.84, 0.9, 8.4, mat('#24303f', { roughness: 0.2 }), 0, 2.4, 0, bus, false);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: signTex('CITY BUS', { w: 512, h: 110, bg: '#111111', fg: '#ffd23b', font: '800 80px Cap' }) })); s.position.set(0, 3.0, 4.52); bus.add(s);
  for (const [x, z] of [[-1.3, 3], [1.3, 3], [-1.3, -3], [1.3, -3]]) { const w = cyl(0.55, 0.55, 0.4, mat('#111'), x, 0.55, z, bus, 14); w.rotation.z = Math.PI / 2; } }
const splash = new THREE.Group(); coast.add(splash); { const sm = mat('#ffffff', { transparent: true, opacity: 0.85 }); for (let i = 0; i < 14; i++) E.sphere(0.6 + (i % 3) * 0.3, sm, Math.cos(i) * 2.2, 0, Math.sin(i * 1.7) * 2.6, splash, 8); }

// ---------- backyard party ----------
const yard = E.buildYard('yard', { wall: '#ffd59e', winX: 2.5 });
const party = new THREE.Group(); yard.add(party); box(3, 0.12, 1.6, mat('#ffffff'), 0, 1.3, 2, party); for (const [x, z] of [[-1.3, 1.4], [1.3, 1.4], [-1.3, 2.6], [1.3, 2.6]]) box(0.1, 1.3, 0.1, mat('#888'), x, 0.65, z, party);
const cake = new THREE.Group(); cake.position.set(0, 1.36, 2); party.add(cake); cyl(0.5, 0.5, 0.45, mat('#ff7ad0'), 0, 0.22, 0, cake, 20); cyl(0.52, 0.52, 0.08, mat('#ffffff'), 0, 0.46, 0, cake, 20);
const flames = []; for (let i = 0; i < 2; i++) { cyl(0.03, 0.03, 0.3, mat('#5ff2ff'), -0.1 + i * 0.2, 0.62, 0, cake, 6); flames.push(E.sphere(0.06, mat('#ffd23b', { emissive: '#ffaa00', emissiveIntensity: 3 }), -0.1 + i * 0.2, 0.82, 0, cake, 8)); }
for (let i = 0; i < 6; i++) { cyl(0.01, 0.01, 2.2, mat('#fff'), -4 + i * 1.6, 2.4, -3, yard, 4); E.sphere(0.45, mat(['#ff3e9a', '#16C7C1', '#ffd23b'][i % 3], { roughness: 0.3 }), -4 + i * 1.6, 3.6, -3, yard, 12); }

// ---------- helpers ----------
const OVER = {};
function reset() { mi = 0; cars.forEach((c) => { c.visible = false; c.rotation.set(0, 0, 0); c.position.y = 0; }); scar.visible = false; scar.rotation.set(0, 0, 0); pcar.visible = false; gcar.visible = false; light(0); scar.userData.blink.emissiveIntensity = 0.1; pbl.emissiveIntensity = 0.1; splash.visible = false; bus.rotation.set(0, 0, 0); }
function at(set, light = 'sunset') { show(set, light); reset(); }
function seat(ch, car, side, t, expr, pose = {}) { // side -1 driver, +1 passenger
  car.updateMatrixWorld(true); const p = new THREE.Vector3(side * 0.45, 0.55, -0.3).applyMatrix4(car.matrixWorld);
  ch.place(p.x, p.y, p.z, car.rotation.y, car.rotation.x, car.rotation.z); ch.expr = expr; ch.pose({ sit: true, t, armR: [-1.3, 0, 0], armL: [-1.3, 0, 0], ...pose }); }
function drive(car, x, z, ry = 0) { car.visible = true; car.position.set(x, car.position.y || 0, z); car.rotation.y = ry; }
const near = (ch, dx, dy, dz, k, fov = 42, pull = [0, 0, 0]) => { const h = headPos(ch, 0.4), m = 1.35; cam([h.x + dx * m, h.y + dy, h.z + dz * m], [h.x + (dx + pull[0]) * m, h.y + dy + pull[1], h.z + (dz + pull[2]) * m], [h.x, h.y - 0.14, h.z], [h.x, h.y - 0.1, h.z], ease(k), fov); };
const blink = (t) => Math.sin(t * 9) > 0;
const STOPZ = 2.6; // Nico's car stops with front bumper at the stop line (z≈4)

// ---------- shots ----------
const S = {
  hook_redlight(t, d, k) {
    at('city'); light(0); const z = lerp(-4, -42, k); drive(cars[0], 1.8, z, Math.PI); drive(cars[1], lerp(-20, 6, k), -24.5, Math.PI / 2);
    if (k > 0.55 && k < 0.62) effects.flash(0.6); if (k > 0.5) effects.shake(0.12); OVER.mph = 88;
    cam([-3.2, 1.0, -30], [-3.0, 1.0, -29.5], [1.8, 1.4, -24], [1.8, 1.4, -24], ease(k), 54);
  },
  run_light(t, d, k) { at('city'); light(0); drive(cars[2], -1.8, lerp(-50, -10, k), 0); OVER.mph = 72; cam([3.6, 4.6, -18], [3.4, 4.4, -18.5], [1.4, 4.4, -22.4], [-1.8, 1.0, -24], ease(k), 50); },
  sidewalk_park(t, d, k) {
    at('city'); const c = cars[3]; drive(c, 5.6, lerp(-16, -10, easeOut(clamp01(k * 1.5))), 0.15); c.position.y = 0.18;
    extras.slice(0, 3).forEach((e, i) => { e.place(4.6 + i * 0.8, 0.18, -6 + i * 0.6, Math.PI); e.expr = 'shock'; e.pose({ t, jump: k > 0.3 ? t * 8 + i : 0, armR: [-2.8, 0, 0.3] }); });
    cam([0.0, 2.6, -1], [0.4, 2.6, -1.6], [5.4, 1.2, -9], [5.4, 1.2, -9], ease(k), 50);
  },
  grandma_reverse(t, d, k) {
    at('city'); const z = lerp(-40, -75, k); drive(gcar, 1.8, z, Math.PI); seat(grandma, gcar, -1, t, 'happy', { armL: [-2.8 + Math.sin(t * 8) * 0.3, 0, -0.4], headY: 2.6 });
    cam([-1.6, 2.4, z - 5.5], [-1.6, 2.4, z - 5.5], [1.6, 1.6, z], [1.6, 1.6, z], 0, 50);
  },
  birthday(t, d, k) {
    at('yard', 'sunset'); nico.place(0, 0, 3.1, Math.PI); nico.expr = k > 0.5 ? 'happy' : 'determined'; nico.pose({ t, lean: k < 0.5 ? 0.25 : 0 }); flames.forEach((f) => (f.visible = k < 0.45));
    mom.place(-1.8, 0, 3.4, Math.PI - 0.6); mom.expr = 'happy'; mom.pose({ t, armR: [-2.6, 0, 0.3] }); mia.place(1.8, 0, 3.2, Math.PI + 0.6); mia.expr = 'happy'; mia.pose({ t, jump: t * 6 });
    cam([0, 3.0, -2.0], [0, 2.8, -1.4], [0, 2.0, 2.6], [0, 2.0, 2.6], ease(k), 50);
  },
  nico_promise(t, d, k) { at('yard', 'sunset'); nico.place(0, 0, 3.1, Math.PI); nico.expr = 'determined'; nico.pose({ t, armR: [-1.0, 0, -0.9] }); near(nico, 0.3, 0.2, -2.6, k, 42, [0, 0, 0.5]); },
  dmv_front(t, d, k) {
    at('city'); extras.forEach((e, i) => { e.place(6.4 - (i % 2) * 0.3, 0.18, 6.0 - i * 1.25, Math.PI); e.expr = i % 3 ? 'sleep' : 'sad'; e.pose({ t, headX: 0.2 }); });
    nico.place(6.4, 0.18, -4.6, Math.PI); nico.expr = 'grin'; nico.pose({ t });
    cam([1.0, 3.4, -10], [0.6, 3.6, -9], [6.4, 1.8, 2], [7.0, 3.0, 10], ease(k), 52);
  },
  patterson_helmet(t, d, k) { at('city'); pat.place(5.6, 0.18, 8.0, -Math.PI / 2 + 0.3); pat.expr = 'blank'; pat.pose({ t, armR: [-1.2, 0, 0.1] }); const p = handPos(pat, 1); clip.position.set(p.x, p.y + 0.25, p.z + 0.1); clip.rotation.y = -Math.PI / 2; clip.visible = true; near(pat, -2.4, 0.2, 1.0, k, 42, [0.4, 0, -0.2]); },
  buckle(t, d, k, info, o = { check: 1 }) {
    at('city'); drive(scar, 2.0, -2, 0); seat(nico, scar, -1, t, 'determined', { armR: [-1.2, 0, -0.9 + k * 0.6] }); seat(pat, scar, 1, t, 'blank', { armR: [-1.2, 0, 0.1] }); OVER.check = o.check + (k > 0.5 ? 0 : -1);
    cam([-2.2, 2.6, 1.6], [-1.9, 2.5, 1.2], [1.6, 1.6, -2.3], [1.6, 1.6, -2.3], ease(k), 46);
  },
  mirrors(t, d, k, info) { S.buckle(t, d, k, info, { check: 2 }); nico.pose({ sit: true, t, armR: [-1.3, 0, 0], armL: [-1.3, 0, 0], headY: Math.sin(t * 4) * 0.7 }); },
  ten_two(t, d, k, info) { S.buckle(t, d, k, info, { check: 3 }); nico.pose({ sit: true, t, armR: [-1.6, 0, -0.25], armL: [-1.6, 0, 0.25] }); },
  approach_stop(t, d, k) { at('city'); drive(scar, 2.0, lerp(-10, STOPZ - 0.4, easeOut(k)), 0); seat(nico, scar, -1, t, 'determined'); seat(pat, scar, 1, t, 'blank'); OVER.mph = Math.round(lerp(25, 3, k)); OVER.check = 3;
    cam([-1.6, 2.2, 10], [-1.2, 2.2, 9.4], [2.0, 1.4, 0], [2.0, 1.4, 2], ease(k), 50); },
  full_stop(t, d, k) { at('city'); drive(scar, 2.0, STOPZ, 0); seat(nico, scar, -1, t, 'smile'); seat(pat, scar, 1, t, 'shock'); OVER.mph = 0; OVER.check = 4; cam([5.6, 3.2, 8.5], [5.2, 3.0, 8.0], [2.0, 1.4, 2.6], [2.0, 1.6, 3.4], ease(k), 46); },
  rear_end(t, d, k) {
    at('city'); drive(scar, 2.0, STOPZ + (k > 0.5 ? 0.35 : 0), 0); const hit = clamp01(k / 0.5); drive(cars[4], 2.0, lerp(-24, STOPZ - 4.5, hit), 0);
    seat(nico, scar, -1, t, k > 0.5 ? 'shock' : 'smile'); seat(pat, scar, 1, t, k > 0.5 ? 'shock' : 'blank');
    if (k > 0.5 && k < 0.58) effects.flash(0.7); if (k > 0.5) effects.shake(Math.max(0, 0.25 - (k - 0.5)));
    cam([-3.4, 1.4, 0], [-3.2, 1.4, -0.4], [2.0, 1.2, -1], [2.0, 1.2, -1], ease(k), 54);
  },
  pileup(t, d, k) {
    at('city'); drive(scar, 2.0, STOPZ + 0.35, 0); const n = Math.min(14, 1 + Math.floor(k * 16));
    for (let i = 0; i < n; i++) { const c = cars[i]; drive(c, 2.0 + Math.sin(i * 1.7) * 1.2, STOPZ - 4.6 - i * 3.8, Math.sin(i * 2.3) * 0.5); c.rotation.z = i % 4 === 3 ? 0.4 : 0; c.position.y = i % 5 === 4 ? 0.8 : 0; }
    if ((k * 16) % 1 < 0.1) effects.shake(0.1);
    cam([-6, 4.5, 6], [-6.5, 5.0, 4], [2, 0.8, -12], [2, 0.8, -22], ease(k), 54);
  },
  pileup_wide(t, d, k) {
    at('city'); drive(scar, 2.0, STOPZ + 0.35, 0); cars.forEach((c, i) => { drive(c, 2.0 + Math.sin(i * 1.7) * 1.6, STOPZ - 4.6 - i * 3.8, Math.sin(i * 2.3) * 0.7); c.rotation.z = i % 4 === 3 ? Math.PI : i % 3 === 1 ? 0.4 : 0; c.position.y = i % 4 === 3 ? 1.8 : 0; });
    cam([-14, 30, 20], [-16, 36, 14], [2, 0, -22], [2, 0, -26], ease(k), 50);
  },
  blinker(t, d, k) { at('city'); drive(scar, 2.0, 10, 0); scar.userData.blink.emissiveIntensity = blink(t) ? 3 : 0.1; seat(nico, scar, -1, t, 'smile'); seat(pat, scar, 1, t, 'worried'); OVER.click = blink(t); cam([3.4, 1.4, 4.2], [3.2, 1.4, 4.6], [2.6, 1.0, 7.8], [2.6, 1.0, 7.8], ease(k), 40); },
  bus_ocean(t, d, k) {
    at('coast', 'sunset'); const z = lerp(-30, 0, clamp01(k * 1.3)), off = clamp01((k - 0.35) / 0.4);
    bus.position.set(lerp(1.8, 10, off), -off * off * 2.4, z + off * 4); bus.rotation.set(0, off * 0.9, -off * 0.5);
    if (k > 0.75) { splash.position.set(10.5, -1.4, z + 4); splash.scale.setScalar(0.6 + (k - 0.75) * 4); splash.visible = true; } if (k > 0.75 && k < 0.82) effects.flash(0.5);
    cam([-9, 6.0, 22], [-8.5, 6.2, 21], [4, 0.5, -6], [8, -0.5, 2], ease(k), 50);
  },
  chaos_city(t, d, k) {
    at('city', 'golden'); cars.forEach((c, i) => { drive(c, (i % 2 ? -1 : 1) * (1 + (i % 3)) + Math.sin(i) * 0.5, -60 + i * 9, i * 0.9); c.rotation.z = i % 2 ? Math.PI : 0; c.position.y = i % 2 ? 1.8 : 0; });
    extras.forEach((e, i) => { e.place(-5.4 + (i % 2) * 11, 0.18, -40 + i * 9, i); e.expr = 'shock'; e.pose({ t, jump: t * 7 + i, armR: [-2.8, 0, 0.3], armL: [-2.8, 0, -0.3] }); });
    cam([0, 26, 26], [6, 30, 18], [0, 0, -14], [0, 0, -18], ease(k), 52);
  },
  clipboard(t, d, k) { at('city', 'golden'); drive(scar, 2.0, 10, 0); seat(pat, scar, 1, t, 'blank', { armR: [-1.5, 0, -0.3], headX: 0.35 }); seat(nico, scar, -1, t, 'smile'); const p = handPos(pat, 1); clip.position.set(p.x - 0.1, p.y + 0.25, p.z + 0.2); clip.rotation.set(-0.6, 0, 0); clip.visible = true; near(pat, 0.6, 0.1, 2.2, k, 40, [0, 0, -0.5]); },
  perfect_score(t, d, k) { at('city', 'golden'); drive(scar, 2.0, 10, 0); seat(pat, scar, 1, t, 'cry', { armR: [-1.5, 0, -0.3] }); seat(nico, scar, -1, t, 'grin', { armR: [-2.8, 0, 0.4] }); OVER.score = k; cam([1.6, 2.6, 15.5], [1.6, 2.6, 14.5], [2.0, 1.8, 10], [2.0, 1.8, 10], ease(k), 46); },
  mirror_player(t, d, k) {
    at('city', 'golden'); drive(scar, 2.0, lerp(12, 20, k), 0); seat(nico, scar, -1, t, 'shock', { headY: 2.4 }); seat(pat, scar, 1, t, 'blank');
    drive(pcar, 2.0, lerp(4, 12, k), 0); seat(player, pcar, -1, t, 'smile'); mark(player, t); OVER.mph = 35;
    cam([2.6, 4.6, lerp(18.5, 26.5, k)], [2.6, 4.6, lerp(18.5, 26.5, k)], [2.0, 1.6, lerp(4, 12, k)], [2.0, 1.6, lerp(4, 12, k)], 0, 44);
  },
  player_blinker(t, d, k) { at('city', 'golden'); drive(pcar, 2.0, lerp(12, 18, k), 0); pbl.emissiveIntensity = blink(t) ? 3 : 0.1; seat(player, pcar, -1, t, 'grin', { armL: [-2.8, 0, -0.4] }); mark(player, t); OVER.click = blink(t); OVER.mph = 35;
    cam([4.4, 1.8, lerp(20, 26, k)], [4.2, 1.8, lerp(20.5, 26.5, k)], [2.0, 1.4, lerp(13, 19, k)], [2.0, 1.4, lerp(13, 19, k)], 0, 46); },
  end_drive(t, d, k) {
    at('city', 'sunset'); const z = lerp(18, 40, k); drive(scar, 2.0, z, 0); drive(pcar, -2.0, z - 1, 0); seat(nico, scar, -1, t, 'grin'); seat(pat, scar, 1, t, 'smile'); seat(player, pcar, -1, t, 'grin', { armL: [-2.8, 0, -0.4] }); mark(player, t); OVER.mph = 35;
    cam([0, 3.2, z + 10], [0, 9, z + 16], [0, 1.4, z], [0, 1.4, z], ease(k), 50);
  },
  follow_card(t, d, k) { at('city', 'sunset'); drive(scar, 2.0, 30, 0); seat(nico, scar, -1, t, 'grin', { armR: [-2.7 + Math.sin(t * 7) * 0.25, 0, 0.5] }); OVER.follow = k; near(nico, -2.4, 0.4, 2.4, k, 46); },
};

// ---------- overlay ----------
const CHECK = ['SEATBELT', 'MIRRORS', 'HANDS 10 & 2', 'FULL STOP'];
function tick(ctx, x, y) { ctx.save(); ctx.strokeStyle = '#3cff8a'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 4, y + 13); ctx.lineTo(x + 20, y - 15); ctx.stroke(); ctx.restore(); }
function overlay(ctx, time, shot, t, d) {
  FX.pre(ctx, time, t, d, OVER.grade);
  hud(ctx, time, { stars: shot.name === 'hook_redlight' || shot.name === 'run_light' ? 2 : 0 });
  if (OVER.mph != null) { ctx.save(); ctx.fillStyle = 'rgba(18,10,40,0.78)'; ctx.beginPath(); ctx.arc(150, 560, 92, 0, 7); ctx.fill(); ctx.strokeStyle = '#16C7C1'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); txt(ctx, String(OVER.mph), 150, 548, 62, OVER.mph > 40 ? '#ff3e9a' : '#ffffff'); txt(ctx, 'MPH', 150, 600, 28, '#5ff2ff'); }
  if (OVER.check != null) { const n = OVER.check; ctx.save(); ctx.fillStyle = 'rgba(255,253,240,0.95)'; ctx.beginPath(); ctx.roundRect(W - 470, 440, 420, 330, 24); ctx.fill(); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
    txt(ctx, 'DRIVING TEST', W - 260, 485, 38, '#1f3a8a', 'center', 'rgba(0,0,0,0)'); CHECK.forEach((s, i) => { const y = 550 + i * 58; txt(ctx, s, W - 400, y, 34, '#222222', 'left', 'rgba(0,0,0,0)'); ctx.strokeStyle = '#999'; ctx.lineWidth = 4; ctx.strokeRect(W - 120, y - 20, 40, 40); if (i < n) tick(ctx, W - 100, y); }); }
  if (OVER.click) txt(ctx, 'CLICK... CLICK...', W / 2, H * 0.3, 70, '#ff8a3d');
  if (OVER.score != null) { const k = OVER.score; ctx.save(); ctx.translate(W / 2, H * 0.36); ctx.rotate(-0.04); ctx.fillStyle = '#fffdf2'; ctx.fillRect(-330, -260, 660, 520); ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 12; ctx.strokeRect(-330, -260, 660, 520);
    txt(ctx, 'DRIVING TEST', 0, -190, 54, '#1f3a8a', 'center', 'rgba(0,0,0,0)'); txt(ctx, 'Nico', 0, -120, 46, '#222', 'center', 'rgba(0,0,0,0)'); txt(ctx, `SCORE: ${Math.round(lerp(0, 100, easeOut(clamp01(k * 2))))}/100`, 0, -20, 70, '#222', 'center', 'rgba(0,0,0,0)');
    if (k > 0.5) { const s = 1 + 0.5 * Math.max(0, 1 - (k - 0.5) * 8); ctx.save(); ctx.translate(0, 130); ctx.rotate(-0.2); ctx.scale(s, s); ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 12; ctx.strokeRect(-200, -60, 400, 120); txt(ctx, 'PASSED', 0, 4, 92, '#2e7d32', 'center', 'rgba(0,0,0,0)'); ctx.restore(); }
    ctx.restore(); }
  FX.pops(ctx, time);
  if (OVER.follow != null) FX.follow(ctx, OVER.follow, 'FOLLOW FOR PART 8');
  for (const key of Object.keys(OVER)) delete OVER[key];
}

E.run({ timings: T, shots: S, overlay });
