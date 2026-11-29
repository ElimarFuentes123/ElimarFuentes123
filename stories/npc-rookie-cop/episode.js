// NPC Nico, episode 4: "Rookie Cop". US-audience edit pack: punch-in zooms, whip transitions, keyword pop-ups, color grade, follow card.
import * as E from '../engine/engine.js';
import { makeNico, NICO_COLORS } from '../npc-world/nico.js';
import { makePlayer, makeMarkers, markOver, buildCity, storefront, hud, txt, pill } from '../npc-world/world.js';
const { THREE, cam, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, mat, signTex } = E;

await document.fonts.load('800 80px Cap');
const T = await (await fetch('build/timings.json')).json();
const SCRIPT = await (await fetch('script.json')).json();
const W = E.W, H = E.H;

// ---------- cast ----------
const nico = makeNico();
{ // police vest + badge over the hoodie (Nico keeps his pink beanie)
  const vm = mat('#1f2a5a'); box(1.08, 0.86, 0.06, vm, 0, 1.52, 0.29, nico.body); box(1.08, 0.86, 0.06, vm, 0, 1.52, -0.29, nico.body);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.26), new THREE.MeshBasicMaterial({ map: signTex('POLICE', { w: 512, h: 150, bg: '#1f2a5a', fg: '#ffffff', font: '800 110px Cap' }) })); lab.position.set(0, 1.42, 0.325); nico.body.add(lab);
  box(0.16, 0.18, 0.04, mat('#ffd23b', { metalness: 0.8, roughness: 0.3 }), -0.28, 1.76, 0.33, nico.body);
}
const player = makePlayer();
const sarge = makeChar({ shirt: '#1f3a8a', pants: '#1a2240', shoes: '#111', hairType: 'police', cap: '#1a2240', mustache: '#5a3a20', stripe: '#f2c94c' });
const mallCop = makeChar({ shirt: '#f4f4f4', pants: '#2a2a33', hairType: 'cap', cap: '#1f2a5a', stripe: '#1f2a5a' });
const cops = [0, 1, 2].map(() => makeChar({ shirt: '#1f3a8a', pants: '#1a2240', shoes: '#111', hairType: 'police', cap: '#1a2240' }));
const marks = makeMarkers(3);

// ---------- city ----------
const city = buildCity('city', { skipLeft: [-14, 42], skipRight: [14, -42], palmSkip: [[-1, -14], [1, 14], [-1, 42], [1, -42], [1, -37]] });
storefront(city, 1, 14, { wall: '#ffd1e3', text: 'DONUT DEPOT', bg: '#ff3e9a' });
{ const d = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.9, 16, 32), mat('#c98a4a')); d.position.set(13, 12.2, 14); d.rotation.y = Math.PI / 2; city.add(d);
  const f = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.95, 16, 32, Math.PI), mat('#ff7ad0')); f.position.set(12.85, 12.2, 14); f.rotation.y = Math.PI / 2; city.add(f); }
for (let i = 0; i < 4; i++) box(0.12, 0.02, 2.6, mat('#ffffff'), 5.0, 0.2, 9 + i * 3, city, false); // parking lines
storefront(city, -1, -14, { wall: '#f7f0e0', text: 'SUNNY DINER', bg: '#e53935' });
// gas station (left, z=42)
{ box(10, 0.1, 12.6, mat('#b9b4ad'), -13, 0.05, 42, city, false); box(9, 0.5, 10, mat('#ffffff'), -12.5, 4.8, 42, city); box(9.05, 0.25, 10.05, mat('#e53935'), -12.5, 4.5, 42, city, false);
  for (const [x, z] of [[-9, 38], [-16, 38], [-9, 46], [-16, 46]]) box(0.3, 4.6, 0.3, mat('#dddddd'), x, 2.3, z, city);
  for (const z of [40, 44]) for (const x of [-11, -14]) { box(0.8, 1.6, 0.6, mat('#e53935'), x, 0.85, z, city); box(0.6, 0.4, 0.05, mat('#9cf', { emissive: '#4af', emissiveIntensity: 0.6 }), x, 1.3, z + 0.31, city, false); }
  box(0.3, 6, 0.3, mat('#444'), -8.4, 3, 35, city); const s = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.6), new THREE.MeshBasicMaterial({ map: signTex('GAS $3.49', { w: 512, h: 280, bg: '#e53935', fg: '#ffffff', font: '800 100px Cap' }) })); s.position.set(-8.4, 6.6, 35.2); city.add(s); }
// car wash over the right lane (z=-42), car drives toward -z through it
const wash = new THREE.Group(); wash.position.set(2.2, 0, -42); city.add(wash);
const brushes = [];
{ const wm = mat('#16C7C1'); box(0.3, 4.0, 6, wm, -2.3, 2.0, 0, wash); box(0.3, 4.0, 6, wm, 2.3, 2.0, 0, wash); box(4.9, 0.5, 6.2, mat('#ffffff'), 0, 4.2, 0, wash);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.1), new THREE.MeshBasicMaterial({ map: signTex('SPARKLE WASH', { bg: '#16C7C1', fg: '#ffffff' }) })); s.position.set(0, 5.0, 3.15); wash.add(s);
  const s2 = s.clone(); s2.position.z = -3.15; s2.rotation.y = Math.PI; wash.add(s2);
  for (const x of [-1.7, 1.7]) for (const z of [-1.5, 1.5]) { const b = cyl(0.55, 0.55, 3.4, mat('#4a7bff', { roughness: 0.9 }), x, 1.9, z, wash, 10); brushes.push(b); } }
const foam = new THREE.Group(); E.scene.add(foam); E.prop(foam);
{ const fm = mat('#ffffff', { roughness: 0.9 }), fp = mat('#ffd1f0', { roughness: 0.9 }); const r = E.rng(4); for (let i = 0; i < 40; i++) E.sphere(0.14 + r() * 0.22, i % 4 ? fm : fp, (r() - 0.5) * 2.0, 0.9 + r() * 0.7, (r() - 0.5) * 3.8, foam, 8); }
// cars
function convertible(color) { const c = E.car(city, 0, 0, 0, color); c.children[1].visible = false; c.children[2].visible = false; return c; }
const pcar = convertible('#e53935');
const lightMats = [];
function copCar(x, z) {
  const c = E.car(city, x, z, 0, '#f4f4f4'); box(2.22, 0.3, 2.0, mat('#111'), 0, 1.05, 1.2, c, false); box(2.22, 0.3, 1.4, mat('#111'), 0, 1.05, -1.6, c, false);
  const r = mat('#ff2a2a', { emissive: '#ff0000', emissiveIntensity: 2 }), b = mat('#2a5aff', { emissive: '#0040ff', emissiveIntensity: 2 });
  box(0.6, 0.18, 0.35, r, -0.4, 2.12, -0.3, c, false); box(0.6, 0.18, 0.35, b, 0.4, 2.12, -0.3, c, false); lightMats.push([r, b]);
  const L = new THREE.PointLight('#ff3040', 0, 10, 1.5); L.position.set(0, 2.6, -0.3); c.add(L); c.userData.L = L; return c;
}
const copCars = [copCar(-2, -10), copCar(2, -16), copCar(-2, -22)];
const heli = new THREE.Group(); E.scene.add(heli); E.prop(heli);
let rotor;
{ const hm = mat('#1f2a5a', { roughness: 0.4 }); const b = E.sphere(1.3, hm, 0, 0, 0, heli, 16); b.scale.set(1, 0.9, 1.6); box(0.35, 0.35, 4.2, hm, 0, 0.2, -3.4, heli); box(0.1, 1.2, 0.6, hm, 0, 0.7, -5.3, heli);
  E.sphere(0.8, mat('#9cc9ef', { roughness: 0.1 }), 0, 0.2, 1.3, heli, 12); for (const x of [-0.8, 0.8]) box(0.1, 0.1, 2.6, mat('#222'), x, -1.3, 0, heli);
  rotor = new THREE.Group(); rotor.position.y = 1.3; heli.add(rotor); box(9, 0.06, 0.35, mat('#222'), 0, 0, 0, rotor); box(0.35, 0.06, 9, mat('#222'), 0, 0, 0, rotor);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(3, 14, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff6c0', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(0, -7.5, 0); heli.add(beam); }
const swat = new THREE.Group(); city.add(swat);
{ box(2.9, 3.0, 6.4, mat('#1d1d22', { roughness: 0.5 }), 0, 2.0, 0, swat); box(2.7, 1.2, 0.08, mat('#9cc9ef', { roughness: 0.1 }), 0, 2.6, 3.22, swat, false);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.0), new THREE.MeshBasicMaterial({ map: signTex('SWAT', { w: 512, h: 150, bg: '#1d1d22', fg: '#ffffff', font: '800 120px Cap' }) })); p.position.set(s * 1.46, 2.2, -0.6); p.rotation.y = s * Math.PI / 2; swat.add(p); }
  for (const [x, z] of [[-1.3, 2.2], [1.3, 2.2], [-1.3, -2.2], [1.3, -2.2]]) { const w = cyl(0.6, 0.6, 0.45, mat('#111'), x, 0.6, z, swat, 14); w.rotation.z = Math.PI / 2; } }
const segway = new THREE.Group(); E.scene.add(segway); E.prop(segway);
{ for (const x of [-0.5, 0.5]) { const w = cyl(0.35, 0.35, 0.18, mat('#111'), x, 0.35, 0, segway, 14); w.rotation.z = Math.PI / 2; } box(1.0, 0.12, 0.5, mat('#333'), 0, 0.4, 0, segway); box(0.08, 1.4, 0.08, mat('#999'), 0, 1.1, 0.15, segway); box(0.6, 0.08, 0.08, mat('#222'), 0, 1.8, 0.15, segway); }
const radio = E.prop(box(0.16, 0.36, 0.1, mat('#111'))); E.scene.add(radio);
const bike = E.prop(new THREE.Group()); E.scene.add(bike);
{ const fr = mat('#1f2a5a'); for (const z of [-0.9, 0.9]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), mat('#1d1d22')); w.position.set(0, 0.55, z); w.rotation.y = Math.PI / 2; bike.add(w); }
  box(0.08, 0.08, 1.6, fr, 0, 1.0, 0, bike); box(0.08, 0.9, 0.08, fr, 0, 0.8, -0.3, bike); box(0.08, 0.8, 0.08, fr, 0, 1.0, 0.8, bike); box(0.7, 0.06, 0.06, mat('#222'), 0, 1.4, 0.8, bike);
  box(0.5, 0.3, 0.3, mat('#ffffff'), 0, 1.2, 1.05, bike); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.22), new THREE.MeshBasicMaterial({ map: signTex('POLICE', { w: 256, h: 120, bg: '#ffffff', fg: '#1f2a5a', font: '800 64px Cap' }) })); p.position.set(0, 1.2, 1.21); bike.add(p); }
const donutBox = E.prop(new THREE.Group()); E.scene.add(donutBox); box(0.8, 0.25, 0.8, mat('#ff7ad0'), 0, 0, 0, donutBox);

// ---------- helpers ----------
const OVER = {};
let mi = 0;
function set(light = 'sunset') {
  show('city', light); mi = 0; copCars.forEach((c, i) => { c.visible = false; c.userData.L.intensity = 0; }); swat.visible = false; pcar.visible = false;
  brushes.forEach((b) => (b.rotation.y = 0));
}
const mark = (ch, t) => markOver(marks[mi++ % marks.length], ch, t, mi);
function sirens(t) { lightMats.forEach(([r, b], i) => { const on = Math.sin(t * 14 + i) > 0; r.emissiveIntensity = on ? 3 : 0.2; b.emissiveIntensity = on ? 0.2 : 3; }); copCars.forEach((c, i) => { if (c.visible) { c.userData.L.intensity = 3; c.userData.L.color.set(Math.sin(t * 14 + i) > 0 ? '#ff3040' : '#3060ff'); } }); }
function drive(x, z, ry, t, who = player) { pcar.visible = true; pcar.position.set(x, 0, z); pcar.rotation.set(0, ry, 0); const c = Math.cos(ry), s = Math.sin(ry);
  who.place(x + (-0.45) * c + (-0.3) * s, 0.55, z - (-0.45) * s + (-0.3) * c, ry); who.expr = 'determined'; who.pose({ sit: true, t, armR: [-1.3, 0, 0], armL: [-1.3, 0, 0] }); mark(who, t); }
function chasers(t, x, z, dir = -1) { copCars.forEach((c, i) => { c.visible = true; c.position.set(x + (i % 2 ? 1.6 : -1.6), 0, z - dir * (7 + i * 6)); c.rotation.y = dir < 0 ? Math.PI : 0; }); sirens(t); }
const near = (ch, dx, dy, dz, k, fov = 42, pull = [0, 0, 0]) => { const h = headPos(ch, 0.4), m = 1.35; cam([h.x + dx * m, h.y + dy, h.z + dz * m], [h.x + (dx + pull[0]) * m, h.y + dy + pull[1], h.z + (dz + pull[2]) * m], [h.x, h.y - 0.14, h.z], [h.x, h.y - 0.1, h.z], ease(k), fov); };
const LOT = [5.6, 12];

// ---------- shots ----------
const S = {
  hook_sirens(t, d, k) {
    set('neon'); const z = lerp(30, 4, k); drive(2.0, z, Math.PI, t); chasers(t, 2.0, z, -1); OVER.stars = 5; OVER.grade = 'chase';
    heli.position.set(4, 16, z - 6); heli.rotation.y = Math.PI; rotor.rotation.y = t * 30; heli.visible = true; effects.shake(0.06);
    cam([-1.0, 0.8, z - 9], [-0.6, 0.9, z - 8], [2.0, 1.4, z], [2.0, 1.6, z + 4], ease(k), 54);
  },
  five_stars(t, d, k) {
    set('neon'); const z = lerp(-4, -24, k); drive(-2.0, z, Math.PI, t); chasers(t, -2.0, z, -1); OVER.stars = 5; OVER.starPulse = true; OVER.grade = 'chase';
    cam([3.5, 6, z - 12], [3.0, 7, z - 13], [-1.0, 0.8, z + 6], [-1.0, 0.8, z + 8], ease(k), 50);
  },
  helis(t, d, k) {
    set('neon'); heli.visible = true; heli.position.set(lerp(-6, 4, k), 12, -20); heli.rotation.set(0.15, 0.6, Math.sin(t) * 0.05); rotor.rotation.y = t * 30; OVER.grade = 'chase'; OVER.stars = 5;
    cam([0, 3, 4], [0, 3.2, 3], [0, 10, -20], [2, 11, -20], ease(k), 52);
  },
  swat(t, d, k) {
    set('neon'); swat.visible = true; swat.position.set(-2.0, 0, lerp(-30, -8, easeOut(k))); swat.rotation.y = 0; effects.shake(0.05); OVER.grade = 'chase'; OVER.stars = 5;
    cam([3.0, 1.0, 4], [2.6, 1.0, 3], [-2.0, 2.2, -14], [-2.0, 2.2, -10], ease(k), 52);
  },
  mall_cop(t, d, k) {
    set('neon'); const z = lerp(-8, 2, k); segway.position.set(5.4, 0.18, z); segway.rotation.y = 0; segway.visible = true;
    mallCop.place(5.4, 0.62, z, 0); mallCop.expr = 'determined'; mallCop.pose({ t, lean: 0.2, armR: [-1.4, 0, 0], armL: [-1.4, 0, 0] }); OVER.grade = 'chase'; OVER.stars = 5;
    cam([2.4, 2.0, z + 5.5], [2.4, 2.0, z + 5.0], [5.4, 1.8, z], [5.4, 1.8, z], 0, 48);
  },
  nico_cop_reveal(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2 + 0.3); nico.expr = k > 0.5 ? 'grin' : 'smile'; nico.pose({ t, armR: k > 0.35 ? [-2.9, 0, 0.5] : null }); // salute
    near(nico, -2.6, 0.3, 1.0, k, 44, [0.6, 0, -0.2]);
  },
  donut_lot(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2); nico.expr = 'smile'; nico.pose({ t });
    cam([-2.0, 7.0, 4.0], [-1.0, 6.0, 5.0], [8, 6, 13], [7, 3, 13], ease(k), 50);
  },
  nico_bored(t, d, k) {
    set(); nico.place(LOT[0] + 0.4, -0.5, LOT[1], -Math.PI / 2); nico.expr = 'sleep'; nico.pose({ sit: true, t, headX: 0.35 });
    const p = handPos(nico, 1); donutBox.position.set(p.x - 0.4, 0.75, p.z + 0.6); donutBox.visible = true; OVER.grade = 'bored';
    cam([0.6, 2.0, LOT[1] + 4.0], [0.9, 2.0, LOT[1] + 3.4], [LOT[0], 1.2, LOT[1]], [LOT[0], 1.2, LOT[1]], ease(k), 48);
  },
  radio(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2); nico.expr = 'shock'; nico.pose({ t, armR: [-2.6, 0, 0.9] });
    const h = headPos(nico, 0.4); radio.position.set(h.x - 0.1, h.y, h.z + 0.5); radio.visible = true; OVER.radio = true; effects.shake(0.02);
    near(nico, -2.3, 0.2, -0.6, k, 42);
  },
  map_ping(t, d, k) { set(); cam([0, 40, 12], [0, 40, 12], [0, 0, 0], [0, 0, 0], 0, 50); OVER.bigmap = k; },
  nico_bike(t, d, k) {
    set(); const z = lerp(14, 4, k); bike.position.set(2.2, 0, z); bike.rotation.y = Math.PI; bike.visible = true;
    nico.place(2.2, 0.05, z + 0.3, Math.PI); nico.expr = 'determined'; nico.pose({ sit: true, t, lean: 0.2, armR: [-1.3, 0, 0.1], armL: [-1.3, 0, -0.1] });
    nico.legs[0].rotation.x = -1.2 + Math.sin(t * 10) * 0.5; nico.legs[1].rotation.x = -1.2 - Math.sin(t * 10) * 0.5;
    cam([-1.2, 2.2, z - 5], [-1.2, 2.2, z - 5.2], [2.2, 1.8, z], [2.2, 1.8, z], 0, 50);
  },
  sarge_laugh(t, d, k) {
    set(); sarge.place(LOT[0] + 0.4, 0.18, LOT[1] - 2, -Math.PI / 2 - 0.3); sarge.expr = 'laugh'; sarge.pose({ t, jump: t * 6, armL: [-0.4, 0, -0.6] });
    near(sarge, -2.6, 0.2, -1.2, k, 44, [0.5, 0, 0.2]);
  },
  replay_wall(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2); nico.expr = 'determined'; nico.pose({ t, headX: 0.1 }); OVER.replay = k; OVER.grade = 'night';
    near(nico, -2.8, 0.3, 0.6, k, 44);
  },
  nico_smart(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2 + 0.2); nico.expr = 'smirk'; nico.pose({ t, armR: [-2.2, 0, 0.9], headZ: 0.1 }); // finger to head
    near(nico, -2.2, 0.2, 0.8, k, 40, [0.4, 0, -0.1]);
  },
  route_diner(t, d, k) {
    set(); const z = lerp(-4, -12, k); drive(-2.0, z, Math.PI - lerp(0, 0.9, clamp01((k - 0.5) * 2)), t); chasers(t, -2.0, z, -1); OVER.stars = 5; OVER.route = 0;
    cam([3.0, 3.0, -20], [2.6, 3.0, -20], [-2.0, 1.2, z], [-3.0, 1.2, z - 2], ease(k), 50);
  },
  route_gas(t, d, k) {
    set(); const z = lerp(30, 40, k); drive(-2.0, z, lerp(0, -0.8, clamp01((k - 0.4) * 2)), t); chasers(t, -2.0, z, 1); OVER.stars = 5; OVER.route = 1;
    cam([3.5, 3.0, 48], [3.0, 3.0, 47], [-4.0, 1.4, 40], [-5.0, 1.4, 42], ease(k), 52);
  },
  route_wash(t, d, k) {
    set(); const z = lerp(-34, -46, k); drive(2.2, z, Math.PI, t); chasers(t, 2.2, z, -1); brushes.forEach((b) => (b.rotation.y = t * 9)); OVER.stars = 5; OVER.route = 2;
    if (z < -39) { foam.position.set(2.2, 0, z); foam.visible = true; }
    cam([-2.6, 2.6, -30], [-2.4, 2.8, -31], [2.2, 1.8, -42], [2.2, 1.8, -44], ease(k), 50);
  },
  wait_wash(t, d, k) {
    set(); brushes.forEach((b) => (b.rotation.y = t * 9)); nico.place(2.2, 0, -49, 0); nico.expr = 'smirk'; nico.pose({ t, armR: [-0.9, 0, -0.9], armL: [-0.9, 0, 0.9] }); // arms crossed-ish
    cam([-1.8, 2.4, -44.6], [-1.4, 2.4, -45.0], [2.2, 1.9, -49], [2.2, 1.9, -49], ease(k), 50);
  },
  soapy_player(t, d, k) {
    set(); brushes.forEach((b) => (b.rotation.y = t * 9)); const z = lerp(-41, -45.5, easeOut(k)); drive(2.2, z, Math.PI, t); player.expr = 'confused';
    foam.position.set(2.2, 0.3, z); foam.visible = true; foam.rotation.y = t * 0.3;
    nico.place(2.2, 0, -49, 0); nico.expr = 'smirk'; nico.pose({ t });
    cam([-0.6, 2.4, -50], [-0.4, 2.3, -49.4], [2.2, 1.6, -45], [2.2, 1.6, -45], ease(k), 50);
  },
  standoff_a(t, d, k) { set(); drive(2.2, -45.5, Math.PI, t); player.expr = 'blank'; foam.position.set(2.2, 0.3, -45.5); foam.visible = true; OVER.grade = 'western'; near(player, 0.3, 0.1, -2.6, k, 34, [0, 0, 0.6]); },
  standoff_b(t, d, k) { set(); nico.place(2.2, 0, -49, 0); nico.expr = 'determined'; nico.pose({ t }); OVER.grade = 'western'; near(nico, 0.2, 0.1, 2.6, k, 34, [0, 0, -0.6]); },
  nice_car(t, d, k) { set(); nico.place(2.2, 0, -49, 0); nico.expr = 'grin'; nico.pose({ t, armR: [-1.6, 0, 0.2] }); OVER.bubble = { ch: nico, text: 'Nice car.' }; near(nico, 0.6, 0.2, 2.8, k, 40); },
  laugh(t, d, k) {
    set(); drive(2.2, -45.5, Math.PI, t); player.expr = 'laugh'; player.pose({ sit: true, t, jump: t * 9, armR: [-2.6, 0, 0.3] }); foam.position.set(2.2, 0.3, -45.5); foam.visible = true;
    nico.place(2.2, 0, -49, 0); nico.expr = 'happy'; nico.pose({ t });
    cam([-1.8, 2.6, -50.5], [-1.4, 2.5, -50.2], [2.2, 1.7, -46.2], [2.2, 1.7, -46.2], ease(k), 48);
  },
  stars_zero(t, d, k) {
    set(); drive(2.2, -45.5, Math.PI, t); player.expr = 'grin'; foam.position.set(2.2, 0.3, -45.5); foam.visible = true;
    nico.place(3.6, 0, -46.6, -Math.PI / 2); nico.expr = 'grin'; nico.pose({ t, armR: [-2.9, 0, 0.4], jump: k > 0.6 ? t * 6 : 0 });
    OVER.stars = Math.max(0, 5 - Math.floor(k * 7)); OVER.starPulse = true; OVER.grade = 'warm';
    cam([-2.6, 3.0, -51], [-2.2, 3.0, -51.6], [2.8, 1.6, -46.5], [2.8, 1.6, -46.5], ease(k), 50);
  },
  end_wave(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2); nico.expr = 'grin'; nico.pose({ t, armR: [-2.7 + Math.sin(t * 7) * 0.25, 0, 0.5] });
    sarge.place(LOT[0] + 0.6, 0.18, LOT[1] - 2.0, -Math.PI / 2 - 0.4); sarge.expr = 'shock'; sarge.pose({ t }); OVER.grade = 'warm';
    cam([1.0, 2.6, LOT[1] + 2.0], [1.4, 2.6, LOT[1] + 1.4], [LOT[0], 2.0, LOT[1] - 0.8], [LOT[0], 2.0, LOT[1] - 0.8], ease(k), 48);
  },
  follow_card(t, d, k) {
    set(); nico.place(LOT[0], 0.18, LOT[1], -Math.PI / 2); nico.expr = 'grin'; nico.pose({ t, armR: [-2.7 + Math.sin(t * 7) * 0.25, 0, 0.5] }); OVER.follow = k; OVER.grade = 'warm';
    near(nico, -2.6, 0.2, 0.4, k, 44, [0.4, 0, 0]);
  },
};

// ---------- editing pack (overlay) ----------
const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tctx = tmp.getContext('2d');
const words = T.words; const pops = [];
SCRIPT.lines.forEach((l, i) => (l.pop || []).forEach(([f, text, color]) => { const L = T.lines[i]; pops.push({ at: L.start + f * (L.end - L.start), text, color }); }));
const GRADE = { chase: ['rgba(40,70,255,0.18)', 'soft-light'], night: ['rgba(30,20,90,0.22)', 'multiply'], western: ['rgba(255,170,80,0.28)', 'soft-light'], warm: ['rgba(255,150,90,0.16)', 'soft-light'], bored: ['rgba(120,120,140,0.25)', 'saturation'] };
function snapshot(ctx) { tctx.clearRect(0, 0, W, H); tctx.drawImage(ctx.canvas, 0, 0, W, H); }
function bubble(ctx, b) {
  const v = new THREE.Vector3(); const p = headPos(b.ch, 0.4); v.set(p.x, p.y + 1.1, p.z).project(E.camera);
  let x = (v.x + 1) / 2 * W, y = Math.max(560, (1 - v.y) / 2 * H); const size = 86; ctx.save(); ctx.font = `800 ${size}px Cap`; const w = ctx.measureText(b.text).width + size * 1.1, h = size * 1.6;
  x = Math.max(w / 2 + 30, Math.min(W - w / 2 - 30, x));
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#120a24'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 22, y - 4); ctx.lineTo(x, y + 34); ctx.lineTo(x + 18, y - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#120a24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.text, x, y - h / 2 + 4); ctx.restore();
}
function overlay(ctx, time, shot, t, d) {
  const k = t / d;
  // 1) punch-in zoom on emphasized words
  const w = words.find((x, i) => time >= x.start && time < (words[i + 1]?.start ?? x.start + 0.4));
  const z = w && w.emph ? 1 + 0.07 * Math.max(0, 1 - (time - w.start) / 0.35) : 1;
  if (z > 1.001) { snapshot(ctx); ctx.drawImage(tmp, W * (1 - z) / 2, H * (1 - z) / 2, W * z, H * z); }
  // 2) whip transition at the start of each shot
  if (t < 0.12 && time > 0.3) { snapshot(ctx); const a = 1 - t / 0.12; ctx.save(); for (let i = 1; i <= 5; i++) { ctx.globalAlpha = 0.18 * a; ctx.drawImage(tmp, i * 38 * a, 0); ctx.drawImage(tmp, -i * 38 * a, 0); } ctx.restore(); }
  // 3) color grade per mood
  if (OVER.grade) { const [c, op] = GRADE[OVER.grade]; ctx.save(); ctx.globalCompositeOperation = op; ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (OVER.grade === 'chase') { const on = Math.sin(time * 14) > 0; const g = ctx.createRadialGradient(on ? 0 : W, 0, 50, on ? 0 : W, 0, 900); g.addColorStop(0, on ? 'rgba(255,40,60,0.35)' : 'rgba(40,90,255,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // HUD
  hud(ctx, time, { stars: OVER.stars || 0 });
  if (OVER.starPulse) { const s = 1 + 0.12 * Math.abs(Math.sin(time * 6)); ctx.save(); ctx.translate(W - 210, 330); ctx.scale(s, s); ctx.translate(-(W - 210), -330); ctx.restore(); }
  // story graphics
  if (OVER.radio) { pill(ctx, 'ALL UNITS: 5-STAR SUSPECT', W / 2, H * 0.27, 44, '#ffffff', 'rgba(229,56,59,0.92)'); pill(ctx, 'HEADED TO DONUT DEPOT', W / 2, H * 0.33, 44, '#ffd23b'); }
  if (OVER.bigmap != null) {
    const kk = OVER.bigmap; ctx.fillStyle = 'rgba(14,10,36,0.92)'; ctx.fillRect(60, 420, W - 120, 1000); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 22;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(120 + i * 170, 440); ctx.lineTo(120 + i * 170, 1400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(80, 500 + i * 170); ctx.lineTo(W - 80, 500 + i * 170); ctx.stroke(); }
    ctx.fillStyle = '#3b82ff'; ctx.beginPath(); ctx.arc(800, 1180, 26, 0, 7); ctx.fill(); txt(ctx, 'YOU', 800, 1240, 40, '#5ff2ff');
    const px = lerp(200, 760, kk), py = lerp(560, 1140, kk); ctx.fillStyle = Math.sin(time * 12) > 0 ? '#ff2a2a' : '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 30, 0, 7); ctx.fill(); txt(ctx, '★★★★★', px, py - 60, 44, '#ffd23b');
  }
  if (OVER.replay != null) {
    const n = Math.min(9, 1 + Math.floor(OVER.replay * 12)); ctx.fillStyle = 'rgba(10,6,30,0.55)'; ctx.fillRect(0, 380, W, 800);
    for (let i = 0; i < n; i++) { const x = 90 + (i % 3) * 310, y = 420 + Math.floor(i / 3) * 250; ctx.fillStyle = 'rgba(20,14,50,0.95)'; ctx.fillRect(x, y, 280, 220); ctx.strokeStyle = '#ff3e9a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + 30, y + 190); ctx.lineTo(x + 30, y + 110); ctx.lineTo(x + 150, y + 110); ctx.lineTo(x + 150, y + 40); ctx.lineTo(x + 250, y + 40); ctx.stroke(); txt(ctx, `CHASE #${[1, 2, 3, 47, 88, 120, 199, 250, 300][i]}`, x + 140, y + 200, 30, '#ffffff'); }
  }
  if (OVER.route != null) pill(ctx, ['LEFT AT THE DINER', 'RIGHT AT THE GAS STATION', 'STRAIGHT THROUGH THE CAR WASH'][OVER.route], W / 2, H * 0.27, 46, '#ffffff', 'rgba(255,62,154,0.92)');
  if (OVER.bubble) bubble(ctx, OVER.bubble);
  // keyword pop-ups
  for (const p of pops) { const dt = time - p.at; if (dt >= 0 && dt < 1.0) { const s = dt < 0.12 ? 0.6 + dt / 0.12 * 0.5 : 1.1 - Math.min(0.1, (dt - 0.12)); ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.rotate(-0.06); ctx.scale(s, s); ctx.globalAlpha = dt > 0.85 ? (1 - dt) / 0.15 : 1; txt(ctx, p.text, 0, 0, 110, p.color); ctx.restore(); } }
  // follow card
  if (OVER.follow != null) {
    const a = clamp01(OVER.follow * 3); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,10,36,0.88)'; ctx.beginPath(); ctx.roundRect(110, 1180, W - 220, 300, 40); ctx.fill();
    txt(ctx, 'FOLLOW FOR PART 5', W / 2, 1255, 64, NICO_COLORS.lime);
    ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.roundRect(W / 2 - 200, 1320, 400, 110, 55); ctx.fill(); txt(ctx, 'SUBSCRIBE', W / 2, 1376, 56, '#ffffff', 'center', '#7a0f12');
    if (OVER.follow > 0.55) { const hx = W / 2 + 120, hy = 1400 + (1 - clamp01((OVER.follow - 0.55) * 6)) * 120; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, hy, 26, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  for (const key of Object.keys(OVER)) delete OVER[key];
}

E.run({ timings: T, shots: S, overlay });
