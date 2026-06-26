import { useMemo } from 'react';
import type { QuantumState } from '../types';
import { getProbabilities, basisLabel, blochVector } from '../core/simulator';

interface StateVisualizerProps {
  state: QuantumState;
  measurements: (0 | 1 | null)[];
}

export function StateVisualizer({ state, measurements }: StateVisualizerProps) {
  const probs = useMemo(() => getProbabilities(state), [state]);
  const maxProb = Math.max(...probs, 0.001);

  const showBloch = state.numQubits === 1;
  const bloch = useMemo(() => {
    if (!showBloch) return null;
    try {
      return blochVector(state);
    } catch {
      return null;
    }
  }, [state, showBloch]);

  const entropy = useMemo(() => {
    let h = 0;
    for (const p of probs) {
      if (p > 1e-10) h -= p * Math.log2(p);
    }
    return h;
  }, [probs]);

  return (
    <div className="state-viz">
      <h3 className="panel-title">State Vector</h3>

      <div className="entropy-row">
        <span className="entropy-label">Von Neumann entropy</span>
        <span className="entropy-value">{entropy.toFixed(4)} bits</span>
      </div>

      {showBloch && bloch && <BlochSphere x={bloch[0]} y={bloch[1]} z={bloch[2]} />}

      <div className="prob-list">
        {probs.map((p, idx) => {
          const amp = state.amplitudes[idx];
          const phase = Math.atan2(amp.im, amp.re);
          const pct = (p * 100).toFixed(1);
          const barW = (p / maxProb) * 100;
          const label = basisLabel(idx, state.numQubits);
          const isMeasured =
            measurements.some(m => m !== null) &&
            isConsistentWithMeasurement(idx, measurements, state.numQubits);

          if (p < 1e-8 && state.numQubits > 2) return null;

          return (
            <div key={idx} className={`prob-row${p > 0.5 ? ' dominant' : ''}`}>
              <span className="basis-label">{label}</span>
              <div className="prob-bar-wrap">
                <div
                  className="prob-bar"
                  style={{
                    width: `${barW}%`,
                    background: isMeasured
                      ? 'linear-gradient(90deg, #10b981, #34d399)'
                      : 'linear-gradient(90deg, #7c3aed, #06b6d4)',
                    opacity: p < 1e-8 ? 0.15 : 1,
                  }}
                />
              </div>
              <span className="prob-pct">{pct}%</span>
              {p > 1e-8 && (
                <span className="phase-indicator" title={`Phase: ${(phase / Math.PI).toFixed(3)}π`}>
                  <PhaseWheel phase={phase} size={16} />
                </span>
              )}
            </div>
          );
        })}
      </div>

      {state.numQubits > 2 && probs.filter(p => p < 1e-8).length > 0 && (
        <div className="zero-note">
          {probs.filter(p => p < 1e-8).length} zero-amplitude states hidden
        </div>
      )}
    </div>
  );
}

function isConsistentWithMeasurement(
  idx: number,
  measurements: (0 | 1 | null)[],
  numQubits: number
): boolean {
  for (let q = 0; q < numQubits; q++) {
    if (measurements[q] === null) continue;
    const bit = (idx >> (numQubits - 1 - q)) & 1;
    if (bit !== measurements[q]) return false;
  }
  return true;
}

function PhaseWheel({ phase, size }: { phase: number; size: number }) {
  const r = size / 2 - 1;
  const cx = size / 2;
  const cy = size / 2;
  const hue = ((phase / (2 * Math.PI)) * 360 + 360) % 360;
  const x2 = cx + r * Math.cos(phase - Math.PI / 2);
  const y2 = cy + r * Math.sin(phase - Math.PI / 2);

  return (
    <svg width={size} height={size} style={{ display: 'inline-block', verticalAlign: 'middle' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2d2d4a" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={r} fill={`hsl(${hue},80%,55%)`} opacity={0.2} />
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={`hsl(${hue},90%,65%)`} strokeWidth={1.5} />
    </svg>
  );
}

function BlochSphere({ x, y, z }: { x: number; y: number; z: number }) {
  const W = 160, H = 160;
  const cx = W / 2, cy = H / 2;
  const R = 60;

  // Project 3D point to 2D isometric-ish view
  // We view from slightly above and to the right
  const proj = (px: number, py: number, pz: number) => {
    const screenX = cx + R * (px - py * 0.5);
    const screenY = cy - R * (pz - (px + py) * 0.2);
    return { sx: screenX, sy: screenY };
  };

  const tip = proj(x, y, z);
  const origin = proj(0, 0, 0);

  // Axis endpoints
  const axes = [
    { end: proj(1.2, 0, 0), label: '|+⟩', color: '#475569' },
    { end: proj(-1.2, 0, 0), label: '|−⟩', color: '#334155' },
    { end: proj(0, 1.2, 0), label: '|i⟩', color: '#475569' },
    { end: proj(0, -1.2, 0), label: '|−i⟩', color: '#334155' },
    { end: proj(0, 0, 1.2), label: '|0⟩', color: '#7c3aed' },
    { end: proj(0, 0, -1.2), label: '|1⟩', color: '#06b6d4' },
  ];

  const theta = Math.acos(Math.max(-1, Math.min(1, z)));
  const phi = Math.atan2(y, x);

  return (
    <div className="bloch-wrap">
      <div className="bloch-title">Bloch Sphere</div>
      <svg width={W} height={H} style={{ display: 'block', margin: '0 auto' }}>
        {/* Sphere outline */}
        <ellipse cx={cx} cy={cy} rx={R} ry={R * 0.35} fill="none" stroke="#1e2035" strokeWidth={1} />
        <ellipse cx={cx} cy={cy} rx={R} ry={R} fill="none" stroke="#1e2035" strokeWidth={1.5} />
        <ellipse cx={cx} cy={cy} rx={R * 0.5} ry={R} fill="none" stroke="#1e2035" strokeWidth={1} />

        {/* Axes */}
        {axes.map((a, idx) => (
          <g key={idx}>
            <line
              x1={origin.sx}
              y1={origin.sy}
              x2={a.end.sx}
              y2={a.end.sy}
              stroke={a.color}
              strokeWidth={1}
              strokeDasharray="3 2"
            />
            <text
              x={a.end.sx}
              y={a.end.sy}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={a.color}
              fontSize={9}
              fontFamily="'JetBrains Mono', monospace"
            >
              {a.label}
            </text>
          </g>
        ))}

        {/* State vector */}
        <line
          x1={origin.sx}
          y1={origin.sy}
          x2={tip.sx}
          y2={tip.sy}
          stroke="#ec4899"
          strokeWidth={2.5}
        />
        <circle cx={tip.sx} cy={tip.sy} r={5} fill="#ec4899" />
        <circle cx={origin.sx} cy={origin.sy} r={3} fill="#6366f1" />
      </svg>
      <div className="bloch-coords">
        θ = {(theta / Math.PI).toFixed(3)}π, φ = {(phi / Math.PI).toFixed(3)}π
      </div>
    </div>
  );
}
