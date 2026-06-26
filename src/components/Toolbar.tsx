import { useState } from 'react';

interface ToolbarProps {
  numQubits: number;
  numSteps: number;
  onQubitChange: (n: number) => void;
  onStepChange: (n: number) => void;
  onClear: () => void;
  onShare: () => void;
}

export function Toolbar({
  numQubits,
  numSteps,
  onQubitChange,
  onStepChange,
  onClear,
  onShare,
}: ToolbarProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    onShare();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="toolbar">
      <div className="toolbar-controls">
        <div className="ctrl-group">
          <label className="ctrl-label">Qubits</label>
          <div className="ctrl-stepper">
            <button
              className="stepper-btn"
              onClick={() => onQubitChange(numQubits - 1)}
              disabled={numQubits <= 1}
            >
              −
            </button>
            <span className="stepper-val">{numQubits}</span>
            <button
              className="stepper-btn"
              onClick={() => onQubitChange(numQubits + 1)}
              disabled={numQubits >= 6}
            >
              +
            </button>
          </div>
        </div>

        <div className="ctrl-group">
          <label className="ctrl-label">Steps</label>
          <div className="ctrl-stepper">
            <button
              className="stepper-btn"
              onClick={() => onStepChange(numSteps - 1)}
              disabled={numSteps <= 4}
            >
              −
            </button>
            <span className="stepper-val">{numSteps}</span>
            <button
              className="stepper-btn"
              onClick={() => onStepChange(numSteps + 1)}
              disabled={numSteps >= 16}
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div className="toolbar-actions">
        <button className="action-btn danger" onClick={onClear}>
          Clear
        </button>
        <button className="action-btn" onClick={handleShare}>
          {copied ? '✓ Copied!' : '⎘ Share'}
        </button>
      </div>
    </div>
  );
}
