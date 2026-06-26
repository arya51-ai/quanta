# Quanta

Quanta is a browser-based quantum circuit simulator, built entirely from scratch with no quantum computing libraries. The simulation engine implements complex number arithmetic, unitary matrix operations, tensor products, and state-vector evolution from first principles, so everything on screen comes from the actual linear algebra rather than a canned result.

---

## What it does

- **Drag-and-drop circuit builder**: select a gate, click a cell to place it. Click any placed gate to remove it.
- **Real-time simulation**: state vector recomputes on every circuit change. No "run" button needed.
- **Full gate library**: H, X, Y, Z, S, T, S†, T†, CNOT, CZ, SWAP, Rx(θ), Ry(θ), Rz(θ), Measure
- **State vector visualization**: probability bars for all 2ⁿ basis states with phase wheels showing complex amplitudes
- **Bloch sphere**: live 3D visualization of single-qubit states (θ and φ angles)
- **Von Neumann entropy**: computed in real time to quantify entanglement
- **Built-in examples**: Bell State, GHZ, Grover's Search, QFT, Teleportation, Superposition
- **Shareable circuits**: circuits encode to a URL hash (base64 JSON), share any circuit with a link
- **Up to 6 qubits**: 64 complex amplitudes, sufficient for demonstrating all core quantum algorithms

---

## The simulation engine

Quantum states are represented as complex amplitude vectors of length 2ⁿ:

```
|ψ⟩ = α₀|000⟩ + α₁|001⟩ + α₂|010⟩ + ... + α₇|111⟩
```

where each αᵢ ∈ ℂ and Σ|αᵢ|² = 1.

**Qubit convention:** qubit 0 is the most significant bit. State |q₀ q₁ … qₙ₋₁⟩ maps to index `i = q₀·2^(n-1) + q₁·2^(n-2) + … + qₙ₋₁`.

**Single-qubit gate application** on qubit k, without constructing the full 2ⁿ×2ⁿ Kronecker product:

```
mask = 1 << (n - 1 - k)
for each i where bit k is 0:
    j = i | mask
    [ψ[i], ψ[j]] = G · [ψ[i], ψ[j]]    // 2×2 matrix-vector multiply
```

This runs in O(2ⁿ) time with O(1) extra memory.

**Two-qubit gate application** (CNOT, CZ, SWAP) on qubits (c, t):

```
for each i where both bit c and bit t are 0:
    indices = {i, i|t_mask, i|c_mask, i|c_mask|t_mask}
    [ψ[i₀₀], ψ[i₀₁], ψ[i₁₀], ψ[i₁₁]] = G₄ₓ₄ · [ψ[i₀₀], ψ[i₀₁], ψ[i₁₀], ψ[i₁₁]]
```

**Measurement** uses the Born rule, P(outcome=1 for qubit k) = Σᵢ |αᵢ|² where bit k of i is 1. After sampling, the state is projected and renormalized.

**Bloch sphere coordinates** for a single qubit |ψ⟩ = α|0⟩ + β|1⟩:

```
x = 2·Re(α*β),    y = 2·Im(α*β),    z = |α|² − |β|²
```

---

## Example: Bell State

```
q0: |0⟩ ──[H]──●──
q1: |0⟩ ─────[⊕]──
```

After applying H to q0 and CNOT (q0→q1):

```
|ψ⟩ = (|00⟩ + |11⟩) / √2
```

P(|00⟩) = 0.5, P(|11⟩) = 0.5, Von Neumann entropy = 1.0 bit (maximally entangled).

---

## Getting started

```bash
git clone https://github.com/arya51-ai/quanta.git
cd quanta
npm install
npm run dev
```

Open `http://localhost:5190`.

### Running tests

```bash
npm test
```

39 tests covering complex arithmetic, matrix unitarity, Bell state, GHZ state, Bloch sphere coordinates, gate identities, normalization under composition, and measurement collapse.

---

## Project structure

```
src/
├── core/
│   ├── complex.ts          # Complex number arithmetic (add, mul, conj, polar)
│   ├── matrix.ts           # Matrix ops: multiply, Kronecker product, dagger, unitarity check
│   ├── gates.ts            # All gate matrices + parameterized Rx/Ry/Rz factories
│   └── simulator.ts        # State vector evolution, measurement, Bloch sphere
├── components/
│   ├── CircuitGrid.tsx     # SVG circuit editor (gate rendering, CNOT connectors)
│   ├── GatePanel.tsx       # Gate palette + rotation angle control
│   ├── StateVisualizer.tsx # Probability bars, phase wheels, Bloch sphere
│   ├── ExamplesDrawer.tsx  # Pre-built circuit library
│   └── Toolbar.tsx         # Qubit/step controls, share button
├── hooks/
│   └── useCircuit.ts       # All circuit state + URL encode/decode
├── examples/
│   └── circuits.ts         # Bell, GHZ, Grover's, QFT, Teleportation
└── types/
    └── index.ts
tests/
├── complex.test.ts         # Complex arithmetic
├── gates.test.ts           # Gate unitarity + identities
└── simulator.test.ts       # Full circuit simulations
```

---

## Built with

- **React 19** + **TypeScript** + **Vite**
- **Vitest** for testing
- Zero runtime dependencies beyond React, the entire quantum simulation is hand-rolled

---

## What the examples demonstrate

| Circuit | Result | Why it matters |
|---|---|---|
| Bell State | `(∣00⟩+∣11⟩)/√2` | Quantum entanglement, teleportation |
| GHZ State | `(∣000⟩+∣111⟩)/√2` | Multi-qubit entanglement |
| Grover's Search | ∣11⟩ with P=1.0 | Quadratic speedup over classical search |
| QFT (3 qubit) | Fourier basis | Used in Shor's factoring algorithm |
| Superposition | `(∣0⟩+∣1⟩)/√2` | The foundation of quantum computation |
| Teleportation | Bell + measurement | Quantum information transfer |

---

## License

MIT
