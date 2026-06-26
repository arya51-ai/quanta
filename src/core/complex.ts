/** Immutable complex number with full arithmetic. */
export class Complex {
  static readonly ZERO = new Complex(0, 0);
  static readonly ONE = new Complex(1, 0);
  static readonly I = new Complex(0, 1);
  static readonly INV_SQRT2 = new Complex(1 / Math.SQRT2, 0);

  constructor(
    public readonly re: number,
    public readonly im: number = 0
  ) {}

  add(other: Complex): Complex {
    return new Complex(this.re + other.re, this.im + other.im);
  }

  sub(other: Complex): Complex {
    return new Complex(this.re - other.re, this.im - other.im);
  }

  mul(other: Complex): Complex {
    return new Complex(
      this.re * other.re - this.im * other.im,
      this.re * other.im + this.im * other.re
    );
  }

  scale(s: number): Complex {
    return new Complex(this.re * s, this.im * s);
  }

  conj(): Complex {
    return new Complex(this.re, -this.im);
  }

  /** Squared magnitude |z|^2 */
  abs2(): number {
    return this.re * this.re + this.im * this.im;
  }

  abs(): number {
    return Math.sqrt(this.abs2());
  }

  phase(): number {
    return Math.atan2(this.im, this.re);
  }

  neg(): Complex {
    return new Complex(-this.re, -this.im);
  }

  equals(other: Complex, eps = 1e-10): boolean {
    return Math.abs(this.re - other.re) < eps && Math.abs(this.im - other.im) < eps;
  }

  toString(prec = 3): string {
    const r = parseFloat(this.re.toFixed(prec));
    const i = parseFloat(this.im.toFixed(prec));
    if (i === 0) return `${r}`;
    if (r === 0) return i === 1 ? 'i' : i === -1 ? '-i' : `${i}i`;
    return `${r}${i >= 0 ? '+' : ''}${i}i`;
  }

  static fromPolar(r: number, theta: number): Complex {
    return new Complex(r * Math.cos(theta), r * Math.sin(theta));
  }

  static exp(z: Complex): Complex {
    const eRe = Math.exp(z.re);
    return new Complex(eRe * Math.cos(z.im), eRe * Math.sin(z.im));
  }
}
