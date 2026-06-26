import { describe, it, expect } from 'vitest';
import { simulate, getProbabilities, basisLabel, blochVector, createInitialState } from '../src/core/simulator';

const EPS = 1e-9;

function expectClose(actual: number, expected: number, eps = EPS) {
  expect(Math.abs(actual - expected)).toBeLessThan(eps);
}

describe('createInitialState', () => {
  it('starts in |0...0⟩', () => {
    const s = createInitialState(3);
    expect(s.amplitudes[0].re).toBe(1);
    expect(s.amplitudes[0].im).toBe(0);
    for (let i = 1; i < 8; i++) {
      expect(s.amplitudes[i].re).toBe(0);
      expect(s.amplitudes[i].im).toBe(0);
    }
  });
});

describe('basisLabel', () => {
  it('formats correctly', () => {
    expect(basisLabel(0, 2)).toBe('|00⟩');
    expect(basisLabel(3, 2)).toBe('|11⟩');
    expect(basisLabel(5, 3)).toBe('|101⟩');
  });
});

describe('simulate — single qubit', () => {
  it('H gate creates equal superposition', () => {
    const result = simulate(1, [{ id: 'g1', type: 'H', qubit: 0, step: 0 }], 2);
    const state = result.stateHistory[result.stateHistory.length - 1];
    const probs = getProbabilities(state);
    expectClose(probs[0], 0.5);
    expectClose(probs[1], 0.5);
  });

  it('X gate flips |0⟩ to |1⟩', () => {
    const result = simulate(1, [{ id: 'g1', type: 'X', qubit: 0, step: 0 }], 2);
    const state = result.stateHistory[result.stateHistory.length - 1];
    const probs = getProbabilities(state);
    expectClose(probs[0], 0);
    expectClose(probs[1], 1);
  });

  it('HH = identity (back to |0⟩)', () => {
    const result = simulate(
      1,
      [
        { id: 'g1', type: 'H', qubit: 0, step: 0 },
        { id: 'g2', type: 'H', qubit: 0, step: 1 },
      ],
      4
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    const probs = getProbabilities(state);
    expectClose(probs[0], 1);
    expectClose(probs[1], 0);
  });

  it('Z gate adds phase to |1⟩', () => {
    const result = simulate(
      1,
      [
        { id: 'g1', type: 'X', qubit: 0, step: 0 },
        { id: 'g2', type: 'Z', qubit: 0, step: 1 },
      ],
      4
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    // Should be -|1⟩, still probability 1 on |1⟩
    expectClose(getProbabilities(state)[1], 1);
  });

  it('S² = Z (phase)', () => {
    const result = simulate(
      1,
      [
        { id: 'g1', type: 'H', qubit: 0, step: 0 },
        { id: 'g2', type: 'S', qubit: 0, step: 1 },
        { id: 'g3', type: 'S', qubit: 0, step: 2 },
        { id: 'g4', type: 'H', qubit: 0, step: 3 },
      ],
      6
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    // H S S H |0⟩ = H Z H |0⟩ = H Z H |0⟩ = |1⟩
    const probs = getProbabilities(state);
    expectClose(probs[1], 1, 1e-8);
  });
});

describe('simulate — Bell state', () => {
  it('produces (|00⟩+|11⟩)/√2', () => {
    const result = simulate(
      2,
      [
        { id: 'g1', type: 'H', qubit: 0, step: 0 },
        { id: 'g2', type: 'CNOT', qubit: 0, targetQubit: 1, step: 1 },
      ],
      4
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    const probs = getProbabilities(state);
    // |00⟩ and |11⟩ should each be 50%
    expectClose(probs[0], 0.5); // |00⟩
    expectClose(probs[1], 0);   // |01⟩
    expectClose(probs[2], 0);   // |10⟩
    expectClose(probs[3], 0.5); // |11⟩
  });

  it('Bell state is maximally entangled (amplitudes correct)', () => {
    const result = simulate(
      2,
      [
        { id: 'g1', type: 'H', qubit: 0, step: 0 },
        { id: 'g2', type: 'CNOT', qubit: 0, targetQubit: 1, step: 1 },
      ],
      4
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    const a00 = state.amplitudes[0];
    const a11 = state.amplitudes[3];
    expectClose(a00.re, 1 / Math.SQRT2);
    expectClose(a00.im, 0);
    expectClose(a11.re, 1 / Math.SQRT2);
    expectClose(a11.im, 0);
  });
});

describe('simulate — GHZ state', () => {
  it('produces (|000⟩+|111⟩)/√2', () => {
    const result = simulate(
      3,
      [
        { id: 'g1', type: 'H', qubit: 0, step: 0 },
        { id: 'g2', type: 'CNOT', qubit: 0, targetQubit: 1, step: 1 },
        { id: 'g3', type: 'CNOT', qubit: 0, targetQubit: 2, step: 2 },
      ],
      5
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    const probs = getProbabilities(state);
    expectClose(probs[0], 0.5);  // |000⟩
    expectClose(probs[7], 0.5);  // |111⟩
    // All others zero
    for (let i = 1; i < 7; i++) expectClose(probs[i], 0);
  });
});

describe('simulate — SWAP gate', () => {
  it('swaps qubit states', () => {
    const result = simulate(
      2,
      [
        { id: 'g1', type: 'X', qubit: 0, step: 0 }, // |10⟩
        { id: 'g2', type: 'SWAP', qubit: 0, targetQubit: 1, step: 1 },
      ],
      4
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    const probs = getProbabilities(state);
    expectClose(probs[1], 1); // |01⟩
    expectClose(probs[2], 0); // |10⟩ should be gone
  });
});

describe('blochVector', () => {
  it('|0⟩ → north pole (0,0,1)', () => {
    const state = createInitialState(1);
    const [x, y, z] = blochVector(state);
    expectClose(x, 0);
    expectClose(y, 0);
    expectClose(z, 1);
  });

  it('|1⟩ → south pole (0,0,-1)', () => {
    const result = simulate(1, [{ id: 'g1', type: 'X', qubit: 0, step: 0 }], 2);
    const state = result.stateHistory[result.stateHistory.length - 1];
    const [x, y, z] = blochVector(state);
    expectClose(x, 0);
    expectClose(y, 0);
    expectClose(z, -1);
  });

  it('H|0⟩ = |+⟩ → equator (1,0,0)', () => {
    const result = simulate(1, [{ id: 'g1', type: 'H', qubit: 0, step: 0 }], 2);
    const state = result.stateHistory[result.stateHistory.length - 1];
    const [x, y, z] = blochVector(state);
    expectClose(x, 1);
    expectClose(y, 0);
    expectClose(z, 0);
  });
});

describe('normalization', () => {
  it('state vector remains normalized after multiple gates', () => {
    const result = simulate(
      3,
      [
        { id: 'g1', type: 'H', qubit: 0, step: 0 },
        { id: 'g2', type: 'H', qubit: 1, step: 0 },
        { id: 'g3', type: 'CNOT', qubit: 0, targetQubit: 2, step: 1 },
        { id: 'g4', type: 'Y', qubit: 1, step: 2 },
        { id: 'g5', type: 'CZ', qubit: 1, targetQubit: 2, step: 3 },
      ],
      6
    );
    const state = result.stateHistory[result.stateHistory.length - 1];
    const totalProb = state.amplitudes.reduce((s, a) => s + a.re * a.re + a.im * a.im, 0);
    expectClose(totalProb, 1, 1e-8);
  });
});
