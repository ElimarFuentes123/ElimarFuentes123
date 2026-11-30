// NPC Nico, episode 5: "The Nurse" (Thanksgiving). Edit style: flash transitions + ribbon pop-ups.
import * as E from '../engine/engine.js';
import { makeNico } from '../npc-world/nico.js';
import { makePlayer, makeMarkers, markOver, buildCity, storefront, palm, hud, txt, pill } from '../npc-world/world.js';
import { makeEditPack } from '../npc-world/editpack.js';
const { THREE, cam, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, mat, signTex, canvasTex } = E;

await document.fonts.load('800 80px Cap');
const T = await (await fetch('build/timings.json')).json();
const SCRIPT = await (await fetch('script.json')).json();
const W = E.W, H = E.H;
const FX = makeEditPack({ T, SCRIPT, transition: 'flash', popStyle: 'ribbon', zoom: 0.06 });

// ---------- cast ----------
const nico = makeNico();
const player = makePlayer();
const mom = makeChar({ shirt: '#5fc9b8', pants: '#5fc9b8', shoes: '#ffffff', hairType: 'mom', hair: '#6b3a1e', stripe: '#4fb3a3' });
box(0.16, 0.2, 0.04, mat('#ffffff'), 0.28, 1.76, 0.29, mom.body); // ID badge
const sleeper = makeChar({ shirt: '#bcd8f0', pants: '#bcd8f0', hairType: 'grandpa', hair: '#e8e8e8', mustache: true });
const marks = makeMarkers(2);
const bandage = E.prop(new THREE.Group()); E.scene.add(bandage); box(0.9, 0.16, 0.9, mat('#ffffff'), 0, 0, 0, bandage);
let mi = 0; const mark = (ch, t) => markOver(marks[mi++ % marks.length], ch, t, mi);

// ---------- city + hospital front ----------
const city = buildCity('city', { skipLeft: [-14], palmSkip: [[-1, -14], [-1, -9], [-1, -20]] });
storefront(city, -1, -14, { wall: '#f4f7fb', h: 14, text: 'ST. PALM HOSPITAL', bg: '#e53935' });
{ const cross = new THREE.Group(); cross.position.set(-7.9, 10.5, -14); city.add(cross); const cm = mat('#e53935', { emissive: '#ff2030', emissiveIntensity: 0.8 }); box(0.2, 2.4, 0.8, cm, 0, 0, 0, cross, false); box(0.2, 0.8, 2.4, cm, 0, 0, 0, cross, false);
  box(0.3, 3.4, 4.2, mat('#ffffff'), -7.9, 1.7, -14, city); }
const doors = [-1, 1].map((s) => box(0.12, 3.0, 1.9, mat('#bfe8ff', { transparent: true, opacity: 0.55, roughness: 0.05 }), -7.7, 1.68, -14 + s * 0.95, city, false));
const amb = E.car(city, -2.6, -6, Math.PI, '#ffffff'); box(2.22, 0.25, 4.42, mat('#e53935'), 0, 1.0, 0, amb, false); box(0.9, 0.2, 0.4, mat('#ff2a2a', { emissive: '#ff0000', emissiveIntensity: 2 }), 0, 2.1, 0.4, amb, false);
const pcar = E.car(city, 0, 0, 0, '#e53935'); pcar.children[1].visible = false; pcar.children[2].visible = false;
const hydrant = new THREE.Group(); city.add(hydrant); cyl(0.3, 0.35, 1.0, mat('#e53935'), 0, 0.68, 0, hydrant, 12); E.sphere(0.3, mat('#e53935'), 0, 1.2, 0, hydrant, 10); hydrant.position.set(4.6, 0, 10);
const water = new THREE.Group(); E.scene.add(water); E.prop(water); { const wm = mat('#8fd8ff', { transparent: true, opacity: 0.75 }); for (let i = 0; i < 16; i++) E.sphere(0.25 + (i % 4) * 0.08, wm, Math.sin(i * 2.3) * 0.5, 0.6 + i * 0.28, Math.cos(i * 1.7) * 0.4, water, 8); }
// shopping cart
const cart = new THREE.Group(); E.scene.add(cart); E.prop(cart);
{ const wm = mat('#c9ced6', { metalness: 0.7, roughness: 0.3 }); box(1.2, 0.06, 1.8, wm, 0, 0.9, 0, cart); for (const s of [-1, 1]) { box(0.06, 0.8, 1.8, wm, s * 0.6, 1.3, 0, cart); box(1.2, 0.8, 0.06, wm, 0, 1.3, s * 0.9, cart); }
  box(1.3, 0.08, 0.08, mat('#e53935'), 0, 1.75, -1.1, cart); for (const [x, z] of [[-0.5, 0.75], [0.5, 0.75], [-0.5, -0.75], [0.5, -0.75]]) E.sphere(0.13, mat('#222'), x, 0.13, z, cart, 8); }

// ---------- bay (jet ski) ----------
const bay = new THREE.Group();
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#2bb5d6', { roughness: 0.15, emissive: '#0b4a66', emissiveIntensity: 0.25 })); sea.rotation.x = -Math.PI / 2; bay.add(sea);
  box(400, 1, 60, mat('#f2d9a0'), 0, -0.3, -80, bay); const r = E.rng(3), cols = ['#ffb3c7', '#9be7e2', '#ffd59e', '#c7b3ff', '#ff9e8a'];
  for (let i = 0; i < 18; i++) { const h = 10 + r() * 34; box(9, h, 9, mat(cols[i % 5]), -90 + i * 11, h / 2, -100 - r() * 20, bay); }
  for (let i = 0; i < 10; i++) palm(bay, -60 + i * 13, -56, 1.1, i); }
E.addSet('bay', bay);
const jet = new THREE.Group(); bay.add(jet);
{ box(1.1, 0.5, 3.0, mat('#ffd23b', { roughness: 0.3 }), 0, 0.35, 0, jet); box(0.6, 0.3, 1.2, mat('#222'), 0, 0.75, -0.3, jet); box(0.8, 0.12, 0.12, mat('#222'), 0, 1.1, 0.6, jet); }
const splash = new THREE.Group(); bay.add(splash); { const sm = mat('#ffffff', { transparent: true, opacity: 0.85 }); for (let i = 0; i < 12; i++) E.sphere(0.4 + (i % 3) * 0.25, sm, Math.cos(i) * 1.6, 0.2 + (i % 4) * 0.3, Math.sin(i * 1.7) * 1.6, splash, 8); }

// ---------- hospital ward ----------
const ward = E.buildRoom('ward', { kind: 'hospital', wallA: '#e6f2f4', wallB: '#d8ebee', curtain: '#7fd3c8', floorTex: E.tileTex, windowX: -4.5, lampX: 5 });
const bed1 = ward.userData.bed; const bed3 = bed1.clone(); bed3.position.set(-5.6, 0, -3); ward.add(bed3);
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), new THREE.MeshBasicMaterial({ map: signTex('BED 3', { w: 256, h: 110, bg: '#ffffff', fg: '#1f3a8a', font: '800 70px Cap' }) })); s.position.set(-5.6, 2.55, -5.63); ward.add(s); }
const counter = box(4, 1.3, 1.2, mat('#f4f7fb'), 6.0, 0.65, 2.5, ward); const stool = cyl(0.4, 0.4, 0.9, mat('#5fc9b8'), 4.4, 0.45, 4.4, ward, 12);
const plate = E.prop(new THREE.Group()); E.scene.add(plate);
{ cyl(0.5, 0.42, 0.06, mat('#ffffff'), 0, 0, 0, plate, 24); const tk = E.sphere(0.2, mat('#a5642e'), -0.18, 0.15, 0.05, plate, 12); tk.scale.set(1.3, 0.9, 1); cyl(0.04, 0.04, 0.25, mat('#f4e4c8'), -0.38, 0.18, 0.05, plate, 6).rotation.z = 1.2;
  E.sphere(0.15, mat('#f6efe0'), 0.16, 0.1, -0.15, plate, 10); const pie = box(0.28, 0.12, 0.22, mat('#e8892e'), 0.18, 0.1, 0.18, plate); pie.rotation.y = 0.6; box(0.29, 0.05, 0.23, mat('#d7a56a'), 0.18, 0.04, 0.18, plate).rotation.y = 0.6; }
const sandwich = E.prop(box(0.34, 0.14, 0.24, mat('#e8b86a'))); E.scene.add(sandwich);

// ---------- helpers ----------
const OVER = {};
function inCity(light = 'sunset') { show('city', light); mi = 0; pcar.visible = false; doors.forEach((dd, i) => (dd.position.z = -14 + (i ? 0.95 : -0.95))); hydrant.rotation.set(0, 0, 0); }
function inWard(light = 'day') { show('ward', light); mi = 0; }
function drive(x, z, ry, t) { pcar.visible = true; pcar.position.set(x, 0, z); pcar.rotation.set(0, ry, 0); const c = Math.cos(ry), s = Math.sin(ry);
  player.place(x + (-0.45) * c + (-0.3) * s, 0.55, z - (-0.45) * s + (-0.3) * c, ry); player.expr = 'determined'; player.pose({ sit: true, t, armR: [-1.3, 0, 0], armL: [-1.3, 0, 0] }); mark(player, t); }
const near = (ch, dx, dy, dz, k, fov = 42, pull = [0, 0, 0]) => { const h = headPos(ch, 0.4), m = 1.35; cam([h.x + dx * m, h.y + dy, h.z + dz * m], [h.x + (dx + pull[0]) * m, h.y + dy + pull[1], h.z + (dz + pull[2]) * m], [h.x, h.y - 0.14, h.z], [h.x, h.y - 0.1, h.z], ease(k), fov); };
function inBed(ch, b = bed1, t = 0, expr = 'sleep') { ch.place(b.position.x, 1.47, -2.1, 0, -Math.PI / 2); ch.expr = expr; ch.pose({ t }); }
function openDoors(k) { doors.forEach((dd, i) => (dd.position.z = -14 + (i ? 1 : -1) * (0.95 + 1.6 * clamp01(k)))); }

// ---------- shots ----------
const S = {
  hook_crash(t, d, k) {
    inCity(); const hit = 0.45, z = lerp(-6, 7.6, clamp01(k / hit)); drive(2.6, z, 0, t);
    if (k > hit) { pcar.rotation.set(-0.25, 0.4, 0.1); hydrant.rotation.z = -1.3; water.position.set(4.4, 0.4, 10); water.visible = true; OVER.dizzy = player; player.expr = 'sleep'; effects.shake(Math.max(0, 0.3 - (k - hit))); }
    if (k > hit && k < hit + 0.08) effects.flash(0.9);
    cam([-1.0, 1.2, 14], [-0.6, 1.4, 13], [3.0, 1.0, 6], [3.4, 1.2, 8], ease(k), 52);
  },
  hospital_doors(t, d, k) {
    inCity(); openDoors(k * 2); player.place(lerp(-7.6, -5.4, clamp01(k * 1.4)), 0.18, -14, Math.PI / 2); player.expr = 'grin'; player.pose({ walk: t * 6, amp: k < 0.7 ? 0.5 : 0, t, armR: k > 0.7 ? [-2.8, 0, 0.4] : null }); mark(player, t);
    E.sparkles.position.set(-5.4, 2.6, -14); E.sparkles.visible = k > 0.6;
    cam([-1.0, 2.6, -9.5], [-1.4, 2.6, -10.2], [-6.4, 2.6, -14], [-6.0, 2.4, -14], ease(k), 50);
  },
  crash_car(t, d, k) {
    inCity(); const hit = 0.4, z = lerp(-26, -16.5, clamp01(k / hit)); drive(-2.2, z, 0, t); amb.visible = true;
    if (k > hit) { pcar.position.set(-2.4, 0.4, -16.5); pcar.rotation.set(0.5, -0.6, 1.2); OVER.dizzy = player; player.place(-1.0, 0.45, -14.6, 0.6, -Math.PI / 2); player.expr = 'sleep'; player.pose({}); effects.shake(Math.max(0, 0.25 - (k - hit))); }
    if (k > hit && k < hit + 0.08) effects.flash(0.8);
    cam([2.6, 2.2, -8], [2.2, 2.4, -9], [-2.2, 1.0, -16], [-2.0, 1.0, -16], ease(k), 50);
  },
  crash_jetski(t, d, k) {
    show('bay', 'sunset'); mi = 0; const jx = lerp(-14, 2, k), airborne = k > 0.35 && k < 0.65;
    jet.position.set(jx, airborne ? Math.sin((k - 0.35) / 0.3 * Math.PI) * 3.2 : 0, -20); jet.rotation.set(0, Math.PI / 2, airborne || k > 0.65 ? (k - 0.35) * 9 : 0);
    if (k < 0.65) { player.place(jx - 0.3, jet.position.y + 0.55, -20, Math.PI / 2, 0, jet.rotation.z); player.expr = k > 0.4 ? 'shock' : 'grin'; player.pose({ sit: true, t, armR: [-1.4, 0, 0], armL: [-1.4, 0, 0] }); mark(player, t); }
    else { splash.position.set(jx, 0, -20); splash.scale.setScalar(0.5 + (k - 0.65) * 3); splash.visible = true; player.place(jx + 1.2, 0.1, -19, 0, -Math.PI / 2); player.expr = 'sleep'; player.pose({}); OVER.dizzy = player; }
    if (k > 0.65 && k < 0.72) effects.flash(0.7);
    cam([jx - 4.5, 2.2, -12.5], [jx - 3.5, 2.4, -13], [jx, 1.4, -20], [jx, 1.4, -20], ease(k), 50);
  },
  crash_cart(t, d, k) {
    inCity(); const hit = 0.5, z = lerp(-2, 6.6, clamp01(k / hit)); cart.visible = true; cart.position.set(6.7, 0.18, z); cart.rotation.set(0, 0, k > hit ? 0.5 : 0);
    if (k < hit) { player.place(6.7, 1.0, z - 0.2, 0); player.expr = 'happy'; player.pose({ sit: true, t, armR: [-2.8, 0, 0.3], armL: [-2.8, 0, -0.3] }); }
    else { player.place(5.6, 0.45, 8.0, 0.8, -Math.PI / 2); player.expr = 'sleep'; player.pose({}); OVER.dizzy = player; effects.shake(Math.max(0, 0.2 - (k - hit))); }
    if (k > hit && k < hit + 0.08) effects.flash(0.6);
    cam([2.0, 2.0, 14], [2.2, 2.0, 13.2], [6.4, 1.0, z], [6.0, 1.0, 7], ease(k), 50);
  },
  mom_reveal(t, d, k) {
    inWard(); inBed(player, bed1, t); bandage.visible = true; const h = headPos(player, 0.4); bandage.position.set(h.x, h.y + 0.25, h.z); OVER.grade = 'clinic';
    mom.place(2.4, 0, -3.4, -Math.PI / 2 + 0.3); mom.expr = 'smile'; mom.pose({ t, armR: [-1.3, 0, 0.1] });
    cam([-1.6, 4.0, 5.0], [-0.6, 3.4, 2.8], [1.2, 1.6, -3.4], [2.0, 2.4, -3.6], ease(k), 48);
  },
  bed_loop_a(t, d, k, info, o = { n: '8,998', cx: 0 }) {
    inWard(); inBed(player, bed1, t); const h = headPos(player, 0.4); bandage.visible = true; bandage.position.set(h.x, h.y + 0.25, h.z); OVER.grade = 'clinic';
    mom.place(2.0, 0, -4.4, -Math.PI / 2); mom.expr = 'smile'; mom.pose({ t, armR: [-1.6 + Math.sin(t * 8) * 0.2, 0, 0.2] }); OVER.patient = o.n;
    cam([o.cx + 3.0, 4.2, 2.0], [o.cx + 3.0, 4.2, 1.6], [0.8, 1.4, -4.2], [0.8, 1.4, -4.2], 0, 46);
  },
  bed_loop_b(t, d, k, info) { S.bed_loop_a(t, d, k, info, { n: '8,999', cx: -3.5 }); },
  bed_loop_c(t, d, k, info) { S.bed_loop_a(t, d, k, info, { n: '9,000', cx: -1.2 }); },
  mom_line(t, d, k) { inWard(); mom.place(2.0, 0, -4.4, -Math.PI / 2 + 0.5); mom.say(t, 'talk', 'smile'); mom.pose({ t }); OVER.bubble = [mom, 'Take care of yourself, sweetie.']; OVER.grade = 'clinic'; near(mom, -2.4, 0.3, 1.6, k, 44); },
  player_leaves(t, d, k) {
    inWard(); const z = lerp(-1.0, 6.0, k); player.place(0.6, 0, z, 0); player.expr = 'blank'; player.pose({ walk: t * 6, amp: 0.5, t }); mark(player, t);
    mom.place(2.2, 0, -3.6, -0.2); mom.expr = 'smile'; mom.pose({ t, armR: [-2.6 + Math.sin(t * 7) * 0.2, 0, 0.4] }); OVER.grade = 'clinic';
    cam([-1.6, 3.0, 9.0], [-1.4, 3.0, 8.4], [1.4, 1.8, -2], [1.4, 1.8, -1], ease(k), 50);
  },
  mom_tired(t, d, k) { inWard('night'); mom.place(4.4, 0.35, 4.4, -Math.PI / 2 + 0.4); mom.expr = 'sleep'; mom.pose({ sit: true, t, headX: 0.4 }); OVER.grade = 'night'; near(mom, -2.4, 0.3, 1.6, k, 46); },
  mom_dinner(t, d, k) {
    inWard('night'); mom.place(4.4, 0, 3.6, -Math.PI / 2 - 0.3); mom.expr = 'sad'; mom.pose({ t, armR: [-1.9 + Math.abs(Math.sin(t * 3)) * 0.4, 0, 0.3] });
    const p = handPos(mom, 1); sandwich.position.set(p.x, p.y + 0.1, p.z); sandwich.visible = true; OVER.grade = 'bored';
    cam([1.0, 2.8, 7.0], [1.4, 2.8, 6.4], [4.4, 2.0, 3.4], [4.4, 2.0, 3.4], ease(k), 48);
  },
  doors_quiet(t, d, k) { inCity('neon'); openDoors(k * 1.4); amb.visible = true; OVER.grade = 'night'; cam([4.5, 3.0, -10.5], [3.0, 2.6, -12], [-7.7, 2.6, -14], [-7.7, 2.4, -14], ease(k), 52); },
  player_walks_in(t, d, k) {
    inWard('night'); const z = lerp(7, 1.0, k); player.place(0.8, 0, z, Math.PI); player.expr = 'smile'; player.pose({ walk: t * 5, amp: 0.45, t, armR: [-1.4, 0, -0.2], armL: [-1.4, 0, 0.2] }); mark(player, t);
    const p = handPos(player, 1), q = handPos(player, 0); plate.position.set((p.x + q.x) / 2, p.y + 0.15, (p.z + q.z) / 2 - 0.2); plate.visible = true; OVER.grade = 'warm';
    cam([0.6, 2.6, z - 4.6], [0.6, 2.6, z - 4.2], [0.8, 2.0, z], [0.8, 2.0, z], 0, 50);
  },
  plate_handoff(t, d, k) {
    inWard('night'); player.place(0.8, 0, 1.6, Math.PI / 2); player.expr = 'smile'; player.pose({ t, armR: [-1.4, 0, -0.2], armL: [-1.4, 0, 0.2] }); mark(player, t);
    mom.place(2.6, 0, 1.6, -Math.PI / 2); mom.expr = 'shock'; mom.pose({ t, armR: k > 0.5 ? [-1.3, 0, 0.2] : null, armL: k > 0.5 ? [-1.3, 0, -0.2] : null });
    const p = handPos(player, 1), q = handPos(player, 0); plate.position.set((p.x + q.x) / 2 + 0.35, p.y + 0.15, (p.z + q.z) / 2); plate.visible = true; OVER.grade = 'warm';
    cam([1.7, 2.6, 6.4], [1.7, 2.5, 5.6], [1.7, 2.0, 1.6], [1.7, 2.0, 1.6], ease(k), 46);
  },
  plate_close(t, d, k) {
    inWard('night'); plate.position.set(1.7, 1.6, 1.6); plate.rotation.y = t * 0.3; plate.visible = true; OVER.grade = 'warm'; OVER.labels = k;
    cam([1.7, 2.7, 3.0], [1.7, 2.5, 2.6], [1.7, 1.6, 1.6], [1.7, 1.6, 1.6], ease(k), 40);
  },
  mom_shock(t, d, k) { inWard('night'); mom.place(2.6, 0, 1.6, -Math.PI / 2); mom.expr = 'shock'; mom.pose({ t, armR: [-1.3, 0, 0.2], armL: [-1.3, 0, -0.2] }); OVER.grade = 'warm'; near(mom, -2.2, 0.2, 0.9, k, 42, [0.4, 0, -0.1]); },
  player_line(t, d, k) { inWard('night'); player.place(0.8, 0, 1.6, Math.PI / 2); player.expr = 'smile'; player.pose({ t }); mark(player, t); OVER.bubble = [player, 'Take care of yourself.', 'gold']; OVER.grade = 'warm'; near(player, 2.2, 0.2, 0.9, k, 42, [-0.4, 0, -0.1]); },
  mom_cry(t, d, k) { inWard('night'); mom.place(2.6, 0, 1.6, -Math.PI / 2); mom.expr = 'cry'; mom.pose({ t, headX: 0.2 }); OVER.grade = 'warm'; near(mom, -2.2, 0.2, 0.9, k, 42); },
  nico_cry(t, d, k) { inWard('night'); nico.place(3.8, 0, 4.2, -Math.PI / 2 + 0.5); nico.expr = 'cry'; nico.pose({ t }); OVER.grade = 'warm'; near(nico, -2.0, 0.2, 1.4, k, 42); },
  bed_three(t, d, k) { inWard('night'); inBed(sleeper, bed3, t); OVER.tear = sleeper; OVER.grade = 'warm'; cam([-3.4, 3.2, 0.4], [-3.6, 3.0, 0.0], [-5.6, 1.6, -4.4], [-5.6, 1.6, -4.4], ease(k), 42); },
  end_hug(t, d, k) {
    inWard('night'); player.place(1.4, 0, 1.6, Math.PI / 2); player.expr = 'happy'; player.pose({ t, armR: [-1.5, 0, -0.5], armL: [-1.5, 0, 0.5] }); mark(player, t);
    mom.place(2.3, 0, 1.6, -Math.PI / 2); mom.expr = 'happy'; mom.pose({ t, armR: [-1.5, 0, -0.5], armL: [-1.5, 0, 0.5] });
    nico.place(4.4, 0, 0.2, -Math.PI / 2 + 0.6); nico.expr = 'grin'; nico.pose({ t, jump: t * 6 }); OVER.grade = 'warm';
    cam([-0.6, 2.8, 7.0], [-0.2, 3.0, 7.8], [2.4, 2.0, 1.4], [2.4, 2.0, 1.4], ease(k), 48);
  },
  follow_card(t, d, k) { inWard('night'); nico.place(3.4, 0, 4.0, -Math.PI / 2 - 0.4); nico.expr = 'grin'; nico.pose({ t, armR: [-2.7 + Math.sin(t * 7) * 0.25, 0, 0.5] }); OVER.follow = k; OVER.grade = 'warm'; near(nico, -2.4, 0.2, 0.9, k, 44); },
};

// ---------- overlay ----------
function overlay(ctx, time, shot, t, d) {
  FX.pre(ctx, time, t, d, OVER.grade);
  hud(ctx, time, {});
  if (OVER.dizzy) FX.dizzy(ctx, OVER.dizzy, time);
  if (OVER.tear) FX.tear(ctx, OVER.tear, time);
  if (OVER.patient) pill(ctx, `PATIENT #${OVER.patient}`, W / 2, H * 0.27, 60, '#ffffff', 'rgba(229,56,59,0.92)');
  if (OVER.bubble) FX.bubble(ctx, OVER.bubble[0], OVER.bubble[1], OVER.bubble[2]);
  if (OVER.labels != null) { const k = OVER.labels; [['TURKEY', 300, 640, 0.1], ['MASHED POTATOES', 700, 760, 0.35], ['PUMPKIN PIE', 640, 900, 0.6]].forEach(([s, x, y, at]) => { if (k > at) pill(ctx, s, x, y, 46, '#ffffff', 'rgba(255,138,61,0.92)'); }); }
  FX.pops(ctx, time);
  if (OVER.follow != null) FX.follow(ctx, OVER.follow, 'FOLLOW FOR PART 6');
  for (const key of Object.keys(OVER)) delete OVER[key];
}

E.run({ timings: T, shots: S, overlay });
