// RULE TOWN: "In this town, no kid crosses Elm Street alone." (US audience, real-life story)
import * as E from '../engine/engine.js';
const { THREE, cam, ease, clamp01, lerp, show, makeChar, handPos, headPos, effects, sparkles, box, cyl, mat, canvasTex, signTex } = E;

const T = await (await fetch('build/timings.json')).json();

// ---------- cast ----------
const VEST = '#ff8f00';
const gus = makeChar({ shirt: '#37474f', pants: '#263238', shoes: '#212121', hairType: 'police', cap: '#ff8f00', vest: '#ffea00', mustache: '#e0e0e0' });
const kid = makeChar({ shirt: '#1e88e5', pants: '#2b4a86', hairType: 'beanie', cap: '#e53935' });
const kidV = makeChar({ shirt: '#1e88e5', pants: '#2b4a86', hairType: 'beanie', cap: '#e53935', vest: VEST });
const danny = makeChar({ shirt: '#43a047', pants: '#1565c0', hairType: 'cap', cap: '#e53935' }); danny.root.scale.setScalar(0.72);
const principal = makeChar({ shirt: '#5e35b1', pants: '#37474f', hairType: 'bob', hair: '#4e342e', glasses: true });
const laughers = E.makeExtras(3, 7); laughers.forEach((c) => c.root.scale.setScalar(0.8));
const little = E.makeExtras(4, 23); little.forEach((c) => c.root.scale.setScalar(0.62));
const shirts = ['#e53935', '#8e24aa', '#43a047', '#3949ab', '#00897b', '#6d4c41', '#d81b60', '#5e35b1'];
const hairs = ['kid', 'bob', 'cap', 'beanie', 'kid', 'mom', 'cap', 'kid'];
const vests = shirts.map((s, i) => { const c = makeChar({ shirt: s, pants: '#2b3a5a', hairType: hairs[i], hair: ['#2e1d12', '#6b3a1e', '#1c1c1c', '#c9a04a'][i % 4], cap: shirts[(i + 3) % 8], vest: VEST }); c.root.scale.setScalar(0.8); return c; });

// ---------- props ----------
function paddleProp() {
  const g = new THREE.Group(); cyl(0.035, 0.035, 1.1, mat('#cfd8dc', { metalness: 0.5 }), 0, 0.55, 0, g, 8);
  const oct = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 8), mat('#d32f2f')); oct.rotation.x = Math.PI / 2; oct.rotation.y = Math.PI / 8; oct.position.y = 1.35; g.add(oct);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.22), mat('#fff', { map: signTex('STOP', { w: 400, h: 140, bg: '#d32f2f', fg: '#ffffff', font: '800 120px Cap' }) })); lab.position.set(0, 1.35, 0.03); g.add(lab);
  const lab2 = lab.clone(); lab2.position.z = -0.03; lab2.rotation.y = Math.PI; g.add(lab2);
  return g;
}
const paddles = Array.from({ length: 4 }, () => { const p = E.prop(paddleProp()); E.scene.add(p); return p; });
function holdPaddle(i, ch, up = 1, sway = 0) { const h = handPos(ch, 1); const p = paddles[i]; p.position.set(h.x, h.y - 0.55 * up, h.z); p.rotation.set(0, ch.root.rotation.y, sway); p.scale.setScalar(ch.root.scale.x); p.visible = true; }
const leanPaddle = E.prop(paddleProp()); E.scene.add(leanPaddle);
function movingCar(color) { const g = new THREE.Group(); E.car(g, 0, 0, 0, color); E.scene.add(g); return E.prop(g); }
const carA = movingCar('#1565c0'), carB = movingCar('#c62828'), carOld = movingCar('#8d6e63');

// ---------- sets ----------
const town = E.buildTown('town', { seed: 51, winter: true });
const snow = E.prop(E.snow(1500));
const white = mat('#f5f5f5');
for (let x = -3.5; x <= 3.5; x += 1) box(0.55, 0.06, 3.2, white, x, 0.04, 0, town, false); // crosswalk
box(8, 0.06, 0.25, white, 0, 0.04, -2.2, town, false);
// school sign on the right sidewalk
{ const g = new THREE.Group(); g.position.set(6.3, 0, -5); town.add(g); cyl(0.06, 0.06, 2.6, mat('#9e9e9e'), 0, 1.3, 0, g, 8);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), mat('#fff', { map: signTex('SCHOOL', { w: 400, h: 400, bg: '#fdd835', fg: '#212121', font: '800 90px Cap' }) })); sg.position.set(-0.05, 2.7, 0); sg.rotation.set(0, -Math.PI / 2, Math.PI / 4); g.add(sg); }
// the lamp post on the corner (buildTown lamp at x=-6.8, z=3): dent + Danny's sign
box(0.06, 0.34, 0.2, mat('#b8b0a2', { metalness: 0.6, roughness: 0.35 }), -6.69, 1.15, 3, town, false); box(0.07, 0.12, 0.12, mat('#8d5a3a'), -6.68, 1.1, 3.02, town, false);
const danSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), mat('#fff', { map: signTex("DANNY'S CROSSING", { w: 1024, h: 256, bg: '#2e7d32', fg: '#ffffff', font: '800 110px Cap', border: '#ffffff' }) }));
danSign.position.set(-6.68, 2.75, 3); danSign.rotation.y = Math.PI / 2; town.add(danSign);
const danSign2 = danSign.clone(); danSign2.position.x = -6.92; danSign2.rotation.y = -Math.PI / 2; town.add(danSign2);
const signOn = (v) => { danSign.visible = v; danSign2.visible = v; };
const elm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), mat('#fff', { map: signTex('ELM ST', { w: 512, h: 128, bg: '#1565c0', fg: '#ffffff', font: '800 90px Cap' }) }));
elm.position.set(-6.68, 3.55, 3); elm.rotation.y = Math.PI / 2; town.add(elm);

// ---------- shots ----------
const CURB = [-4.6, 0.18, 0.6]; // Gus's spot
const up = (t) => ({ t, armR: [-2.75, 0, -0.15] });
const S = {
  open_gus(t, d, k) { show('town', 'rainy'); snow.visible = true; gus.place(...CURB, Math.PI / 2 - 0.25); gus.expr = 'determined'; gus.pose(up(t)); holdPaddle(0, gus); const h = headPos(gus); cam([h.x + 5.2, h.y - 0.2, h.z + 2.8], [h.x + 3.8, h.y - 0.1, h.z + 2.0], [h.x, h.y + 0.1, h.z], [h.x, h.y + 0.2, h.z], ease(k), 50); },
  cross_kids(t, d, k) { show('town', 'day'); gus.place(-0.6, 0, 1.6, Math.PI / 2 + 0.6); gus.expr = 'happy'; gus.pose(up(t)); holdPaddle(0, gus); carA.position.set(2, 0, 9); carA.rotation.y = Math.PI; carA.visible = true;
    little.forEach((c, i) => { c.place(lerp(-5, 3.5, k) - i * 0.9, 0, -0.4 + (i % 2) * 0.7, Math.PI / 2); c.expr = 'happy'; c.pose({ walk: t * 11 + i, amp: 0.8, t }); });
    cam([-1.5, 5.5, 13], [-1.0, 4.6, 11], [0, 0.8, 0], [0, 0.8, 0], ease(k), 50); },
  saturday_empty(t, d, k) { show('town', 'rainy'); snow.visible = true; gus.place(...CURB, Math.PI / 2); gus.expr = 'determined'; gus.pose(up(t)); holdPaddle(0, gus); cam([2.5, 5.5, 24], [1.5, 4.2, 19], [-4.6, 1.6, 0.6], [-4.6, 1.8, 0.6], ease(k), 46); },
  gus_close(t, d, k) { show('town', 'golden'); gus.place(...CURB, Math.PI / 2); gus.expr = 'determined'; gus.pose({ t }); const h = headPos(gus); cam([h.x + 2.4, h.y - 0.2, h.z + 0.5], [h.x + 1.9, h.y - 0.15, h.z + 0.4], h.toArray(), h.toArray(), ease(k), 44); },
  gus_knees(t, d, k) { show('town', 'day'); gus.place(...CURB, Math.PI / 2 + 0.4); gus.expr = 'cry'; gus.pose({ t, lean: 0.45, armL: [-0.9, 0, 0.1], armR: [-0.9, 0, -0.1], headX: -0.2 }); const h = headPos(gus); cam([h.x + 4.2, h.y + 0.2, h.z + 1.6], [h.x + 3.6, h.y + 0.1, h.z + 1.3], [h.x, h.y - 0.8, h.z], [h.x, h.y - 0.8, h.z], ease(k), 48); },
  principal(t, d, k) { show('town', 'day'); principal.place(-5.4, 0.18, -2.1, 0.5); principal.say(t, 'talk', 'confused'); principal.pose({ t, armR: [-1.2, 0, -0.2] }); gus.place(-5.2, 0.18, -0.2, Math.PI - 0.4); gus.expr = 'determined'; gus.pose({ t, headY: Math.sin(t * 7) * 0.35 * clamp01(k * 3) }); cam([-0.6, 2.3, -0.6], [-1.2, 2.3, -0.9], [-5.3, 1.9, -1.15], [-5.3, 1.9, -1.15], ease(k), 46); },
  kids_laugh(t, d, k) { show('town', 'day'); laughers.forEach((c, i) => { c.place(5.4 + (i % 2) * 0.5, 0.18, -1.0 + i * 0.9, -Math.PI / 2 + 0.3); c.expr = 'laugh'; c.pose({ t, jump: i === 1 ? t * 8 : 0, armR: i === 0 ? [-1.6, 0, 0] : [-0.3, 0, 0] }); }); cam([1.6, 1.7, 2.6], [2.0, 1.6, 2.0], [5.6, 1.1, -0.1], [5.6, 1.1, -0.1], ease(k), 46); },
  empty_wave(t, d, k) { show('town', 'day'); gus.place(...CURB, Math.PI / 2); gus.expr = 'smile'; gus.pose({ t, armR: [-2.6, 0, -0.15 + Math.sin(t * 6) * 0.35] }); holdPaddle(0, gus, 1, Math.sin(t * 6) * 0.35); cam([1.8, 1.9, 5.5], [0.8, 2.0, 4.6], [-4.4, 2.0, 0.6], [-4.4, 2.1, 0.6], ease(k), 46); },
  kid_asks(t, d, k) { show('town', 'golden'); kid.place(-4.0, 0.18, 1.45, -2.4); kid.say(t, 'talk', 'confused'); kid.pose({ t }); gus.place(-5.2, 0.18, 0.4, 0.75); gus.expr = 'smile'; gus.pose({ t }); cam([0.6, 2.7, -0.6], [0.0, 2.6, -0.4], [-4.8, 1.8, 0.9], [-4.8, 1.8, 0.9], ease(k), 46); },
  dent(t, d, k) { show('town', 'golden'); gus.place(-5.3, 0.18, 1.6, -0.5); gus.expr = 'cry'; gus.pose({ t, armR: [-1.5, -0.6, 0] }); sparkles.userData.set(new THREE.Vector3(-6.6, 1.15, 3), (t * 0.6) % 1, 0.25); cam([-4.2, 1.6, 4.4], [-5.0, 1.35, 3.5], [-6.8, 1.15, 3], [-6.8, 1.15, 3], ease(k), 46); },
  flash_danny(t, d, k) { show('town', 'golden'); danny.place(lerp(-5.2, -2.6, k), lerp(0.18, 0, clamp01((k - 0.15) * 4)), 0, Math.PI / 2); danny.expr = 'happy'; danny.pose({ walk: t * 10, amp: 0.8, t }); const h = headPos(danny); cam([h.x + 2.4, 1.3, h.z + 3.2], [h.x + 2.0, 1.3, h.z + 2.8], [h.x, h.y - 0.3, h.z], [h.x, h.y - 0.3, h.z], ease(k), 48); },
  flash_car(t, d, k) { show('town', 'golden'); danny.place(-2.2, 0, 0, Math.PI / 2 + 0.4); danny.expr = k > 0.6 ? 'shock' : 'happy'; danny.pose({ t }); carOld.position.set(-2.0, 0, lerp(-34, -8, ease(k))); carOld.rotation.y = 0; carOld.visible = true; if (k > 0.86) effects.flash(clamp01((k - 0.86) * 9)); cam([-0.6, 1.4, 4.0], [-0.8, 1.3, 3.4], [-2.2, 1.0, -4], [-2.2, 1.0, -6], ease(k), 48); },
  gus_stand(t, d, k) { show('town', 'golden'); snow.visible = true; gus.place(...CURB, Math.PI / 2); gus.expr = 'determined'; gus.pose(up(t)); holdPaddle(0, gus); const h = headPos(gus); cam([h.x + 5.5, h.y - 0.6, h.z - 2.0], [h.x + 3.4, h.y - 0.4, h.z - 1.2], [h.x, h.y - 0.4, h.z], [h.x, h.y - 0.2, h.z], ease(k), 48); },
  empty_corner(t, d, k) { show('town', 'rainy'); snow.visible = true; leanPaddle.position.set(-6.55, 0.18, 3.3); leanPaddle.rotation.set(0, Math.PI / 2, 0.22); leanPaddle.visible = true; cam([-1.4, 2.2, 7.5], [-2.2, 1.9, 6.5], [-6.0, 1.2, 2.2], [-6.4, 1.2, 2.6], ease(k), 48); },
  kid_vest(t, d, k) { show('town', 'day'); snow.visible = true; kidV.place(...CURB, Math.PI / 2); kidV.expr = 'determined'; kidV.pose(up(t)); holdPaddle(0, kidV); const h = headPos(kidV); cam([h.x + 3.6, h.y - 0.4, h.z + 1.4], [h.x + 3.0, h.y - 0.3, h.z + 1.1], [h.x, h.y - 0.7, h.z], [h.x, h.y - 0.6, h.z], ease(k), 48); },
  kids_vests(t, d, k) { show('town', 'day'); snow.visible = true; vests.forEach((c, i) => { const side = i % 2 ? 1 : -1; c.place(-3.6 + Math.floor(i / 2) * 2.3, 0, side * 1.9, side > 0 ? 0 : Math.PI); c.expr = 'happy'; c.pose({ t, armR: [-2.7, 0, -0.15] }); if (i < 4) holdPaddle(i, c); });
    little.forEach((c, i) => { c.place(lerp(-5, 3.5, k) - i * 0.9, 0, -0.3 + (i % 2) * 0.6, Math.PI / 2); c.expr = 'happy'; c.pose({ walk: t * 11 + i, amp: 0.8, t }); }); carB.position.set(2, 0, 10); carB.rotation.y = Math.PI; carB.visible = true;
    cam([-2.5, 7.5, 13], [-1.5, 6.0, 10.5], [0, 0.6, 0], [0, 0.6, 0], ease(k), 50); },
  gus_returns(t, d, k) { show('town', 'day'); signOn(true); gus.place(-5.4, 0.18, lerp(-6, -2.5, ease(k)), 0); gus.expr = k > 0.5 ? 'shock' : 'smile'; gus.pose({ walk: k < 0.8 ? t * 8 : 0, amp: k < 0.8 ? 0.6 : 0, t }); vests.slice(0, 4).forEach((c, i) => { c.place(-4.2 + (i % 2) * 0.9, 0.18, 1.6 + Math.floor(i / 2) * 0.9, Math.PI + 0.4); c.expr = 'happy'; c.pose({ t, armR: [-2.7, 0, -0.2] }); }); const h = headPos(gus); cam([h.x + 3.2, h.y - 0.2, h.z + 2.4], [h.x + 2.6, h.y - 0.2, h.z + 1.9], h.toArray(), h.toArray(), ease(k), 48); },
  sign_reveal(t, d, k) { show('town', 'golden'); signOn(true); sparkles.userData.set(new THREE.Vector3(-6.6, 2.9, 3), clamp01(k), 0.9); cam([-1.4, 2.4, 3.7], [-2.4, 2.6, 3.3], [-6.8, 2.7, 3], [-6.8, 2.75, 3], ease(k), 46); },
  gus_hug(t, d, k) { show('town', 'golden'); signOn(true); gus.place(-5.0, 0.18, 1.2, Math.PI / 2 + 0.3); gus.expr = k < 0.4 ? 'cry' : 'happy'; gus.pose({ t, armL: [-1.0, 0, 0.6], armR: [-1.0, 0, -0.6] }); vests.slice(0, 3).forEach((c, i) => { c.place(-4.3 + i * 0.25, 0.18, 2.1 + i * 0.75, -Math.PI / 2 - 0.9); c.expr = 'happy'; c.pose({ t, armL: [-1.4, 0, 0.3], armR: [-1.4, 0, -0.3] }); }); const h = headPos(gus); cam([h.x + 3.4, h.y - 0.2, h.z - 2.2], [h.x + 2.9, h.y - 0.2, h.z - 1.8], [h.x + 0.3, h.y - 0.6, h.z + 0.3], [h.x + 0.3, h.y - 0.5, h.z + 0.3], ease(k), 50); },
  end_pull(t, d, k) { show('town', 'golden'); signOn(true); gus.place(-0.8, 0, 1.4, Math.PI / 2 + 0.6); gus.expr = 'happy'; gus.pose(up(t)); holdPaddle(0, gus); kidV.place(0.6, 0, 1.6, Math.PI / 2 - 0.4); kidV.expr = 'happy'; kidV.pose(up(t)); holdPaddle(1, kidV);
    little.forEach((c, i) => { c.place(lerp(-4.5, 4, k) - i * 0.9, 0, -0.4 + (i % 2) * 0.6, Math.PI / 2); c.expr = 'happy'; c.pose({ walk: t * 11 + i, amp: 0.8, t }); });
    cam([-1.0, 2.2, 7.5], [2, 13, 22], [-0.2, 1.6, 1], [-2, 0, -2], ease(k), 50); },
};
const wrapped = Object.fromEntries(Object.entries(S).map(([n, f]) => [n, (...a) => { signOn(false); f(...a); }]));
E.run({ timings: T, shots: wrapped, captionStyle: 'lime' });
