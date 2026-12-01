// Shared editing pack for NPC Nico episodes (US-audience / monetization edits).
// Each episode picks a different transition + pop style so videos never look templated.
import * as E from '../engine/engine.js';
import { NICO_COLORS } from './nico.js';
import { txt } from './world.js';
const { THREE, headPos, clamp01 } = E;
const W = E.W, H = E.H;

export const GRADES = {
  chase: ['rgba(40,70,255,0.18)', 'soft-light'], night: ['rgba(30,20,90,0.25)', 'multiply'], western: ['rgba(255,170,80,0.28)', 'soft-light'],
  warm: ['rgba(255,150,90,0.18)', 'soft-light'], bored: ['rgba(120,120,140,0.3)', 'saturation'], clinic: ['rgba(120,220,255,0.14)', 'soft-light'], sad: ['rgba(60,80,140,0.22)', 'soft-light'],
};

export function makeEditPack({ T, SCRIPT, transition = 'whip', popStyle = 'text', zoom = 0.07 }) {
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const tctx = tmp.getContext('2d');
  const words = T.words; const pops = [];
  SCRIPT.lines.forEach((l, i) => (l.pop || []).forEach(([f, text, color]) => { const L = T.lines[i]; pops.push({ at: L.start + f * (L.end - L.start), text, color }); }));
  const snap = (ctx) => { tctx.clearRect(0, 0, W, H); tctx.drawImage(ctx.canvas, 0, 0, W, H); };
  const v = new THREE.Vector3();
  const screenOf = (ch, dy = 1.1) => { const p = headPos(ch, 0.4); v.set(p.x, p.y + dy, p.z).project(E.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

  return {
    screenOf,
    // punch-in zoom on emphasized words, shot transition, color grade
    pre(ctx, time, t, d, grade) {
      const i = words.findIndex((x, j) => time >= x.start && time < (words[j + 1]?.start ?? x.start + 0.4)); const w = words[i];
      const z = w && w.emph ? 1 + zoom * Math.max(0, 1 - (time - w.start) / 0.35) : 1;
      if (z > 1.001) { snap(ctx); ctx.drawImage(tmp, W * (1 - z) / 2, H * (1 - z) / 2, W * z, H * z); }
      if (t < 0.14 && time > 0.3) {
        const a = 1 - t / 0.14;
        if (transition === 'whip') { snap(ctx); ctx.save(); for (let k = 1; k <= 5; k++) { ctx.globalAlpha = 0.18 * a; ctx.drawImage(tmp, k * 38 * a, 0); ctx.drawImage(tmp, -k * 38 * a, 0); } ctx.restore(); }
        else if (transition === 'zoom') { snap(ctx); ctx.save(); for (let k = 1; k <= 4; k++) { const sc = 1 + 0.05 * k * a; ctx.globalAlpha = 0.22 * a; ctx.drawImage(tmp, W * (1 - sc) / 2, H * (1 - sc) / 2, W * sc, H * sc); } ctx.restore(); }
        else if (transition === 'flash') { snap(ctx); const s = 1 + 0.06 * a; ctx.drawImage(tmp, W * (1 - s) / 2, H * (1 - s) / 2, W * s, H * s); ctx.fillStyle = `rgba(255,255,255,${0.55 * a})`; ctx.fillRect(0, 0, W, H); }
      }
      if (grade && GRADES[grade]) { const [c, op] = GRADES[grade]; ctx.save(); ctx.globalCompositeOperation = op; ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    },
    pops(ctx, time) {
      for (const p of pops) {
        const dt = time - p.at; if (dt < 0 || dt >= 1.0) continue;
        const s = dt < 0.12 ? 0.6 + dt / 0.12 * 0.5 : 1.1 - Math.min(0.1, dt - 0.12); const alpha = dt > 0.85 ? (1 - dt) / 0.15 : 1;
        ctx.save(); ctx.globalAlpha = alpha; ctx.translate(W / 2, H * 0.42); ctx.rotate(-0.06); ctx.scale(s, s);
        if (popStyle === 'ribbon') { ctx.font = '800 96px Cap'; const w = ctx.measureText(p.text).width + 120; ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(-w / 2 - 30, -70); ctx.lineTo(w / 2, -70); ctx.lineTo(w / 2 + 30, 70); ctx.lineTo(-w / 2, 70); ctx.closePath(); ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#120a24'; ctx.stroke(); txt(ctx, p.text, 0, 4, 96, '#ffffff'); }
        else if (popStyle === 'sticker') { ctx.font = '800 100px Cap'; const w = ctx.measureText(p.text).width + 110; ctx.rotate(0.1); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(-w / 2 - 14, -84, w + 28, 168, 50); ctx.fill(); ctx.fillStyle = p.color; ctx.beginPath(); ctx.roundRect(-w / 2, -70, w, 140, 40); ctx.fill(); txt(ctx, p.text, 0, 4, 100, '#ffffff'); }
        else txt(ctx, p.text, 0, 0, 110, p.color);
        ctx.restore();
      }
    },
    bubble(ctx, ch, text, style = 'white') {
      let [x, y] = screenOf(ch); y = Math.max(560, y); let size = style === 'gold' ? 80 : 70;
      ctx.save(); ctx.font = `800 ${size}px Cap`; while (ctx.measureText(text).width + size * 1.1 > W - 80 && size > 30) { size -= 4; ctx.font = `800 ${size}px Cap`; } const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6; x = Math.max(w / 2 + 30, Math.min(W - w / 2 - 30, x));
      ctx.fillStyle = style === 'gold' ? '#ffd23b' : '#ffffff'; ctx.strokeStyle = '#120a24'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, h / 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 22, y - 4); ctx.lineTo(x, y + 34); ctx.lineTo(x + 18, y - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#120a24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y - h / 2 + 4); ctx.restore();
    },
    dizzy(ctx, ch, time) { const [x, y] = screenOf(ch, 0.5); for (let i = 0; i < 3; i++) { const a = time * 5 + i * 2.1; txt(ctx, '★', x + Math.cos(a) * 90, y + Math.sin(a) * 26, 54, '#ffd23b'); } },
    tear(ctx, ch, time) { const [x, y] = screenOf(ch, -0.15); const dy = (time * 160) % 120; ctx.fillStyle = 'rgba(95,200,255,0.95)'; ctx.beginPath(); ctx.ellipse(x - 40, y + dy, 12, 18, 0, 0, 7); ctx.fill(); },
    follow(ctx, k, text) {
      const a = clamp01(k * 3); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,10,36,0.88)'; ctx.beginPath(); ctx.roundRect(110, 1180, W - 220, 300, 40); ctx.fill();
      txt(ctx, text, W / 2, 1255, 64, NICO_COLORS.lime);
      ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.roundRect(W / 2 - 200, 1320, 400, 110, 55); ctx.fill(); txt(ctx, 'SUBSCRIBE', W / 2, 1376, 56, '#ffffff', 'center', '#7a0f12');
      if (k > 0.55) { const hx = W / 2 + 120, hy = 1400 + (1 - clamp01((k - 0.55) * 6)) * 120; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, hy, 26, 0, 7); ctx.fill(); }
      ctx.restore();
    },
  };
}
