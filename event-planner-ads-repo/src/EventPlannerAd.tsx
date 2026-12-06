import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type Theme = 'emerald' | 'amber' | 'indigo';

export type AdProps = {
  id: string;
  day: number;
  hook: string;
  painPoint: string;
  solution: string;
  freeTrialCta: string;
  theme: Theme;
  /** Optional: where (in seconds) the product demo clip starts. Defaults to a day-based offset. */
  clipStart?: number;
};

type Palette = {
  bg1: string;
  bg2: string;
  accent: string;
  accentDark: string;
  soft: string;
  ink: string;
};

const THEMES: Record<Theme, Palette> = {
  emerald: {bg1: '#022c22', bg2: '#065f46', accent: '#34d399', accentDark: '#047857', soft: '#d1fae5', ink: '#022c22'},
  amber: {bg1: '#1c1203', bg2: '#78350f', accent: '#fbbf24', accentDark: '#b45309', soft: '#fef3c7', ink: '#1c1203'},
  indigo: {bg1: '#0c0a2e', bg2: '#312e81', accent: '#a5b4fc', accentDark: '#4338ca', soft: '#e0e7ff', ink: '#0c0a2e'},
};

const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Phase boundaries (frames @ 30fps)
const P1 = 0; //   0s - 4s
const P2 = 120; //  4s - 9s
const P3 = 270; //  9s - 12s
export const AD_DURATION = 360;

/** Spring that starts at `delay` frames (local to the current Sequence). */
const useIn = (delay = 0, damping = 14): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, stiffness: 120, mass: 0.8}});
};

const Background: React.FC<{t: Palette}> = ({t}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 60);
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, ${t.bg1} 0%, ${t.bg2} 100%)`}}>
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          left: -350 + drift * 60,
          top: -250,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${t.accent}33 0%, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1200,
          height: 1200,
          right: -450 - drift * 60,
          bottom: -300,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${t.accent}26 0%, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/* ───────────── Phase 1: Hook (0–4s) ───────────── */

const Word: React.FC<{i: number; children: string}> = ({i, children}) => {
  const p = useIn(8 + i * 3, 13);
  return (
    <span
      style={{
        display: 'inline-block',
        marginRight: '0.26em',
        opacity: Math.min(1, p),
        transform: `translateY(${interpolate(p, [0, 1], [46, 0])}px)`,
      }}
    >
      {children}
    </span>
  );
};

const HookPhase: React.FC<{hook: string; t: Palette}> = ({hook, t}) => {
  const frame = useCurrentFrame();
  const card = useIn(0, 12);
  const bar = useIn(10, 16);
  const exit = interpolate(frame, [104, 120], [0, 1], CLAMP);
  const size = hook.length > 70 ? 84 : hook.length > 48 ? 96 : 112;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: 1 - exit,
        transform: `translateY(${-exit * 90}px)`,
      }}
    >
      <div
        style={{
          width: 920,
          background: '#ffffff',
          borderRadius: 56,
          padding: '88px 72px',
          boxShadow: `0 40px 120px rgba(0,0,0,.45), 0 0 0 10px ${t.accent}`,
          opacity: Math.min(1, card),
          transform: `translateY(${interpolate(card, [0, 1], [140, 0])}px) scale(${interpolate(card, [0, 1], [0.82, 1])})`,
        }}
      >
        <div
          style={{
            height: 14,
            width: 170,
            background: t.accentDark,
            borderRadius: 8,
            marginBottom: 48,
            transformOrigin: 'left center',
            transform: `scaleX(${Math.min(1, bar)})`,
          }}
        />
        <div
          style={{
            fontFamily: FONT,
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1.06,
            letterSpacing: -3,
            color: t.ink,
          }}
        >
          {hook.split(' ').map((w, i) => (
            <Word key={i} i={i}>
              {w}
            </Word>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Phase 2: Pain → Solution (4–9s) ───────────── */

const SolutionPhase: React.FC<{pain: string; solution: string; clipStart: number; t: Palette}> = ({
  pain,
  solution,
  clipStart,
  t,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const painIn = useIn(0, 14);
  const arrowIn = useIn(36, 10);
  const fixIn = useIn(42, 14);
  const phoneIn = useIn(60, 15);
  const enter = interpolate(frame, [0, 10], [0, 1], CLAMP);
  const exit = interpolate(frame, [138, 150], [0, 1], CLAMP);

  return (
    <AbsoluteFill style={{opacity: enter * (1 - exit)}}>
      <div
        style={{
          position: 'absolute',
          top: 210,
          left: 80,
          width: 920,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          fontFamily: FONT,
        }}
      >
        {/* Pain */}
        <div
          style={{
            background: 'rgba(255,255,255,0.08)',
            border: '2px solid rgba(252,165,165,0.55)',
            borderRadius: 44,
            padding: '44px 56px',
            opacity: Math.min(1, painIn),
            transform: `translateX(${interpolate(painIn, [0, 1], [-160, 0])}px)`,
          }}
        >
          <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 6, color: '#fca5a5', marginBottom: 18}}>
            THE PROBLEM
          </div>
          <div style={{fontSize: 54, fontWeight: 700, lineHeight: 1.2, color: '#fff'}}>{pain}</div>
        </div>

        {/* Arrow */}
        <div style={{display: 'flex', justifyContent: 'center', height: 64}}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: t.accent,
              color: t.ink,
              fontSize: 40,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${Math.max(0, arrowIn)})`,
            }}
          >
            ↓
          </div>
        </div>

        {/* Fix + product clip */}
        <div style={{display: 'flex', gap: 28, height: 568}}>
          <div
            style={{
              flex: 1,
              background: t.soft,
              borderRadius: 44,
              padding: '44px 44px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              opacity: Math.min(1, fixIn),
              transform: `translateY(${interpolate(fixIn, [0, 1], [120, 0])}px) scale(${interpolate(fixIn, [0, 1], [0.92, 1])})`,
            }}
          >
            <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 6, color: t.accentDark, marginBottom: 18}}>
              THE FIX
            </div>
            <div style={{fontSize: 46, fontWeight: 800, lineHeight: 1.2, color: t.ink}}>{solution}</div>
          </div>

          <div
            style={{
              width: 320,
              height: 568,
              borderRadius: 44,
              overflow: 'hidden',
              border: `8px solid ${t.accent}`,
              background: '#000',
              boxShadow: '0 30px 80px rgba(0,0,0,.5)',
              opacity: Math.min(1, phoneIn),
              transform: `translateY(${interpolate(phoneIn, [0, 1], [160, 0])}px) rotate(${interpolate(phoneIn, [0, 1], [6, 0])}deg)`,
            }}
          >
            <OffthreadVideo
              src={staticFile('all_event_types_web.mp4')}
              startFrom={Math.round(clipStart * fps)}
              muted
              style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Phase 3: Free trial CTA (9–12s) ───────────── */

const CtaPhase: React.FC<{cta: string; t: Palette}> = ({cta, t}) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 8], [0, 1], CLAMP);
  const badge = useIn(0, 8);
  const button = useIn(18, 10);
  const label = useIn(30, 16);

  const float = Math.sin(frame / 8) * 12;
  const pulse = 1 + 0.025 * Math.sin(frame / 5) * Math.min(1, button);
  const ringT = (frame % 45) / 45;
  const shimmerT = ((frame - 40) % 60) / 60; // sweeps every 2s after frame 40
  const shimmerX = interpolate(shimmerT, [0, 1], [-300, 1000]);

  return (
    <AbsoluteFill style={{opacity: enter, alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 80, marginTop: -60}}>
        {/* Badge with pulse ring */}
        <div style={{position: 'relative', width: 380, height: 380}}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: `8px solid ${t.accent}`,
              opacity: (1 - ringT) * 0.7 * Math.min(1, badge),
              transform: `scale(${1 + ringT * 0.6})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: t.accent,
              color: t.ink,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 30px 90px ${t.accent}66`,
              transform: `translateY(${float}px) scale(${Math.max(0, badge)}) rotate(${interpolate(badge, [0, 1], [-25, -6])}deg)`,
            }}
          >
            <div style={{fontSize: 150, fontWeight: 900, letterSpacing: -6, lineHeight: 0.95}}>FREE</div>
            <div style={{fontSize: 64, fontWeight: 800, letterSpacing: 14, marginLeft: 14}}>TRIAL</div>
          </div>
        </div>

        {/* Button */}
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            width: 880,
            minHeight: 190,
            borderRadius: 100,
            background: '#ffffff',
            color: t.ink,
            boxShadow: `0 0 0 10px ${t.accent}, 0 36px 100px rgba(0,0,0,.5)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '40px 64px',
            fontSize: 58,
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: -1,
            opacity: Math.min(1, button),
            transform: `translateY(${interpolate(button, [0, 1], [180, 0])}px) scale(${pulse})`,
          }}
        >
          {cta} →
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 140,
              left: shimmerX,
              background: `linear-gradient(90deg, transparent, ${t.accent}99, transparent)`,
              transform: 'skewX(-20deg)',
            }}
          />
        </div>

        <div
          style={{
            fontSize: 38,
            fontWeight: 700,
            letterSpacing: 2,
            color: t.soft,
            opacity: Math.min(1, label),
            transform: `translateY(${interpolate(label, [0, 1], [30, 0])}px)`,
          }}
        >
          Event &amp; guest management, simplified
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Composition ───────────── */

export const EventPlannerAd: React.FC<AdProps> = ({day, hook, painPoint, solution, freeTrialCta, theme, clipStart}) => {
  const t = THEMES[theme] ?? THEMES.emerald;
  const start = clipStart ?? ((day - 1) * 3) % 90;

  return (
    <AbsoluteFill style={{backgroundColor: t.bg1}}>
      <Background t={t} />
      <Sequence from={P1} durationInFrames={P2 - P1}>
        <HookPhase hook={hook} t={t} />
      </Sequence>
      <Sequence from={P2} durationInFrames={P3 - P2}>
        <SolutionPhase pain={painPoint} solution={solution} clipStart={start} t={t} />
      </Sequence>
      <Sequence from={P3} durationInFrames={AD_DURATION - P3}>
        <CtaPhase cta={freeTrialCta} t={t} />
      </Sequence>
    </AbsoluteFill>
  );
};
