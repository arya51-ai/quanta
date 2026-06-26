import { useState, useCallback, useMemo } from 'react';
import type { PlacedGate } from '../types';
import type { GateType } from '../core/gates';
import { simulate } from '../core/simulator';
import type { ExampleCircuit } from '../examples/circuits';

let nextId = 1;
function genId() {
  return `g${nextId++}`;
}

const MAX_QUBITS = 6;
const DEFAULT_QUBITS = 3;
const DEFAULT_STEPS = 8;

export interface CircuitState {
  numQubits: number;
  numSteps: number;
  gates: PlacedGate[];
  selectedGateType: GateType | null;
  pendingMultiQubit: { type: GateType; qubit: number; step: number } | null;
  rotation: number; // for Rx/Ry/Rz
}

export function useCircuit() {
  const [state, setState] = useState<CircuitState>({
    numQubits: DEFAULT_QUBITS,
    numSteps: DEFAULT_STEPS,
    gates: [],
    selectedGateType: null,
    pendingMultiQubit: null,
    rotation: Math.PI / 2,
  });

  const simulation = useMemo(
    () => simulate(state.numQubits, state.gates, state.numSteps),
    [state.numQubits, state.gates, state.numSteps]
  );

  const selectGate = useCallback((type: GateType | null) => {
    setState(s => ({ ...s, selectedGateType: type, pendingMultiQubit: null }));
  }, []);

  const placeGate = useCallback((qubit: number, step: number) => {
    setState(s => {
      const { selectedGateType, pendingMultiQubit } = s;
      if (!selectedGateType) return s;

      // Check if a gate already occupies this cell
      const occupied = s.gates.some(
        g =>
          g.step === step &&
          (g.qubit === qubit ||
            g.targetQubit === qubit ||
            (g.qubit === qubit && g.step === step))
      );
      if (occupied) return s;

      const isTwoQubit = ['CNOT', 'CZ', 'SWAP'].includes(selectedGateType);

      if (isTwoQubit) {
        if (!pendingMultiQubit) {
          // First click = control qubit
          return { ...s, pendingMultiQubit: { type: selectedGateType, qubit, step } };
        }
        // Second click = target qubit
        if (pendingMultiQubit.step !== step) {
          // Must be same column
          return { ...s, pendingMultiQubit: null };
        }
        if (pendingMultiQubit.qubit === qubit) {
          return { ...s, pendingMultiQubit: null };
        }
        const newGate: PlacedGate = {
          id: genId(),
          type: selectedGateType,
          qubit: pendingMultiQubit.qubit,
          targetQubit: qubit,
          step,
        };
        return {
          ...s,
          gates: [...s.gates, newGate],
          pendingMultiQubit: null,
          selectedGateType: null,
        };
      }

      const params =
        ['Rx', 'Ry', 'Rz'].includes(selectedGateType) ? [s.rotation] : undefined;

      const newGate: PlacedGate = {
        id: genId(),
        type: selectedGateType,
        qubit,
        step,
        params,
      };
      return { ...s, gates: [...s.gates, newGate], selectedGateType: null };
    });
  }, []);

  const removeGate = useCallback((id: string) => {
    setState(s => ({ ...s, gates: s.gates.filter(g => g.id !== id) }));
  }, []);

  const clearCircuit = useCallback(() => {
    setState(s => ({ ...s, gates: [], pendingMultiQubit: null, selectedGateType: null }));
  }, []);

  const setNumQubits = useCallback((n: number) => {
    const clamped = Math.max(1, Math.min(MAX_QUBITS, n));
    setState(s => ({
      ...s,
      numQubits: clamped,
      gates: s.gates.filter(
        g => g.qubit < clamped && (g.targetQubit === undefined || g.targetQubit < clamped)
      ),
    }));
  }, []);

  const setNumSteps = useCallback((n: number) => {
    const clamped = Math.max(4, Math.min(16, n));
    setState(s => ({
      ...s,
      numSteps: clamped,
      gates: s.gates.filter(g => g.step < clamped),
    }));
  }, []);

  const setRotation = useCallback((r: number) => {
    setState(s => ({ ...s, rotation: r }));
  }, []);

  const loadExample = useCallback((example: ExampleCircuit) => {
    const gates: PlacedGate[] = example.gates.map(g => ({
      ...g,
      id: genId(),
    }));
    const maxStep = Math.max(...gates.map(g => g.step), 3);
    setState(s => ({
      ...s,
      numQubits: example.numQubits,
      numSteps: Math.max(DEFAULT_STEPS, maxStep + 2),
      gates,
      selectedGateType: null,
      pendingMultiQubit: null,
    }));
  }, []);

  const encodeToUrl = useCallback(() => {
    const data = {
      q: state.numQubits,
      s: state.numSteps,
      g: state.gates.map(({ id: _, ...rest }) => rest),
    };
    const encoded = btoa(JSON.stringify(data));
    return `${window.location.origin}${window.location.pathname}#c=${encoded}`;
  }, [state]);

  const decodeFromUrl = useCallback((hash: string) => {
    try {
      const match = hash.match(/[#&]c=([^&]+)/);
      if (!match) return;
      const data = JSON.parse(atob(match[1]));
      const gates: PlacedGate[] = (data.g ?? []).map((g: any) => ({
        ...g,
        id: genId(),
      }));
      setState(s => ({
        ...s,
        numQubits: data.q ?? DEFAULT_QUBITS,
        numSteps: data.s ?? DEFAULT_STEPS,
        gates,
        selectedGateType: null,
        pendingMultiQubit: null,
      }));
    } catch {
      // Silently ignore invalid hashes
    }
  }, []);

  return {
    ...state,
    simulation,
    selectGate,
    placeGate,
    removeGate,
    clearCircuit,
    setNumQubits,
    setNumSteps,
    setRotation,
    loadExample,
    encodeToUrl,
    decodeFromUrl,
  };
}
