import type { PlacedGate } from '../types';

export interface ExampleCircuit {
  name: string;
  description: string;
  numQubits: number;
  gates: Omit<PlacedGate, 'id'>[];
  insight: string;
}

export const EXAMPLE_CIRCUITS: ExampleCircuit[] = [
  {
    name: 'Bell State',
    description: 'Creates maximally entangled qubits — the foundation of quantum teleportation and superdense coding.',
    numQubits: 2,
    gates: [
      { type: 'H', qubit: 0, step: 0 },
      { type: 'CNOT', qubit: 0, targetQubit: 1, step: 1 },
    ],
    insight: 'After this circuit, measuring qubit 0 instantly determines qubit 1, regardless of distance. This is quantum entanglement.',
  },
  {
    name: 'GHZ State',
    description: "Greenberger–Horne–Zeilinger — three-qubit superposition, a \"Schrödinger's cat\" at scale.",
    numQubits: 3,
    gates: [
      { type: 'H', qubit: 0, step: 0 },
      { type: 'CNOT', qubit: 0, targetQubit: 1, step: 1 },
      { type: 'CNOT', qubit: 0, targetQubit: 2, step: 2 },
    ],
    insight: 'GHZ state = (|000⟩ + |111⟩)/√2. Measuring any qubit collapses all three simultaneously.',
  },
  {
    name: "Grover's Search",
    description: 'Amplitude amplification to find a marked item in an unstructured database in O(√N) queries.',
    numQubits: 2,
    gates: [
      { type: 'H', qubit: 0, step: 0 },
      { type: 'H', qubit: 1, step: 0 },
      // Oracle: mark |11⟩ with a phase flip
      { type: 'CZ', qubit: 0, targetQubit: 1, step: 1 },
      // Diffusion operator
      { type: 'H', qubit: 0, step: 2 },
      { type: 'H', qubit: 1, step: 2 },
      { type: 'X', qubit: 0, step: 3 },
      { type: 'X', qubit: 1, step: 3 },
      { type: 'CZ', qubit: 0, targetQubit: 1, step: 4 },
      { type: 'X', qubit: 0, step: 5 },
      { type: 'X', qubit: 1, step: 5 },
      { type: 'H', qubit: 0, step: 6 },
      { type: 'H', qubit: 1, step: 6 },
    ],
    insight: 'After one Grover iteration on 2 qubits, |11⟩ has 100% probability — quadratic speedup over classical search.',
  },
  {
    name: 'Quantum Fourier Transform',
    description: 'The quantum analog of the DFT — exponentially faster than the classical FFT.',
    numQubits: 3,
    gates: [
      { type: 'H', qubit: 0, step: 0 },
      { type: 'Rz', qubit: 1, step: 1, params: [Math.PI / 2] },
      { type: 'CNOT', qubit: 0, targetQubit: 1, step: 1 },
      { type: 'H', qubit: 1, step: 2 },
      { type: 'Rz', qubit: 2, step: 3, params: [Math.PI / 4] },
      { type: 'CNOT', qubit: 0, targetQubit: 2, step: 3 },
      { type: 'Rz', qubit: 2, step: 4, params: [Math.PI / 2] },
      { type: 'CNOT', qubit: 1, targetQubit: 2, step: 4 },
      { type: 'H', qubit: 2, step: 5 },
      { type: 'SWAP', qubit: 0, targetQubit: 2, step: 6 },
    ],
    insight: 'QFT on n qubits requires O(n²) gates vs O(n·2^n) classically. Used in Shor\'s factoring algorithm.',
  },
  {
    name: 'Superposition',
    description: 'Single qubit in equal superposition — the "hello world" of quantum computing.',
    numQubits: 1,
    gates: [
      { type: 'H', qubit: 0, step: 0 },
    ],
    insight: 'H|0⟩ = (|0⟩+|1⟩)/√2. The qubit is simultaneously 0 and 1 until measured.',
  },
  {
    name: 'Quantum Teleportation',
    description: 'Transfer a quantum state using entanglement and two classical bits.',
    numQubits: 3,
    gates: [
      // Prepare bell pair on qubits 1 and 2
      { type: 'H', qubit: 1, step: 0 },
      { type: 'CNOT', qubit: 1, targetQubit: 2, step: 1 },
      // Qubit 0 = state to teleport (put it in some state first)
      { type: 'H', qubit: 0, step: 0 },
      { type: 'T', qubit: 0, step: 2 },
      // Bell measurement on qubits 0 and 1
      { type: 'CNOT', qubit: 0, targetQubit: 1, step: 3 },
      { type: 'H', qubit: 0, step: 4 },
      { type: 'MEASURE', qubit: 0, step: 5 },
      { type: 'MEASURE', qubit: 1, step: 5 },
    ],
    insight: 'No quantum information travels faster than light — the classical measurement results must be sent to reconstruct the state.',
  },
];
