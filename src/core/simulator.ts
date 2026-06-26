/**
 * Quantum state vector simulator.
 *
 * Conventions:
 *   - Qubit 0 is the most significant bit (top wire).
 *   - State |q0 q1 … q_{n-1}⟩ maps to index i where
 *     i = q0·2^(n-1) + q1·2^(n-2) + … + q_{n-1}.
 *   - All operations are in-place on the amplitude array.
 */

import { Complex } from './complex';
import { getGateMatrix } from './gates';
import type { PlacedGate, QuantumState, SimulationResult } from '../types';

export function createInitialState(numQubits: number): QuantumState {
  const dim = 1 << numQubits;
  const amplitudes = Array.from({ length: dim }, (_, i) =>
    i === 0 ? { re: 1, im: 0 } : { re: 0, im: 0 }
  );
  return { amplitudes, numQubits };
}

function cloneAmplitudes(state: QuantumState): Complex[] {
  return state.amplitudes.map(a => new Complex(a.re, a.im));
}

function toQuantumState(amps: Complex[], numQubits: number): QuantumState {
  return {
    numQubits,
    amplitudes: amps.map(a => ({ re: a.re, im: a.im })),
  };
}

/**
 * Apply a single-qubit gate to qubit `q` (0-indexed from MSB).
 * Modifies `amps` in-place.
 */
function applySingleQubitGate(
  amps: Complex[],
  numQubits: number,
  qubit: number,
  matrix: { re: number; im: number }[][]
): void {
  const n = numQubits;
  const mask = 1 << (n - 1 - qubit);

  const g = matrix.map(row => row.map(v => new Complex(v.re, v.im)));

  const dim = 1 << n;
  for (let i = 0; i < dim; i++) {
    if ((i & mask) === 0) {
      const j = i | mask;
      const a0 = amps[i];
      const a1 = amps[j];
      amps[i] = g[0][0].mul(a0).add(g[0][1].mul(a1));
      amps[j] = g[1][0].mul(a0).add(g[1][1].mul(a1));
    }
  }
}

/**
 * Apply a two-qubit gate (4×4 unitary) on qubits (q0, q1).
 * q0 = control (more significant), q1 = target.
 */
function applyTwoQubitGate(
  amps: Complex[],
  numQubits: number,
  q0: number,
  q1: number,
  matrix: { re: number; im: number }[][]
): void {
  const n = numQubits;
  const m0 = 1 << (n - 1 - q0);
  const m1 = 1 << (n - 1 - q1);

  const g = matrix.map(row => row.map(v => new Complex(v.re, v.im)));

  const dim = 1 << n;
  for (let i = 0; i < dim; i++) {
    const b0 = (i & m0) !== 0 ? 1 : 0;
    const b1 = (i & m1) !== 0 ? 1 : 0;
    if (b0 === 0 && b1 === 0) {
      // The four basis states for this pair
      const i00 = i;
      const i01 = i | m1;
      const i10 = i | m0;
      const i11 = i | m0 | m1;

      const a00 = amps[i00];
      const a01 = amps[i01];
      const a10 = amps[i10];
      const a11 = amps[i11];

      amps[i00] = g[0][0].mul(a00).add(g[0][1].mul(a01)).add(g[0][2].mul(a10)).add(g[0][3].mul(a11));
      amps[i01] = g[1][0].mul(a00).add(g[1][1].mul(a01)).add(g[1][2].mul(a10)).add(g[1][3].mul(a11));
      amps[i10] = g[2][0].mul(a00).add(g[2][1].mul(a01)).add(g[2][2].mul(a10)).add(g[2][3].mul(a11));
      amps[i11] = g[3][0].mul(a00).add(g[3][1].mul(a01)).add(g[3][2].mul(a10)).add(g[3][3].mul(a11));
    }
  }
}

/**
 * Perform a projective measurement on qubit `q`.
 * Collapses the state and returns the measurement outcome (0 or 1).
 */
function measureQubit(
  amps: Complex[],
  numQubits: number,
  qubit: number
): 0 | 1 {
  const n = numQubits;
  const mask = 1 << (n - 1 - qubit);
  const dim = 1 << n;

  // Compute probability of measuring |1⟩
  let prob1 = 0;
  for (let i = 0; i < dim; i++) {
    if ((i & mask) !== 0) prob1 += amps[i].abs2();
  }

  const outcome: 0 | 1 = Math.random() < prob1 ? 1 : 0;
  const projMask = outcome === 1 ? mask : 0;

  // Project and renormalize
  let norm = 0;
  for (let i = 0; i < dim; i++) {
    if ((i & mask) !== projMask) {
      amps[i] = Complex.ZERO;
    } else {
      norm += amps[i].abs2();
    }
  }
  const invNorm = 1 / Math.sqrt(norm);
  for (let i = 0; i < dim; i++) {
    amps[i] = amps[i].scale(invNorm);
  }

  return outcome;
}

/**
 * Run the full circuit and return the state after every step plus
 * any measurement outcomes.
 */
export function simulate(
  numQubits: number,
  gates: PlacedGate[],
  numSteps: number
): SimulationResult {
  const amps = cloneAmplitudes(createInitialState(numQubits));
  const stateHistory: QuantumState[] = [toQuantumState(amps, numQubits)];
  const measurements: (0 | 1 | null)[] = Array(numQubits).fill(null);

  // Sort gates by step, then by qubit
  const sorted = [...gates].sort((a, b) => a.step - b.step || a.qubit - b.qubit);

  let currentStep = 0;

  for (const gate of sorted) {
    // Emit intermediate snapshots for steps with no gates
    while (currentStep < gate.step) {
      stateHistory.push(toQuantumState(amps, numQubits));
      currentStep++;
    }

    if (gate.type === 'MEASURE') {
      const result = measureQubit(amps, numQubits, gate.qubit);
      measurements[gate.qubit] = result;
    } else if (gate.targetQubit !== undefined) {
      const matrix = getGateMatrix(gate.type, gate.params);
      applyTwoQubitGate(amps, numQubits, gate.qubit, gate.targetQubit, matrix as any);
    } else {
      const matrix = getGateMatrix(gate.type, gate.params);
      applySingleQubitGate(amps, numQubits, gate.qubit, matrix as any);
    }

    currentStep = gate.step + 1;
    stateHistory.push(toQuantumState(amps, numQubits));
  }

  // Fill remaining steps
  while (stateHistory.length <= numSteps) {
    stateHistory.push(toQuantumState(amps, numQubits));
  }

  return { stateHistory, measurements };
}

/** Returns probabilities for each basis state. */
export function getProbabilities(state: QuantumState): number[] {
  return state.amplitudes.map(a => a.re * a.re + a.im * a.im);
}

/** Format a basis state index as a binary ket string. */
export function basisLabel(index: number, numQubits: number): string {
  return `|${index.toString(2).padStart(numQubits, '0')}⟩`;
}

/**
 * Compute Bloch sphere coordinates (x, y, z) for a single-qubit state.
 * amps must have length 2.
 */
export function blochVector(state: QuantumState): [number, number, number] {
  if (state.numQubits !== 1) {
    throw new Error('Bloch vector only defined for single-qubit states');
  }
  const a = new Complex(state.amplitudes[0].re, state.amplitudes[0].im);
  const b = new Complex(state.amplitudes[1].re, state.amplitudes[1].im);

  // x = 2·Re(a*·b), y = 2·Im(a*·b), z = |a|²−|b|²
  const ab = a.conj().mul(b);
  return [2 * ab.re, 2 * ab.im, a.abs2() - b.abs2()];
}
