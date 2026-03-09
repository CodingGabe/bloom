'use client';

import { useBudget } from '@/lib/store';
import Card from '@/components/Card';
import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

function fmt(n: number) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

export default function IncomePage() {
  const { state, hydrated, updateIncome } = useBudget();
  const [p1Name, setP1Name] = useState('');
  const [p1Amount, setP1Amount] = useState('');
  const [p2Name, setP2Name] = useState('');
  const [p2Amount, setP2Amount] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (hydrated) {
      setP1Name(state.income.person1Name);
      setP1Amount(state.income.person1Amount > 0 ? String(state.income.person1Amount) : '');
      setP2Name(state.income.person2Name);
      setP2Amount(state.income.person2Amount > 0 ? String(state.income.person2Amount) : '');
    }
  }, [hydrated, state.income]);

  function handleSave() {
    updateIncome({
      person1Name: p1Name || 'You',
      person1Amount: parseFloat(p1Amount) || 0,
      person2Name: p2Name || 'Spouse',
      person2Amount: parseFloat(p2Amount) || 0,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const total = (parseFloat(p1Amount) || 0) + (parseFloat(p2Amount) || 0);

  return (
    <div className="px-4 space-y-4">
      {/* Header */}
      <div className="pt-6 pb-2">
        <h1 className="text-3xl font-black tracking-tight">Income 💸</h1>
        <p className="text-bloom-gray font-medium text-sm mt-1">
          Enter your monthly take-home pay after taxes.
        </p>
      </div>

      {/* Combined take-home preview */}
      {total > 0 && (
        <Card yellow>
          <p className="text-xs font-bold uppercase tracking-widest text-black/60">Combined Monthly</p>
          <p className="text-4xl font-black mt-1">{fmt(total)}</p>
        </Card>
      )}

      {/* Person 1 */}
      <Card>
        <p className="font-black mb-3 text-lg">Person 1</p>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
              Name
            </label>
            <input
              type="text"
              value={p1Name}
              onChange={(e) => setP1Name(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-xl border-2 border-black px-4 py-3 font-semibold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
              Monthly Take-Home
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-bloom-gray">$</span>
              <input
                type="number"
                value={p1Amount}
                onChange={(e) => setP1Amount(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full rounded-xl border-2 border-black px-4 py-3 pl-8 font-bold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Person 2 */}
      <Card>
        <p className="font-black mb-3 text-lg">Person 2</p>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
              Name
            </label>
            <input
              type="text"
              value={p2Name}
              onChange={(e) => setP2Name(e.target.value)}
              placeholder="Spouse / partner"
              className="w-full rounded-xl border-2 border-black px-4 py-3 font-semibold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-bloom-gray block mb-1">
              Monthly Take-Home
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-bloom-gray">$</span>
              <input
                type="number"
                value={p2Amount}
                onChange={(e) => setP2Amount(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full rounded-xl border-2 border-black px-4 py-3 pl-8 font-bold text-sm bg-bloom-gray-light focus:outline-none focus:border-bloom-yellow focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Save button */}
      <button
        onClick={handleSave}
        className={`w-full py-4 rounded-2xl border-2 border-black font-black text-lg shadow-[4px_4px_0px_0px_#000] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all flex items-center justify-center gap-2 ${
          saved ? 'bg-[#1DD1A1] text-white' : 'bg-bloom-yellow text-black hover:bg-yellow-300'
        }`}
      >
        {saved ? (
          <>
            <Check size={20} /> Saved!
          </>
        ) : (
          'Save Income'
        )}
      </button>

      {/* Tip */}
      <Card className="!border-bloom-gray border-dashed !shadow-none">
        <p className="text-xs font-semibold text-bloom-gray leading-relaxed">
          💡 <strong>Tip:</strong> Use your net take-home pay — the amount that actually hits your bank
          account after taxes, insurance, and 401k deductions.
        </p>
      </Card>
    </div>
  );
}
