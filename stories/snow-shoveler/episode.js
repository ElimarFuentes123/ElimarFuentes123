// RULE TOWN: "In this town, every driveway is shoveled before 6 AM." (US audience, real-life story)
import * as E from '../engine/engine.js';
const { THREE, cam, ease, clamp01, lerp, show, makeChar, handPos, headPos, face, effects, sparkles, box, cyl, mat, canvasTex, signTex } = E;

const T = await (await fetch('build/timings.json')).json();

// ---------- cast ----------
const kid = makeChar({ shirt: '#ff7a1c', pants: '#2b4a86', hairType: 'beanie', cap: '#1e88e5' });
const hank = makeChar({ shirt: '#6d4c41', pants: '#37474f', shoes: '#212121', hairType: 'grandpa', hair: '#bdbdbd', beard: '#9e9e9e', stripe: '#3e2723' });
const youngHank = makeChar({ shirt: '#6d4c41', pants: '#37474f', hairType: 'dad', hair: '#5d4037' });
const rose = makeChar({ shirt: '#c2185b', pants: '#5d4037', hairType: 'mom', hair: '#8d6e63' });
const oldRose = makeChar({ shirt: '#c2185b', pants: '#5d4037', hairType: 'mom', hair: '#e0e0e0', glasses: true });
const lopez = makeChar({ shirt: '#ffb74d', pants: '#455a64', hairType: 'bob', hair: '#3b2618', glasses: true });
const dad = makeChar({ shirt: '#1e88e5', pants: '#34495e', hairType: 'dad', hair: '#2e1d12', beard: '#2e1d12' });
const mayor = makeChar({ shirt: '#23262e', pants: '#23262e', shoes: '#111', hairType: 'tophat', tie: '#c0392b', mustache: '#2a1a10', vest: '#3a3f4c' });
const neighbors = E.makeExtras(10, 88);
const runners = E.makeExtras(2, 19);

// ---------- props ----------
function shovelProp() { const g = new THREE.Group(); cyl(0.04, 0.04, 1.7, mat('#8d6e4f'), 0, 0.85, 0, g, 8); box(0.6, 0.06, 0.45, mat('#90a4ae', { metalness: 0.6, roughness: 0.4 }), 0, 0.02, 0.18, g); box(0.25, 0.06, 0.06, mat('#212121'), 0, 1.7, 0, g); return g; }
const shovels = Array.from({ length: 8 }, () => { const s = E.prop(shovelProp()); E.scene.add(s); return s; });
function holdShovel(i, ch, t, ph = 0) { const a = handPos(ch, 0).add(handPos(ch, 1)).multiplyScalar(0.5); const s = shovels[i]; s.position.set(a.x, 0.05 + Math.max(0, Math.sin(t * 5 + ph)) * 0.25, a.z); s.rotation.set(0.35 + Math.sin(t * 5 + ph) * 0.2, ch.root.rotation.y, 0); s.visible = true; }
const scoop = (ch, t, ph = 0) => ({ t, lean: 0.35 + Math.sin(t * 5 + ph) * 0.12, armL: [-1.0 + Math.sin(t * 5 + ph) * 0.3, 0, 0.3], armR: [-1.0 + Math.sin(t * 5 + ph) * 0.3, 0, -0.3] });
const leaning = E.prop(shovelProp()); E.scene.add(leaning);
const salt = E.prop(new THREE.Group()); E.scene.add(salt);
for (let i = 0; i < 18; i++) { const b = new THREE.Group(); b.position.set((i % 3) * 0.62, Math.floor(i / 6) * 0.32 + 0.16, (Math.floor(i / 3) % 2) * 0.45); salt.add(b); box(0.6, 0.3, 0.42, mat('#fafafa'), 0, 0, 0, b); box(0.61, 0.1, 0.43, mat('#1e88e5'), 0, 0.02, 0, b, false); }
{ const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), mat('#fff', { map: signTex('ROCK SALT', { w: 600, h: 150, bg: '#1e88e5', fg: '#ffffff', font: '800 100px Cap' }) })); lab.position.set(0.62, 1.15, 0.74); salt.add(lab); }
const cane = E.prop(new THREE.Group()); E.scene.add(cane); cyl(0.03, 0.03, 1.3, mat('#5d4037'), 0, 0.65, 0, cane, 8); const ch = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12, Math.PI), mat('#5d4037')); ch.position.set(0.1, 1.3, 0); cane.add(ch);
const mug = E.prop(new THREE.Group()); E.scene.add(mug); cyl(0.1, 0.09, 0.2, mat('#c62828'), 0, 0, 0, mug, 12);

// ---------- sets ----------
const town = E.buildTown('town', { seed: 33, winter: true });
const snow = E.prop(E.snow(1600));
// driveways (left houses i=-1..2): asphalt + snow layer that gets shoveled
const DRIVES = {};
for (const i of [-1, 0, 1, 2]) {
  const z = i * 13 - 3.6;
  box(2.4, 0.04, 3.0, mat('#455a64'), -9.85, 0.03, z, town, false);
  const sn = box(2.4, 0.3, 3.0, mat('#f4f8fc', { roughness: 0.9 }), -9.85, 0.15, z, null, false); const sg = new THREE.Group(); sg.position.set(-8.65, 0, 0); sg.add(sn); sn.position.x = -1.2; town.add(sg);
  DRIVES[i] = { sg, z };
}
function snowLeft(i, frac) { const d = DRIVES[i]; d.sg.scale.x = Math.max(0.001, frac); }
function allSnow(frac) { for (const i of [-1, 0, 1, 2]) snowLeft(i, frac); }
// Hank's porch light (left house i=1, door at z=15)
const porchBulb = box(0.3, 0.3, 0.3, mat('#fff3cf', { emissive: '#ffd27a', emissiveIntensity: 2.5 }), -10.7, 3.3, 16, town, false);
const porch = new THREE.PointLight('#ffc970', 3, 12, 0); porch.position.set(-9.6, 3.2, 15.5); town.add(porch);
const kidRoom = E.buildRoom('kidroom', { kind: 'bedroom', wallA: '#cfe3f7', wallB: '#c2d9f0', curtain: '#ffcc80', blanket: '#1e88e5', windowX: -3.5 });
box(2.36, 0.3, 2.0, mat('#1e88e5'), 1.5, 1.7, -3.65, kidRoom);
const clock = new THREE.Group(); clock.position.set(4.2, 1.45, -5.4); kidRoom.add(clock); box(0.9, 0.45, 0.35, mat('#212121'), 0, 0, 0, clock);
const cf = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(260, 110, (g) => { g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 260, 110); g.fillStyle = '#ff1744'; g.font = '800 84px Cap'; g.textAlign = 'center'; g.fillText('3:30', 130, 86); }) })); cf.position.z = 0.18; clock.add(cf);
const home = E.buildRoom('home', { kind: 'living', wallA: '#e3d5c3', wallB: '#d9cab6', curtain: '#90a4ae', sofa: '#8d6e63', windowX: -4, lampX: 5 });

// ---------- helpers ----------
const HD = [-10.0, 0, 15.6]; // Hank's doorstep
const S = {
  street_morning(t, d, k) { show('town', 'golden'); snow.visible = true; allSnow(0); cam([2, 7, 30], [1, 5.5, 22], [-8, 1, 4], [-8, 1, 2], ease(k), 50); },
  driveways_clean(t, d, k) { show('town', 'golden'); snow.visible = true; allSnow(0); cam([-4.5, 6, 12], [-5, 5, 8], [-10, 0, 0], [-10, 0, -3], ease(k), 52); },
  lopez(t, d, k) { show('town', 'day'); snow.visible = true; allSnow(0); lopez.place(-9.4, 0, -2.4, Math.PI / 2 + 0.3); lopez.expr = 'happy'; lopez.pose({ t, armL: [-0.3, 0, 0.15], armR: [-2.4 + 0.25 * Math.sin(t * 9), 0, -0.5], headX: -0.3 }); const h = headPos(lopez); cam([h.x + 3.8, h.y - 0.2, h.z + 1.8], [h.x + 3.2, h.y - 0.15, h.z + 1.5], [h.x, h.y + 0.2, h.z], [h.x, h.y + 0.3, h.z], ease(k), 48); },
  dad_coffee(t, d, k) { show('home', 'day'); dad.place(-3.0, 0, -2.6, 0.5); dad.expr = 'confused'; dad.pose({ t, armR: [-1.3, 0, 0.2], headZ: 0.15 }); const p = handPos(dad, 1); mug.position.set(p.x, p.y + 0.12, p.z + 0.15); mug.visible = true; const h = headPos(dad); cam([h.x + 1.2, h.y - 0.2, h.z + 3.0], [h.x + 0.9, h.y - 0.15, h.z + 2.4], [h.x, h.y - 0.4, h.z], [h.x, h.y - 0.4, h.z], ease(k), 48); },
  mayor_shrug(t, d, k) { show('town', 'day'); snow.visible = true; mayor.place(5.4, 0.18, 2, -Math.PI / 2 + 0.6); mayor.expr = 'confused'; mayor.pose({ t, armL: [-0.6, 0, 1.0], armR: [-0.6, 0, -1.0], headZ: 0.15 }); const h = headPos(mayor); cam([h.x - 2.6, h.y - 0.6, h.z + 2.0], [h.x - 2.1, h.y - 0.5, h.z + 1.6], [h.x, h.y - 0.4, h.z], [h.x, h.y - 0.4, h.z], ease(k), 48); },
  hank_house(t, d, k) { show('town', 'day'); snow.visible = true; allSnow(0); hank.place(HD[0], HD[1], HD[2], Math.PI / 2); hank.expr = 'angry'; hank.pose({ t }); cam([-2, 3.2, 22], [-4, 2.8, 19], [-10.5, 2.4, 14], [-10.5, 2.4, 15], ease(k), 50); },
  hank_yell(t, d, k) { show('town', 'day'); snow.visible = true; hank.place(-8.6, 0, 14, Math.PI / 2); hank.say(t, 'angry', 'angry'); hank.pose({ t, armR: [-2.2 + Math.sin(t * 9) * 0.3, 0, -0.3] }); runners.forEach((c, i) => { c.place(lerp(-7, -2, k) + i * 0.8, 0.0, 12.6 + i, Math.PI / 2); c.expr = 'shock'; c.pose({ walk: t * 13 + i, amp: 0.9, t }); }); cam([-2.5, 2.4, 19.5], [-3.0, 2.4, 18.5], [-6.5, 1.8, 13.5], [-6.5, 1.8, 13.5], ease(k), 52); },
  kid_notice(t, d, k) { show('town', 'golden'); snow.visible = true; kid.place(5.4, 0.18, 14, -Math.PI / 2 + 0.3); kid.expr = 'worried'; kid.pose({ t }); const h = headPos(kid); cam([h.x - 2.2, h.y + 0.1, h.z + 1.2], [h.x - 1.8, h.y + 0.1, h.z + 1.0], h.toArray(), h.toArray(), ease(k), 46); },
  porch_light(t, d, k) { show('town', 'night'); snow.visible = true; cam([-5.2, 2.6, 19], [-6.2, 3.0, 18], [-10.7, 3.2, 16], [-10.7, 3.2, 16], ease(k), 48); },
  shovel_wet(t, d, k) { show('town', 'day'); snow.visible = true; leaning.position.set(-10.55, 0.05, 16.8); leaning.rotation.set(0, 0, -0.25); leaning.visible = true; sparkles.userData.set(new THREE.Vector3(-10.4, 0.3, 16.9), (t * 0.5) % 1, 0.3); cam([-8.2, 1.4, 18.6], [-8.8, 1.2, 18.0], [-10.5, 0.7, 16.8], [-10.5, 0.6, 16.8], ease(k), 46); },
  salt_bags(t, d, k) { show('town', 'day'); snow.visible = true; salt.position.set(-10.0, 0, 11.0); salt.rotation.y = Math.PI / 2; salt.visible = true; hank.place(-8.8, 0, 12.4, -Math.PI / 2 - 0.4); hank.expr = 'angry'; hank.pose({ t, armL: [-1.3, 0, 0.3], armR: [-1.3, 0, -0.3] }); cam([-5.0, 2.6, 13.5], [-5.6, 2.4, 13.0], [-9.6, 0.9, 11.6], [-9.6, 0.9, 11.6], ease(k), 48); },
  alarm(t, d, k) { show('kidroom', 'night'); kid.place(1.5, 1.29, -2.9, 0, -Math.PI / 2); kid.expr = k > 0.5 ? 'determined' : 'sleep'; kid.pose({ t }); const p = clock.getWorldPosition(new THREE.Vector3()); cam([p.x - 0.4, p.y + 0.4, p.z + 1.8], [p.x - 0.3, p.y + 0.3, p.z + 1.3], p.toArray(), p.toArray(), ease(k), 44); },
  window_peek(t, d, k) { show('town', 'night'); snow.visible = true; snowLeft(0, 0.55); hank.place(-9.5, 0, -3.6, -Math.PI / 2); hank.expr = 'determined'; hank.pose(scoop(hank, t)); holdShovel(0, hank, t); kid.place(9.8, 0, -1.6, -Math.PI / 2); kid.expr = 'shock'; kid.pose({ t, armR: [-1.6, 0, 0.1] }); const h = headPos(kid); cam([h.x + 0.8, h.y + 0.3, h.z + 1.6], [h.x + 0.6, h.y + 0.25, h.z + 1.3], [-9, 1.2, -3.6], [-9.5, 1.2, -3.6], ease(k), 50); },
  hank_shovel(t, d, k) { show('town', 'night'); snow.visible = true; const f = lerp(0.6, 0.3, k); snowLeft(0, f); hank.place(-8.65 - 2.4 * f + 0.2, 0, -3.6, -Math.PI / 2); hank.expr = 'determined'; hank.pose(scoop(hank, t)); holdShovel(0, hank, t); cam([-4.6, 2.2, 0.4], [-4.9, 2.2, -0.2], [-9.4, 1.0, -3.6], [-9.6, 1.0, -3.6], ease(k), 50); },
  hank_sees(t, d, k) { show('town', 'night'); snow.visible = true; snowLeft(0, 0.28); hank.place(-9.0, 0, -3.6, -Math.PI / 2 + Math.PI * ease(clamp01(k * 1.6))); hank.expr = 'shock'; hank.pose({ t, armL: [-0.8, 0, 0.3], armR: [-0.8, 0, -0.3] }); holdShovel(0, hank, 0); const h = headPos(hank); cam([h.x + 2.8, h.y - 0.1, h.z + 0.8], [h.x + 2.3, h.y, h.z + 0.6], h.toArray(), h.toArray(), ease(k), 46); },
  rose_flashback(t, d, k) { show('town', 'day'); snow.visible = true; snowLeft(1, 1); const slip = ease(clamp01((k - 0.3) / 0.3)); rose.place(-9.6, 0.3 - slip * 0.1, 9.8, -Math.PI / 2 + 0.3, -0.5 * slip); rose.expr = slip > 0.2 ? 'shock' : 'smile'; rose.pose({ t, armL: [-2.6 * slip, 0, 0.6], armR: [-2.4 * slip, 0, -0.6] }); youngHank.place(-10.6, 0, 11.6, Math.PI / 2 + 0.6); youngHank.expr = slip > 0.4 ? 'shock' : 'smile'; youngHank.pose({ t, armR: [-1.5, 0, 0], walk: slip > 0.4 ? t * 10 : 0, amp: slip > 0.4 ? 0.6 : 0 }); cam([-5.8, 2.2, 12.5], [-6.2, 2.1, 12.0], [-9.8, 1.4, 10.4], [-9.8, 1.4, 10.4], ease(k), 50); },
  rose_cane(t, d, k) { show('town', 'golden'); snow.visible = true; oldRose.place(-9.6, 0, 15.2, Math.PI / 2 - 0.2); oldRose.expr = 'smile'; oldRose.pose({ t, armR: [-0.3, 0, -0.15], lean: 0.1 }); const p = handPos(oldRose, 1); cane.position.set(p.x, 0.02, p.z + 0.1); cane.visible = true; youngHank.hide(); hank.place(-10.0, 0, 16.6, Math.PI / 2 - 0.4); hank.expr = 'smile'; hank.pose({ t, armL: [-0.6, 0, 0.8] }); cam([-6.0, 2.2, 18.4], [-6.4, 2.1, 17.8], [-9.8, 1.6, 15.8], [-9.8, 1.6, 15.8], ease(k), 50); },
  hank_close(t, d, k) { show('town', 'night'); snow.visible = true; snowLeft(0, 0.28); hank.place(-9.0, 0, -3.6, 0.2); hank.say(t, 'talk', 'determined'); hank.pose({ t }); holdShovel(0, hank, 0); const h = headPos(hank); cam([h.x + 0.6, h.y - 0.15, h.z + 2.4], [h.x + 0.45, h.y - 0.1, h.z + 1.95], h.toArray(), h.toArray(), ease(k), 44); },
  kid_shovel(t, d, k) { show('town', 'night'); snow.visible = true; snowLeft(0, lerp(0.28, 0.05, k)); hank.place(-9.2, 0, -4.4, -Math.PI / 2); hank.expr = 'smile'; hank.pose(scoop(hank, t)); holdShovel(0, hank, t); kid.place(-8.6, 0, -2.8, -Math.PI / 2); kid.expr = 'determined'; kid.pose(scoop(kid, t, 1.5)); holdShovel(1, kid, t, 1.5); cam([-5.0, 2.0, 0.6], [-5.4, 2.0, 0.0], [-9.0, 1.1, -3.6], [-9.0, 1.1, -3.6], ease(k), 50); },
  street_crowd(t, d, k) { show('town', 'night'); snow.visible = true; snowLeft(1, lerp(1, 0.05, ease(k))); neighbors.slice(0, 6).forEach((c, i) => { c.place(-8.9 - (i % 3) * 0.8, 0, 8.7 + Math.floor(i / 3) * 1.6, -Math.PI / 2); c.expr = 'happy'; c.pose(scoop(c, t, i)); holdShovel(i + 2, c, t, i); }); kid.place(-7.6, 0, 9.4, -Math.PI / 2); kid.expr = 'happy'; kid.pose(scoop(kid, t, 2)); holdShovel(1, kid, t, 2); cam([-3.2, 4.2, 14.5], [-3.8, 3.8, 13.5], [-9.4, 0.8, 9.6], [-9.4, 0.8, 9.6], ease(k), 52); },
  hank_door(t, d, k) { show('town', 'night'); snow.visible = true; snowLeft(1, 0.02); hank.place(lerp(-10.8, -10.0, ease(k)), 0, HD[2], Math.PI / 2); hank.expr = 'shock'; hank.pose({ t }); neighbors.slice(0, 5).forEach((c, i) => { c.place(-7.6 + (i % 2) * 0.6, 0.0, 10.6 + i * 0.7, Math.PI / 2 + Math.PI); c.root.rotation.y = -Math.PI / 2; c.expr = 'happy'; c.pose({ t, armR: [-2.7, 0, -0.2] }); }); cam([-5.5, 2.4, 19.5], [-6.0, 2.3, 18.5], [-9.6, 2.0, 15.2], [-9.6, 2.0, 15.2], ease(k), 50); },
  hank_smile(t, d, k) { show('town', 'night'); snow.visible = true; hank.place(-10.0, 0, HD[2], Math.PI / 2); hank.expr = k > 0.3 ? 'happy' : 'smile'; hank.pose({ t }); const h = headPos(hank); sparkles.userData.set(new THREE.Vector3(h.x, h.y + 0.8, h.z), clamp01(k), 0.8); cam([h.x + 2.6, h.y - 0.1, h.z + 0.6], [h.x + 2.1, h.y, h.z + 0.5], h.toArray(), h.toArray(), ease(k), 44); },
  end_pull(t, d, k) { show('town', 'golden'); snow.visible = true; allSnow(0); hank.place(-8.4, 0, 9.2, Math.PI / 2); hank.expr = 'happy'; hank.pose({ t, armR: [-2.7, 0, -0.2] }); kid.place(-7.6, 0, 10.4, Math.PI / 2); kid.expr = 'happy'; kid.pose({ t }); holdShovel(1, kid, 0); neighbors.slice(0, 4).forEach((c, i) => { c.place(-7.4 + (i % 2) * 0.7, 0, 7.4 + i * 1.2, Math.PI / 2); c.expr = 'happy'; c.pose({ t, armR: [-2.6, 0, -0.3] }); }); cam([-3, 2.4, 14], [6, 14, 26], [-8.6, 1.6, 9.4], [-6, 0, 2], ease(k), 52); },
};
const wrapped = Object.fromEntries(Object.entries(S).map(([n, f]) => [n, (...a) => { allSnow(1); f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'lime' });
