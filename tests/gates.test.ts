import { describe, it, expect } from 'vitest';
import { GATES, Rx, Ry, Rz } from '../src/core/gates';
import { isUnitary } from '../src/core/matrix';

describe('gate unitarity', () => {
  const singleQubitGates = ['H', 'X', 'Y', 'Z', 'S', 'Sdg', 'T', 'Tdg'] as const;

  for (const name of singleQubitGates) {
    it(`${name} is unitary`, () => {
      expect(isUnitary(GATES[name])).toBe(true);
    });
  }

  const twoQubitGates = ['CNOT', 'CZ', 'SWAP'] as const;
  for (const name of twoQubitGates) {
    it(`${name} is unitary`, () => {
      expect(isUnitary(GATES[name])).toBe(true);
    });
  }

  it('Rx(π) ≈ -iX (unitary)', () => {
    expect(isUnitary(Rx(Math.PI))).toBe(true);
  });

  it('Ry(π/2) is unitary', () => {
    expect(isUnitary(Ry(Math.PI / 2))).toBe(true);
  });

  it('Rz(π/3) is unitary', () => {
    expect(isUnitary(Rz(Math.PI / 3))).toBe(true);
  });
});

describe('gate identities', () => {
  it('H = H† (Hermitian)', () => {
    const H = GATES.H;
    // H[0][1] should be H[1][0]
    expect(Math.abs(H[0][1].re - H[1][0].re)).toBeLessThan(1e-10);
  });

  it('X = X† (Hermitian)', () => {
    const X = GATES.X;
    expect(X[0][1].re).toBeCloseTo(1);
    expect(X[1][0].re).toBeCloseTo(1);
  });

  it('S†S = I', () => {
    const S = GATES.S;
    const Sd = GATES.Sdg;
    const re = Sd[1][1].mul(S[1][1]);
    expect(re.re).toBeCloseTo(1, 8);
    expect(re.im).toBeCloseTo(0, 8);
  });
});
