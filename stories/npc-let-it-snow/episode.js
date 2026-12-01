// NPC Nico, episode 6: "Let It Snow" (Christmas). Edit style: zoom-burst transitions + sticker pop-ups.
import * as E from '../engine/engine.js';
import { makeNico, NICO_COLORS } from '../npc-world/nico.js';
import { makePlayer, makeMarkers, markOver, buildCity, storefront, palm, hud, txt, pill } from '../npc-world/world.js';
import { makeEditPack, GRADES } from '../npc-world/editpack.js';
const { THREE, cam, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, mat, signTex } = E;

await document.fonts.load('800 80px Cap');
const T = await (await fetch('build/timings.json')).json();
const SCRIPT = await (await fetch('script.json')).json();
const W = E.W, H = E.H;
GRADES.cold = ['rgba(140,200,255,0.2)', 'soft-light']; GRADES.hot = ['rgba(255,140,40,0.22)', 'soft-light'];
const FX = makeEditPack({ T, SCRIPT, transition: 'zoom', popStyle: 'sticker', zoom: 0.07 });

// ---------- cast ----------
const nico = makeNico();
const player = makePlayer();
const mia = makeChar({ shirt: '#ff7ad0', pants: '#5a3a8a', hairType: 'long', hair: '#6b3a1e' }); mia.root.scale.setScalar(0.8);
const santa = makeChar({ shirt: '#e53935', pants: '#f6c945', shoes: '#111111', hairType: 'cap', cap: '#e53935', beard: '#ffffff', stripe: '#ffffff' });
santa.legs.forEach((l) => box(0.54, 0.4, 0.56, mat('#e53935'), 0, -0.18, 0, l));
const mayor = makeChar({ shirt: '#23262e', pants: '#23262e', hairType: 'tophat', tie: '#ff3e9a', mustache: '#2a1a10' });
const sunbathers = E.makeExtras(3, 606);
const marks = makeMarkers(2);
let mi = 0; const mark = (ch, t) => markOver(marks[mi++ % marks.length], ch, t, mi);

// ---------- props ----------
const snow = E.prop(E.snow(2600)); snow.material.size = 0.16;
const phone = E.prop(box(0.26, 0.46, 0.05, mat('#111'))); E.scene.add(phone);
const cup = E.prop(new THREE.Group()); E.scene.add(cup); cyl(0.16, 0.11, 0.3, mat('#ff7ad0'), 0, 0, 0, cup, 12); const iceTop = E.sphere(0.18, mat('#bfe8ff'), 0, 0.2, 0, cup, 12);
const pillows = [0, 1].map(() => { const p = E.prop(box(0.7, 0.22, 0.45, mat('#ffffff'))); E.scene.add(p); return p; });
const blower = E.prop(new THREE.Group()); E.scene.add(blower); box(0.4, 0.5, 0.5, mat('#ff8a3d'), 0, 0, 0, blower); cyl(0.08, 0.1, 1.2, mat('#333'), 0, -0.1, 0.7, blower, 10).rotation.x = Math.PI / 2;
const paper = new THREE.Group(); E.scene.add(paper); E.prop(paper);
const paperBits = []; { const pm = mat('#ffffff', { side: THREE.DoubleSide }); const r = E.rng(9); for (let i = 0; i < 70; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.14), pm); b.userData.s = [r(), r(), r(), r()]; paper.add(b); paperBits.push(b); } }
function blowPaper(t, origin, dir, spread = 1) { paper.visible = true; paper.position.set(0, 0, 0); paperBits.forEach((b) => { const [a, c, e, f] = b.userData.s; const ph = (t * (0.6 + a * 0.6) + c) % 1; b.position.set(origin[0] + dir[0] * ph * 8 + (e - 0.5) * spread * ph * 3, origin[1] + Math.sin(ph * 3) * 1.2 + (f - 0.5) * ph, origin[2] + dir[2] * ph * 8 + (f - 0.5) * spread * ph * 3); b.rotation.set(t * 6 + a * 9, t * 4 + c * 9, 0); }); }
function paperOnGround(cx, cz, spread = 6, y = 0.2) { paper.visible = true; paperBits.forEach((b) => { const [a, c, e] = b.userData.s; b.position.set(cx + (a - 0.5) * spread, y, cz + (c - 0.5) * spread * 1.6); b.rotation.set(-Math.PI / 2, 0, e * 6); }); }

// ---------- city ----------
const city = buildCity('city', { skipLeft: [-14], palmSkip: [[-1, -14], [-1, 8], [1, -4]] });
storefront(city, -1, -14, { wall: '#ffd59e', text: 'SUNSET APTS', bg: '#16C7C1' });
const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(40, 400), mat('#f4f8fc', { roughness: 0.95 })); snowGround.rotation.x = -Math.PI / 2; snowGround.position.y = 0.21; snowGround.receiveShadow = true; city.add(snowGround);
{ box(0.25, 5, 0.25, mat('#333'), 6.8, 2.5, -4, city); box(3.0, 1.5, 0.3, mat('#111'), 6.8, 5.4, -4, city); const s = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.25), new THREE.MeshBasicMaterial({ map: signTex('85°F', { w: 512, h: 240, bg: '#111111', fg: '#ff8a3d', font: '800 170px Cap' }) })); s.position.set(6.8, 5.4, -3.84); city.add(s); }
const xmasPalm = palm(city, -7.3, 8, 1.1, 77);
{ const cols = ['#ff3040', '#3cff8a', '#ffd23b', '#40b8ff', '#ff7ad0']; for (let i = 0; i < 40; i++) { const a = i * 0.9, y = 1 + i * 0.16; E.sphere(0.09, new THREE.MeshBasicMaterial({ color: cols[i % 5] }), Math.cos(a) * 0.38, y, Math.sin(a) * 0.38, xmasPalm, 6); }
  E.sphere(0.45, mat('#ffe066', { emissive: '#ffcc33', emissiveIntensity: 2.5 }), 0.4, 8.3, 0, xmasPalm, 10); }
const iceTruck = new THREE.Group(); iceTruck.position.set(2.4, 0, 6); city.add(iceTruck);
{ box(2.6, 2.6, 5, mat('#ffffff'), 0, 1.7, 0, iceTruck); box(2.62, 0.4, 5.02, mat('#ff7ad0'), 0, 1.0, 0, iceTruck, false); box(0.06, 1.0, 2.0, mat('#222'), 1.31, 2.1, 0, iceTruck, false);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.2, 12), mat('#e8b86a')); cone.position.set(0, 3.6, 0); cone.rotation.x = Math.PI; iceTruck.add(cone); E.sphere(0.55, mat('#ff7ad0'), 0, 4.3, 0, iceTruck, 12);
  for (const [x, z] of [[-1.2, 1.6], [1.2, 1.6], [-1.2, -1.6], [1.2, -1.6]]) { const w = cyl(0.45, 0.45, 0.35, mat('#1d1d22'), x, 0.45, z, iceTruck, 14); w.rotation.z = Math.PI / 2; } }
const pcar = E.car(city, 0, 0, 0, '#e53935'); pcar.children[1].visible = false; pcar.children[2].visible = false;

// ---------- beach ----------
const beach = new THREE.Group();
const sandMat = mat('#f2d9a0');
{ const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat('#2bb5d6', { roughness: 0.15, emissive: '#0b4a66', emissiveIntensity: 0.25 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.05; beach.add(sea);
  box(300, 1, 40, sandMat, 0, -0.5, -10, beach); const r = E.rng(5), cols = ['#ffb3c7', '#9be7e2', '#ffd59e', '#c7b3ff', '#ff9e8a'];
  for (let i = 0; i < 18; i++) { const h = 10 + r() * 30; box(9, h, 9, mat(cols[i % 5]), -90 + i * 11, h / 2, -45 - r() * 15, beach); }
  for (let i = 0; i < 9; i++) palm(beach, -40 + i * 10, -24, 1.0, i + 40); }
E.addSet('beach', beach);
const umbrellas = ['#ff3e9a', '#16C7C1', '#ffd23b'].map((c, i) => { const u = E.prop(E.umbrella(c)); u.scale.setScalar(1.6); return u; });
function flamingo(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; beach.add(g); const pk = mat('#ff7ab8');
  const b = E.sphere(0.5, pk, 0, 1.6, 0, g, 12); b.scale.set(0.8, 0.7, 1.2); const n = cyl(0.07, 0.07, 1.0, pk, 0, 2.2, 0.35, g, 8); n.rotation.x = 0.3;
  E.sphere(0.17, pk, 0, 2.75, 0.52, g, 10); box(0.08, 0.08, 0.22, mat('#222'), 0, 2.7, 0.72, g); for (const s of [-0.12, 0.12]) cyl(0.03, 0.03, 1.2, pk, s, 0.6, 0, g, 6);
  for (const s of [-1, 1]) { const a = box(0.05, 0.35, 0.05, mat('#8a5a2a'), s * 0.12, 3.0, 0.45, g); a.rotation.z = s * 0.4; box(0.05, 0.05, 0.18, mat('#8a5a2a'), s * 0.2, 3.1, 0.45, g); }
  const cap = E.sphere(0.13, mat('#ffffff'), 0, 2.9, 0.5, g, 8); cap.scale.y = 0.5; g.userData.cap = cap; return g;
}
const flamingos = [flamingo(-2, 0, 0), flamingo(0, 0.4, 0), flamingo(2, 0, 0)];
const sleigh = new THREE.Group(); sleigh.position.set(0, 0, -3.2); beach.add(sleigh); box(2.4, 1.0, 2.0, mat('#e53935'), 0, 0.8, 0, sleigh); box(2.5, 0.12, 2.1, mat('#ffd23b'), 0, 1.35, 0, sleigh, false); for (const s of [-1, 1]) box(0.1, 0.1, 2.6, mat('#ffd23b'), s * 1.0, 0.2, 0.2, sleigh);

// ---------- rooftop ----------
const roof = new THREE.Group();
{ box(16, 0.4, 16, mat('#a7a29a'), 0, -0.2, 0, roof); for (const [x, z, w, d] of [[0, -8, 16, 0.4], [0, 8, 16, 0.4], [-8, 0, 0.4, 16], [8, 0, 0.4, 16]]) box(w, 1.0, d, mat('#c9bfae'), x, 0.5, z, roof);
  box(2, 1.6, 2, mat('#7a7a80'), -5, 0.8, -5, roof); const r = E.rng(8), cols = ['#ffb3c7', '#9be7e2', '#ffd59e', '#c7b3ff'];
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, h = 6 + r() * 26; box(8, h, 8, mat(cols[i % 4]), Math.cos(a) * 40, h / 2 - 20, Math.sin(a) * 40, roof); } }
E.addSet('roof', roof);

// ---------- backyard (Nico's house) ----------
const yard = E.buildYard('yard', { wall: '#ffd59e', winX: 2.5 });
const yardGround = yard.children[0];
const pool = new THREE.Group(); pool.position.set(-6, 0, 6); yard.add(pool); box(5.6, 0.2, 4.2, mat('#ffffff'), 0, 0.05, 0, pool); box(5, 0.22, 3.6, mat('#4fc3f7', { emissive: '#2aa7e0', emissiveIntensity: 0.25, roughness: 0.1 }), 0, 0.08, 0, pool, false);
const floatie = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.28, 10, 20), mat('#ff7ad0')); floatie.rotation.x = Math.PI / 2; floatie.position.set(-6, 0.32, 6); yard.add(floatie);
const snowman = new THREE.Group(); snowman.position.set(5.5, 0, 6); yard.add(snowman); E.sphere(0.9, mat('#ffffff'), 0, 0.8, 0, snowman, 14); E.sphere(0.65, mat('#ffffff'), 0, 2.1, 0, snowman, 14); E.sphere(0.45, mat('#ffffff'), 0, 3.1, 0, snowman, 14); box(0.1, 0.1, 0.4, mat('#ff8a3d'), 0, 3.1, 0.5, snowman); cyl(0.4, 0.4, 0.5, mat('#111'), 0, 3.7, 0, snowman, 12);

// ---------- helpers ----------
const OVER = {};
function reset() { mi = 0; snow.visible = false; snowGround.visible = false; pcar.visible = false; sandMat.color.set('#f2d9a0'); yardGround.material.color.set('#4f9a3f'); snowman.visible = false; flamingos.forEach((f) => (f.userData.cap.visible = false)); }
function at(set, light) { show(set, light); reset(); }
function snowing(on = true) { snow.visible = on; }
const near = (ch, dx, dy, dz, k, fov = 42, pull = [0, 0, 0]) => { const h = headPos(ch, 0.4), m = 1.35; cam([h.x + dx * m, h.y + dy, h.z + dz * m], [h.x + (dx + pull[0]) * m, h.y + dy + pull[1], h.z + (dz + pull[2]) * m], [h.x, h.y - 0.14, h.z], [h.x, h.y - 0.1, h.z], ease(k), fov); };
const WIN = yard.userData.window;

// ---------- shots ----------
const S = {
  hook_heat(t, d, k) {
    at('city', 'golden'); nico.place(5.2, 0.18, 2, -Math.PI / 2 + 0.4); nico.expr = 'sad'; nico.pose({ t, armR: [-2.2 + Math.sin(t * 12) * 0.4, 0, 0.8], headX: -0.2 });
    const p = handPos(nico, 0); cup.position.set(p.x, p.y + 0.1, p.z); cup.visible = true; iceTop.scale.setScalar(lerp(1, 0.3, k)); OVER.grade = 'hot'; OVER.heat = true;
    near(nico, -2.4, 0.2, 1.2, k, 46, [0.5, 0, -0.2]);
  },
  thermo(t, d, k) { at('city', 'golden'); OVER.grade = 'hot'; OVER.heat = true; cam([2.0, 4.4, 1.6], [2.4, 4.8, 0.6], [6.8, 5.4, -4], [6.8, 5.4, -4], ease(k), 40); },
  sun_beach(t, d, k) {
    at('beach', 'day'); sunbathers.forEach((c, i) => { c.place(-5 + i * 4, 0.28, 3, 0.3 * i, -Math.PI / 2); c.expr = 'sleep'; c.pose({}); umbrellas[i].position.set(-5 + i * 4 + 1.2, 0, 1.6); umbrellas[i].visible = true; }); OVER.grade = 'hot';
    cam([0, 3.0, 14], [0, 3.6, 11], [0, 1.2, 2], [0, 1.2, 2], ease(k), 52);
  },
  santa_shorts(t, d, k) { at('beach', 'day'); santa.place(0, 0, 4, 0); santa.expr = 'laugh'; santa.pose({ t, jump: t * 5, armR: [-2.6 + Math.sin(t * 8) * 0.3, 0, 0.5] }); OVER.grade = 'hot'; cam([0.6, 1.6, 10.5], [0.4, 1.8, 9.5], [0, 1.8, 4], [0, 1.8, 4], ease(k), 46); },
  flamingos(t, d, k) { at('beach', 'day'); santa.place(0, 0.6, -3.2, 0); santa.expr = 'grin'; santa.pose({ sit: true, t, armR: [-1.6, 0, 0.2], armL: [-1.6, 0, -0.2] }); cam([5.5, 2.6, 7.5], [4.5, 2.6, 6.5], [0, 1.8, -1], [0, 1.8, -1], ease(k), 46); },
  palm_tree_xmas(t, d, k) { at('city', 'sunset'); cam([-2.6, 2.2, 13], [-3.4, 3.2, 12], [-7.3, 4.5, 8], [-7.3, 6.0, 8], ease(k), 48); },
  mia_letter(t, d, k) {
    at('yard', 'sunset'); mia.place(-1.4, 0, 2.0, 0.3); mia.expr = 'smile'; mia.pose({ t, armR: [-1.5, 0, 0.1], armL: [-1.5, 0, -0.1] }); OVER.letter = true;
    nico.place(0.8, 0, 1.4, -0.4); nico.expr = 'smile'; nico.pose({ t }); cam([-0.2, 2.4, 7.5], [-0.4, 2.2, 6.6], [-0.4, 1.8, 1.6], [-0.4, 1.8, 1.6], ease(k), 46);
  },
  mia_snow_wish(t, d, k) { at('yard', 'sunset'); mia.place(-1.4, 0, 2.0, 0.2); mia.expr = 'happy'; mia.pose({ t, armR: [-2.8, 0, 0.3], armL: [-2.8, 0, -0.3] }); near(mia, 0.4, 0.1, 2.0, k, 40, [0, 0, -0.4]); },
  try_icecream(t, d, k) {
    at('city', 'golden'); nico.place(4.6, 0.18, 8.0, 0.4); nico.expr = k > 0.6 ? 'sad' : 'grin'; nico.pose({ t, armR: [-1.4, 0, 0.1] });
    const p = handPos(nico, 1); cup.position.set(p.x, p.y + 0.15, p.z); cup.visible = true; iceTop.scale.setScalar(k > 0.5 ? lerp(1, 0.1, (k - 0.5) * 2) : 1); OVER.grade = 'hot';
    cam([5.8, 2.6, 14.5], [5.6, 2.5, 13.6], [4.2, 1.8, 7.8], [4.3, 1.8, 7.8], ease(k), 50);
  },
  try_pillow(t, d, k) {
    at('roof', 'sunset'); snowing(true); nico.place(-1, 0, 0, Math.PI / 2); nico.expr = 'laugh'; nico.pose({ t, armR: [-2.6 + Math.sin(t * 10) * 0.9, 0, 0] }); mia.place(1.2, 0, 0, -Math.PI / 2); mia.expr = 'happy'; mia.pose({ t, armR: [-2.6 + Math.cos(t * 10) * 0.9, 0, 0], jump: t * 6 });
    [nico, mia].forEach((c, i) => { const p = handPos(c, 1); pillows[i].position.set(p.x, p.y + 0.2, p.z); pillows[i].rotation.z = t * 4; pillows[i].visible = true; });
    cam([0, 2.8, 6.5], [0.6, 2.6, 5.6], [0, 1.6, 0], [0, 1.6, 0], ease(k), 50);
  },
  try_blower(t, d, k) {
    at('city', 'golden'); nico.place(5.2, 0.18, -2, Math.PI); nico.expr = 'determined'; nico.pose({ t, armR: [-1.2, 0, 0], armL: [-1.2, 0, 0] });
    const p = handPos(nico, 1); blower.position.set(p.x - 0.2, p.y, p.z - 0.3); blower.rotation.y = Math.PI; blower.visible = true; blowPaper(t, [5.0, 1.0, -3], [0, 0, -1]);
    cam([3.0, 2.2, -10.5], [3.4, 2.2, -9.8], [5.2, 1.6, -2.5], [5.2, 1.6, -2.5], ease(k), 50);
  },
  mayor_pool(t, d, k) {
    at('yard', 'golden'); mayor.place(-6, 0.15, 6, 0.3); mayor.expr = k > 0.3 ? 'angry' : 'smile'; mayor.pose({ sit: true, t, armR: [-0.6, 0, 0.8], armL: [-0.6, 0, -0.8] });
    if (k < 0.5) blowPaper(t, [3, 3, 2], [-1, 0, 0.5], 1.4); else paperOnGround(-6, 6, 4, 0.22);
    cam([-1.8, 3.2, 12.5], [-2.6, 3.0, 11.5], [-6, 1.0, 6], [-6, 1.2, 6], ease(k), 46);
  },
  mia_window(t, d, k) { at('yard', 'night'); mia.place(WIN[0], WIN[1], WIN[2], 0); mia.expr = 'sad'; mia.pose({ t, armR: [-1.6, 0, 0.1], headX: -0.1 }); OVER.grade = 'night'; cam([WIN[0] + 1.6, WIN[1] + 1.0, WIN[2] + 6.5], [WIN[0] + 1.0, WIN[1] + 1.2, WIN[2] + 5.4], [WIN[0], WIN[1] + 1.6, WIN[2]], [WIN[0], WIN[1] + 1.7, WIN[2]], ease(k), 44); },
  player_arrives(t, d, k) {
    at('city', 'neon'); paperOnGround(-2, -10, 7); const z = lerp(-34, -14, easeOut(k)); pcar.visible = true; pcar.position.set(-2.6, 0, z); pcar.rotation.set(0, 0, 0);
    player.place(-3.05, 0.55, z - 0.3, 0); player.expr = 'blank'; player.pose({ sit: true, t, armR: [-1.3, 0, 0], armL: [-1.3, 0, 0] }); mark(player, t); OVER.grade = 'night';
    cam([1.6, 2.4, -6], [1.2, 2.4, -7], [-2.6, 1.0, -14], [-2.6, 1.0, -14], ease(k), 50);
  },
  player_sees(t, d, k) { at('city', 'neon'); paperOnGround(-2, -10, 7); player.place(-4.6, 0.18, -12.5, Math.PI / 2 - 0.3); player.expr = k > 0.5 ? 'sad' : 'blank'; player.pose({ t, headX: lerp(-0.3, 0.35, ease(k)) }); mark(player, t); OVER.grade = 'night'; near(player, 2.4, 0.3, 1.4, k, 42); },
  phone_type(t, d, k) {
    at('city', 'neon'); player.place(-4.6, 0.18, -12.5, Math.PI / 2 - 0.3); player.expr = 'determined'; player.pose({ t, armR: [-1.9, 0, -0.2], armL: [-1.7, 0, 0.3], headX: 0.25 }); mark(player, t);
    const p = handPos(player, 1); phone.position.set(p.x + 0.1, p.y + 0.25, p.z + 0.1); phone.rotation.y = Math.PI / 2 - 0.3; phone.visible = true; OVER.grade = 'night'; OVER.typing = k;
    near(player, 2.0, 0.3, 1.6, k, 44);
  },
  code_screen(t, d, k) { at('city', 'neon'); OVER.code = k; cam([0, 3, 8], [0, 3, 8], [-4, 2, -12], [-4, 2, -12], 0, 50); },
  snow_city(t, d, k) { at('city', 'neon'); snowing(); snowGround.visible = k > 0.15; OVER.grade = 'cold'; cam([1.0, 3.0, 12], [0.4, 5.0, 6], [0, 2.0, -10], [-2, 2.6, -14], ease(k), 52); },
  snow_beach(t, d, k) { at('beach', 'neon'); snowing(); sandMat.color.set('#f4f8fc'); OVER.grade = 'cold'; cam([0, 3.4, 12], [2, 3.0, 10], [0, 2.0, -20], [0, 2.4, -24], ease(k), 52); },
  snow_flamingo(t, d, k) { at('beach', 'neon'); snowing(); sandMat.color.set('#f4f8fc'); flamingos.forEach((f) => (f.userData.cap.visible = true)); OVER.grade = 'cold'; cam([1.4, 3.0, 5.0], [0.8, 3.0, 4.2], [0, 2.6, 0.2], [0, 2.6, 0.2], ease(k), 42); },
  mia_tongue(t, d, k) { at('yard', 'neon'); snowing(); yardGround.material.color.set('#f4f8fc'); snowman.visible = true; mia.place(0, 0, 3, 0); mia.expr = 'shock'; mia.pose({ t, headX: -0.55, armR: [-2.8, 0, 0.4], armL: [-2.8, 0, -0.4] }); OVER.grade = 'cold'; near(mia, 0.3, -0.3, 2.0, k, 42, [0, 0.2, -0.4]); },
  end_family(t, d, k) {
    at('yard', 'neon'); snowing(); yardGround.material.color.set('#f4f8fc'); snowman.visible = true; OVER.grade = 'cold';
    mia.place(0, 0, 3, 0); mia.expr = 'happy'; mia.pose({ t, jump: t * 6 }); nico.place(-1.4, 0, 3.2, 0.2); nico.expr = 'grin'; nico.pose({ t, armR: [-2.7 + Math.sin(t * 7) * 0.25, 0, 0.5] });
    player.place(1.6, 0, 3.4, -0.3); player.expr = 'smile'; player.pose({ t, armR: [-2.7, 0, 0.4] }); mark(player, t);
    cam([0, 2.6, 11], [0, 3.0, 12.5], [0, 2.0, 3], [0, 2.4, 3], ease(k), 50);
  },
  follow_card(t, d, k) { at('yard', 'neon'); snowing(); yardGround.material.color.set('#f4f8fc'); snowman.visible = true; nico.place(-1.4, 0, 3.2, 0.2); nico.expr = 'grin'; nico.pose({ t, armR: [-2.7 + Math.sin(t * 7) * 0.25, 0, 0.5] }); OVER.follow = k; OVER.grade = 'cold'; near(nico, 0.6, 0.2, 2.6, k, 44); },
};

// ---------- overlay ----------
const CODE = 'LETITSNOW';
function phoneUI(ctx, cx, cy, s, typed, accepted) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.roundRect(-230, -420, 460, 840, 60); ctx.fill(); ctx.fillStyle = '#1a1338'; ctx.beginPath(); ctx.roundRect(-205, -390, 410, 780, 40); ctx.fill();
  txt(ctx, 'ENTER CODE', 0, -300, 46, '#5ff2ff'); ctx.fillStyle = '#2a2050'; ctx.beginPath(); ctx.roundRect(-180, -220, 360, 110, 24); ctx.fill();
  txt(ctx, typed, 0, -164, typed.length > 7 ? 54 : 62, '#ffffff');
  const keys = 'QWERTYUIOPASDFGHJKLZXCVBNM'; for (let i = 0; i < keys.length; i++) { const row = i < 10 ? 0 : i < 19 ? 1 : 2, col = i < 10 ? i : i < 19 ? i - 10 : i - 19, off = row === 0 ? 0 : row === 1 ? 18 : 54;
    const x = -180 + off + col * 36, y = 40 + row * 70; const hit = typed.length && keys[i] === typed[typed.length - 1]; ctx.fillStyle = hit ? '#ff3e9a' : '#3a3070'; ctx.beginPath(); ctx.roundRect(x, y, 32, 56, 8); ctx.fill(); txt(ctx, keys[i], x + 16, y + 29, 22, '#ffffff', 'center', 'rgba(0,0,0,0)'); }
  if (accepted) { ctx.fillStyle = '#3cff8a'; ctx.beginPath(); ctx.roundRect(-180, 280, 360, 80, 30); ctx.fill(); txt(ctx, 'CODE ACCEPTED', 0, 321, 40, '#0a2a14', 'center', 'rgba(0,0,0,0)'); }
  ctx.restore();
}
function overlay(ctx, time, shot, t, d) {
  FX.pre(ctx, time, t, d, OVER.grade);
  if (OVER.heat) { ctx.save(); ctx.globalAlpha = 0.18; const g = ctx.createRadialGradient(W * 0.8, 0, 50, W * 0.8, 0, 1100); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  hud(ctx, time, { clock: shot.name.startsWith('snow') || ['player_arrives', 'player_sees', 'phone_type', 'code_screen', 'mia_window'].includes(shot.name) ? 'DEC 24 · 11:58 PM' : null });
  if (OVER.letter) { ctx.save(); ctx.translate(W / 2, 640); ctx.rotate(-0.05); ctx.fillStyle = '#fffdf2'; ctx.fillRect(-260, -120, 520, 240); ctx.strokeStyle = '#e53935'; ctx.lineWidth = 8; ctx.strokeRect(-260, -120, 520, 240);
    txt(ctx, 'Dear Santa,', -230, -60, 44, '#1f3a8a', 'left', 'rgba(0,0,0,0)'); txt(ctx, 'I want SNOW!!', -230, 10, 52, '#e53935', 'left', 'rgba(0,0,0,0)'); txt(ctx, '- Mia, age 7', -230, 75, 36, '#1f3a8a', 'left', 'rgba(0,0,0,0)'); ctx.restore(); }
  if (OVER.typing != null) phoneUI(ctx, W * 0.7, 820, 0.72, CODE.slice(0, Math.floor(clamp01(OVER.typing * 1.2) * CODE.length)), false);
  if (OVER.code != null) { ctx.fillStyle = 'rgba(8,4,24,0.7)'; ctx.fillRect(0, 0, W, H); const k = OVER.code; phoneUI(ctx, W / 2, H * 0.37, 1.0, k < 0.6 ? CODE.slice(0, Math.floor(k / 0.6 * CODE.length)) : 'LET IT SNOW', k > 0.65); }
  FX.pops(ctx, time);
  if (OVER.follow != null) FX.follow(ctx, OVER.follow, 'FOLLOW FOR PART 7');
  for (const key of Object.keys(OVER)) delete OVER[key];
}

E.run({ timings: T, shots: S, overlay });
