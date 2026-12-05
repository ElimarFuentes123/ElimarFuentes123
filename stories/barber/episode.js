// RULE TOWN: "In this town, every kid gets a free haircut before the first day of school." (US audience, real-life story)
import * as E from '../engine/engine.js';
const { THREE, cam, ease, clamp01, lerp, show, makeChar, handPos, headPos, effects, sparkles, box, cyl, mat, canvasTex, signTex } = E;

const T = await (await fetch('build/timings.json')).json();

// ---------- cast ----------
const ray = makeChar({ shirt: '#f5f5f5', pants: '#37474f', shoes: '#212121', hairType: 'grandpa', hair: '#cfd8dc', mustache: '#b0bec5', vest: '#263238', glasses: true });
const kid = makeChar({ shirt: '#43a047', pants: '#2b4a86', hairType: 'kid', hair: '#3e2723' }); kid.root.scale.setScalar(0.85);
const client = makeChar({ shirt: '#ffffff', pants: '#2b4a86', hairType: 'kid', hair: '#6d4c41' }); client.root.scale.setScalar(0.8);
const mom = makeChar({ shirt: '#ec407a', pants: '#455a64', hairType: 'mom', hair: '#4e342e' });
const youngRay = makeChar({ shirt: '#90a4ae', pants: '#5d4037', hairType: 'kid', hair: '#2e1d12' }); youngRay.root.scale.setScalar(0.75);
const ugly = new THREE.Group(); youngRay.headP.add(ugly); // choppy home haircut
{ const hm = mat('#2e1d12'); [[-0.3, 1.02, 0.2, 0.3], [0.05, 1.08, 0.3, 0.2], [0.32, 0.98, -0.1, 0.25], [-0.1, 1.1, -0.3, 0.35], [0.2, 1.04, 0.36, 0.15]].forEach(([x, y, z, s]) => { const b = box(s, s * 1.2, s, hm, x, y, z, ugly); b.rotation.set(x * 2, y, z * 3); }); }
const youngMom = makeChar({ shirt: '#8d6e63', pants: '#455a64', hairType: 'mom', hair: '#2e1d12' });
const joe = makeChar({ shirt: '#ffffff', pants: '#424242', hairType: 'grandpa', hair: '#eeeeee', tie: '#b71c1c', beard: '#eeeeee' });
const line = E.makeExtras(10, 64); line.forEach((c) => c.root.scale.setScalar(0.72));
const classmates = E.makeExtras(5, 12); classmates.forEach((c) => c.root.scale.setScalar(0.75));
const dads = Array.from({ length: 8 }, (_, i) => makeChar({ shirt: ['#1e88e5', '#6d4c41', '#2e7d32', '#c62828', '#546e7a', '#f9a825', '#5e35b1', '#00897b'][i], pants: ['#34495e', '#3e2723', '#263238'][i % 3], hairType: ['dad', 'cap', 'dad', 'beanie', 'dad', 'cap', 'grandpa', 'dad'][i], hair: ['#2e1d12', '#1c1c1c', '#6b3a1e', '#c9a04a'][i % 4], cap: ['#c62828', '#1565c0', '#2e7d32', '#212121'][i % 4], beard: i % 3 === 0 ? '#2e1d12' : undefined }));

// ---------- props ----------
const clip = E.prop(new THREE.Group()); E.scene.add(clip); box(0.12, 0.34, 0.1, mat('#212121'), 0, 0, 0, clip); box(0.13, 0.06, 0.11, mat('#bdbdbd', { metalness: 0.7, roughness: 0.3 }), 0, 0.2, 0, clip);
const cape = E.prop(new THREE.Group()); E.scene.add(cape); { const c = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 12, 1, true), mat('#1565c0', { side: THREE.DoubleSide })); c.position.y = -0.75; cape.add(c); }
const cutHair = E.prop(new THREE.Group()); E.scene.add(cutHair); for (let i = 0; i < 14; i++) box(0.08, 0.03, 0.03, mat('#5d4037'), Math.sin(i * 2.1) * 0.9, 0.02, Math.cos(i * 1.7) * 0.7, cutHair, false);
const scissors = E.prop(new THREE.Group()); E.scene.add(scissors); for (const s of [-1, 1]) { const b = box(0.05, 0.03, 0.5, mat('#cfd8dc', { metalness: 0.8, roughness: 0.2 }), 0, 0, 0.2, scissors); b.rotation.y = s * 0.25; const r = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 12), mat('#e53935')); r.rotation.x = Math.PI / 2; r.position.set(s * 0.08, 0, -0.1); scissors.add(r); }
const phone = E.prop(new THREE.Group()); E.scene.add(phone); box(0.22, 0.4, 0.04, mat('#212121'), 0, 0, 0, phone); box(0.19, 0.34, 0.01, mat('#90caf9', { emissive: '#64b5f6', emissiveIntensity: 1 }), 0, 0, 0.025, phone, false);
const hold = (p, ch, i = 1, dy = 0, dz = 0.1) => { const h = handPos(ch, i); p.position.set(h.x, h.y + dy, h.z + dz); p.rotation.set(0, ch.root.rotation.y, 0); p.visible = true; };
function chairProp() { const g = new THREE.Group(); cyl(0.4, 0.55, 0.12, mat('#9e9e9e', { metalness: 0.6 }), 0, 0.06, 0, g, 16); cyl(0.12, 0.12, 0.8, mat('#bdbdbd', { metalness: 0.7 }), 0, 0.5, 0, g, 12); box(1.2, 0.3, 1.1, mat('#b71c1c', { roughness: 0.4 }), 0, 1.0, 0, g); box(1.2, 1.3, 0.25, mat('#b71c1c', { roughness: 0.4 }), 0, 1.75, -0.5, g); for (const s of [-1, 1]) box(0.16, 0.12, 1.0, mat('#212121'), s * 0.66, 1.4, 0, g); return g; }

// ---------- sets ----------
const town = E.buildTown('town', { seed: 64 });
// storefront on left house i=0 (front wall x=-11)
const SH = new THREE.Group(); SH.position.set(-10.85, 0, 0); town.add(SH);
box(0.3, 6.2, 8.2, mat('#37474f'), 0, 3.1, 0, SH);
const shopWin = box(0.2, 2.6, 4.2, mat('#fff3d6', { emissive: '#ffd59a', emissiveIntensity: 0.55, roughness: 0.2 }), 0.18, 2.1, -1.4, SH, false);
box(0.22, 3.0, 1.5, mat('#6d4c41'), 0.18, 1.5, 2.4, SH, false);
const plate = (w, h, tex, x, y, z, parent = SH) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat('#fff', { map: tex })); m.position.set(x, y, z); m.rotation.y = Math.PI / 2; parent.add(m); return m; };
plate(6.0, 1.1, signTex("RAY'S BARBERSHOP", { w: 1700, h: 260, bg: '#b71c1c', fg: '#ffffff', font: '800 140px Cap', border: '#ffffff' }), 0.2, 5.0, 0);
{ const aw = canvasTex(256, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#c62828'; g.fillRect(i * 32, 0, 32, 64); } }); const a = box(1.4, 0.12, 7.8, mat('#fff', { map: aw }), 0.8, 3.9, 0, SH); a.rotation.z = -0.35; }
const poleTex = canvasTex(128, 512, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 512); for (let i = -4; i < 12; i++) { g.fillStyle = i % 2 ? '#c62828' : '#1565c0'; g.beginPath(); g.moveTo(0, i * 64); g.lineTo(128, i * 64 - 90); g.lineTo(128, i * 64 - 60); g.lineTo(0, i * 64 + 30); g.fill(); } });
const pole = cyl(0.22, 0.22, 1.8, mat('#fff', { map: poleTex, emissive: '#ffffff', emissiveIntensity: 0.15 }), 0.5, 2.6, -4.3, SH, 20); sphere(0.24, mat('#eeeeee', { metalness: 0.5 }), 0.5, 3.55, -4.3, SH);
function sphere(r, m, x, y, z, p) { return E.sphere(r, m, x, y, z, p); }
const closing = plate(2.6, 0.8, signTex('CLOSING SEPT 1', { w: 1000, h: 300, bg: '#ffffff', fg: '#c62828', font: '800 92px Cap', border: '#c62828' }), 0.32, 1.7, -1.4);
const stillOpen = plate(2.6, 0.8, signTex('STILL OPEN!', { w: 1000, h: 300, bg: '#ffffff', fg: '#2e7d32', font: '800 110px Cap', border: '#2e7d32' }), 0.32, 1.7, -1.4);
const freeSign = plate(1.6, 0.6, signTex('KIDS FREE', { w: 800, h: 300, bg: '#fdd835', fg: '#212121', font: '800 100px Cap' }), 0.32, 1.7, 0.2);

// shop interior
const shop = E.buildRoom('shop', { wallA: '#e0f2f1', wallB: '#d4ebe9', curtain: '#b71c1c', floorTex: E.tileTex, windowX: -5.5 });
const mirror = box(5, 2.6, 0.1, mat('#cfe8f5', { metalness: 0.9, roughness: 0.08 }), 1.5, 3.6, -6.8, shop, false); box(5.3, 2.9, 0.08, mat('#6b4128'), 1.5, 3.6, -6.86, shop, false);
box(6, 1.1, 0.8, mat('#8d6e4f'), 1.5, 0.55, -6.4, shop); box(6.1, 0.08, 0.9, mat('#fafafa'), 1.5, 1.14, -6.4, shop);
const chair = chairProp(); chair.position.set(1.5, 0, -3.6); shop.add(chair);
const chair2 = chairProp(); chair2.position.set(-2.4, 0, -3.6); shop.add(chair2);
box(1.8, 1.4, 1.0, mat('#5d4037'), 6.4, 0.7, -2.0, shop); // counter
const register = box(0.8, 0.5, 0.6, mat('#455a64'), 6.4, 1.65, -2.2, shop); box(0.5, 0.2, 0.02, mat('#1b5e20', { emissive: '#43a047', emissiveIntensity: 0.6 }), 6.4, 1.75, -1.89, shop, false);
const jar = new THREE.Group(); jar.position.set(5.8, 1.4, -1.6); shop.add(jar); cyl(0.28, 0.28, 0.6, mat('#e3f2fd', { transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 0.3, 0, jar, 16);
const bills = new THREE.Group(); jar.add(bills); for (let i = 0; i < 16; i++) { const b = box(0.32, 0.02, 0.16, mat('#81c784'), Math.sin(i * 2.4) * 0.08, 0.04 + i * 0.033, Math.cos(i * 1.9) * 0.06, bills, false); b.rotation.y = i * 0.8; }
const jarLab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), mat('#fff', { map: signTex('FOR RAY', { w: 450, h: 180, bg: '#fff59d', fg: '#212121', font: '800 70px Cap' }) })); jarLab.position.set(0, 0.3, 0.29); jar.add(jarLab);
// old photo on the left wall
const photoTex = canvasTex(300, 380, (g) => { g.fillStyle = '#f3e5c8'; g.fillRect(0, 0, 300, 380); g.fillStyle = '#c9b48a'; g.fillRect(20, 20, 260, 300); g.fillStyle = '#90a4ae'; g.fillRect(85, 210, 130, 110); g.fillStyle = '#e8c547'; g.fillRect(100, 110, 100, 100); g.fillStyle = '#2e1d12'; for (const [x, y, w, h] of [[92, 88, 40, 34], [128, 78, 30, 40], [158, 92, 46, 26], [110, 100, 20, 24], [178, 104, 26, 30]]) g.fillRect(x, y, w, h); g.fillStyle = '#222'; g.fillRect(125, 145, 10, 14); g.fillRect(165, 145, 10, 14); g.fillRect(135, 180, 30, 6); g.fillStyle = '#5d4037'; g.font = '700 30px Cap'; g.textAlign = 'center'; g.fillText('RAY, 1988', 150, 360); });
const photoFrame = new THREE.Group(); photoFrame.position.set(-8.8, 4.0, -2.5); photoFrame.rotation.y = Math.PI / 2; shop.add(photoFrame); box(1.4, 1.7, 0.08, mat('#6b4128'), 0, 0, 0, photoFrame); const ph = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.52), mat('#fff', { map: photoTex })); ph.position.z = 0.05; photoFrame.add(ph);
const handPhoto = E.prop(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), mat('#fff', { map: photoTex, side: THREE.DoubleSide }))); E.scene.add(handPhoto);
const home = E.buildRoom('home', { kind: 'living', wallA: '#f3e5d0', wallB: '#e9d8c0', curtain: '#81c784', sofa: '#8d6e63', windowX: -4, lampX: 5 });
const oldKitchen = E.buildRoom('kitchen', { wallA: '#e6dcc8', wallB: '#ddd1b9', curtain: '#a1887f', windowX: 3 });
box(4, 1.3, 1.2, mat('#a1887f'), 3, 0.65, -6.2, oldKitchen); const kstool = box(0.9, 1.0, 0.9, mat('#8d6e4f'), 0, 0.5, -3, oldKitchen);
const classroom = E.buildRoom('classroom', { kind: 'classroom', wallA: '#fff3e0', wallB: '#ffe8cc', curtain: '#90caf9', boardText: 'Welcome back!', boardText2: 'First day of school', windowX: -5 });

// ---------- helpers ----------
const SEAT = [1.5, 0.45, -3.75];
function seated(ch, t, expr = 'smile') { ch.place(SEAT[0], SEAT[1], SEAT[2], 0); ch.expr = expr; ch.pose({ sit: true, t, armL: [-1.3, 0, 0.1], armR: [-1.3, 0, -0.1] }); const h = headPos(ch); cape.position.set(h.x, h.y - 0.55, h.z); cape.scale.setScalar(ch.root.scale.x); cape.visible = true; }
function cutting(t) { ray.place(0.3, 0, -4.1, 1.1); ray.expr = 'smile'; ray.pose({ t, armR: [-1.45 + Math.sin(t * 10) * 0.12, 0, -0.35], armL: [-1.2, 0, 0.3] }); hold(clip, ray, 1, 0.05, 0.1); }
const SHOPDOOR = [-9.7, 0.18, 0.5];
const S = {
  open_cut(t, d, k) { show('shop', 'day'); seated(client, t, 'happy'); cutting(t); cutHair.position.set(1.5, 0.02, -3.2); cutHair.visible = true; const h = headPos(client); cam([h.x + 2.6, h.y + 0.4, h.z + 3.6], [h.x + 2.0, h.y + 0.3, h.z + 2.9], [h.x - 0.6, h.y + 0.2, h.z - 0.4], [h.x - 0.6, h.y + 0.2, h.z - 0.4], ease(k), 50); },
  storefront(t, d, k) { show('town', 'golden'); freeSign.visible = true; line.slice(0, 6).forEach((c, i) => { c.place(-9.7, 0, 2.2 + i * 1.1, Math.PI); c.expr = 'happy'; c.pose({ t: t + i }); }); cam([-1.0, 3.0, -5.0], [-2.0, 2.8, -3.8], [-10.5, 2.8, 0.8], [-10.5, 3.0, 0.8], ease(k), 52); },
  line_wide(t, d, k) { show('town', 'golden'); freeSign.visible = true; line.forEach((c, i) => { const z = 2.2 + i * 1.1; c.place(i < 7 ? -9.7 : -9.7 + (i - 6) * 0.0, 0, z, Math.PI); c.expr = i % 3 ? 'smile' : 'happy'; c.pose({ t: t + i, headY: Math.sin(t + i) * 0.3 }); }); cam([-3, 9, 22], [-2.5, 6.5, 17], [-9.5, 0.8, 5], [-9.5, 0.8, 4], ease(k), 50); },
  ray_close(t, d, k) { show('shop', 'day'); seated(client, t, 'smile'); cutting(t); const h = headPos(ray); cam([h.x + 1.8, h.y + 0.3, h.z + 2.6], [h.x + 1.5, h.y + 0.25, h.z + 2.2], h.toArray(), h.toArray(), ease(k), 46); },
  mom_talk(t, d, k) { show('home', 'day'); mom.place(-1.2, 0, -1.8, 0.35); mom.say(t, 'talk', 'confused'); mom.pose({ t, armR: [-1.0, 0, -0.5] }); kid.place(1.2, 0, -1.0, -0.6); kid.expr = 'confused'; kid.pose({ t }); cam([0.6, 2.4, 5.5], [0.4, 2.3, 4.5], [0, 1.7, -1.4], [0, 1.7, -1.4], ease(k), 48); },
  empty_register(t, d, k) { show('shop', 'day'); ray.place(6.4, 0, -3.4, 0); ray.expr = 'cry'; ray.pose({ t, armL: [-1.2, 0, 0.2], armR: [-1.2, 0, -0.2], headX: 0.3 }); cam([4.4, 2.8, 1.2], [4.8, 2.7, 0.6], [6.3, 2.0, -2.6], [6.3, 2.0, -2.6], ease(k), 48); },
  closing_sign(t, d, k) { show('town', 'day'); closing.visible = true; cam([-3.4, 2.0, 1.0], [-4.6, 1.9, 0.2], [-10.6, 1.8, -1.4], [-10.6, 1.75, -1.4], ease(k), 46); },
  kid_asks(t, d, k) { show('shop', 'day'); kid.place(3.2, 0, -1.4, -2.42); kid.say(t, 'talk', 'confused'); kid.pose({ t }); ray.place(1.8, 0, -3.0, 0.72); ray.expr = 'smile'; ray.pose({ t }); cam([2.2, 2.4, 3.8], [2.4, 2.3, 3.0], [2.5, 1.9, -2.2], [2.5, 1.9, -2.2], ease(k), 46); },
  photo(t, d, k) { show('shop', 'day'); ray.place(0.6, 0, -1.2, -0.5); ray.expr = 'smile'; ray.pose({ t, armR: [-1.5, 0, 0] }); const h = handPos(ray, 1); handPhoto.position.set(h.x, h.y + 0.35, h.z + 0.25); handPhoto.rotation.set(-0.15, ray.root.rotation.y, 0); handPhoto.visible = true; sparkles.userData.set(handPhoto.position.clone(), (t * 0.5) % 1, 0.3); const p = handPhoto.position; cam([p.x - 0.4, p.y + 0.2, p.z + 2.4], [p.x - 0.25, p.y + 0.05, p.z + 1.25], p.toArray(), p.toArray(), ease(k), 44); },
  flash_kitchen(t, d, k) { show('kitchen', 'day'); youngRay.place(0, 0.85, -3, 0); youngRay.expr = 'confused'; youngRay.pose({ sit: true, t }); youngMom.place(0.9, 0, -3.6, -0.5); youngMom.expr = 'confused'; youngMom.pose({ t, armR: [-2.1 + Math.sin(t * 9) * 0.15, 0, -0.4] }); hold(scissors, youngMom, 1, 0, 0); scissors.rotation.x = -1.2; const h = headPos(youngRay); cam([h.x + 1.2, h.y + 0.2, h.z + 4.8], [h.x + 0.9, h.y + 0.1, h.z + 4.0], [h.x + 0.5, h.y - 0.1, h.z], [h.x + 0.5, h.y, h.z], ease(k), 48); },
  flash_laugh(t, d, k) { show('classroom', 'day'); youngRay.place(-1.2, 0, -4.6, 0); youngRay.expr = 'cry'; youngRay.pose({ t, headX: 0.25 }); classmates.forEach((c, i) => { const a = -1.1 + i * 0.55; const x = -1.2 + Math.sin(a) * 2.0, z = -4.6 + Math.cos(a) * 1.7; c.place(x, 0, z, Math.atan2(-1.2 - x, -4.6 - z)); c.expr = 'laugh'; c.pose({ t, armR: i % 2 ? [-1.6, 0, 0] : [-0.3, 0, 0], jump: i === 2 ? t * 8 : 0 }); }); cam([1.6, 2.7, -6.3], [1.3, 2.6, -6.0], [-1.4, 1.2, -3.2], [-1.4, 1.2, -3.2], ease(k), 52); },
  flash_sad(t, d, k) { show('town', 'golden'); youngRay.place(-5.4, 0.18, 0.5, Math.PI / 2 + 0.5); youngRay.expr = 'cry'; youngRay.pose({ sit: true, t, headX: 0.35, armL: [-0.8, 0, 0.3], armR: [-0.8, 0, -0.3] }); youngRay.root.position.y = -0.25; const h = headPos(youngRay); cam([h.x + 2.6, h.y + 0.3, h.z + 1.4], [h.x + 2.1, h.y + 0.2, h.z + 1.1], h.toArray(), h.toArray(), ease(k), 46); },
  flash_joe(t, d, k) { show('shop', 'day'); youngRay.place(SEAT[0], SEAT[1] + 0.12, SEAT[2], 0); youngRay.expr = k > 0.5 ? 'happy' : 'smile'; youngRay.pose({ sit: true, t, armL: [-1.3, 0, 0.1], armR: [-1.3, 0, -0.1] }); ugly.visible = k < 0.55; const h0 = headPos(youngRay); cape.position.set(h0.x, h0.y - 0.5, h0.z); cape.scale.setScalar(0.75); cape.visible = true; joe.place(0.3, 0, -4.1, 1.1); joe.expr = 'smile'; joe.pose({ t, armR: [-1.45 + Math.sin(t * 10) * 0.12, 0, -0.35], armL: [-1.2, 0, 0.3] }); hold(scissors, joe, 1, 0.1, 0.2); if (k > 0.5 && k < 0.6) effects.flash(0.6); cam([h0.x + 2.6, h0.y + 0.6, h0.z + 3.4], [h0.x + 2.0, h0.y + 0.5, h0.z + 2.8], [h0.x - 0.6, h0.y + 0.3, h0.z - 0.4], [h0.x - 0.6, h0.y + 0.3, h0.z - 0.4], ease(k), 50); },
  ray_cut2(t, d, k) { show('shop', 'golden'); seated(client, t, 'happy'); cutting(t); const h = headPos(client); cam([h.x + 2.2, h.y + 0.6, h.z + 3.0], [h.x + 1.7, h.y + 0.5, h.z + 2.4], [h.x - 0.6, h.y + 0.1, h.z - 0.4], [h.x - 0.6, h.y + 0.2, h.z - 0.4], ease(k), 48); },
  kid_phone(t, d, k) { show('home', 'day'); kid.place(0, 0, -1.5, 0); kid.expr = 'determined'; kid.pose({ t, armR: [-1.6, 0, 0.1] }); hold(phone, kid, 1, 0.15, 0.1); const h = headPos(kid); cam([h.x + 1.0, h.y - 0.1, h.z + 2.6], [h.x + 0.8, h.y - 0.1, h.z + 2.0], [h.x, h.y - 0.4, h.z], [h.x, h.y - 0.4, h.z], ease(k), 48); },
  dads_line(t, d, k) { show('town', 'golden'); closing.visible = true; dads.forEach((c, i) => { c.place(-9.7, 0, 2.4 + i * 1.5, Math.PI); c.expr = i % 2 ? 'happy' : 'smile'; c.pose({ t: t + i, headY: Math.sin(t * 0.8 + i) * 0.3 }); }); cam([-3.0, 4.5, 16], [-3.5, 3.6, 12.5], [-9.6, 1.6, 5], [-9.6, 1.8, 4], ease(k), 50); },
  cash_jar(t, d, k) { show('shop', 'day'); bills.scale.y = lerp(0.3, 1.6, ease(k)); dads[0].place(7.4, 0, -0.4, -2.6); dads[0].expr = 'happy'; dads[0].pose({ t, armR: [-1.4, 0, -0.2] }); const p = jar.getWorldPosition(new THREE.Vector3()); sparkles.userData.set(p.clone().add(new THREE.Vector3(0, 0.8, 0)), (t * 0.6) % 1, 0.4); cam([p.x - 1.6, p.y + 1.0, p.z + 2.2], [p.x - 1.2, p.y + 0.8, p.z + 1.7], [p.x, p.y + 0.4, p.z], [p.x, p.y + 0.4, p.z], ease(k), 46); },
  ray_tears(t, d, k) { show('town', 'golden'); stillOpen.visible = true; ray.place(-9.6, 0.0, 0.8, Math.PI / 2); ray.expr = k < 0.45 ? 'cry' : 'happy'; ray.pose({ t, armL: [-0.4, 0, 0.2] }); const h = headPos(ray); cam([h.x + 2.6, h.y - 0.2, h.z + 1.0], [h.x + 2.1, h.y - 0.1, h.z + 0.8], h.toArray(), h.toArray(), ease(k), 46); },
  end_pull(t, d, k) { show('town', 'golden'); stillOpen.visible = true; freeSign.visible = true; ray.place(-9.4, 0, 0.6, Math.PI / 2); ray.expr = 'happy'; ray.pose({ t, armR: [-2.7, 0, -0.2] }); kid.place(-8.9, 0, 1.8, Math.PI / 2 - 0.3); kid.expr = 'happy'; kid.pose({ t, armR: [-2.7, 0, -0.2] }); dads.slice(0, 4).forEach((c, i) => { c.place(-8.4 + (i % 2) * 0.6, 0, -1.4 - i * 1.1, 0.4); c.expr = 'happy'; c.pose({ t, armR: [-2.6, 0, -0.3] }); }); line.slice(0, 4).forEach((c, i) => { c.place(-9.7, 0, 3.4 + i * 1.1, Math.PI); c.expr = 'happy'; c.pose({ t }); });
    cam([-3.2, 2.4, 0.4], [6, 14, 22], [-9.4, 1.8, 1.0], [-6, 0, 2], ease(k), 52); },
};
const signs = [closing, stillOpen, freeSign];
const wrapped = Object.fromEntries(Object.entries(S).map(([n, f]) => [n, (...a) => { signs.forEach((s) => (s.visible = false)); ugly.visible = true; youngRay.root.position.y = 0; bills.scale.y = 0.3; f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'lime' });
