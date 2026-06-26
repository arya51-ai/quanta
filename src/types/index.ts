import type { GateType } from '../core/gates';

export interface PlacedGate {
  id: string;
  type: GateType;
  /** Primary qubit (control qubit for 2-qubit gates). */
  qubit: number;
  /** Target qubit for 2-qubit gates (CNOT, CZ, SWAP). */
  targetQubit?: number;
  /** Column (step) in the circuit. */
  step: number;
  /** Rotation angle in radians for Rx/Ry/Rz gates. */
  params?: number[];
}

export interface QuantumState {
  /** Complex amplitudes for each basis state. Length = 2^numQubits. */
  amplitudes: { re: number; im: number }[];
  /** Number of qubits. */
  numQubits: number;
}

export interface SimulationResult {
  /** State at each step (index 0 = initial |0...0⟩). */
  stateHistory: QuantumState[];
  /** Measurement outcomes per qubit (null if not measured). */
  measurements: (0 | 1 | null)[];
}
