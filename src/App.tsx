import { useEffect } from 'react';
import { useCircuit } from './hooks/useCircuit';
import { CircuitGrid } from './components/CircuitGrid';
import { GatePanel } from './components/GatePanel';
import { StateVisualizer } from './components/StateVisualizer';
import { ExamplesDrawer } from './components/ExamplesDrawer';
import { Toolbar } from './components/Toolbar';
import './styles.css';

export default function App() {
  const circuit = useCircuit();

  useEffect(() => {
    if (window.location.hash) {
      circuit.decodeFromUrl(window.location.hash);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleShare = () => {
    const url = circuit.encodeToUrl();
    window.history.pushState(null, '', url);
    navigator.clipboard.writeText(url).catch(() => {});
  };

  const currentState =
    circuit.simulation.stateHistory[circuit.simulation.stateHistory.length - 1];

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <span className="header-icon">⟨ψ|</span>
          <span className="header-title">Quanta</span>
          <span className="header-sub">Quantum Circuit Simulator</span>
        </div>
        <div className="header-links">
          <a
            href="https://github.com/aryamehta09/quanta"
            target="_blank"
            rel="noopener noreferrer"
            className="header-link"
          >
            GitHub
          </a>
        </div>
      </header>

      <div className="main-layout">
        <aside className="sidebar">
          <GatePanel
            selected={circuit.selectedGateType}
            rotation={circuit.rotation}
            onSelect={circuit.selectGate}
            onRotationChange={circuit.setRotation}
          />
        </aside>

        <main className="circuit-area">
          <ExamplesDrawer onLoad={circuit.loadExample} />

          <Toolbar
            numQubits={circuit.numQubits}
            numSteps={circuit.numSteps}
            onQubitChange={circuit.setNumQubits}
            onStepChange={circuit.setNumSteps}
            onClear={circuit.clearCircuit}
            onShare={handleShare}
          />

          <div className="circuit-card">
            {circuit.selectedGateType && (
              <div className="placement-hint">
                {['CNOT', 'CZ', 'SWAP'].includes(circuit.selectedGateType)
                  ? circuit.pendingMultiQubit
                    ? `Step ${circuit.pendingMultiQubit.step} locked — now click target qubit`
                    : 'Click control qubit first'
                  : 'Click any cell to place the gate · click a gate to remove it'}
              </div>
            )}
            <CircuitGrid
              numQubits={circuit.numQubits}
              numSteps={circuit.numSteps}
              gates={circuit.gates}
              selectedGateType={circuit.selectedGateType}
              pendingMultiQubit={circuit.pendingMultiQubit}
              onCellClick={circuit.placeGate}
              onGateRemove={circuit.removeGate}
            />
          </div>

          {circuit.simulation.measurements.some(m => m !== null) && (
            <div className="measurement-row">
              {circuit.simulation.measurements.map((m, q) =>
                m !== null ? (
                  <div key={q} className="measurement-chip">
                    q{q} → <strong>|{m}⟩</strong>
                  </div>
                ) : null
              )}
            </div>
          )}
        </main>

        <aside className="sidebar right-sidebar">
          {currentState && (
            <StateVisualizer
              state={currentState}
              measurements={circuit.simulation.measurements}
            />
          )}
        </aside>
      </div>

      <footer className="footer">
        <span>
          Real state-vector simulation · {1 << circuit.numQubits} basis states ·{' '}
          up to 6 qubits (64 amplitudes)
        </span>
      </footer>
    </div>
  );
}
