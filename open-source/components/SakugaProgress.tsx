import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Rect } from 'react-native-svg';

const PALETTE = {
  border: '#D6D4F5',
  card: '#FFFFFF',
  soft: '#B8B3FF',
  line: '#5A4FD8',
  accent: '#FF5FA8',
};

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (a = 1, b?: number) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const out3 = (t: number) => 1 - (1 - t) ** 3;
const in3 = (t: number) => t * t * t;
const backOut = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

const LOBES: [number, number, number][] = [
  [0, -0.95, 1],
  [0.78, -0.55, 0.74],
  [-0.72, -0.78, 0.72],
  [0.36, -1.7, 0.7],
  [-0.4, -1.62, 0.62],
  [1.1, -1.32, 0.52],
  [-1.18, -0.28, 0.52],
  [0.62, 0.3, 0.5],
  [-0.86, 0.5, 0.52],
  [-1.5, 0.82, 0.38],
  [-2.05, 1.0, 0.24],
  [0.16, 0.72, 0.4],
];

type Wisp = {
  kind: 'puff' | 'line';
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  len: number;
  born: number;
  life: number;
};

type Pebble = {
  u: number;
  s: number;
  ph: number;
  rot: number;
  y: number;
  vy: number;
  pts: [number, number][];
};

interface SakugaProgressProps {
  progress?: number;
  indeterminate?: boolean;
  compact?: boolean;
  width?: number;
  onDone?: () => void;
}

export default function SakugaProgress({
  progress,
  indeterminate = true,
  compact = false,
  width,
  onDone,
}: SakugaProgressProps) {
  const barWidth = width ?? (compact ? 112 : 248);
  const barHeight = compact ? 16 : 32;
  const topPad = compact ? 14 : 56;
  const bottomPad = compact ? 6 : 10;
  const sidePad = compact ? 10 : 24;
  const strokeWidth = compact ? 1.4 : 1.8;
  const [, setTick] = useState(0);
  const stateRef = useRef({
    p: 0,
    goal: clamp(progress ?? 0),
    t: 0,
    spd: 0,
    acc: 0,
    cloudSize: 0,
    cloudLag: 0,
    doneSent: false,
    nextId: 1,
    wisps: [] as Wisp[],
    pebbles: [0.14, 0.31, 0.5, 0.69, 0.87].map<Pebble>((u) => ({
      u,
      s: rnd(3.4, 5.2),
      ph: rnd(TAU),
      rot: rnd(-0.5, 0.5),
      y: 0,
      vy: 0,
      pts: [
        [-1, 0.4],
        [-0.5, -0.8],
        [0.5, -1],
        [1, 0.1],
        [0.3, 0.9],
      ].map(([x, y]) => [x * rnd(0.8, 1.2), y * rnd(0.8, 1.2)]),
    })),
  });
  const reduceMotionRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (progress !== undefined) {
      const next = clamp(progress);
      if (next < stateRef.current.p) {
        stateRef.current.p = next;
        stateRef.current.doneSent = false;
      }
      stateRef.current.goal = next;
    }
  }, [progress]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) reduceMotionRef.current = enabled;
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      reduceMotionRef.current = enabled;
    });

    let rafId: number;
    let last = performance.now();

    const loop = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - last) / 1000));
      last = nowMs;
      const st = stateRef.current;
      st.t += dt;

      const isIndet = progress === undefined && indeterminate;
      if (isIndet) {
        st.goal = Math.min(1, st.goal + dt * (0.18 + 0.12 * Math.sin(st.t * 2.4) + 0.08 * Math.sin(st.t * 5.1)));
        if (st.p >= 0.995) {
          st.p = 0;
          st.goal = 0.08;
          st.cloudSize = 0;
          st.cloudLag = 0;
          st.wisps = [];
        }
      }

      const was = st.p;
      if (st.p < st.goal) {
        st.p = Math.min(st.goal, st.p + dt * clamp((st.goal - st.p) * 3.2, 0.14, 0.95));
      }
      st.spd = lerp(st.spd, (st.p - was) / dt, Math.min(1, dt * 8));

      const targetSize = st.p > 0.02 ? (compact ? 4 + 7 * Math.sqrt(st.p) : 9 + 19 * Math.sqrt(st.p)) : 0;
      st.cloudSize = lerp(st.cloudSize, targetSize, Math.min(1, dt * 8));
      const leadX = sidePad + 4 + (barWidth - 8) * st.p;
      const targetLag = leadX - clamp(st.spd * 22, 0, 18);
      st.cloudLag = st.cloudLag === 0 ? targetLag : lerp(st.cloudLag, targetLag, Math.min(1, dt * 10));

      for (const peb of st.pebbles) {
        const px = sidePad + barWidth * peb.u;
        const dist = Math.abs(leadX - px);
        const targetLift = dist < 28 && st.p > 0.04 ? (1 - dist / 28) * (compact ? 6 : 14) : 0;
        peb.vy += (targetLift - peb.y) * 90 * dt - peb.vy * 8 * dt;
        peb.y += peb.vy * dt;
      }

      if (!reduceMotionRef.current && st.p > 0.06 && st.spd > 0.02) {
        st.acc += dt * (4 + st.spd * 48);
        const nowSec = st.t;
        while (st.acc > 1) {
          st.acc -= 1;
          const S = st.cloudSize;
          if (Math.random() < 0.55) {
            st.wisps.push({
              kind: 'puff',
              id: st.nextId++,
              x: leadX - S * rnd(0.8, 1.5),
              y: topPad - S * rnd(0.1, 0.9),
              vx: -rnd(35, 80),
              vy: rnd(-10, 4),
              size: (compact ? 1.5 : 3) + st.p * (compact ? 1.2 : 2.5),
              len: 0,
              born: nowSec,
              life: rnd(0.35, 0.6),
            });
          } else {
            st.wisps.push({
              kind: 'line',
              id: st.nextId++,
              x: leadX - S * 1.2,
              y: topPad - S * rnd(0.2, 1.2),
              vx: 0,
              vy: 0,
              size: 0,
              len: (compact ? 12 : 24) + st.spd * (compact ? 45 : 120),
              born: nowSec,
              life: 0.28,
            });
          }
        }
      }

      st.wisps = st.wisps.filter((w) => st.t - w.born < w.life).slice(-28);

      if (!isIndet && st.p >= 1 && !st.doneSent) {
        st.doneSent = true;
        onDoneRef.current?.();
      }

      setTick((n) => (n + 1) % 10000);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      mounted = false;
      sub.remove();
      cancelAnimationFrame(rafId);
    };
  }, [barWidth, compact, indeterminate, progress]);

  const st = stateRef.current;
  const svgW = barWidth + sidePad * 2;
  const svgH = topPad + barHeight + bottomPad;
  const barY = topPad;
  const fillW = Math.max(0, (barWidth - 6) * st.p);
  const cx = st.cloudLag || sidePad + 4;
  const cy = barY - 2;
  const S = st.cloudSize;

  return (
    <View style={[styles.container, { width: svgW, height: svgH }]}>
      <Svg width={svgW} height={svgH}>
        <Rect
          x={sidePad}
          y={barY}
          width={barWidth}
          height={barHeight}
          rx={barHeight / 2}
          fill={PALETTE.card}
          stroke={PALETTE.border}
          strokeWidth={strokeWidth}
        />

        {fillW > 2 ? (
          <G>
            <Rect
              x={sidePad + 3}
              y={barY + 3}
              width={fillW}
              height={barHeight - 6}
              rx={(barHeight - 6) / 2}
              fill={PALETTE.accent}
            />
            {fillW > 36 && !compact ? (
              <G>
                <Polygon
                  points={`${sidePad + 20},${barY + 7} ${sidePad + 29},${barY + 7} ${sidePad + 25},${barY + 16} ${sidePad + 16},${barY + 16}`}
                  fill={PALETTE.card}
                />
                <Polygon
                  points={`${sidePad + 33},${barY + 7} ${sidePad + 39},${barY + 7} ${sidePad + 35},${barY + 16} ${sidePad + 29},${barY + 16}`}
                  fill={PALETTE.card}
                />
              </G>
            ) : null}
          </G>
        ) : null}

        {!reduceMotionRef.current &&
          st.wisps.map((w) => {
            const t = st.t - w.born;
            const k = clamp(t / w.life);
            if (w.kind === 'line') {
              const s = out3(clamp(k / 0.3));
              const e = in3(clamp((k - 0.2) / 0.8));
              return (
                <Line
                  key={w.id}
                  x1={w.x - w.len * e}
                  y1={w.y}
                  x2={w.x - w.len * s}
                  y2={w.y}
                  stroke={PALETTE.line}
                  strokeWidth={1.8 * (1 - e)}
                  strokeLinecap="round"
                />
              );
            }
            const r = w.size * backOut(clamp(t / 0.2)) * (1 - in3(clamp((k - 0.5) / 0.5)));
            if (r <= 0.4) return null;
            const px = w.x + w.vx * out3(k) * w.life;
            const py = w.y + w.vy * out3(k) * w.life;
            return (
              <G key={w.id}>
                <Circle cx={px} cy={py} r={r} fill={PALETTE.soft} stroke={PALETTE.line} strokeWidth={1.4} />
                <Circle cx={px + r * 0.15} cy={py - r * 0.2} r={r * 0.8} fill={PALETTE.card} />
              </G>
            );
          })}

        {!reduceMotionRef.current && S > 1.5 ? (
          <G>
            {LOBES.map(([lx, ly, lr], idx) => {
              const boil = 1 + 0.06 * Math.sin(st.t * 6 + idx);
              const px = cx + lx * S;
              const py = cy + ly * S;
              const r = lr * S * boil;
              return (
                <Circle
                  key={`s-${idx}`}
                  cx={px}
                  cy={py}
                  r={r}
                  fill={PALETTE.soft}
                  stroke={PALETTE.line}
                  strokeWidth={1.8}
                />
              );
            })}
            {LOBES.map(([lx, ly, lr], idx) => {
              const boil = 1 + 0.06 * Math.sin(st.t * 6 + idx);
              const px = cx + lx * S + lr * S * 0.14;
              const py = cy + ly * S - lr * S * 0.22;
              const r = lr * S * boil * 0.82;
              return <Circle key={`f-${idx}`} cx={px} cy={py} r={r} fill={PALETTE.card} />;
            })}
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
