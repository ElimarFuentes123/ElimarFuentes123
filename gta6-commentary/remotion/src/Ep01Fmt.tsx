// Ep01 re-cut in the "full-screen gameplay + pop-up box + one-word captions" format.
import React from 'react';
import {
  AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, Easing,
} from 'remotion';
import TL from '../../ep01-belville/timeline.json';

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const P = (p: string) => staticFile('ep01/' + p);
type Line = (typeof TL.lines)[number];
const line = (id: string) => TL.lines.find((l) => l.id === id) as Line;
const wt = (id: string, word: string, nth = 0) =>
  line(id).words.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === word)[nth].s;
const C = {blue: '#a8e6ff', navy: '#0d1b3d', yellow: '#ffe14d', pink: '#ff2d6f'};

type Clip = {at: number; to: number; src: 'd01a' | 'd01b'; from: number; cx?: number; cy?: number;
  z0?: number; z1?: number; freeze?: boolean; flip?: boolean};

// source framing: hide the other creator's burned-in labels on d01b
const rectOf = (src: string) => (src === 'd01b' ? {x0: 0, x1: 1920, y0: 70, y1: 945} : {x0: 0, x1: 1920, y0: 0, y1: 1080});

const Footage: React.FC<{c: Clip; w: number; h: number}> = ({c, w, h}) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [0, f(c.to - c.at)], [c.z0 ?? 1, c.z1 ?? 1],
    {easing: Easing.inOut(Easing.quad), extrapolateRight: 'clamp'});
  const zz = c.src === 'd01a' && w < 1000 ? z * 1.6 : z;
  const R = rectOf(c.src);
  const sc = Math.max(w / (R.x1 - R.x0), h / (R.y1 - R.y0)) * zz;
  const cx = c.cx ?? 960, cy = c.cy ?? 520;
  let left = w / 2 - cx * sc, top = h / 2 - cy * sc;
  left = Math.min(-R.x0 * sc, Math.max(w - R.x1 * sc, left));
  top = Math.min(-R.y0 * sc, Math.max(h - R.y1 * sc, top));
  const v = (
    <OffthreadVideo src={P(c.src + '.mp4')} startFrom={f(c.from)} muted
      style={{position: 'absolute', width: 1920 * sc, height: 1080 * sc, left, top,
        transform: c.flip ? 'scaleX(-1)' : undefined,
        filter: c.src === 'd01a' ? 'contrast(1.12) saturate(1.2) brightness(1.3)' : 'contrast(1.1) saturate(1.25)'}} />
  );
  return <AbsoluteFill style={{overflow: 'hidden'}}>{c.freeze ? <Freeze frame={0}>{v}</Freeze> : v}</AbsoluteFill>;
};

const S: React.FC<{at: number; to: number; children: React.ReactNode}> = ({at, to, children}) => (
  <Sequence from={f(at)} durationInFrames={Math.max(1, f(to) - f(at))} layout="none">{children}</Sequence>
);

// ---- full-screen GTA 6 background gameplay ----
const L = (id: string) => line(id).start;
const bg: Clip[] = [
  {at: 0, to: L('L2'), src: 'd01b', from: 13.0, cx: 700, z0: 1.0, z1: 1.1},
  {at: L('L2'), to: L('L4'), src: 'd01b', from: 23.0, cx: 960, z0: 1.05, z1: 1.0},
  {at: L('L4'), to: L('L5'), src: 'd01b', from: 63.0, cx: 1450, z0: 1.0, z1: 1.1},
  {at: L('L5'), to: L('L6'), src: 'd01b', from: 13.4, cx: 1100, z0: 1.12, z1: 1.0, flip: true},
  {at: L('L6'), to: L('L7'), src: 'd01b', from: 29.0, cx: 960, z0: 1.0, z1: 1.1},
  {at: L('L7'), to: L('L8'), src: 'd01b', from: 37.0, cx: 960, z0: 1.05, z1: 1.15},
  {at: L('L8'), to: L('L9'), src: 'd01b', from: 63.2, cx: 450, z0: 1.2, z1: 1.0},
  {at: L('L9'), to: TL.total, src: 'd01b', from: 24.0, cx: 1300, z0: 1.0, z1: 1.08},
];

// ---- pop-up box (the "evidence") ----
const pop: (Clip & {label?: string; circle?: boolean})[] = [
  {at: 0.1, to: L('L2'), src: 'd01a', from: 23.6, cx: 960, cy: 520, z0: 1.15, z1: 1.35, freeze: true, label: 'SAN ANDREAS · 2021'},
  {at: L('L2'), to: 7.2, src: 'd01a', from: 3.0, cx: 860, cy: 470, z0: 1.0, z1: 1.1, label: "LIL' PROBE'INN"},
  {at: 7.2, to: L('L3'), src: 'd01a', from: 11.0, cx: 900, z0: 1.0, z1: 1.1},
  {at: L('L3'), to: wt('L3', 'one') - 0.1, src: 'd01a', from: 21.4, cx: 960, z0: 1.0, z1: 1.1},
  {at: wt('L3', 'one') - 0.1, to: L('L4'), src: 'd01a', from: 23.8, cx: 960, cy: 520, z0: 1.1, z1: 1.3, freeze: true, circle: true},
  {at: L('L4'), to: wt('L5', 'there'), src: 'd01b', from: 1.0, cx: 1000, cy: 500, z0: 1.0, z1: 1.15, label: 'THE 2021 PHOTO'},
  {at: wt('L5', 'there'), to: L('L6'), src: 'd01b', from: 4.0, cx: 1000, cy: 500, z0: 1.15, z1: 1.25, label: '2021 PHOTO = GTA 6 ✅'},
  {at: L('L6'), to: L('L7'), src: 'd01b', from: 34.0, cx: 960, z0: 1.0, z1: 1.15, label: 'THE GARAGE'},
  {at: L('L7'), to: wt('L7', 'doors') - 0.05, src: 'd01b', from: 43.6, cx: 960, z0: 1.0, z1: 1.12},
  {at: wt('L7', 'doors') - 0.05, to: wt('L7', 'same') - 0.1, src: 'd01b', from: 56.2, cx: 960, z0: 1.05, z1: 1.15},
  {at: wt('L7', 'same') - 0.1, to: L('L8'), src: 'd01b', from: 59.4, cx: 960, z0: 1.05, z1: 1.15},
  {at: L('L8'), to: L('L9'), src: 'd01a', from: 23.6, cx: 960, cy: 520, z0: 1.3, z1: 1.1, freeze: true, label: 'PLANNED SINCE 2021'},
];
const BOX = {x: 100, y: 250, w: 880, h: 600};

const PopBox: React.FC<{c: (typeof pop)[number]}> = ({c}) => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 11, stiffness: 170}});
  const ring = interpolate(fr, [3, 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const r = 250, Lc = 2 * Math.PI * r;
  return (
    <div style={{position: 'absolute', left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h, borderRadius: 34,
      overflow: 'hidden', border: '7px solid #eef8ff', boxShadow: '0 18px 50px rgba(0,0,0,.6), 0 0 30px rgba(168,230,255,.5)',
      transform: `scale(${0.6 + 0.4 * sp})`, opacity: Math.min(1, sp * 1.4)}}>
      <Footage c={c} w={BOX.w - 14} h={BOX.h - 14} />
      {c.circle && (
        <svg width={BOX.w} height={BOX.h} style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={430} cy={280} r={r} fill="none" stroke={C.pink} strokeWidth={12} strokeDasharray={Lc}
            strokeDashoffset={Lc * (1 - ring)} transform="rotate(-90 430 280)" style={{filter: `drop-shadow(0 0 10px ${C.pink})`}} />
        </svg>
      )}
      {c.label && (
        <div style={{position: 'absolute', left: 22, bottom: 20, fontFamily: 'Anton', fontSize: 40, letterSpacing: 2,
          color: C.navy, background: C.yellow, padding: '4px 18px', borderRadius: 10}}>{c.label}</div>
      )}
    </div>
  );
};

// ---- one word at a time, center screen ----
const KEY = new Set(['gta', '6', '6.', 'five', 'years', '2021,', 'ufo', 'house.', 'crazy.', 'belville.', 'creepy', 'garage.',
  'simulation.', 'real.', 'person.', 'hiding?', 'subscribe', 'same']);
const Word: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  for (const l of TL.lines) {
    if (t < l.start - 0.05 || t > l.start + l.dur + 0.15) continue;
    const w = [...l.words].reverse().find((x) => t >= x.s - 0.03);
    if (!w) return null;
    const sp = spring({frame: fr - f(w.s - 0.03), fps: FPS, config: {damping: 10, stiffness: 260}});
    const key = KEY.has(w.w.toLowerCase());
    const txt = w.w.replace(/[.,!?]$/, '').toUpperCase();
    return (
      <div style={{position: 'absolute', top: 1040, width: 1080, textAlign: 'center', fontFamily: 'Anton',
        fontSize: txt.length > 9 ? 150 : 175, lineHeight: 1, letterSpacing: 2,
        color: key ? C.yellow : C.blue, transform: `scale(${0.7 + 0.3 * sp}) rotate(${key ? -3 : 0}deg)`,
        WebkitTextStroke: `14px ${C.navy}`, paintOrder: 'stroke fill', textShadow: `0 12px 0 ${C.navy}, 0 0 30px rgba(0,0,0,.5)`}}>
        {txt}
      </div>
    );
  }
  return null;
};

const Flash: React.FC = () => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: interpolate(fr, [0, 5], [0.7, 0], {extrapolateRight: 'clamp'})}} />;
};

const Shake: React.FC<{children: React.ReactNode; at: number[]}> = ({children, at}) => {
  const fr = useCurrentFrame();
  let dx = 0, dy = 0;
  for (const a of at) {
    const d = fr - f(a);
    if (d >= 0 && d < 12) { const k = (12 - d) / 12; dx += Math.sin(d * 2.3) * 20 * k; dy += Math.cos(d * 3.1) * 14 * k; }
  }
  return <AbsoluteFill style={{transform: `translate(${dx}px,${dy}px) scale(1.03)`}}>{children}</AbsoluteFill>;
};

const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 10}});
  const subbed = fr >= 52;
  return (
    <div style={{position: 'absolute', left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h, borderRadius: 34,
      border: '7px solid #eef8ff', background: 'rgba(13,27,61,.92)', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * sp})`}}>
      <Img src={staticFile('profile_picture.png')} style={{width: 230, height: 230, borderRadius: 115, border: '6px solid #00f0ff'}} />
      <div style={{marginTop: 22, fontFamily: 'Anton', fontSize: 58, color: '#fff'}}>Vice City Files</div>
      <div style={{marginTop: 18, fontFamily: 'Anton', fontSize: 56, letterSpacing: 3, padding: '8px 50px', borderRadius: 50,
        background: subbed ? '#555' : '#ff0033', color: '#fff', transform: `scale(${fr > 45 && fr < 55 ? 0.9 : 1})`}}>
        {subbed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}
      </div>
    </div>
  );
};

export const Ep01Fmt: React.FC = () => {
  const cuts = [...new Set([...bg.map((b) => b.at), ...pop.map((p) => p.at)])].filter((a) => a > 0.2).sort((a, b) => a - b);
  const bgCuts = bg.map((b) => b.at).filter((a) => a > 0.2);
  const boomAt = [wt('L5', 'there'), wt('L1', 'five')];
  const glitchAt = [wt('L7', "it's", 0), wt('L7', 'doors'), wt('L7', 'same')];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Shake at={boomAt}>
        {bg.map((c, i) => <S key={'bg' + i} at={c.at} to={c.to}><Footage c={c} w={1080} h={1920} /></S>)}
        <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 70%,rgba(0,0,0,.35))'}} />
        {pop.map((c, i) => <S key={'pp' + i} at={c.at} to={c.to}><PopBox c={c} /></S>)}
        <S at={L('L9')} to={TL.total}><EndCard /></S>
        {bgCuts.map((c, i) => <S key={'fl' + i} at={c} to={c + 0.2}><Flash /></S>)}
      </Shake>
      <Word />
      <div style={{position: 'absolute', bottom: 70, width: 1080, textAlign: 'center', fontFamily: 'Anton', fontSize: 34,
        letterSpacing: 4, color: 'rgba(255,255,255,.55)'}}>@VICECITYFILES</div>

      <Audio src={P('music.wav')} volume={(fr) => {
        const t = fr / FPS;
        const talking = TL.lines.some((l) => t > l.start - 0.1 && t < l.start + l.dur + 0.1);
        const base = interpolate(t, [0, 0.5, TL.total - 1.5, TL.total], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
        const creepy = t > L('L6') - 0.3 && t < L('L8') ? 0.5 : 1;
        return base * creepy * (talking ? 0.16 : 0.35);
      }} />
      {TL.lines.map((l) => <Sequence key={l.id} from={f(l.start)} layout="none"><Audio src={P(`vo/${l.id}.wav`)} /></Sequence>)}
      {cuts.map((c, i) => <Sequence key={'wh' + i} from={Math.max(0, f(c) - 4)} layout="none"><Audio src={P('sfx/whoosh.wav')} volume={0.25} /></Sequence>)}
      {boomAt.map((b, i) => <Sequence key={'bm' + i} from={f(b)} layout="none"><Audio src={P('sfx/boom.wav')} volume={0.55} /></Sequence>)}
      <Sequence from={f(wt('L3', 'one') + 0.05)} layout="none"><Audio src={P('sfx/shutter.wav')} volume={0.6} /></Sequence>
      <Sequence from={f(L('L6') - 0.2)} layout="none"><Audio src={P('sfx/riser.wav')} volume={0.35} /></Sequence>
      {glitchAt.map((g, i) => <Sequence key={'gl' + i} from={f(g)} layout="none"><Audio src={P('sfx/glitch.wav')} volume={0.3} /></Sequence>)}
      {pop.map((p, i) => <Sequence key={'po' + i} from={f(p.at)} layout="none"><Audio src={P('sfx/pop.wav')} volume={0.3} /></Sequence>)}
    </AbsoluteFill>
  );
};
