import type { PlacedGate } from '../types';
import type { GateType } from '../core/gates';
import { getGateDef } from '../core/gates';

interface CircuitGridProps {
  numQubits: number;
  numSteps: number;
  gates: PlacedGate[];
  selectedGateType: GateType | null;
  pendingMultiQubit: { type: GateType; qubit: number; step: number } | null;
  onCellClick: (qubit: number, step: number) => void;
  onGateRemove: (id: string) => void;
}

const CELL_W = 64;
const CELL_H = 64;
const LABEL_W = 56;
const QUBIT_COLORS = ['#7c3aed', '#06b6d4', '#ec4899', '#10b981', '#f59e0b', '#ef4444'];

export function CircuitGrid({
  numQubits,
  numSteps,
  gates,
  selectedGateType,
  pendingMultiQubit,
  onCellClick,
  onGateRemove,
}: CircuitGridProps) {
  const totalW = LABEL_W + numSteps * CELL_W;
  const totalH = numQubits * CELL_H;

  // Build a lookup: (qubit, step) -> gate
  const gateMap = new Map<string, PlacedGate>();
  const controlMap = new Map<string, PlacedGate>(); // cells that are control qubits
  const targetMap = new Map<string, PlacedGate>(); // cells that are target qubits

  for (const g of gates) {
    gateMap.set(`${g.qubit},${g.step}`, g);
    if (g.targetQubit !== undefined) {
      targetMap.set(`${g.targetQubit},${g.step}`, g);
      controlMap.set(`${g.qubit},${g.step}`, g);
    }
  }

  return (
    <div style={{ overflowX: 'auto', overflowY: 'hidden' }}>
      <svg
        width={totalW}
        height={totalH + 2}
        style={{ display: 'block', cursor: selectedGateType ? 'crosshair' : 'default' }}
      >
        {/* Qubit labels and wires */}
        {Array.from({ length: numQubits }, (_, q) => {
          const cy = q * CELL_H + CELL_H / 2;
          const color = QUBIT_COLORS[q % QUBIT_COLORS.length];
          return (
            <g key={`qubit-${q}`}>
              {/* Label */}
              <text
                x={LABEL_W - 10}
                y={cy + 5}
                textAnchor="end"
                fill={color}
                fontFamily="'JetBrains Mono', monospace"
                fontSize={13}
                fontWeight={600}
              >
                q{q}
              </text>
              {/* Wire */}
              <line
                x1={LABEL_W}
                y1={cy}
                x2={totalW}
                y2={cy}
                stroke="#1e2035"
                strokeWidth={2}
              />
            </g>
          );
        })}

        {/* Step dividers */}
        {Array.from({ length: numSteps + 1 }, (_, s) => (
          <line
            key={`div-${s}`}
            x1={LABEL_W + s * CELL_W}
            y1={0}
            x2={LABEL_W + s * CELL_W}
            y2={totalH}
            stroke="#12121f"
            strokeWidth={1}
          />
        ))}

        {/* Clickable cells */}
        {Array.from({ length: numQubits }, (_, q) =>
          Array.from({ length: numSteps }, (_, s) => {
            const key = `${q},${s}`;
            const hasGate = gateMap.has(key) || targetMap.has(key);
            const isPending =
              pendingMultiQubit?.qubit === q && pendingMultiQubit?.step === s;

            return (
              <rect
                key={key}
                x={LABEL_W + s * CELL_W + 2}
                y={q * CELL_H + 2}
                width={CELL_W - 4}
                height={CELL_H - 4}
                rx={6}
                fill={isPending ? 'rgba(124,58,237,0.15)' : 'transparent'}
                stroke={isPending ? '#7c3aed' : 'transparent'}
                strokeWidth={1.5}
                strokeDasharray={isPending ? '4 3' : 'none'}
                style={{ cursor: hasGate ? 'default' : selectedGateType ? 'crosshair' : 'default' }}
                onClick={() => !hasGate && onCellClick(q, s)}
              />
            );
          })
        )}

        {/* Two-qubit connector lines */}
        {gates
          .filter(g => g.targetQubit !== undefined)
          .map(g => {
            const x = LABEL_W + g.step * CELL_W + CELL_W / 2;
            const y1 = g.qubit * CELL_H + CELL_H / 2;
            const y2 = g.targetQubit! * CELL_H + CELL_H / 2;
            return (
              <line
                key={`conn-${g.id}`}
                x1={x}
                y1={y1}
                x2={x}
                y2={y2}
                stroke="#6366f1"
                strokeWidth={2}
              />
            );
          })}

        {/* Gates */}
        {gates.map(g => {
          const def = getGateDef(g.type);
          const isControl = g.targetQubit !== undefined;
          const cx = LABEL_W + g.step * CELL_W + CELL_W / 2;
          const cy = g.qubit * CELL_H + CELL_H / 2;

          // For 2-qubit gates: render control dot and target symbol
          if (isControl) {
            const targetCy = g.targetQubit! * CELL_H + CELL_H / 2;
            const isSwap = g.type === 'SWAP';
            const isCZ = g.type === 'CZ';

            return (
              <g key={g.id}>
                {/* Control dot */}
                <circle cx={cx} cy={cy} r={8} fill={def.color} />
                {/* Click-to-remove on control */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={16}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onGateRemove(g.id)}
                />

                {/* Target symbol */}
                {isSwap ? (
                  <>
                    <text x={cx} y={targetCy + 5} textAnchor="middle" fill={def.color} fontSize={20} fontWeight={700}>×</text>
                    <circle cx={cx} cy={targetCy} r={16} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onGateRemove(g.id)} />
                  </>
                ) : isCZ ? (
                  <>
                    <circle cx={cx} cy={targetCy} r={8} fill={def.color} />
                    <circle cx={cx} cy={targetCy} r={16} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onGateRemove(g.id)} />
                  </>
                ) : (
                  // CNOT target: circle with + inside
                  <>
                    <circle cx={cx} cy={targetCy} r={14} fill="none" stroke={def.color} strokeWidth={2} />
                    <line x1={cx - 10} y1={targetCy} x2={cx + 10} y2={targetCy} stroke={def.color} strokeWidth={2} />
                    <line x1={cx} y1={targetCy - 10} x2={cx} y2={targetCy + 10} stroke={def.color} strokeWidth={2} />
                    <circle cx={cx} cy={targetCy} r={16} fill="transparent" style={{ cursor: 'pointer' }} onClick={() => onGateRemove(g.id)} />
                  </>
                )}
              </g>
            );
          }

          // Single-qubit gate
          if (g.type === 'MEASURE') {
            return (
              <g key={g.id} style={{ cursor: 'pointer' }} onClick={() => onGateRemove(g.id)}>
                <rect x={cx - 20} y={cy - 20} width={40} height={40} rx={6} fill="#1e2035" stroke={def.color} strokeWidth={2} />
                {/* Meter arc */}
                <path
                  d={`M ${cx - 12} ${cy + 6} Q ${cx} ${cy - 10} ${cx + 12} ${cy + 6}`}
                  fill="none"
                  stroke={def.color}
                  strokeWidth={1.5}
                />
                <line x1={cx} y1={cy + 6} x2={cx + 8} y2={cy - 6} stroke={def.color} strokeWidth={1.5} />
              </g>
            );
          }

          const paramStr =
            g.params && g.params.length > 0
              ? `${(g.params[0] / Math.PI).toFixed(2)}π`
              : null;

          return (
            <g key={g.id} style={{ cursor: 'pointer' }} onClick={() => onGateRemove(g.id)}>
              <rect x={cx - 22} y={cy - 22} width={44} height={44} rx={8} fill={def.color} opacity={0.9} />
              <text
                x={cx}
                y={paramStr ? cy - 2 : cy + 5}
                textAnchor="middle"
                fill="white"
                fontFamily="'JetBrains Mono', monospace"
                fontSize={paramStr ? 11 : 14}
                fontWeight={700}
              >
                {def.symbol}
              </text>
              {paramStr && (
                <text
                  x={cx}
                  y={cy + 12}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.75)"
                  fontFamily="'JetBrains Mono', monospace"
                  fontSize={9}
                >
                  {paramStr}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
