import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// Retro layered sunset like the bar's happy-hour posters.
// Every motion is a whole number of cycles over the clip, so the loop is seamless.

const BANDS = [
  { color: "#ff8a3d", y: 0.5, amp: 18, waves: 2, cycles: 1, offset: 0 },
  { color: "#ff5a4e", y: 0.6, amp: 16, waves: 3, cycles: -1, offset: 1.2 },
  { color: "#fd0760", y: 0.7, amp: 14, waves: 2, cycles: 2, offset: 2.1 },
  { color: "#d8005a", y: 0.79, amp: 12, waves: 4, cycles: -1, offset: 0.4 },
  { color: "#9c0a4f", y: 0.88, amp: 10, waves: 3, cycles: 1, offset: 2.8 },
];

const wavePath = (
  width: number,
  height: number,
  baseY: number,
  amp: number,
  waves: number,
  phase: number,
) => {
  const steps = 96;
  let d = `M 0 ${height} L 0 ${baseY}`;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const t = (i / steps) * Math.PI * 2 * waves + phase;
    const y = baseY + Math.sin(t) * amp + Math.sin(t * 2.3 + phase * 0.5) * amp * 0.25;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L ${width} ${height} Z`;
};

export const SunsetWaves: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const loop = (frame / durationInFrames) * Math.PI * 2;

  const sunR = height * 0.62;
  const sunX = width * 0.72;
  const sunY = height * 0.62 + Math.sin(loop) * 6;

  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #ffb347 0%, #ff7a3c 40%, #fd0760 100%)" }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <clipPath id="sunStripes">
            {Array.from({ length: 9 }).map((_, i) => {
              // classic retro sun: the cut-outs widen toward the horizon
              const y = sunY - sunR + (i / 9) * sunR * 2;
              const gap = i < 4 ? 0 : (i - 3) * 3.2;
              return <rect key={i} x={0} y={y + gap} width={width} height={(sunR * 2) / 9 - gap} />;
            })}
          </clipPath>
        </defs>
        <circle cx={sunX} cy={sunY} r={sunR} fill="#fcd205" clipPath="url(#sunStripes)" />
        {BANDS.map((b, i) => (
          <path
            key={i}
            d={wavePath(width, height, b.y * height, b.amp, b.waves, loop * b.cycles + b.offset)}
            fill={b.color}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
