import { useState } from 'react';
import { getGateDef } from '../core/gates';
import type { GateType } from '../core/gates';

interface GatePanelProps {
  selected: GateType | null;
  rotation: number;
  onSelect: (type: GateType | null) => void;
  onRotationChange: (r: number) => void;
}

const GROUPS = [
  { label: 'Single-Qubit', types: ['H', 'X', 'Y', 'Z', 'S', 'T', 'Sdg', 'Tdg'] as GateType[] },
  { label: 'Rotation', types: ['Rx', 'Ry', 'Rz'] as GateType[] },
  { label: 'Two-Qubit', types: ['CNOT', 'CZ', 'SWAP'] as GateType[] },
  { label: 'Measurement', types: ['MEASURE'] as GateType[] },
];

export function GatePanel({ selected, rotation, onSelect, onRotationChange }: GatePanelProps) {
  const [hoveredGate, setHoveredGate] = useState<GateType | null>(null);
  const infoGate = hoveredGate ?? selected;
  const infoDef = infoGate ? getGateDef(infoGate) : null;
  const showRotation = ['Rx', 'Ry', 'Rz'].includes(selected ?? '');

  return (
    <div className="gate-panel">
      <h3 className="panel-title">Gates</h3>

      {GROUPS.map(group => (
        <div key={group.label} className="gate-group">
          <div className="gate-group-label">{group.label}</div>
          <div className="gate-grid">
            {group.types.map(type => {
              const def = getGateDef(type);
              const isSelected = selected === type;
              return (
                <button
                  key={type}
                  className={`gate-btn${isSelected ? ' selected' : ''}`}
                  style={{
                    '--gate-color': def.color,
                    borderColor: isSelected ? def.color : 'transparent',
                    background: isSelected
                      ? `${def.color}20`
                      : 'rgba(255,255,255,0.04)',
                  } as React.CSSProperties}
                  onClick={() => onSelect(isSelected ? null : type)}
                  onMouseEnter={() => setHoveredGate(type)}
                  onMouseLeave={() => setHoveredGate(null)}
                  title={def.description}
                >
                  <span
                    className="gate-symbol"
                    style={{ color: isSelected ? def.color : '#e2e8f0' }}
                  >
                    {def.symbol}
                  </span>
                  <span className="gate-label-text">{def.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {showRotation && (
        <div className="rotation-control">
          <div className="rotation-label">
            θ = {(rotation / Math.PI).toFixed(3)}π rad
          </div>
          <input
            type="range"
            min={0}
            max={Math.PI * 2}
            step={0.01}
            value={rotation}
            onChange={e => onRotationChange(parseFloat(e.target.value))}
            className="rotation-slider"
          />
          <div className="rotation-presets">
            {[
              ['π/8', Math.PI / 8],
              ['π/4', Math.PI / 4],
              ['π/2', Math.PI / 2],
              ['π', Math.PI],
            ].map(([label, val]) => (
              <button
                key={label as string}
                className="preset-btn"
                onClick={() => onRotationChange(val as number)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {infoDef && (
        <div className="gate-info" style={{ borderColor: `${infoDef.color}40` }}>
          <div className="gate-info-name" style={{ color: infoDef.color }}>
            {infoDef.label}
          </div>
          <div className="gate-info-desc">{infoDef.description}</div>
          <div className="gate-info-matrix">{infoDef.matrixStr}</div>
          {infoDef.qubits === 2 && (
            <div className="gate-info-hint">
              Click control qubit, then target qubit.
            </div>
          )}
        </div>
      )}

      {!infoDef && (
        <div className="gate-hint">
          Select a gate, then click a cell in the circuit to place it. Click a placed gate to remove it.
        </div>
      )}
    </div>
  );
}
