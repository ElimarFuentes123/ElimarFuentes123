import React, {useEffect, useState} from 'react';
import {AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';

type Rank = {n: number; animal: string; emoji: string; tier: string; verdict: string};
type Line = {start: number; end: number; seg: string; meme?: string | null};
type Word = {w: string; start: number; end: number; line: number; emph: boolean};
type Shot = {src: string; start: number; end: number; intro?: string | null; meme?: boolean | null; speed?: number | null};
export type Timeline = {
  fps: number; total: number; title: string; topic: string;
  ranks: Record<string, Rank>; lines: Line[]; words: Word[]; shots: Shot[];
  accent?: string; tierLabel?: string; titleTop?: string; emojis?: Record<string, string>; hookSticker?: string; shakeWords?: string[];
};

const INK = '#14112b';
const TIER: Record<string, string> = {S: '#ff4d5e', A: '#ff9a3c', B: '#ffd93d', C: '#5ee07a', D: '#46b7ff'};
const DEFAULT_EMOJI: Record<string, string> = {
  betray: '🔪', did: '😈', mailman: '📬', nugget: '🍗', own: '💀', forgot: '🧠', stranger: '👋',
  snitch: '🐀', turkey: '🦃', louder: '📢', hands: '🤲', heist: '💰', planning: '😈', hostage: '🔒',
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const backOut = (x: number) => {
  const c1 = 1.9, c3 = c1 + 1, p = clamp(x) - 1;
  return 1 + c3 * p * p * p + c1 * p * p;
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-z]/g, '');

const stroke = (w: number, sh = 0): React.CSSProperties => ({
  WebkitTextStroke: `${w}px ${INK}`, paintOrder: 'stroke fill', textShadow: sh ? `0 ${sh}px 0 ${INK}` : undefined,
});

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fonts = [new FontFace('Lucky', `url(${staticFile('LuckiestGuy.woff2')})`), new FontFace('Lilita', `url(${staticFile('LilitaOne.woff2')})`)];
    Promise.all(fonts.map((f) => f.load())).then((ls) => { ls.forEach((f) => document.fonts.add(f)); continueRender(h); });
  }, [h]);
};

export const Ranking: React.FC<Timeline> = (T) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / T.fps;
  const emojis = {...DEFAULT_EMOJI, ...(T.emojis || {})};
  const AC = T.accent || '#ffc924';
  const shakeWords = T.shakeWords || ['louder', 'hostage', 'heist'];

  const segStart = (seg: string) => T.lines.find((l) => l.seg === seg)?.start ?? T.total;
  const segOrder = Array.from(new Set(T.lines.map((l) => l.seg)));
  const segEnd = (seg: string) => { const i = segOrder.indexOf(seg); return i + 1 < segOrder.length ? segStart(segOrder[i + 1]) : T.total; };
  const outroStart = segStart('outro');
  const inOutro = t >= outroStart;
  const curLine = T.lines.findIndex((l, i) => t >= l.start && (i + 1 >= T.lines.length || t < T.lines[i + 1].start));
  const curSeg = curLine >= 0 ? T.lines[curLine].seg : 'hook';
  const shotIdx = T.shots.findIndex((s) => t >= s.start && t < s.end);
  const shot = T.shots[Math.max(0, shotIdx)];
  const introShot = shot?.intro ? shot : null;
  const introOf = (seg: string) => T.shots.find((s) => s.intro === seg)?.start ?? segStart(seg);

  // ---------- camera: slow push + punch-ins + shake + whip ----------
  let zoom = 1 + 0.045 * clamp((t - shot.start) / Math.max(0.5, shot.end - shot.start));
  let sx = 0, sy = 0, whipX = 0, whipBlur = 0, flash = 0;
  for (const w of T.words) {
    const d = t - w.start;
    if (w.emph && d >= 0 && d < 1.2) zoom += 0.075 * (d < 0.08 ? d / 0.08 : Math.exp(-(d - 0.08) / 0.3));
    if (w.emph && shakeWords.includes(norm(w.w)) && d >= 0 && d < 0.5) { const a = 14 * Math.exp(-d / 0.12); sx += a * Math.sin(d * 95); sy += a * Math.cos(d * 77); }
  }
  for (const s of T.shots) {
    const d = t - s.start;
    if ((s.intro || s.meme) && d >= 0 && d < 0.7) {
      zoom += (s.meme ? 0.1 : 0.16) * Math.exp(-d / 0.22);
      const a = 18 * Math.exp(-d / 0.14); sx += a * Math.sin(d * 88); sy += a * Math.cos(d * 70);
      flash = Math.max(flash, 0.85 * (1 - clamp(d / 0.16)));
    }
    if (s.intro && d >= 0 && d < 0.2) { whipX = 300 * (1 - easeOut(d / 0.2)); whipBlur = 22 * (1 - d / 0.2); }
  }
  zoom = Math.min(zoom, 1.32);

  // ---------- captions ----------
  type Chunk = {words: Word[]; start: number; end: number};
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  T.words.forEach((w, i) => {
    cur.push(w);
    const nx = T.words[i + 1];
    if (!nx || nx.line !== w.line || /[.?!,]$/.test(w.w) || cur.length >= 3) { chunks.push({words: cur, start: cur[0].start, end: 0}); cur = []; }
  });
  chunks.forEach((c, i) => { const last = c.words[c.words.length - 1]; c.end = Math.min(i + 1 < chunks.length ? chunks[i + 1].start : T.total, last.end + 0.35); });
  const chunk = chunks.find((c) => t >= c.start && t < c.end);
  const hideCaps = !!introShot || inOutro;

  // ---------- emoji pops ----------
  const pops = introShot ? [] : T.words.filter((w) => w.emph && emojis[norm(w.w)] && t >= w.start && t < w.start + 0.95);

  const revealed = (seg: string) => t >= introOf(seg);
  const rankEntries = Object.entries(T.ranks).sort((a, b) => a[1].n - b[1].n);

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden', fontFamily: 'Lucky'}}>
      {/* footage */}
      <AbsoluteFill style={{transform: `translate(${sx + whipX}px, ${sy}px) scale(${zoom})`,
        filter: `saturate(1.14) contrast(1.06) blur(${whipBlur + (inOutro ? 7 * easeOut((t - outroStart) / 0.4) : 0)}px)`}}>
        <OffthreadVideo src={staticFile('base.mp4')} muted style={{width: '100%', height: '100%'}} />
      </AbsoluteFill>
      {/* vignette + top/bottom shade for text legibility */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,.45) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,30,.62) 0%, rgba(10,6,30,0) 38%)'}} />
      {introShot && <AbsoluteFill style={{background: 'rgba(10,6,30,.38)'}} />}
      {inOutro && <AbsoluteFill style={{background: `rgba(16,8,48,${0.62 * easeOut((t - outroStart) / 0.4)})`}} />}

      {/* title */}
      {!inOutro && (
        <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', lineHeight: 1}}>
          <div style={{fontFamily: 'Lilita', fontSize: 50, color: '#fff', letterSpacing: 2, ...stroke(10, 5)}}>{T.titleTop || 'RANKING ANIMALS BY'}</div>
          <div style={{fontSize: 60, color: AC, marginTop: 10, ...stroke(13, 7)}}>{T.topic}</div>
        </div>
      )}

      {/* rank list */}
      {!inOutro && (
        <div style={{position: 'absolute', top: 330, left: 34}}>
          {rankEntries.map(([seg, r]) => {
            const on = revealed(seg);
            const d = t - introOf(seg);
            const pop = on ? backOut(d / 0.35) : 1;
            const active = curSeg === seg;
            return (
              <div key={seg} style={{display: 'flex', alignItems: 'center', height: 64, width: 430, marginBottom: 10, borderRadius: 18,
                background: active ? AC : 'rgba(20,17,43,.74)', border: `5px solid ${INK}`,
                transform: `scale(${active ? 1.06 : 1})`, transformOrigin: 'left center', boxShadow: active ? `0 0 30px ${AC}` : 'none'}}>
                <div style={{width: 64, height: 64, marginLeft: -5, borderRadius: 16, border: `5px solid ${INK}`, background: on ? TIER[r.tier] : '#6b6880',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: INK, paddingTop: 6}}>{r.n}</div>
                <div style={{marginLeft: 14, fontSize: 38, paddingTop: 6, color: active ? INK : '#fff', transform: `scale(${pop})`, transformOrigin: 'left center',
                  ...(active ? {} : stroke(6))}}>
                  {on ? <>{r.animal} <span style={{fontFamily: 'Noto Color Emoji', WebkitTextStroke: 0}}>{r.emoji}</span></> : <span style={{opacity: 0.55}}>???</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* hook sticker */}
      {curSeg === 'hook' && t > 0.25 && (
        <div style={{position: 'absolute', top: 1380, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{background: '#ff4d5e', border: `7px solid ${INK}`, borderRadius: 26, padding: '18px 34px 8px', fontSize: 58, color: '#fff',
            transform: `rotate(-4deg) scale(${backOut((t - 0.25) / 0.35)})`, boxShadow: `0 10px 0 ${INK}`, ...stroke(8)}}>
            {T.hookSticker || 'WAIT FOR #1'} <span style={{fontFamily: 'Noto Color Emoji', WebkitTextStroke: 0}}>😈</span>
          </div>
        </div>
      )}

      {/* big rank slam */}
      {introShot && (() => {
        const r = T.ranks[introShot.intro as string]; const d = t - introShot.start;
        const s = d < 0.28 ? 2.4 - 1.4 * backOut(d / 0.28) : 1;
        return (
          <div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', lineHeight: 0.9}}>
            <div style={{fontSize: 420, color: TIER[r.tier], transform: `rotate(-6deg) scale(${s})`, ...stroke(24, 18)}}>#{r.n}</div>
            <div style={{fontSize: 128, color: '#fff', marginTop: 10, opacity: clamp((d - 0.15) / 0.15), transform: `translateY(${30 * (1 - easeOut((d - 0.15) / 0.25))}px)`, ...stroke(18, 10)}}>
              {r.animal} <span style={{fontFamily: 'Noto Color Emoji', WebkitTextStroke: 0}}>{r.emoji}</span>
            </div>
            <div style={{display: 'inline-block', marginTop: 26, fontFamily: 'Lilita', fontSize: 50, color: INK, background: TIER[r.tier], border: `6px solid ${INK}`,
              borderRadius: 18, padding: '10px 26px', opacity: clamp((d - 0.35) / 0.15), boxShadow: `0 8px 0 ${INK}`}}>{T.tierLabel || 'TIER'}: {r.tier}</div>
          </div>
        );
      })()}

      {/* verdict stamp on the last line of each rank */}
      {!inOutro && T.ranks[curSeg] && (() => {
        const segLines = T.lines.filter((l) => l.seg === curSeg); const st = segLines[segLines.length - 1].start + 0.25;
        if (t < st || t >= segEnd(curSeg)) return null;
        const d = t - st; const r = T.ranks[curSeg];
        return (
          <div style={{position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{border: `9px solid #ff2e45`, color: '#ff2e45', background: 'rgba(255,255,255,.93)', borderRadius: 14, padding: '16px 30px 4px', fontSize: 64,
              transform: `rotate(-7deg) scale(${d < 0.2 ? 1.9 - 0.9 * easeOut(d / 0.2) : 1})`, opacity: clamp(d / 0.08), boxShadow: `0 10px 0 ${INK}`}}>{r.verdict}</div>
          </div>
        );
      })()}

      {/* emoji pops */}
      {pops.map((w, i) => {
        const d = t - w.start; const left = T.words.indexOf(w) % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', top: 1000, left: left ? 150 : 700, fontSize: 150, fontFamily: 'Noto Color Emoji',
            transform: `scale(${backOut(d / 0.3) * (d > 0.75 ? 1 - (d - 0.75) / 0.2 : 1)}) rotate(${left ? -12 : 12}deg)`, filter: 'drop-shadow(0 8px 0 rgba(20,17,43,.8))'}}>
            {emojis[norm(w.w)]}
          </div>
        );
      })}

      {/* captions */}
      {chunk && !hideCaps && (
        <div style={{position: 'absolute', top: 1170, left: 110, right: 150, textAlign: 'center', lineHeight: 1.08,
          transform: `scale(${0.86 + 0.14 * backOut((t - chunk.start) / 0.14)})`}}>
          {chunk.words.map((w, i) => {
            const active = t >= w.start && (i + 1 >= chunk.words.length || t < chunk.words[i + 1].start);
            const said = t >= w.start;
            return (
              <span key={i} style={{display: 'inline-block', margin: '0 12px', fontSize: 88, color: w.emph ? AC : active ? '#7ef0ff' : '#fff',
                opacity: said ? 1 : 0.92, transform: `scale(${active ? 1.12 : 1})`, ...stroke(15, 8)}}>{w.w.toUpperCase()}</span>
            );
          })}
        </div>
      )}

      {/* end card */}
      {inOutro && (() => {
        const d = t - outroStart;
        return (
          <AbsoluteFill style={{alignItems: 'center'}}>
            <div style={{marginTop: 250, fontSize: 96, color: AC, transform: `scale(${backOut(d / 0.35)})`, ...stroke(16, 10)}}>FINAL RANKING</div>
            <div style={{marginTop: 30}}>
              {rankEntries.map(([seg, r], i) => {
                const dd = d - 0.15 - i * 0.12;
                return (
                  <div key={seg} style={{display: 'flex', alignItems: 'center', width: 760, height: 112, marginBottom: 16, borderRadius: 24, background: 'rgba(20,17,43,.85)',
                    border: `6px solid ${INK}`, opacity: clamp(dd / 0.12), transform: `translateX(${-200 * (1 - easeOut(dd / 0.25))}px)`}}>
                    <div style={{width: 112, height: 112, marginLeft: -6, borderRadius: 22, border: `6px solid ${INK}`, background: TIER[r.tier], display: 'flex',
                      alignItems: 'center', justifyContent: 'center', fontSize: 70, color: INK, paddingTop: 10}}>{r.n}</div>
                    <div style={{marginLeft: 26, fontSize: 64, color: '#fff', paddingTop: 10, ...stroke(8)}}>
                      {r.animal} <span style={{fontFamily: 'Noto Color Emoji', WebkitTextStroke: 0}}>{r.emoji}</span></div>
                  </div>
                );
              })}
            </div>
            <div style={{marginTop: 30, fontSize: 84, color: '#fff', opacity: clamp((d - 0.9) / 0.2), ...stroke(14, 8)}}>
              WHO'S YOUR #1? <span style={{fontFamily: 'Noto Color Emoji', WebkitTextStroke: 0}}>👇</span></div>
            <div style={{marginTop: 26, fontFamily: 'Lilita', fontSize: 54, color: '#fff', background: '#ff2e45', border: `6px solid ${INK}`, borderRadius: 40,
              padding: '14px 40px', boxShadow: `0 8px 0 ${INK}`, opacity: clamp((d - 1.3) / 0.2), transform: `scale(${1 + 0.05 * Math.sin(d * 7)})`}}>SUBSCRIBE FOR PART 2</div>
          </AbsoluteFill>
        );
      })()}

      {/* flash */}
      {flash > 0 && <AbsoluteFill style={{background: '#fff', opacity: flash}} />}
    </AbsoluteFill>
  );
};
