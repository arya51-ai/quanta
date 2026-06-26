import { Complex } from './complex';
import type { CMatrix } from './matrix';

const { ZERO, ONE } = Complex;
const s2 = 1 / Math.SQRT2;

const c = (re: number, im = 0) => new Complex(re, im);

// ── Single-qubit gates ──────────────────────────────────────────────────────

export const GATES = {
  I: [[ONE, ZERO], [ZERO, ONE]] as CMatrix,

  H: [
    [c(s2), c(s2)],
    [c(s2), c(-s2)],
  ] as CMatrix,

  X: [[ZERO, ONE], [ONE, ZERO]] as CMatrix,
  Y: [[ZERO, c(0, -1)], [c(0, 1), ZERO]] as CMatrix,
  Z: [[ONE, ZERO], [ZERO, c(-1)]] as CMatrix,

  S: [[ONE, ZERO], [ZERO, c(0, 1)]] as CMatrix,
  Sdg: [[ONE, ZERO], [ZERO, c(0, -1)]] as CMatrix,

  T: [[ONE, ZERO], [ZERO, Complex.fromPolar(1, Math.PI / 4)]] as CMatrix,
  Tdg: [[ONE, ZERO], [ZERO, Complex.fromPolar(1, -Math.PI / 4)]] as CMatrix,

  // CNOT (CX) — 2-qubit: control=0, target=1
  CNOT: [
    [ONE,  ZERO, ZERO, ZERO],
    [ZERO, ONE,  ZERO, ZERO],
    [ZERO, ZERO, ZERO, ONE ],
    [ZERO, ZERO, ONE,  ZERO],
  ] as CMatrix,

  // CZ — 2-qubit
  CZ: [
    [ONE,  ZERO, ZERO, ZERO],
    [ZERO, ONE,  ZERO, ZERO],
    [ZERO, ZERO, ONE,  ZERO],
    [ZERO, ZERO, ZERO, c(-1)],
  ] as CMatrix,

  // SWAP — 2-qubit
  SWAP: [
    [ONE,  ZERO, ZERO, ZERO],
    [ZERO, ZERO, ONE,  ZERO],
    [ZERO, ONE,  ZERO, ZERO],
    [ZERO, ZERO, ZERO, ONE ],
  ] as CMatrix,
} as const;

export type SingleGateType = 'I' | 'H' | 'X' | 'Y' | 'Z' | 'S' | 'Sdg' | 'T' | 'Tdg';
export type MultiGateType = 'CNOT' | 'CZ' | 'SWAP';

/** Build parameterized rotation gates. */
export function Rx(theta: number): CMatrix {
  const cos = c(Math.cos(theta / 2));
  const sin = c(Math.sin(theta / 2));
  return [
    [cos, sin.mul(c(0, -1))],
    [sin.mul(c(0, -1)), cos],
  ];
}

export function Ry(theta: number): CMatrix {
  const cos = c(Math.cos(theta / 2));
  const sin = c(Math.sin(theta / 2));
  return [
    [cos, sin.neg()],
    [sin, cos],
  ];
}

export function Rz(theta: number): CMatrix {
  return [
    [Complex.fromPolar(1, -theta / 2), ZERO],
    [ZERO, Complex.fromPolar(1, theta / 2)],
  ];
}

export type GateType = SingleGateType | MultiGateType | 'Rx' | 'Ry' | 'Rz' | 'MEASURE';

export interface GateDef {
  type: GateType;
  label: string;
  symbol: string;
  color: string;
  qubits: number; // how many qubits the gate acts on
  description: string;
  matrixStr: string; // for display
  params?: string[]; // parameter names for parameterized gates
}

export const GATE_DEFS: GateDef[] = [
  {
    type: 'H', label: 'Hadamard', symbol: 'H', color: '#7c3aed', qubits: 1,
    description: 'Creates superposition. Maps |0⟩→|+⟩ and |1⟩→|−⟩.',
    matrixStr: '1/√2 [[1,1],[1,-1]]',
  },
  {
    type: 'X', label: 'Pauli-X', symbol: 'X', color: '#dc2626', qubits: 1,
    description: 'Quantum NOT gate. Flips |0⟩↔|1⟩.',
    matrixStr: '[[0,1],[1,0]]',
  },
  {
    type: 'Y', label: 'Pauli-Y', symbol: 'Y', color: '#ea580c', qubits: 1,
    description: 'Pauli-Y rotation. Maps |0⟩→i|1⟩ and |1⟩→-i|0⟩.',
    matrixStr: '[[0,-i],[i,0]]',
  },
  {
    type: 'Z', label: 'Pauli-Z', symbol: 'Z', color: '#0891b2', qubits: 1,
    description: 'Phase flip. Maps |0⟩→|0⟩ and |1⟩→-|1⟩.',
    matrixStr: '[[1,0],[0,-1]]',
  },
  {
    type: 'S', label: 'S Gate', symbol: 'S', color: '#059669', qubits: 1,
    description: 'π/2 phase gate. Square root of Z.',
    matrixStr: '[[1,0],[0,i]]',
  },
  {
    type: 'T', label: 'T Gate', symbol: 'T', color: '#0d9488', qubits: 1,
    description: 'π/4 phase gate. Fourth root of Z.',
    matrixStr: '[[1,0],[0,e^(iπ/4)]]',
  },
  {
    type: 'Sdg', label: 'S†', symbol: 'S†', color: '#059669', qubits: 1,
    description: 'Conjugate transpose of S. -π/2 phase.',
    matrixStr: '[[1,0],[0,-i]]',
  },
  {
    type: 'Tdg', label: 'T†', symbol: 'T†', color: '#0d9488', qubits: 1,
    description: 'Conjugate transpose of T. -π/4 phase.',
    matrixStr: '[[1,0],[0,e^(-iπ/4)]]',
  },
  {
    type: 'Rx', label: 'Rx(θ)', symbol: 'Rx', color: '#9333ea', qubits: 1,
    description: 'Rotation around X-axis by angle θ.',
    matrixStr: '[[cos θ/2, -i·sin θ/2],[-i·sin θ/2, cos θ/2]]',
    params: ['θ'],
  },
  {
    type: 'Ry', label: 'Ry(θ)', symbol: 'Ry', color: '#a21caf', qubits: 1,
    description: 'Rotation around Y-axis by angle θ.',
    matrixStr: '[[cos θ/2, -sin θ/2],[sin θ/2, cos θ/2]]',
    params: ['θ'],
  },
  {
    type: 'Rz', label: 'Rz(θ)', symbol: 'Rz', color: '#7e22ce', qubits: 1,
    description: 'Rotation around Z-axis by angle θ.',
    matrixStr: '[[e^(-iθ/2), 0],[0, e^(iθ/2)]]',
    params: ['θ'],
  },
  {
    type: 'CNOT', label: 'CNOT', symbol: '⊕', color: '#b45309', qubits: 2,
    description: 'Controlled-NOT. Flips target when control is |1⟩.',
    matrixStr: '[[1,0,0,0],[0,1,0,0],[0,0,0,1],[0,0,1,0]]',
  },
  {
    type: 'CZ', label: 'CZ', symbol: 'Z', color: '#92400e', qubits: 2,
    description: 'Controlled-Z. Applies Z to target when control is |1⟩.',
    matrixStr: '[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,-1]]',
  },
  {
    type: 'SWAP', label: 'SWAP', symbol: '×', color: '#854d0e', qubits: 2,
    description: 'Exchanges the states of two qubits.',
    matrixStr: '[[1,0,0,0],[0,0,1,0],[0,1,0,0],[0,0,0,1]]',
  },
  {
    type: 'MEASURE', label: 'Measure', symbol: 'M', color: '#475569', qubits: 1,
    description: 'Collapses qubit to |0⟩ or |1⟩ with Born rule probabilities.',
    matrixStr: 'Projection onto computational basis',
  },
];

export function getGateDef(type: GateType): GateDef {
  const def = GATE_DEFS.find(g => g.type === type);
  if (!def) throw new Error(`Unknown gate: ${type}`);
  return def;
}

export function getGateMatrix(type: GateType, params?: number[]): CMatrix {
  if (type === 'Rx') return Rx(params?.[0] ?? Math.PI / 2);
  if (type === 'Ry') return Ry(params?.[0] ?? Math.PI / 2);
  if (type === 'Rz') return Rz(params?.[0] ?? Math.PI / 2);
  if (type === 'MEASURE') throw new Error('MEASURE is not a unitary gate');
  return GATES[type as keyof typeof GATES];
}
