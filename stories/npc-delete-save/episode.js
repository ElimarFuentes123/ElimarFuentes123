// NPC Nico, episode 8 (posted as Part 7): "Delete Save". New retention formula: conflict in 3 s, countdown open loop, 2 joke beats, loop ending.
import * as E from '../engine/engine.js';
import { makeNico, NICO_COLORS } from '../npc-world/nico.js';
import { makePlayer, buildCity, storefront, hud, txt, pill } from '../npc-world/world.js';
import { makeEditPack } from '../npc-world/editpack.js';
const { THREE, cam, ease, easeOut, clamp01, lerp, show, makeChar, headPos, handPos, effects, box, cyl, mat, canvasTex } = E;

await document.fonts.load('800 80px Cap');
const T = await (await fetch('build/timings.json')).json();
const SCRIPT = await (await fetch('script.json')).json();
const W = E.W, H = E.H;
const FX = makeEditPack({ T, SCRIPT, transition: 'zoom', popStyle: 'text', zoom: 0.08 });
const L = T.lines;

// ---------- cast ----------
const nico = makeNico();
const mom = makeChar({ shirt: '#c0392b', pants: '#3b3f5c', hairType: 'mom', hair: '#6b3a1e' });
const owesGuy = makeChar({ shirt: '#3bb37a', pants: '#2a3a6a', hairType: 'beanie', cap: '#ffd23b' });
const extras = E.makeExtras(10, 808);
const dog = E.prop(new THREE.Group()); E.scene.add(dog);
{ const dm = mat('#c98a4a'); box(1.2, 0.6, 0.6, dm, 0, 0.7, 0, dog); box(0.55, 0.5, 0.5, dm, 0.75, 1.05, 0, dog); box(0.2, 0.18, 0.3, mat('#3a2a1a'), 1.08, 0.98, 0, dog);
  for (const s of [-1, 1]) box(0.12, 0.25, 0.1, mat('#8a5a2a'), 0.75, 1.38, s * 0.18, dog); for (const [x, z] of [[-0.45, -0.2], [-0.45, 0.2], [0.45, -0.2], [0.45, 0.2]]) box(0.16, 0.45, 0.16, dm, x, 0.22, z, dog);
  for (const s of [-0.13, 0.13]) { box(0.04, 0.13, 0.11, mat('#ffffff'), 1.03, 1.16, s, dog, false); box(0.05, 0.07, 0.06, mat('#111111'), 1.045, 1.15, s, dog, false); }
  box(0.04, 0.16, 0.1, mat('#ff6f91'), 1.1, 0.84, 0, dog, false);
  const tail = box(0.4, 0.1, 0.1, dm, -0.75, 0.95, 0, dog); dog.userData.tail = tail; box(0.04, 0.2, 0.3, mat('#ff3e9a'), 0.6, 0.9, 0, dog); }

// ---------- sets ----------
const city = buildCity('city', { skipLeft: [-14], palmSkip: [[-1, -14]] });
storefront(city, -1, -14, { wall: '#ffd59e', text: 'SUNSET APTS', bg: '#16C7C1' });
const plaza = E.buildPlaza('plaza', { hallText: 'CITY HALL' });

// ---------- 200 NPCs that form the word DON'T ----------
const pts = [];
{ const c = document.createElement('canvas'); c.width = 320; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 320, 80); g.fillStyle = '#fff'; g.font = '800 72px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("DON'T", 160, 42);
  const d = g.getImageData(0, 0, 320, 80).data; for (let y = 2; y < 80; y += 6) for (let x = 2; x < 320; x += 6) if (d[(y * 320 + x) * 4] > 128) pts.push([(x - 160) / 160 * 15, 3.5 + y / 80 * 8]); }
const N = pts.length;
const bodyGeo = new THREE.BoxGeometry(0.7, 1.3, 0.5), headGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
const bodies = new THREE.InstancedMesh(bodyGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), N), heads = new THREE.InstancedMesh(headGeo, new THREE.MeshStandardMaterial({ color: '#f6c945', roughness: 0.8 }), N);
bodies.castShadow = heads.castShadow = true; plaza.add(bodies, heads);
const PAL = ['#ee4f9c', '#3bb37a', '#f4d03f', '#4a8fe0', '#ff7a1c', '#9b59b6', '#e74c3c', '#1abc9c', '#16C7C1', '#ffffff'];
const starts = []; { const r = E.rng(8); for (let i = 0; i < N; i++) { const a = r() * Math.PI * 2, rad = 26 + r() * 20; starts.push([Math.cos(a) * rad, Math.sin(a) * rad * 0.8 + 6, r()]); bodies.setColorAt(i, new THREE.Color(PAL[i % PAL.length])); } }
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
function formLetters(k, time = 0, cheer = false) {
  for (let i = 0; i < N; i++) {
    const [sx, sz, r] = starts[i], [tx, tz] = pts[i]; const kk = easeOut(clamp01((k - r * 0.35) / 0.65));
    const x = lerp(sx, tx, kk), z = lerp(sz, tz, kk), hop = cheer ? Math.abs(Math.sin(time * 7 + i)) * 0.4 : (kk < 1 ? Math.abs(Math.sin(time * 12 + i)) * 0.15 : 0);
    q.setFromAxisAngle(up, kk < 1 ? Math.atan2(tx - sx, tz - sz) : 0);
    pos.set(x, 0.65 + hop, z); m4.compose(pos, q, sc); bodies.setMatrixAt(i, m4); pos.set(x, 1.6 + hop, z); m4.compose(pos, q, sc); heads.setMatrixAt(i, m4);
  }
  bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; bodies.visible = heads.visible = true;
}

// ---------- helpers ----------
const OVER = {};
function at(set, light = 'sunset') { show(set, light); bodies.visible = heads.visible = false; }
const near = (ch, dx, dy, dz, k, fov = 42, pull = [0, 0, 0]) => { const h = headPos(ch, 0.4), m = 1.35; cam([h.x + dx * m, h.y + dy, h.z + dz * m], [h.x + (dx + pull[0]) * m, h.y + dy + pull[1], h.z + (dz + pull[2]) * m], [h.x, h.y - 0.14, h.z], [h.x, h.y - 0.1, h.z], ease(k), fov); };
const tCancel = L[7].start + 0.85 * (L[7].end - L[7].start);
const secondsLeft = (time) => Math.max(1, Math.ceil(lerp(10, 1, clamp01(time / tCancel))));

// ---------- shots ----------
const S = {
  hook_delete(t, d, k) { at('city'); OVER.dialog = { sel: 'yes' }; OVER.how = k > 0.35; cam([0, 40, 30], [0, 38, 26], [0, 0, -10], [0, 0, -12], ease(k), 50); },
  nico_panic(t, d, k) { at('city'); nico.place(5.2, 0.18, 0, -Math.PI / 2 + 0.4); nico.expr = 'shock'; nico.pose({ t, headX: -0.35, armR: [-2.8, 0, 0.4], armL: [-2.8, 0, -0.4] }); OVER.countdown = true; near(nico, -2.4, 0.4, 1.0, k, 44, [0.5, 0, -0.2]); },
  city_fade(t, d, k) { at('city'); OVER.pixel = 4 + k * 40; OVER.countdown = true; cam([0, 30, 24], [4, 26, 18], [0, 0, -14], [0, 0, -14], ease(k), 50); },
  mom_wave(t, d, k) { at('city'); mom.place(-6.6, 0.18, -14, Math.PI / 2); mom.expr = 'happy'; mom.pose({ t, armR: [-2.7 + Math.sin(t * 8) * 0.25, 0, 0.4] }); OVER.glitch = true; OVER.countdown = true; near(mom, 2.6, 0.2, 1.2, k, 44); },
  dog(t, d, k) { at('city'); dog.position.set(5.2, 0.18, 2); dog.rotation.y = -1.9; dog.userData.tail.rotation.y = Math.sin(t * 20) * 0.6; dog.visible = true; OVER.glitch = true; OVER.countdown = true; cam([1.2, 1.9, 5.6], [1.5, 1.8, 5.2], [5.6, 1.0, 1.8], [5.6, 1.0, 1.8], ease(k), 46); },
  five_bucks(t, d, k) { at('city'); owesGuy.place(5.0, 0.18, -4, -Math.PI / 2 + 0.3); owesGuy.expr = 'smirk'; owesGuy.o.look = 1; owesGuy.pose({ t, headY: -0.5 + Math.sin(t * 2) * 0.2 }); OVER.owes = true; OVER.glitch = true; OVER.countdown = true; near(owesGuy, -2.4, 0.2, 1.0, k, 44); },
  run_plaza(t, d, k) { at('plaza'); const z = lerp(16, 8, k); nico.place(0, 0, z, Math.PI); nico.expr = 'determined'; nico.pose({ walk: t * 13, amp: 1, t, lean: 0.25 }); OVER.countdown = true; cam([0, 2.4, z - 5.5], [0, 2.4, z - 5.0], [0, 1.8, z], [0, 1.8, z], 0, 52); },
  grab_people(t, d, k) {
    at('plaza'); formLetters(k * 0.35, t); nico.place(0, 0, 6, 0.2); nico.expr = 'talk'; nico.pose({ t, armR: [-2.8 + Math.sin(t * 9) * 0.3, 0, 0.5], armL: [-2.8 - Math.sin(t * 9) * 0.3, 0, -0.5] });
    extras.forEach((e, i) => { const a = i * 0.6, rr = lerp(14, 6, k); e.place(Math.cos(a) * rr, 0, 6 + Math.sin(a) * rr * 0.6, Math.atan2(-Math.cos(a), -Math.sin(a))); e.expr = 'confused'; e.pose({ walk: t * 10 + i, amp: 0.8, t }); });
    OVER.countdown = true; cam([0, 3.0, 17], [0, 4.0, 18], [0, 1.6, 6], [0, 1.6, 6], ease(k), 54);
  },
  timer_five(t, d, k) { at('plaza'); formLetters(0.35 + k * 0.25, t); OVER.bigTimer = 5; cam([0, 22, 30], [0, 26, 28], [0, 0, 8], [0, 0, 8], ease(k), 50); },
  sky_rise(t, d, k) { at('plaza'); formLetters(0.6 + k * 0.25, t); nico.place(0, 0, 9, 0); nico.expr = 'determined'; nico.pose({ t, headX: -0.5 }); OVER.countdown = true; cam([0, 3, 10], [0, 40, 14], [0, 1.5, 8.5], [0, 0, 8], ease(k), 52); },
  sky_letters(t, d, k) { at('plaza'); formLetters(0.85 + k * 0.15, t); OVER.countdown = true; cam([0, 44, 14], [0, 52, 12], [0, 0, 8], [0, 0, 8], ease(k), 50); },
  dont_reveal(t, d, k) { at('plaza'); formLetters(1, t); OVER.countdown = true; cam([0, 52, 12], [0, 50, 10.5], [0, 0, 8], [0, 0, 8], ease(k), 48); },
  cursor_cancel(t, d, k) { at('plaza'); formLetters(1, t); OVER.dialog = { sel: k > 0.45 ? 'cancel' : 'yes', move: clamp01((k - 0.25) / 0.3), clicked: k > 0.85 }; cam([0, 50, 10.5], [0, 50, 10.5], [0, 0, 8], [0, 0, 8], 0, 48); },
  crowd_cheer(t, d, k) {
    at('plaza'); formLetters(1, t, true); nico.place(0, 0, 14, 0); nico.expr = 'laugh'; nico.pose({ t, jump: t * 7, armR: [-2.9, 0, 0.4], armL: [-2.9, 0, -0.4] });
    extras.forEach((e, i) => { e.place(-5 + i * 1.1, 0, 12.6 - (i % 2) * 1.2, 0); e.expr = 'happy'; e.pose({ t, jump: t * 7 + i, armR: [-2.8, 0, 0.3] }); }); OVER.follow = true;
    cam([0, 2.8, 21.5], [0, 4.6, 23.5], [0, 2.2, 13], [0, 2.0, 9], ease(k), 54);
  },
  loop_delete(t, d, k) { S.hook_delete(t, d, Math.min(k, 0.3)); OVER.how = false; },
};

// ---------- overlay ----------
const tmp = document.createElement('canvas'); tmp.width = W / 8; tmp.height = H / 8; const tc = tmp.getContext('2d');
function dialog(ctx, o, time) {
  ctx.save(); ctx.fillStyle = 'rgba(8,4,24,0.35)'; ctx.fillRect(0, 0, W, H);
  const x0 = 110, y0 = 560, w = W - 220, h = 520; ctx.fillStyle = 'rgba(20,12,48,0.96)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 36); ctx.fill(); ctx.strokeStyle = '#ff3e9a'; ctx.lineWidth = 8; ctx.stroke();
  txt(ctx, 'DELETE SAVE FILE?', W / 2, y0 + 95, 66, '#ffffff'); txt(ctx, 'All progress will be lost forever.', W / 2, y0 + 175, 36, '#bfb6e8', 'center', 'rgba(0,0,0,0)');
  const btn = (label, cx, active, col) => { ctx.fillStyle = active ? col : 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.roundRect(cx - 170, y0 + 280, 340, 120, 30); ctx.fill(); txt(ctx, label, cx, y0 + 342, 56, '#ffffff'); };
  btn('YES', W / 2 - 200, o.sel === 'yes', '#e53935'); btn('CANCEL', W / 2 + 200, o.sel === 'cancel', '#2e9d5a');
  const cx = lerp(W / 2 - 160, W / 2 + 240, ease(o.move || 0)) + (o.move ? 0 : Math.sin(time * 9) * 6), cy = y0 + 370;
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy + 70); ctx.lineTo(cx + 18, cy + 54); ctx.lineTo(cx + 32, cy + 84); ctx.lineTo(cx + 44, cy + 78); ctx.lineTo(cx + 30, cy + 50); ctx.lineTo(cx + 52, cy + 48); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (o.clicked) { ctx.fillStyle = 'rgba(46,157,90,0.95)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 36); ctx.fill(); txt(ctx, 'SAVE KEPT', W / 2, y0 + h / 2, 110, '#ffffff'); }
  ctx.restore();
}
function overlay(ctx, time, shot, t, d) {
  if (OVER.pixel) { const b = Math.max(1, OVER.pixel); tc.imageSmoothingEnabled = false; tmp.width = Math.ceil(W / b); tmp.height = Math.ceil(H / b); tc.drawImage(ctx.canvas, 0, 0, tmp.width, tmp.height); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, 0, 0, W, H); ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = `rgba(128,128,128,${clamp01(b / 40)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (OVER.glitch && Math.sin(time * 23) > 0.6) { ctx.save(); for (let i = 0; i < 6; i++) { const y = (Math.sin(time * 97 + i * 13) * 0.5 + 0.5) * H, hh = 20 + i * 9; ctx.drawImage(ctx.canvas, 0, y, W, hh, (i % 2 ? 1 : -1) * 30, y, W, hh); } ctx.fillStyle = 'rgba(255,62,154,0.12)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  FX.pre(ctx, time, t, d, null);
  hud(ctx, time, {});
  if (OVER.countdown || OVER.dialog) { const s = shot.name === 'loop_delete' ? 10 : secondsLeft(time); pill(ctx, `AUTO-DELETE IN 0:${String(s).padStart(2, '0')}`, W / 2, 470, 50, s <= 3 ? '#ffffff' : '#ff3e9a', s <= 3 ? 'rgba(229,56,59,0.95)' : 'rgba(18,10,36,0.88)'); }
  if (OVER.dialog) dialog(ctx, OVER.dialog, time);
  if (OVER.how) { ctx.save(); ctx.translate(W / 2, H * 0.78); ctx.rotate(-0.08); txt(ctx, 'HOW?!', 0, 0, 130, NICO_COLORS.lime); ctx.restore(); }
  if (OVER.owes) pill(ctx, 'OWES ME $5', W / 2, 560, 64, '#ffd23b');
  if (OVER.bigTimer) { const s = 1 + 0.15 * Math.abs(Math.sin(time * 6)); ctx.save(); ctx.translate(W / 2, H * 0.36); ctx.scale(s, s); txt(ctx, String(OVER.bigTimer), 0, 0, 320, '#e53935'); ctx.restore(); txt(ctx, 'SECONDS LEFT', W / 2, H * 0.46, 64, '#ffffff'); }
  FX.pops(ctx, time);
  if (OVER.follow) pill(ctx, 'FOLLOW FOR PART 8', W / 2, 520, 50, NICO_COLORS.lime);
  for (const key of Object.keys(OVER)) delete OVER[key];
}

E.run({ timings: T, shots: S, overlay, noFade: true });
