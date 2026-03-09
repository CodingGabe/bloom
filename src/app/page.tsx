'use client';

import { useBudget } from '@/lib/store';
import { toMonthly, CATEGORY_META, type Category } from '@/lib/types';
import Card from '@/components/Card';
import Link from 'next/link';
import { ArrowRight, Sprout } from 'lucide-react';

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

function getCurrentMonth() {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default function DashboardPage() {
  const { state, hydrated } = useBudget();

  const totalIncome = state.income.person1Amount + state.income.person2Amount;
  const totalExpenses = state.expenses.reduce((sum, e) => sum + toMonthly(e.amount, e.frequency), 0);
  const remaining = totalIncome - totalExpenses;
  const spentPct = totalIncome > 0 ? Math.min((totalExpenses / totalIncome) * 100, 100) : 0;

  // Group expenses by category
  const byCategory = state.expenses.reduce<Record<string, number>>((acc, e) => {
    const monthly = toMonthly(e.amount, e.frequency);
    acc[e.category] = (acc[e.category] || 0) + monthly;
    return acc;
  }, {});

  const sortedCategories = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const isEmpty = totalIncome === 0 && state.expenses.length === 0;

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center h-64">
        <Sprout className="animate-bounce text-bloom-gray" size={32} />
      </div>
    );
  }

  return (
    <div className="px-4 space-y-4">
      {/* Header */}
      <div className="pt-6 pb-2 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌸</span>
            <h1 className="text-3xl font-black tracking-tight">bloom</h1>
          </div>
          <p className="text-bloom-gray font-medium text-sm mt-0.5">Monthly Budget</p>
        </div>
        <div className="bg-bloom-yellow rounded-xl border-2 border-black px-3 py-1 shadow-[2px_2px_0px_#000]">
          <span className="font-black text-sm">{getCurrentMonth()}</span>
        </div>
      </div>

      {isEmpty ? (
        <EmptyState />
      ) : (
        <>
          {/* Main hero card */}
          <Card yellow>
            <p className="text-sm font-bold uppercase tracking-widest text-black/60">Monthly Take-Home</p>
            <p className="text-5xl font-black mt-1 leading-none">{fmt(totalIncome)}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm font-semibold">
              <span>
                {state.income.person1Name}: {fmt(state.income.person1Amount)}
              </span>
              {state.income.person2Amount > 0 && (
                <span>
                  {state.income.person2Name}: {fmt(state.income.person2Amount)}
                </span>
              )}
            </div>
          </Card>

          {/* Spent vs Remaining */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <p className="text-xs font-bold uppercase tracking-widest text-bloom-gray">Expenses</p>
              <p className="text-2xl font-black mt-1">{fmt(totalExpenses)}</p>
              <p className="text-xs text-bloom-gray font-medium mt-1">per month</p>
            </Card>
            <Card className={remaining >= 0 ? 'bg-black! text-white' : 'bg-[#FF6B6B]! text-white'}>
              <p className="text-xs font-bold uppercase tracking-widest opacity-60">
                {remaining >= 0 ? 'Remaining' : 'Over Budget'}
              </p>
              <p className="text-2xl font-black mt-1">{fmt(Math.abs(remaining))}</p>
              <p className="text-xs opacity-60 font-medium mt-1">per month</p>
            </Card>
          </div>

          {/* Progress bar */}
          <Card>
            <div className="flex justify-between items-center mb-3">
              <p className="font-black text-sm">Budget Used</p>
              <p className="font-black text-sm">{Math.round(spentPct)}%</p>
            </div>
            <div className="h-5 bg-bloom-gray-light rounded-full border-2 border-black overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${spentPct}%`,
                  backgroundColor: spentPct >= 100 ? '#FF6B6B' : spentPct >= 80 ? '#FF9F43' : '#f8f32b',
                }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-bloom-gray font-medium">
              <span>$0</span>
              <span>{fmt(totalIncome)}</span>
            </div>
          </Card>

          {/* Top spending categories */}
          {sortedCategories.length > 0 && (
            <Card>
              <p className="font-black mb-3">Top Spending</p>
              <div className="space-y-3">
                {sortedCategories.map(([cat, amount]) => {
                  const meta = CATEGORY_META[cat as Category];
                  const pct = totalIncome > 0 ? (amount / totalIncome) * 100 : 0;
                  return (
                    <div key={cat}>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-sm">
                          {meta.emoji} {meta.label}
                        </span>
                        <span className="font-bold text-sm">{fmt(amount)}</span>
                      </div>
                      <div className="h-2 bg-bloom-gray-light rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${pct}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              {state.expenses.length > 5 && (
                <Link
                  href="/expenses"
                  className="flex items-center gap-1 mt-4 text-sm font-bold hover:opacity-70"
                >
                  View all {state.expenses.length} expenses <ArrowRight size={14} />
                </Link>
              )}
            </Card>
          )}

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3 pb-2">
            <Link href="/income">
              <Card className="hover:shadow-[6px_6px_0px_0px_#000] transition-shadow cursor-pointer h-full">
                <p className="text-2xl">💸</p>
                <p className="font-black mt-2">Edit Income</p>
                <p className="text-xs text-bloom-gray font-medium mt-1">Update take-home</p>
              </Card>
            </Link>
            <Link href="/expenses">
              <Card className="hover:shadow-[6px_6px_0px_0px_#000] transition-shadow cursor-pointer h-full">
                <p className="text-2xl">➕</p>
                <p className="font-black mt-2">Add Expense</p>
                <p className="text-xs text-bloom-gray font-medium mt-1">{state.expenses.length} tracked</p>
              </Card>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="pt-8 space-y-4">
      <Card yellow>
        <div className="text-center py-4">
          <p className="text-5xl mb-3">🌱</p>
          <h2 className="text-2xl font-black">Let&apos;s get started!</h2>
          <p className="text-sm font-medium mt-2 text-black/60">
            Set up your income first, then add your expenses to see your budget bloom.
          </p>
        </div>
      </Card>
      <Link href="/income">
        <Card className="flex items-center justify-between hover:shadow-[6px_6px_0px_0px_#000] transition-shadow cursor-pointer">
          <div className="flex items-center gap-3">
            <span className="text-2xl">1️⃣</span>
            <div>
              <p className="font-black">Set Your Income</p>
              <p className="text-xs text-bloom-gray font-medium">You + spouse take-home</p>
            </div>
          </div>
          <ArrowRight size={20} />
        </Card>
      </Link>
      <Link href="/expenses">
        <Card className="flex items-center justify-between hover:shadow-[6px_6px_0px_0px_#000] transition-shadow cursor-pointer">
          <div className="flex items-center gap-3">
            <span className="text-2xl">2️⃣</span>
            <div>
              <p className="font-black">Add Expenses</p>
              <p className="text-xs text-bloom-gray font-medium">Bills, rent, food & more</p>
            </div>
          </div>
          <ArrowRight size={20} />
        </Card>
      </Link>
    </div>
  );
}
