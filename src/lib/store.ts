'use client';

import { useState, useEffect, useCallback } from 'react';
import type { BudgetState, Expense, Income } from './types';

const STORAGE_KEY = 'bloom-budget';

const DEFAULT_STATE: BudgetState = {
  income: {
    person1Name: 'You',
    person1Amount: 0,
    person2Name: 'Spouse',
    person2Amount: 0,
  },
  expenses: [],
};

function loadState(): BudgetState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(state: BudgetState) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useBudget() {
  const [state, setState] = useState<BudgetState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  const update = useCallback((next: BudgetState) => {
    setState(next);
    saveState(next);
  }, []);

  const updateIncome = useCallback(
    (income: Income) => {
      update({ ...state, income });
    },
    [state, update]
  );

  const addExpense = useCallback(
    (expense: Expense) => {
      update({ ...state, expenses: [...state.expenses, expense] });
    },
    [state, update]
  );

  const updateExpense = useCallback(
    (expense: Expense) => {
      update({
        ...state,
        expenses: state.expenses.map((e) => (e.id === expense.id ? expense : e)),
      });
    },
    [state, update]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      update({ ...state, expenses: state.expenses.filter((e) => e.id !== id) });
    },
    [state, update]
  );

  return { state, hydrated, updateIncome, addExpense, updateExpense, deleteExpense };
}
