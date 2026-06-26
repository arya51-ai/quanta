import { Complex } from './complex';

export type CMatrix = Complex[][];

/** Create an n×n zero matrix. */
export function zeros(n: number): CMatrix {
  return Array.from({ length: n }, () =>
    Array.from({ length: n }, () => Complex.ZERO)
  );
}

/** Create an n×n identity matrix. */
export function identity(n: number): CMatrix {
  const m = zeros(n);
  for (let i = 0; i < n; i++) m[i][i] = Complex.ONE;
  return m;
}

/** Matrix multiply A × B. */
export function matmul(A: CMatrix, B: CMatrix): CMatrix {
  const rows = A.length;
  const cols = B[0].length;
  const inner = B.length;
  const C = zeros(rows);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      let sum = Complex.ZERO;
      for (let k = 0; k < inner; k++) {
        sum = sum.add(A[i][k].mul(B[k][j]));
      }
      C[i][j] = sum;
    }
  }
  return C;
}

/** Kronecker (tensor) product A ⊗ B. */
export function kron(A: CMatrix, B: CMatrix): CMatrix {
  const rA = A.length, cA = A[0].length;
  const rB = B.length, cB = B[0].length;
  const C = zeros(rA * rB);
  for (let i = 0; i < rA; i++) {
    for (let j = 0; j < cA; j++) {
      for (let k = 0; k < rB; k++) {
        for (let l = 0; l < cB; l++) {
          C[i * rB + k][j * cB + l] = A[i][j].mul(B[k][l]);
        }
      }
    }
  }
  return C;
}

/** Conjugate transpose (dagger). */
export function dagger(A: CMatrix): CMatrix {
  const rows = A.length, cols = A[0].length;
  const D = zeros(cols);
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      D[j][i] = A[i][j].conj();
    }
  }
  return D;
}

/** Check if matrix is unitary: A†A ≈ I within eps. */
export function isUnitary(A: CMatrix, eps = 1e-9): boolean {
  const D = dagger(A);
  const P = matmul(D, A);
  const n = P.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const expected = i === j ? 1 : 0;
      if (Math.abs(P[i][j].re - expected) > eps || Math.abs(P[i][j].im) > eps) {
        return false;
      }
    }
  }
  return true;
}
