import { describe, it, expect } from 'vitest';
import { Complex } from '../src/core/complex';

describe('Complex', () => {
  it('add', () => {
    const z = new Complex(1, 2).add(new Complex(3, 4));
    expect(z.re).toBeCloseTo(4);
    expect(z.im).toBeCloseTo(6);
  });

  it('mul', () => {
    const z = new Complex(1, 2).mul(new Complex(3, 4));
    // (1+2i)(3+4i) = 3+4i+6i+8i² = -5+10i
    expect(z.re).toBeCloseTo(-5);
    expect(z.im).toBeCloseTo(10);
  });

  it('conj', () => {
    const z = new Complex(3, -4).conj();
    expect(z.re).toBeCloseTo(3);
    expect(z.im).toBeCloseTo(4);
  });

  it('abs2', () => {
    expect(new Complex(3, 4).abs2()).toBeCloseTo(25);
  });

  it('abs', () => {
    expect(new Complex(3, 4).abs()).toBeCloseTo(5);
  });

  it('fromPolar roundtrip', () => {
    const z = Complex.fromPolar(2, Math.PI / 3);
    expect(z.abs()).toBeCloseTo(2);
    expect(z.phase()).toBeCloseTo(Math.PI / 3);
  });

  it('ZERO constant', () => {
    expect(Complex.ZERO.re).toBe(0);
    expect(Complex.ZERO.im).toBe(0);
  });
});
