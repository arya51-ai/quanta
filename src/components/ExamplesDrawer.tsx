import { useState } from 'react';
import { EXAMPLE_CIRCUITS } from '../examples/circuits';
import type { ExampleCircuit } from '../examples/circuits';

interface ExamplesDrawerProps {
  onLoad: (example: ExampleCircuit) => void;
}

export function ExamplesDrawer({ onLoad }: ExamplesDrawerProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="examples-wrap">
      <button className="examples-toggle" onClick={() => setOpen(o => !o)}>
        {open ? '▲' : '▼'} Examples
      </button>

      {open && (
        <div className="examples-drawer">
          {EXAMPLE_CIRCUITS.map(ex => (
            <div
              key={ex.name}
              className="example-card"
              style={{
                borderColor: hovered === ex.name ? '#7c3aed' : 'transparent',
                background:
                  hovered === ex.name ? 'rgba(124,58,237,0.08)' : 'rgba(255,255,255,0.03)',
              }}
              onMouseEnter={() => setHovered(ex.name)}
              onMouseLeave={() => setHovered(null)}
            >
              <div className="example-header">
                <span className="example-name">{ex.name}</span>
                <span className="example-qubits">{ex.numQubits} qubits</span>
              </div>
              <div className="example-desc">{ex.description}</div>
              {hovered === ex.name && (
                <div className="example-insight">💡 {ex.insight}</div>
              )}
              <button
                className="example-load-btn"
                onClick={() => {
                  onLoad(ex);
                  setOpen(false);
                }}
              >
                Load Circuit →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
