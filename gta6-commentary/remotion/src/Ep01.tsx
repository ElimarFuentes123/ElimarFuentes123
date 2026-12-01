import React from 'react';
import {
  AbsoluteFill, Audio, Freeze, OffthreadVideo, Img, Sequence, interpolate, spring,
  staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import TL from '../../ep01-belville/timeline.json';

export const FPS = 30;
export const TOTAL = Math.ceil(TL.total * FPS);
const f = (s: number) => Math.round(s * FPS);
const P = (p: string) => staticFile('ep01/' + p);

type Line = (typeof TL.lines)[number];
const line = (id: string) => TL.lines.find((l) => l.id === id) as Line;
const wt = (id: string, word: string, nth = 0) => {
  const ws = line(id).words.filter((w) => w.w.toLowerCase().replace(/[^a-z0-9']/g, '') === word);
  return ws[nth].s;
};
const end = (id: string) => line(id).start + line(id).dur + 0.22;

// ---- colors (synthwave case-file look) ----
const C = {bg: '#0b0620', pink: '#ff2d6f', cyan: '#00f0ff', yellow: '#ffd23f', white: '#fff'};
const PANEL = {y: 250, h: 1350};

// ---- shot list ----
type Shot = {
  at: number; to: number; src: 'd01a' | 'd01b'; from: number; cx?: number; cy?: number;
  z0?: number; z1?: number; freeze?: boolean; label?: string;
};
const shots: Shot[] = [
  {at: 0, to: 2.6, src: 'd01b', from: 23.5, cx: 1000, z0: 1.18, z1: 1.0, label: 'GTA 6 · 2026'},
  {at: 2.6, to: line('L2').start, src: 'd01a', from: 23.6, cx: 960, cy: 520, z0: 1.0, z1: 1.2, freeze: true, label: 'SAN ANDREAS · 2021'},
  {at: line('L2').start, to: 6.6, src: 'd01a', from: 3.0, cx: 860, cy: 480, z0: 1.0, z1: 1.12, label: 'GTA SAN ANDREAS · 2021'},
  {at: 6.6, to: 8.6, src: 'd01a', from: 7.0, cx: 900, z0: 1.05, z1: 1.15},
  {at: 8.6, to: line('L3').start, src: 'd01a', from: 11.0, cx: 940, z0: 1.0, z1: 1.12, label: "LIL' PROBE'INN"},
  {at: line('L3').start, to: wt('L3', 'one') - 0.1, src: 'd01a', from: 21.4, cx: 960, z0: 1.0, z1: 1.1},
  {at: wt('L3', 'one') - 0.1, to: line('L4').start, src: 'd01a', from: 23.8, cx: 960, cy: 520, z0: 1.0, z1: 1.3, freeze: true},
  {at: line('L4').start, to: line('L5').start, src: 'd01b', from: 0.3, cx: 1000, cy: 520, z0: 1.0, z1: 1.18, label: 'THE 2021 PHOTO'},
  // L5 split handled separately until 'same' (3rd)
  {at: wt('L5', 'same', 2), to: line('L6').start, src: 'd01b', from: 29.0, cx: 1000, z0: 1.0, z1: 1.12, label: 'BELVILLE, LEONIDA'},
  {at: line('L6').start, to: line('L7').start, src: 'd01b', from: 34.0, cx: 960, z0: 1.0, z1: 1.2},
  {at: line('L7').start, to: wt('L7', 'doors') - 0.05, src: 'd01b', from: 43.6, cx: 960, z0: 1.0, z1: 1.15},
  {at: wt('L7', 'doors') - 0.05, to: wt('L7', 'same') - 0.1, src: 'd01b', from: 56.2, cx: 960, z0: 1.05, z1: 1.2},
  {at: wt('L7', 'same') - 0.1, to: line('L8').start, src: 'd01b', from: 59.4, cx: 960, z0: 1.05, z1: 1.2},
  {at: line('L8').start, to: line('L9').start, src: 'd01b', from: 62.8, cx: 1000, z0: 1.3, z1: 1.0},
  {at: line('L9').start, to: TL.total, src: 'd01b', from: 24.0, cx: 1000, z0: 1.1, z1: 1.2},
];
const SPLIT = {at: line('L5').start, to: wt('L5', 'same', 2)};

// ---- building blocks ----
const Footage: React.FC<{s: Shot; w: number; h: number}> = ({s, w, h}) => {
  const fr = useCurrentFrame();
  const dur = f(s.to - s.at);
  const z = interpolate(fr, [0, dur], [s.z0 ?? 1, s.z1 ?? 1], {easing: Easing.inOut(Easing.quad), extrapolateRight: 'clamp'});
  const R = s.src === 'd01b' ? {x0: 0, x1: 1920, y0: 70, y1: 945} : {x0: 0, x1: 1920, y0: 0, y1: 1080};
  const base = Math.max(w / (R.x1 - R.x0), h / (R.y1 - R.y0));
  const sc = base * z;
  const cx = s.cx ?? 960, cy = s.cy ?? 520;
  let left = w / 2 - cx * sc, top = h / 2 - cy * sc;
  left = Math.min(-R.x0 * sc, Math.max(w - R.x1 * sc, left));
  top = Math.min(-R.y0 * sc, Math.max(h - R.y1 * sc, top));
  const v = (
    <OffthreadVideo src={P(s.src + '.mp4')} startFrom={f(s.from)} muted
      style={{position: 'absolute', width: 1920 * sc, height: 1080 * sc, left, top,
        filter: s.src === 'd01a' ? 'contrast(1.12) saturate(1.2) brightness(1.3)' : 'contrast(1.1) saturate(1.2) brightness(1.03)'}} />
  );
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {s.freeze ? <Freeze frame={0}>{v}</Freeze> : v}
      {/* teal/magenta grade + vignette */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg,rgba(255,45,111,.10),rgba(0,240,255,.08))', mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 160px rgba(0,0,0,.75)'}} />
    </AbsoluteFill>
  );
};

const Chip: React.FC<{text: string; color?: string; x?: number; y?: number; size?: number; bottom?: number}> = ({text, color = C.cyan, x = 40, y, size = 44, bottom = 40}) => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 12}});
  return (
    <div style={{position: 'absolute', left: x, ...(y !== undefined ? {top: y} : {bottom}), transform: `translateX(${(1 - sp) * -120}px)`, opacity: sp,
      fontFamily: 'Anton', fontSize: size, letterSpacing: 3, color: C.bg, background: color, padding: '6px 22px',
      boxShadow: `0 0 24px ${color}`}}>{text}</div>
  );
};

const Panel: React.FC<{children: React.ReactNode; y?: number; h?: number}> = ({children, y = PANEL.y, h = PANEL.h}) => (
  <div style={{position: 'absolute', left: 0, top: y, width: 1080, height: h, overflow: 'hidden',
    borderTop: `6px solid ${C.pink}`, borderBottom: `6px solid ${C.cyan}`}}>{children}</div>
);

const Flash: React.FC = () => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: interpolate(fr, [0, 5], [0.85, 0], {extrapolateRight: 'clamp'})}} />;
};

const BigText: React.FC<{text: string; color?: string; y?: number; size?: number; rot?: number}> = ({text, color = C.yellow, y = 330, size = 120, rot = -3}) => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 9, stiffness: 160}});
  return (
    <div style={{position: 'absolute', top: y, width: 1080, textAlign: 'center', fontFamily: 'Anton', fontSize: size,
      lineHeight: 1, color, transform: `scale(${0.4 + 0.6 * sp}) rotate(${rot}deg)`, opacity: Math.min(1, sp * 1.5),
      WebkitTextStroke: '6px #12061f', paintOrder: 'stroke fill', textShadow: '0 10px 0 #12061f, 0 0 40px rgba(255,45,111,.7)'}}>
      {text}
    </div>
  );
};

const Circle: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [0, 12], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const L = 2 * Math.PI * r;
  return (
    <svg width={1080} height={PANEL.h} style={{position: 'absolute', left: 0, top: 0}}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={C.pink} strokeWidth={14} strokeLinecap="round"
        strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(-90 ${x} ${y})`}
        style={{filter: `drop-shadow(0 0 12px ${C.pink})`}} />
    </svg>
  );
};

const Arrow: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => {
  const fr = useCurrentFrame();
  const bob = Math.sin(fr / 4) * 14;
  const sp = spring({frame: fr, fps: FPS, config: {damping: 10}});
  return (
    <svg width={200} height={200} viewBox="0 0 100 100" style={{position: 'absolute', left: x, top: y,
      transform: `rotate(${rot}deg) translateY(${bob}px) scale(${sp})`}}>
      <path d="M50 95 L15 55 L38 55 L38 5 L62 5 L62 55 L85 55 Z" fill={C.yellow} stroke="#12061f" strokeWidth={6} />
    </svg>
  );
};

// word-by-word captions, chunks of up to 3 words
const Captions: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  for (const l of TL.lines) {
    if (t < l.start || t > l.start + l.dur + 0.2) continue;
    const ws = l.words;
    const chunks: (typeof ws)[] = [];
    for (let i = 0; i < ws.length; i += 3) chunks.push(ws.slice(i, i + 3));
    const ch = [...chunks].reverse().find((c) => t >= c[0].s) ?? chunks[0];
    const chStart = f(ch[0].s);
    const pop = spring({frame: fr - chStart, fps: FPS, config: {damping: 11, stiffness: 200}});
    return (
      <div style={{position: 'absolute', top: 1235, width: 1080, display: 'flex', justifyContent: 'center', flexWrap: 'wrap',
        gap: '0 22px', padding: '0 60px', transform: `scale(${0.85 + 0.15 * pop})`}}>
        {ch.map((w, i) => {
          const on = t >= w.s;
          const active = on && (i === ch.length - 1 || t < ch[i + 1].s);
          return (
            <span key={i} style={{fontFamily: 'Anton', fontSize: 98, lineHeight: 1.05, textTransform: 'uppercase',
              color: active ? C.yellow : C.white, opacity: on ? 1 : 0.35,
              WebkitTextStroke: '10px #000', paintOrder: 'stroke fill',
              textShadow: '0 8px 0 #000'}}>{w.w}</span>
          );
        })}
      </div>
    );
  }
  return null;
};

const Header: React.FC = () => {
  const fr = useCurrentFrame();
  const blink = Math.floor(fr / 15) % 2 === 0;
  return (
    <div style={{position: 'absolute', top: 120, left: 0, width: 1080, height: 110, display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', padding: '0 40px'}}>
      <div style={{fontFamily: 'Anton', fontSize: 58, letterSpacing: 2, color: C.white}}>
        VICE CITY <span style={{color: C.cyan, textShadow: `0 0 18px ${C.cyan}`}}>FILES</span>
      </div>
      <div style={{fontFamily: 'Anton', fontSize: 40, color: C.pink, border: `5px solid ${C.pink}`, padding: '2px 16px',
        transform: 'rotate(-4deg)', letterSpacing: 3}}>
        <span style={{opacity: blink ? 1 : 0.25}}>●</span> CASE #001
      </div>
    </div>
  );
};

const Progress: React.FC = () => {
  const fr = useCurrentFrame();
  return <div style={{position: 'absolute', top: PANEL.y - 14, left: 0, height: 8, width: (fr / TOTAL) * 1080,
    background: `linear-gradient(90deg,${C.pink},${C.cyan})`, boxShadow: `0 0 12px ${C.cyan}`}} />;
};

const Bg: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg,#1b0a3a 0%,${C.bg} 45%,#1b0a3a 100%)`}}>
      <div style={{position: 'absolute', left: -200, right: -200, bottom: 0, height: 420,
        backgroundImage: `linear-gradient(90deg,rgba(0,240,255,.35) 2px,transparent 2px),linear-gradient(0deg,rgba(0,240,255,.35) 2px,transparent 2px)`,
        backgroundSize: '90px 60px', backgroundPosition: `0 ${(fr * 2) % 60}px`,
        transform: 'perspective(500px) rotateX(60deg)', transformOrigin: 'bottom'}} />
    </AbsoluteFill>
  );
};

const Shake: React.FC<{children: React.ReactNode; at: number[]}> = ({children, at}) => {
  const fr = useCurrentFrame();
  let dx = 0, dy = 0;
  for (const a of at) {
    const d = fr - f(a);
    if (d >= 0 && d < 12) { const k = (12 - d) / 12; dx += Math.sin(d * 2.3) * 22 * k; dy += Math.cos(d * 3.1) * 16 * k; }
  }
  return <AbsoluteFill style={{transform: `translate(${dx}px,${dy}px)`}}>{children}</AbsoluteFill>;
};

const S: React.FC<{at: number; to: number; children: React.ReactNode}> = ({at, to, children}) => (
  <Sequence from={f(at)} durationInFrames={Math.max(1, f(to) - f(at))} layout="none">{children}</Sequence>
);

const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const sp = spring({frame: fr, fps: FPS, config: {damping: 10}});
  const press = fr > 45 && fr < 55 ? 0.9 : 1;
  const subbed = fr >= 52;
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 380}}>
      <Img src={staticFile('profile_picture.png')} style={{width: 300, height: 300, borderRadius: 150,
        border: `8px solid ${C.cyan}`, boxShadow: `0 0 50px ${C.cyan}`, transform: `scale(${sp})`}} />
      <div style={{marginTop: 40, fontFamily: 'Anton', fontSize: 64, color: C.white, opacity: sp}}>Vice City Files</div>
      <div style={{marginTop: 30, fontFamily: 'Anton', fontSize: 70, letterSpacing: 4, padding: '14px 60px', borderRadius: 60,
        background: subbed ? '#555' : '#ff0033', color: '#fff', transform: `scale(${sp * press})`}}>
        {subbed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}
      </div>
    </AbsoluteFill>
  );
};

// ---- main ----
export const Ep01: React.FC = () => {
  const cuts = [...shots.map((s) => s.at), SPLIT.at].filter((a) => a > 0.1).sort((a, b) => a - b);
  const boomAt = [wt('L5', 'there'), wt('L1', 'five')];
  const glitchAt = [wt('L7', "it's", 0), wt('L7', 'doors'), wt('L7', 'same')];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Bg />
      <Shake at={boomAt}>
        {shots.map((s, i) => (
          <S key={i} at={s.at} to={s.to}>
            <Panel>
              <Footage s={s} w={1080} h={PANEL.h} />
              {s.label && <Chip text={s.label} />}
            </Panel>
          </S>
        ))}
        {/* split screen: 2021 photo vs GTA 6 */}
        <S at={SPLIT.at} to={SPLIT.to}>
          <Panel y={PANEL.y} h={668}>
            <Footage s={{at: SPLIT.at, to: SPLIT.to, src: 'd01b', from: 1.0, cx: 1000, cy: 520, z0: 1.0, z1: 1.08}} w={1080} h={668} />
            <Chip text="2021 · SAN ANDREAS PHOTO" color={C.pink} y={30} />
          </Panel>
          <Panel y={PANEL.y + 682} h={668}>
            <Footage s={{at: SPLIT.at, to: SPLIT.to, src: 'd01b', from: 23.5, cx: 1000, cy: 520, z0: 1.0, z1: 1.08}} w={1080} h={668} />
            <Chip text="2026 · GTA 6" />
          </Panel>
          <div style={{position: 'absolute', top: PANEL.y + 610, left: 440, width: 200, height: 140, display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: 80, color: C.yellow,
            WebkitTextStroke: '6px #12061f', paintOrder: 'stroke fill'}}>VS</div>
        </S>
        {/* pop-ups */}
        <S at={0.15} to={2.6}><BigText text="HIDDEN FOR 5 YEARS" size={118} y={300} /></S>
        <S at={wt('L1', 'before')} to={line('L2').start}><BigText text="IN 2021?!" color={C.cyan} y={300} size={130} /></S>
        <S at={wt('L3', 'one') + 0.1} to={line('L4').start}>
          <div style={{position: 'absolute', top: PANEL.y}}><Circle x={540} y={560} r={430} /></div>
          <Arrow x={440} y={PANEL.y + 1000} rot={180} />
        </S>
        <S at={wt('L4', 'first')} to={wt('L4', 'everybody')}><BigText text="FIRST LOOK AT GTA 6?" size={100} y={330} /></S>
        <S at={wt('L4', 'everybody')} to={line('L5').start}><BigText text="&quot;FANS ARE CRAZY&quot; 🙄" color={C.white} size={96} y={330} rot={3} /></S>
        <S at={wt('L5', 'there')} to={wt('L5', 'same', 0)}><BigText text="SAME HOUSE 🤯" size={130} y={PANEL.y + 230} rot={0} /></S>
        <S at={wt('L6', 'somebody')} to={line('L7').start}><BigText text="😨 SOMEONE LIVES HERE" color={C.pink} size={96} y={330} rot={2} /></S>
        <S at={wt('L7', "it's", 0)} to={wt('L7', 'doors') - 0.05}><BigText text="&quot;IT'S A SIMULATION&quot;" color={C.pink} size={100} y={330} /></S>
        <S at={wt('L7', 'doors') - 0.05} to={wt('L7', 'same') - 0.1}><BigText text="&quot;THE DOORS AREN'T REAL&quot;" color={C.pink} size={86} y={330} rot={2} /></S>
        <S at={wt('L7', 'same') - 0.1} to={line('L8').start}><BigText text="&quot;IT'S THE SAME PERSON&quot;" color={C.pink} size={90} y={330} /></S>
        <S at={wt('L8', 'so')} to={line('L9').start}><BigText text="WHAT ELSE ARE THEY HIDING? 👀" color={C.cyan} size={84} y={330} rot={0} /></S>
        <S at={line('L9').start} to={TL.total}>
          <AbsoluteFill style={{top: PANEL.y, height: PANEL.h, background: 'rgba(11,6,32,.72)'}} />
          <EndCard />
        </S>
        {cuts.map((c, i) => <S key={'fl' + i} at={c} to={c + 0.2}><Flash /></S>)}
      </Shake>
      <Header />
      <Progress />
      <Captions />

      {/* ---- audio ---- */}
      <Audio src={P('music.wav')} volume={(fr) => {
        const t = fr / FPS;
        const talking = TL.lines.some((l) => t > l.start - 0.1 && t < l.start + l.dur + 0.1);
        const base = interpolate(t, [0, 0.5, TL.total - 1.5, TL.total], [0, 1, 1, 0], {extrapolateRight: 'clamp'});
        const creepy = t > line('L6').start - 0.3 && t < line('L8').start ? 0.5 : 1;
        return base * creepy * (talking ? 0.16 : 0.35);
      }} />
      {TL.lines.map((l) => (
        <Sequence key={l.id} from={f(l.start)} layout="none"><Audio src={P(`vo/${l.id}.wav`)} volume={1} /></Sequence>
      ))}
      {cuts.map((c, i) => <Sequence key={'wh' + i} from={Math.max(0, f(c) - 4)} layout="none"><Audio src={P('sfx/whoosh.wav')} volume={0.3} /></Sequence>)}
      {boomAt.map((b, i) => <Sequence key={'bm' + i} from={f(b)} layout="none"><Audio src={P('sfx/boom.wav')} volume={0.55} /></Sequence>)}
      <Sequence from={f(wt('L3', 'one') + 0.05)} layout="none"><Audio src={P('sfx/shutter.wav')} volume={0.6} /></Sequence>
      <Sequence from={f(line('L6').start - 0.2)} layout="none"><Audio src={P('sfx/riser.wav')} volume={0.35} /></Sequence>
      {glitchAt.map((g, i) => <Sequence key={'gl' + i} from={f(g)} layout="none"><Audio src={P('sfx/glitch.wav')} volume={0.3} /></Sequence>)}
      {[wt('L4', 'first'), wt('L4', 'everybody'), wt('L6', 'somebody'), wt('L8', 'so'), line('L9').start + 1.5].map((p, i) => (
        <Sequence key={'pp' + i} from={f(p)} layout="none"><Audio src={P('sfx/pop.wav')} volume={0.4} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
