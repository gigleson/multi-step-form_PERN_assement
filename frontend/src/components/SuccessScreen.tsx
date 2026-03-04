import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { DraftState } from '../types';

interface Props {
  draft: DraftState | null;
  onReset: () => void;
}

const SuccessScreen: React.FC<Props> = ({ draft, onReset }) => {
  const navigate = useNavigate();
  return (
    <div className="text-center px-4 py-8 animate-fade-up">
      <div className="w-20 h-20 rounded-full bg-emerald-500 text-white text-3xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-200 animate-pop">
        ✓
      </div>
      <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">
        Incorporation Complete!
      </h2>
      <p className="text-slate-500 text-sm mb-7">
        <span className="font-semibold text-slate-700">{draft?.company_name}</span> has been
        successfully registered.
      </p>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl divide-y divide-slate-200 mb-8 text-left overflow-hidden">
        {[
          { label: 'Company', value: draft?.company_name },
          { label: 'Shareholders', value: draft?.num_shareholders },
          {
            label: 'Capital Invested',
            value: `${Number(draft?.total_capital ?? 0).toLocaleString()}`,
          },
          {
            label: 'Status',
            value: (
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                Registered
              </span>
            ),
          },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between items-center px-5 py-3.5 text-sm">
            <span className="text-slate-500">{label}</span>
            <span className="font-semibold text-slate-800">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => navigate('/admin')}
          className="flex-1 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all duration-150"
        >
          View Registry
        </button>
        <button
          onClick={onReset}
          className="flex-1 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-all duration-150 shadow-md shadow-brand-200"
        >
          Incorporate Another
        </button>
      </div>
    </div>
  );
};

export default SuccessScreen;
