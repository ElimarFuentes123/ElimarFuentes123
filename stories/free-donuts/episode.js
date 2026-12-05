// RULE TOWN: "In this town, any hungry kid gets free donuts." (US audience, real-life story)
import * as E from '../engine/engine.js';
const { THREE, cam, ease, clamp01, lerp, show, makeChar, handPos, headPos, face, effects, sparkles, box, cyl, mat, canvasTex, signTex } = E;

const T = await (await fetch('build/timings.json')).json();

// ---------- cast ----------
const kid = makeChar({ shirt: '#ff7a1c', pants: '#2b4a86', hairType: 'kid', hair: '#2e1d12', hood: true });
const sal = makeChar({ shirt: '#ffffff', pants: '#5d4037', shoes: '#333', hairType: 'grandpa', hair: '#9e9e9e', mustache: '#5d5d5d', vest: '#f48fb1', stripe: '#f48fb1' });
const mom = makeChar({ shirt: '#4db6ac', pants: '#4db6ac', hairType: 'mom', hair: '#2e1d12' });
const dad = makeChar({ shirt: '#c9a227', pants: '#c9a227', shoes: '#222', hairType: 'dad', hair: '#2e1d12', stripe: '#e0e0e0' });
const girl = makeChar({ shirt: '#f48fb1', pants: '#7e57c2', hairType: 'bob', hair: '#6b3a1e' }); girl.root.scale.setScalar(0.72);
const kids = E.makeExtras(9, 64);
const footballers = [0, 1].map(() => makeChar({ shirt: '#c62828', pants: '#f5f5f5', hairType: 'cap', cap: '#c62828', logo: canvasTex(128, 128, (g) => { g.fillStyle = '#c62828'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.font = '800 80px Cap'; g.textAlign = 'center'; g.fillText('22', 64, 92); }) }));
// firefighter helmet on dad (red, number 51)
function helmet(parent, y = 0.39) {
  const h = new THREE.Group(); h.position.y = y; parent.add(h);
  const red = mat('#c62828', { roughness: 0.4 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), red); dome.position.y = 0.3; dome.castShadow = true; h.add(dome);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 24), red); brim.position.set(0, 0.3, -0.08); brim.scale.z = 1.25; h.add(brim);
  const shield = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.34), mat('#fff', { map: signTex('51', { w: 256, h: 220, bg: '#f2c94c', fg: '#111', font: '800 150px Cap' }) })); shield.position.set(0, 0.6, 0.46); h.add(shield);
  return h;
}
helmet(dad.headP);

// ---------- props ----------
const ICING = ['#f48fb1', '#6d4c41', '#fff59d', '#80deea', '#ffffff', '#ce93d8'];
function donut(parent, x, y, z, i = 0, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const d = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.065, 10, 18), mat('#d8a05a')); d.rotation.x = Math.PI / 2; g.add(d);
  const ic = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.062, 10, 18), mat(ICING[i % ICING.length])); ic.rotation.x = Math.PI / 2; ic.position.y = 0.025; ic.scale.z = 0.6; g.add(ic);
  return g;
}
const plate = E.prop(new THREE.Group()); E.scene.add(plate); cyl(0.36, 0.3, 0.05, mat('#ffffff'), 0, 0, 0, plate, 24); donut(plate, -0.12, 0.07, 0, 0); donut(plate, 0.14, 0.07, 0.06, 1); donut(plate, 0.02, 0.17, -0.02, 2);
const boxProp = E.prop(new THREE.Group()); E.scene.add(boxProp);
{ box(1.0, 0.28, 0.75, mat('#ffffff'), 0, 0.14, 0, boxProp); for (let i = 0; i < 6; i++) donut(boxProp, -0.33 + (i % 3) * 0.33, 0.3, -0.17 + Math.floor(i / 3) * 0.34, i, 0.85);
  const lid = new THREE.Group(); lid.position.set(0, 0.28, -0.375); boxProp.add(lid); box(1.0, 0.04, 0.75, mat('#ffffff'), 0, 0, 0.375, lid); boxProp.userData.lid = lid;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.18), mat('#fff', { map: signTex("SAL'S", { w: 400, h: 120, bg: '#ffffff', fg: '#ec407a', font: '800 90px Cap' }) })); tag.rotation.x = -Math.PI / 2; tag.position.set(0, 0.02, 0.375); lid.add(tag); }
const glass = E.prop(new THREE.Group()); E.scene.add(glass); cyl(0.12, 0.1, 0.32, new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.16, 0, glass, 16); cyl(0.105, 0.095, 0.2, new THREE.MeshStandardMaterial({ color: '#b3e5fc', transparent: true, opacity: 0.55 }), 0, 0.11, 0, glass, 16);
const smoke = E.prop(new THREE.Group()); E.scene.add(smoke); const puffs = Array.from({ length: 16 }, (_, i) => E.sphere(0.6 + (i % 4) * 0.25, new THREE.MeshStandardMaterial({ color: '#6d6d6d', transparent: true, opacity: 0.55 }), 0, 0, 0, smoke, 10));
function setSmoke(t, base) { puffs.forEach((p, i) => { const ph = (t * 0.25 + i / 16) % 1; p.position.set(base.x + Math.sin(i * 2.1 + t) * 0.8, base.y + ph * 7, base.z + Math.cos(i * 1.7) * 0.8); p.scale.setScalar(0.6 + ph * 1.4); p.material.opacity = 0.55 * (1 - ph); }); smoke.visible = true; }
const truck = E.prop(new THREE.Group()); E.scene.add(truck); { box(2.6, 2.2, 8, mat('#c62828'), 0, 1.6, 0, truck); box(2.4, 1.2, 2.2, mat('#c62828'), 0, 2.9, 2.6, truck); box(2.42, 0.6, 2.0, mat('#cfe9ff', { emissive: '#bfe3ff', emissiveIntensity: 0.3 }), 0, 3.1, 2.7, truck, false); box(0.3, 0.3, 6, mat('#cfd8dc', { metalness: 0.7 }), 0, 3.0, -1.2, truck); for (const [x, z] of [[-1.2, 2.6], [1.2, 2.6], [-1.2, -2.6], [1.2, -2.6]]) { const w = cyl(0.55, 0.55, 0.4, mat('#1d1d22'), x, 0.55, z, truck, 16); w.rotation.z = Math.PI / 2; } const n = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), mat('#fff', { map: signTex('ENGINE 51', { w: 512, h: 180, bg: '#c62828', fg: '#ffffff', font: '800 100px Cap' }) })); n.position.set(1.31, 1.7, 0); n.rotation.y = Math.PI / 2; truck.add(n); for (const x of [-0.8, 0.8]) box(0.35, 0.2, 0.2, mat('#ff1744', { emissive: '#ff1744', emissiveIntensity: 2 }), x, 3.6, 2.6, truck, false); }

// ---------- sets ----------
// Main street with Sal's storefront (front faces +z at z=0)
const street = new THREE.Group();
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat('#6cbf4f')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; street.add(ground);
  box(400, 0.18, 5, mat('#dcd8d0'), 0, 0.09, 2.6, street, false); box(400, 0.05, 9, mat('#4a5266'), 0, 0.025, 9.6, street, false);
  for (let x = -80; x < 80; x += 7) box(3, 0.06, 0.22, mat('#f7f1d4'), x, 0.03, 9.6, street, false);
  box(11, 6.5, 8, mat('#fde2ec'), 0, 3.25, -4, street); box(11.4, 0.5, 8.4, mat('#ec407a'), 0, 6.6, -4, street);
  const stripes = canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ec407a'; g.fillRect(i * 32, 0, 32, 64); } });
  const aw = box(9, 0.12, 1.8, mat('#fff', { map: stripes }), 0, 3.9, 0.85, street); aw.rotation.x = 0.35;
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), mat('#fff', { map: signTex("SAL'S DONUTS 🍩", { w: 1200, h: 200, bg: '#ffffff', fg: '#ec407a', font: '800 120px Cap, "Noto Color Emoji"' }), emissive: '#fff', emissiveIntensity: 0.2 })); sg.position.set(0, 5.3, 0.02); street.add(sg);
  box(4.4, 2.6, 0.2, mat('#fff'), -2.2, 1.9, 0.02, street, false); box(4.0, 2.2, 0.22, mat('#ffe9c4', { emissive: '#ffd9a0', emissiveIntensity: 0.9 }), -2.2, 1.9, 0.04, street, false);
  for (let i = 0; i < 8; i++) donut(street, -3.6 + i * 0.4, 1.25, 0.25, i, 1.2);
  const ft = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.6), new THREE.MeshBasicMaterial({ map: signTex('Hungry? Just say so. ❤', { w: 900, h: 150, bg: '#fff8e1', fg: '#c62828', font: '800 70px Cap, "Noto Color Emoji"' }) })); ft.position.set(-2.2, 2.85, 0.16); street.add(ft);
  box(1.8, 3.0, 0.2, mat('#ec407a'), 2.8, 1.5, 0.02, street);
  const shops = [['#90caf9', 'PHARMACY'], ['#a5d6a7', 'HARDWARE'], ['#ffcc80', 'DINER']];
  shops.forEach(([c, n], i) => { const x = [-12, 12, 24][i]; box(11, 7, 8, mat(c), x, 3.5, -4, street); const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 1), mat('#fff', { map: signTex(n, { w: 900, h: 150, bg: '#37474f', fg: '#ffffff', font: '800 100px Cap' }) })); s.position.set(x, 5.6, 0.02); street.add(s); box(4, 2.4, 0.2, E.glassMat, x - 1.5, 1.9, 0.03, street, false); });
  for (const x of [-7, 7]) E.lamp(street, x, 4.8);
  E.roundTree(street, -18, 3, 1.1); E.bench(street, 6.5, 0.18, 3.6, Math.PI);
}
E.addSet('street', street);
// Shop interior
const shop = new THREE.Group(); shop.userData.indoor = true; shop.userData.setNight = () => {};
{
  const chk = canvasTex(128, 128, (g) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#fafafa' : '#212121'; g.fillRect(x * 64, y * 64, 64, 64); } }, [14, 14]);
  box(20, 0.2, 20, mat('#fff', { map: chk, roughness: 0.4 }), 0, -0.1, 0, shop, false);
  const wm = mat('#fff', { map: E.wallTex('#fde2ec', '#f8d4e2') });
  box(20, 8, 0.3, wm, 0, 4, -7, shop, false); box(0.3, 8, 20, wm, -10, 4, 0, shop, false); box(0.3, 8, 20, wm, 10, 4, 0, shop, false);
  box(9, 1.3, 1.2, mat('#ec407a'), 0, 0.65, -3.6, shop); box(9.2, 0.1, 1.3, mat('#fafafa'), 0, 1.35, -3.6, shop);
  box(5, 1.1, 1.0, new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.35, roughness: 0.05 }), -1.6, 1.95, -3.6, shop, false);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) donut(shop, -3.8 + i * 0.48, 1.5 + r * 0.45, -3.6, i + r * 3, 1.0);
  box(0.9, 0.7, 0.7, mat('#455a64'), 3.3, 1.7, -3.6, shop);
  const menu = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.8), mat('#fff', { map: canvasTex(900, 270, (g) => { g.fillStyle = '#3e2723'; g.fillRect(0, 0, 900, 270); g.fillStyle = '#fff59d'; g.font = '800 58px Cap'; g.fillText('GLAZED  $1.25', 40, 80); g.fillText('SPRINKLE  $1.50', 40, 160); g.fillText('COFFEE  $2.00', 40, 240); g.fillStyle = '#f48fb1'; g.fillText('KIDS: ASK SAL ❤', 520, 160); }), emissive: '#fff', emissiveIntensity: 0.2 })); menu.position.set(-2, 5.4, -6.83); shop.add(menu);
  // the helmet on the wall
  const hb = new THREE.Group(); hb.position.set(3.4, 3.2, -6.4); shop.add(hb); shop.userData.helmet = hb; box(1.6, 1.4, 0.1, mat('#5d4037'), 0, 0.1, -0.35, hb); helmet(hb, -0.3);
  for (const z of [-0.5, 3.0]) { box(1.4, 1.2, 2.2, mat('#c62828'), 8.6, 0.6, z, shop); box(0.3, 2.2, 2.2, mat('#c62828'), 9.4, 1.1, z, shop); box(1.6, 0.1, 1.4, mat('#fafafa'), 7.4, 1.4, z, shop); }
  for (let i = 0; i < 4; i++) { cyl(0.35, 0.35, 0.1, mat('#ec407a'), -3 + i * 2, 1.0, -2.6, shop, 16); cyl(0.06, 0.06, 1.0, mat('#bdbdbd'), -3 + i * 2, 0.5, -2.6, shop, 8); }
  for (const [x, z] of [[-5, -2], [5, -2], [0, 4]]) { const l = new THREE.PointLight('#fff1e0', 1.7, 18, 0); l.position.set(x, 7, z); shop.add(l); }
  const sp = new THREE.SpotLight('#fff3e0', 1.4, 40, 0.9, 0.6, 0); sp.position.set(0, 9, 6); sp.target.position.set(0, 0, -3); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); shop.add(sp, sp.target);
}
E.addSet('shop', shop);
const home = E.buildRoom('home', { kind: 'living', wallA: '#cfd8dc', wallB: '#c5d0d5', curtain: '#90a4ae', sofa: '#78909c', windowX: -4, lampX: 5 });
{ box(2.6, 0.12, 1.6, mat('#bcaaa4'), 3.5, 1.35, 2.2, home); for (const x of [2.5, 4.5]) box(0.12, 1.35, 0.12, mat('#6d4c41'), x, 0.67, 2.2, home); }
const room = E.buildRoom('room', { kind: 'bedroom', wallA: '#d7e3ef', wallB: '#cbd9e7', curtain: '#90a4ae', blanket: '#1e88e5', windowX: -3.5 });
const photo = new THREE.Group(); photo.position.set(2.6, 3.7, -6.78); photo.rotation.y = 0; room.add(photo);
{ box(0.9, 1.1, 0.06, mat('#3e2723'), 0, 0, 0, photo); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.95), mat('#fff', { map: canvasTex(380, 475, (g) => { g.fillStyle = '#90caf9'; g.fillRect(0, 0, 380, 475); g.fillStyle = '#c62828'; g.fillRect(0, 300, 380, 175); g.fillStyle = '#fff'; g.font = '800 40px Cap'; g.fillText('ENGINE 51', 90, 400); g.fillStyle = '#c9a227'; g.fillRect(120, 200, 140, 120); g.fillStyle = '#f6c945'; g.beginPath(); g.roundRect(140, 110, 100, 92, 16); g.fill(); g.fillStyle = '#c62828'; g.beginPath(); g.ellipse(190, 110, 80, 26, 0, 0, 7); g.fill(); g.fillRect(150, 70, 80, 42); g.fillStyle = '#1b1410'; g.beginPath(); g.arc(170, 150, 7, 0, 7); g.fill(); g.beginPath(); g.arc(210, 150, 7, 0, 7); g.fill(); g.beginPath(); g.arc(190, 170, 16, 0, Math.PI); g.fill(); g.fillStyle = 'rgba(255,220,160,0.18)'; g.fillRect(0, 0, 380, 475); g.strokeStyle = '#fafafa'; g.lineWidth = 18; g.strokeRect(0, 0, 380, 475); }), emissive: '#fff', emissiveIntensity: 0.3 })); p.position.z = 0.035; p.material.emissiveIntensity = 0.06; photo.add(p); }
box(1.4, 1.3, 0.9, mat('#6d4c41'), 4.2, 0.65, -5.7, room);
const town = E.buildTown('town', { seed: 4, winter: true });
const snow = E.prop(E.snow(1400));
// burning house overlay for the flashback (left house i=1, z=13)
const fireGlow = E.prop(new THREE.Group()); E.scene.add(fireGlow);
for (const [y, z] of [[4.3, 11], [4.3, 15], [1.8, 11]]) box(0.2, 1.5, 1.3, mat('#ff6d00', { emissive: '#ff6d00', emissiveIntensity: 3 }), -10.85, y, z, fireGlow, false);
const firelight = new THREE.PointLight('#ff7a1a', 4, 18, 0); firelight.position.set(-8, 3, 13); fireGlow.add(firelight);

// ---------- helpers ----------
function salBehind(t, expr = 'smile', x = 0.5) { sal.place(x, 0, -4.9, 0); sal.expr = expr; sal.pose({ t, armL: [-0.9, 0, 0.2], armR: [-0.9, 0, -0.2] }); }
function snowy() { snow.visible = true; }
const S = {
  shop_ext(t, d, k) { show('street', 'day'); kids.slice(0, 3).forEach((c, i) => { c.place(lerp(-8, 2.4, k) - i * 1.4, 0.18, 2.6 + (i % 2) * 0.6, Math.PI / 2); c.expr = 'happy'; c.pose({ walk: t * 7 + i, amp: 0.5, t }); }); cam([4, 3.2, 16], [2.5, 3.0, 12], [0, 3.0, 0], [0, 3.0, 0], ease(k), 52); },
  counter_wide(t, d, k) { show('shop', 'day'); salBehind(t, 'happy'); sal.pose({ t, armR: [-1.4, 0, -0.2] }); kids.slice(0, 3).forEach((c, i) => { c.place(-2 + i * 1.6, 0, -1.6, Math.PI); c.expr = 'happy'; c.pose({ t, jump: i === 1 ? t * 6 : 0 }); }); cam([5.5, 4.2, 6.5], [4.5, 3.8, 5.0], [0, 2.0, -3.5], [0, 2.0, -3.8], ease(k), 52); },
  football_kids(t, d, k) { show('shop', 'day'); salBehind(t, 'happy'); footballers.forEach((c, i) => { c.place(-1.5 + i * 1.6, 0, -2.1, Math.PI); c.expr = 'happy'; c.pose({ t, armR: [-1.3, 0, 0] }); }); cam([0.2, 2.4, 2.8], [0.2, 2.3, 2.2], [0, 2.0, -3], [0, 2.0, -3], ease(k), 50); },
  bus_kid(t, d, k) { show('street', 'day'); kids[3].place(lerp(8, 3.2, k), 0.18, 3, -Math.PI / 2); kids[3].expr = 'worried'; kids[3].pose({ walk: t * 12, amp: 0.8, t, lean: 0.12 }); cam([6, 2.0, 9], [5, 2.0, 8.5], [4, 1.6, 2], [3, 1.6, 2], ease(k), 50); },
  mayor_son(t, d, k) { show('shop', 'day'); salBehind(t, 'grin'); kids[4].place(0.4, 0, -2.0, Math.PI); kids[4].expr = 'smirk'; kids[4].pose({ t, armR: [-1.2, 0, 0] }); const h = headPos(kids[4]); cam([h.x + 1.3, h.y + 0.1, h.z - 2.3], [h.x + 1.1, h.y + 0.1, h.z - 1.9], [h.x, h.y - 0.2, h.z], [h.x, h.y - 0.2, h.z], ease(k), 48); },
  kid_window(t, d, k) { show('street', 'day'); kid.place(-2.2, 0.18, 2.0, Math.PI); kid.expr = 'sad'; kid.pose({ t, headX: 0.1 }); const h = headPos(kid); cam([h.x + 1.8, h.y + 0.7, h.z + 3.2], [h.x + 1.5, h.y + 0.6, h.z + 2.7], [h.x - 0.6, h.y - 0.5, h.z - 2], [h.x - 0.6, h.y - 0.5, h.z - 2], ease(k), 50); },
  mom_leaves(t, d, k) { show('home', 'night'); mom.place(lerp(2, 6, ease(k)), 0, lerp(-1, 1.5, ease(k)), 1.2); mom.expr = 'sad'; mom.pose({ walk: t * 6, amp: 0.4, t }); kid.place(3.0, 0.05, 3.3, Math.PI); kid.expr = 'sad'; kid.pose({ sit: true, t, headY: 0.4 }); cam([-1.5, 2.8, 6], [-1, 2.6, 5], [3, 1.6, 0.8], [4, 1.6, 0.8], ease(k), 52); },
  water_glass(t, d, k) { show('home', 'day'); kid.place(3.5, 0.05, 3.4, Math.PI); kid.expr = 'sad'; kid.pose({ sit: true, t, headX: 0.35 }); glass.position.set(3.4, 1.41, 2.3); glass.visible = true; cam([2.4, 2.1, 0.2], [2.7, 2.0, 0.6], [3.4, 1.6, 2.6], [3.4, 1.6, 2.6], ease(k), 46); },
  walk_past(t, d, k) { show('street', 'day'); const x = lerp(-9, 5, k); kid.place(x, 0.18, 3.0, Math.PI / 2); kid.expr = 'determined'; kid.pose({ walk: t * 7, amp: 0.5, t, headY: Math.abs(x + 2.2) < 2.5 ? 0.9 : 0 }); cam([x - 1, 2.2, 9], [x - 1, 2.2, 9], [x, 1.8, 1], [x, 1.8, 1], 0, 50); },
  kid_notice(t, d, k) { show('street', 'day'); kid.place(-5.5, 0.18, 3.4, Math.PI / 2 + 0.5); kid.expr = 'worried'; kid.pose({ t, headY: 0.4 }); const h = headPos(kid), ry = kid.root.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry); cam([h.x + fx * 2.4 + 0.3, h.y + 0.1, h.z + fz * 2.4], [h.x + fx * 2.0 + 0.25, h.y + 0.1, h.z + fz * 2.0], h.toArray(), h.toArray(), ease(k), 46); },
  porch_box(t, d, k) { show('town', 'day'); boxProp.position.set(-10.0, 0.05, 3.2); boxProp.rotation.set(0, 0.3, 0); boxProp.userData.lid.rotation.x = 0; boxProp.visible = true; cam([-6.5, 2.0, 6.0], [-7.2, 1.8, 5.2], [-10, 0.6, 3.2], [-10, 0.5, 3.2], ease(k), 46); },
  box_open(t, d, k) { show('town', 'day'); boxProp.position.set(-10.0, 0.05, 3.2); boxProp.rotation.set(0, 0.3, 0); boxProp.userData.lid.rotation.x = -1.9 * ease(clamp01(k * 2)); boxProp.visible = true; const p = boxProp.position; cam([p.x + 0.6, 1.9, p.z + 1.4], [p.x + 0.4, 1.7, p.z + 1.1], [p.x, 0.3, p.z], [p.x, 0.3, p.z], ease(k), 44); },
  sal_looks_away(t, d, k) { show('street', 'day'); sal.place(2.6, 0.18, 1.6, Math.PI - 0.2 + ease(k) * 1.6); sal.expr = k > 0.4 ? 'sad' : 'smile'; sal.pose({ t, armR: [-0.4, 0, 0] }); kid.place(lerp(-3, 0, k), 0.18, 3.4, Math.PI / 2); kid.expr = 'worried'; kid.pose({ walk: t * 6, amp: 0.4, t, headY: 0.6 }); cam([0, 2.4, 9.0], [0.5, 2.4, 8.2], [1.6, 1.9, 2.2], [1.8, 1.9, 2.2], ease(k), 50); },
  helmet_wide(t, d, k) { show('shop', 'day'); salBehind(t, 'smile', -1); const hb = shop.userData.helmet.position; cam([1.6, 3.2, -0.2], [2.6, 3.25, -2.6], [hb.x, hb.y, hb.z], [hb.x, hb.y, hb.z], ease(k), 50); },
  helmet_close(t, d, k) { show('shop', 'day'); const hb = shop.userData.helmet.position; cam([hb.x - 0.4, hb.y + 0.1, hb.z + 2.6], [hb.x - 0.3, hb.y + 0.05, hb.z + 1.9], [hb.x, hb.y - 0.05, hb.z], [hb.x, hb.y - 0.05, hb.z], ease(k), 42); },
  dad_photo(t, d, k) { show('room', 'day'); const p = photo.getWorldPosition(new THREE.Vector3()); const n = new THREE.Vector3(0, 0, 1).applyQuaternion(photo.getWorldQuaternion(new THREE.Quaternion())); cam(p.clone().addScaledVector(n, 1.9).toArray(), p.clone().addScaledVector(n, 1.4).toArray(), p.toArray(), p.toArray(), ease(k), 42); },
  kid_sad(t, d, k) { show('room', 'day'); kid.place(2.4, 0.06, -3.2, -0.6); kid.expr = 'cry'; kid.pose({ sit: true, t, headX: 0.35 }); kid.root.position.y = 0.3; const h = headPos(kid); cam([h.x - 1.4, h.y, h.z + 2.0], [h.x - 1.1, h.y, h.z + 1.6], h.toArray(), h.toArray(), ease(k), 46); },
  kid_enters(t, d, k) { show('town', 'day'); snowy(); show('street', 'day'); snow.visible = true; kid.place(lerp(-1, 2.8, ease(k)), 0.18, lerp(4.5, 1.2, ease(k)), Math.PI - 0.6); kid.expr = 'determined'; kid.pose({ walk: t * 6, amp: 0.4, t, armL: [-0.3, 0, 0.6], armR: [-0.3, 0, -0.6] }); cam([-2, 2.4, 10], [-1.2, 2.4, 9], [1.8, 1.9, 1.5], [2.6, 1.9, 1.0], ease(k), 50); },
  sal_plate(t, d, k) { show('shop', 'day'); salBehind(t, 'smile'); sal.pose({ t, armR: [-1.35, 0, -0.15], armL: [-0.9, 0, 0.2] }); const p = handPos(sal, 1); plate.position.set(lerp(p.x, 0.6, ease(k)), 1.43, lerp(-4.2, -3.4, ease(k))); plate.visible = true; kid.place(0.6, 0, -1.6, Math.PI); kid.expr = 'shock'; kid.pose({ t }); cam([2.8, 2.6, -1.0], [2.4, 2.4, -1.5], [0.6, 1.6, -3.4], [0.6, 1.6, -3.4], ease(k), 48); },
  sal_talk(t, d, k) { show('shop', 'day'); salBehind(t); sal.say(t, 'talk', 'smile'); plate.position.set(0.6, 1.43, -3.4); plate.visible = true; const h = headPos(sal); cam([h.x + 0.5, h.y - 0.1, h.z + 3.6], [h.x + 0.4, h.y - 0.05, h.z + 3.1], h.toArray(), h.toArray(), ease(k), 46); },
  fire_flashback(t, d, k) { show('town', 'night'); fireGlow.visible = true; setSmoke(t, new THREE.Vector3(-13, 8, 13)); truck.position.set(-2.6, 0, 18); truck.rotation.y = 0; truck.visible = true; dad.place(lerp(-10.2, -6.8, ease(k)), 0, 13.5, Math.PI / 2); dad.expr = 'determined'; dad.pose({ walk: t * 6, amp: 0.35, t, armL: [-1.25, 0, 0.35], armR: [-1.25, 0, -0.35] }); const a = handPos(dad, 0).add(handPos(dad, 1)).multiplyScalar(0.5); girl.place(a.x + 0.2, a.y - 0.55, a.z, Math.PI / 2, 0, -1.2); girl.expr = 'sleep'; girl.pose({ t }); cam([-1.5, 2.6, 19], [-2.5, 2.4, 17.5], [-8, 2.2, 13.5], [-7, 2.2, 13.5], ease(k), 52); },
  sal_close(t, d, k) { show('shop', 'day'); salBehind(t, 'cry'); const h = headPos(sal); cam([h.x - 0.4, h.y - 0.15, h.z + 2.4], [h.x - 0.3, h.y - 0.1, h.z + 2.0], h.toArray(), h.toArray(), ease(k), 44); },
  kid_tears(t, d, k) { show('shop', 'day'); kid.place(0.6, 0, -1.6, Math.PI); kid.expr = k > 0.5 ? 'smile' : 'cry'; kid.pose({ t }); const h = headPos(kid); cam([h.x - 0.4, h.y - 0.1, h.z - 2.4], [h.x - 0.3, h.y - 0.05, h.z - 2.0], h.toArray(), h.toArray(), ease(k), 44); },
  shop_full(t, d, k) { show('shop', 'day'); salBehind(t, 'happy'); sal.pose({ t, armR: [-2.6, 0, -0.3] }); kids.forEach((c, i) => { c.place(-4 + (i % 5) * 2.0, 0, -1.5 + Math.floor(i / 5) * 2.4, Math.PI + (i % 3 - 1) * 0.3); c.expr = 'happy'; c.pose({ t, armR: [-1.2 + Math.sin(t * 4 + i) * 0.2, 0, 0] }); }); kid.place(0.6, 0, -2.2, Math.PI); kid.expr = 'happy'; kid.pose({ t }); plate.position.set(0.6, 1.43, -3.4); plate.visible = true; cam([6.5, 4.6, 7.5], [5.5, 4.2, 6.0], [0, 1.8, -2], [0, 1.8, -2.2], ease(k), 54); },
  end_pull(t, d, k) { show('street', 'golden'); kids.slice(0, 5).forEach((c, i) => { c.place(-6 + i * 2.4 + k * 2, 0.18, 2.8 + (i % 2) * 0.6, Math.PI / 2); c.expr = 'happy'; c.pose({ walk: t * 7 + i, amp: 0.5, t }); }); sal.place(2.8, 0.18, 1.6, 0); sal.expr = 'happy'; sal.pose({ t, armR: [-2.6, 0, -0.3] }); kid.place(1.6, 0.18, 1.8, 0.3); kid.expr = 'happy'; kid.pose({ t }); cam([1.5, 2.4, 9], [-8, 14, 26], [1.5, 2.4, 1], [0, 2, -2], ease(k), 52); },
};
const wrapped = Object.fromEntries(Object.entries(S).map(([n, f]) => [n, (...a) => { f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'lime' });
