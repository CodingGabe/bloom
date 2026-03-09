'use client';

import { useBudget } from '@/lib/store';
import {
  CATEGORY_META,
  FREQUENCY_LABELS,
  toMonthly,
  type Category,
  type Frequency,
  type Expense,
} from '@/lib/types';
import Card from '@/components/Card';
import { useState } from 'react';
import { Plus, Trash2, X, Check } from 'lucide-react';

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function newId() {
  return Math.random().toString(36).slice(2);
}

const CATEGORIES = Object.entries(CATEGORY_META) as [Category, (typeof CATEGORY_META)[Category]][];
const FREQUENCIES = Object.entries(FREQUENCY_LABELS) as [Frequency, string][];

interface ExpenseFormProps {
  initial?: Expense;
  onSave: (e: Expense) => void;
  onCancel: () => void;
}

function ExpenseForm({ initial, onSave, onCancel }: ExpenseFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [amount, setAmount] = useState(initial?.amount ? String(initial.amount) : '');
  const [category, setCategory] = useState<Category>(initial?.category ?? 'other');
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? 'monthly');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !amount) return;
    onSave({
      id: initial?.id ?? newId(),
      name: name.trim(),
      amount: parseFloat(amount),
      category,
      frequency,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Name */}
      <div>
        <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
          Expense Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rent, Netflix, Groceries"
          required
          className="w-full rounded-xl border-2 border-black px-4 py-3 font-semibold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors"
        />
      </div>

      {/* Amount + Frequency */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-bloom-gray">$</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              min="0"
              required
              className="w-full rounded-xl border-2 border-black px-3 py-3 pl-7 font-bold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
            Frequency
          </label>
          <select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as Frequency)}
            className="w-full rounded-xl border-2 border-black px-3 py-3 font-bold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors appearance-none"
          >
            {FREQUENCIES.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category grid */}
      <div>
        <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-2">
          Category
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map(([val, meta]) => (
            <button
              key={val}
              type="button"
              onClick={() => setCategory(val)}
              className={`rounded-xl border-2 p-2 text-center transition-all ${
                category === val
                  ? 'border-black bg-bloom-yellow shadow-[2px_2px_0px_#000]'
                  : 'border-black bg-white hover:bg-bloom-gray-light'
              }`}
            >
              <div className="text-xl">{meta.emoji}</div>
              <div className="text-xs font-bold mt-0.5 leading-tight">{meta.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 rounded-2xl border-2 border-black font-black bg-white hover:bg-bloom-gray-light transition-colors flex items-center justify-center gap-2"
        >
          <X size={16} /> Cancel
        </button>
        <button
          type="submit"
          className="flex-1 py-3 rounded-2xl border-2 border-black font-black bg-bloom-yellow hover:bg-yellow-300 shadow-[3px_3px_0px_#000] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all flex items-center justify-center gap-2"
        >
          <Check size={16} /> Save
        </button>
      </div>
    </form>
  );
}

export default function ExpensesPage() {
  const { state, hydrated, addExpense, updateExpense, deleteExpense } = useBudget();
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const totalMonthly = state.expenses.reduce((sum, e) => sum + toMonthly(e.amount, e.frequency), 0);

  // Group by category
  const grouped = state.expenses.reduce<Record<string, Expense[]>>((acc, e) => {
    acc[e.category] = acc[e.category] ? [...acc[e.category], e] : [e];
    return acc;
  }, {});

  if (!hydrated) return null;

  return (
    <div className="px-4 space-y-4">
      {/* Header */}
      <div className="pt-6 pb-2 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Expenses 🧾</h1>
          <p className="text-bloom-gray font-medium text-sm mt-1">
            {state.expenses.length} expense{state.expenses.length !== 1 ? 's' : ''} &middot;{' '}
            {fmt(totalMonthly)}/mo
          </p>
        </div>
        {!showAdd && (
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 bg-bloom-yellow border-2 border-black rounded-xl px-3 py-2 font-black text-sm shadow-[3px_3px_0px_#000] active:shadow-none transition-all"
          >
            <Plus size={16} /> Add
          </button>
        )}
      </div>

      {/* Add form */}
      {showAdd && (
        <Card>
          <p className="font-black text-lg mb-4">New Expense</p>
          <ExpenseForm
            onSave={(e) => {
              addExpense(e);
              setShowAdd(false);
            }}
            onCancel={() => setShowAdd(false)}
          />
        </Card>
      )}

      {/* Empty state */}
      {state.expenses.length === 0 && !showAdd && (
        <Card yellow>
          <div className="text-center py-6">
            <p className="text-4xl mb-3">🎉</p>
            <p className="font-black text-xl">No expenses yet!</p>
            <p className="text-sm font-medium mt-2 text-black/60">
              Tap <strong>Add</strong> to track your first expense.
            </p>
          </div>
        </Card>
      )}

      {/* Expense list grouped by category */}
      {Object.entries(grouped).map(([cat, expenses]) => {
        const meta = CATEGORY_META[cat as Category];
        const catTotal = expenses.reduce((s, e) => s + toMonthly(e.amount, e.frequency), 0);
        return (
          <div key={cat}>
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="font-black text-sm">
                {meta.emoji} {meta.label}
              </p>
              <p className="text-xs font-bold text-bloom-gray">{fmt(catTotal)}/mo</p>
            </div>
            <div className="space-y-2">
              {expenses.map((expense) => (
                <div key={expense.id}>
                  {editingId === expense.id ? (
                    <Card>
                      <p className="font-black text-lg mb-4">Edit Expense</p>
                      <ExpenseForm
                        initial={expense}
                        onSave={(updated) => {
                          updateExpense(updated);
                          setEditingId(null);
                        }}
                        onCancel={() => setEditingId(null)}
                      />
                    </Card>
                  ) : (
                    <Card className="flex items-center gap-3">
                      {/* Color dot */}
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: meta.color }}
                      />
                      {/* Info */}
                      <button
                        className="flex-1 text-left"
                        onClick={() => setEditingId(expense.id)}
                      >
                        <p className="font-bold text-sm leading-tight">{expense.name}</p>
                        <p className="text-xs text-bloom-gray font-medium mt-0.5">
                          {FREQUENCY_LABELS[expense.frequency]} &middot;{' '}
                          {fmt(toMonthly(expense.amount, expense.frequency))}/mo
                        </p>
                      </button>
                      {/* Amount */}
                      <div className="text-right flex-shrink-0">
                        <p className="font-black">{fmt(expense.amount)}</p>
                        <p className="text-xs text-bloom-gray font-medium">
                          {FREQUENCY_LABELS[expense.frequency].toLowerCase()}
                        </p>
                      </div>
                      {/* Delete */}
                      {deleteConfirm === expense.id ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              deleteExpense(expense.id);
                              setDeleteConfirm(null);
                            }}
                            className="bg-[#FF6B6B] text-white rounded-lg px-2 py-1 text-xs font-black border border-black"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="bg-bloom-gray-light rounded-lg px-2 py-1 text-xs font-black border border-black"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(expense.id)}
                          className="text-bloom-gray hover:text-[#FF6B6B] transition-colors p-1 flex-shrink-0"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </Card>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Total footer */}
      {state.expenses.length > 0 && (
        <Card yellow className="mb-4">
          <div className="flex justify-between items-center">
            <p className="font-black">Total Monthly</p>
            <p className="text-2xl font-black">{fmt(totalMonthly)}</p>
          </div>
        </Card>
      )}
    </div>
  );
}
