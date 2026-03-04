import React, { useState } from 'react';
import { companyApi } from '../api/company';
import type { DraftState, ShareholderInput } from '../types';

interface Props {
  draft: DraftState | null;
  onComplete: () => void;
  onBack: () => void;
}

type FieldErrors = Partial<Record<keyof ShareholderInput, string>>;

const NATIONALITIES = [
  'Nepali','American','British','Canadian','Australian','Indian',
  'Chinese','Japanese','German','French','Brazilian','South Korean',
  'Singaporean','Emirati','Saudi Arabian','South African','Nigerian',
  'Egyptian','Pakistani','Bangladeshi','Sri Lankan','Other',
];

const empty = (): ShareholderInput => ({ first_name: '', last_name: '', nationality: '' });

const ShareholderInfoStep: React.FC<Props> = ({ draft, onComplete, onBack }) => {
  const count = draft?.num_shareholders ?? 1;
  const [shareholders, setShareholders] = useState<ShareholderInput[]>(
    () => Array.from({ length: count }, empty)
  );
  const [errors, setErrors] = useState<FieldErrors[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (idx: number, field: keyof ShareholderInput, value: string) => {
    setShareholders((prev) =>
      prev.map((sh, i) => (i === idx ? { ...sh, [field]: value } : sh))
    );
    setErrors((prev) =>
      prev.map((e, i) => (i === idx ? { ...e, [field]: undefined } : e))
    );
  };

  const validate = (): FieldErrors[] => {
    return shareholders.map((sh) => {
      const e: FieldErrors = {};
      if (!sh.first_name.trim()) e.first_name = 'Required';
      if (!sh.last_name.trim()) e.last_name = 'Required';
      if (!sh.nationality) e.nationality = 'Required';
      return e;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (errs.some((e) => Object.keys(e).length > 0)) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');

    try {
      await companyApi.saveShareholders(draft!.company_id!, shareholders);
      onComplete();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to save. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (hasErr: boolean) =>
    `w-full px-3.5 py-2.5 rounded-lg border text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-150 ${
      hasErr
        ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
        : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
    }`;

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-brand-500 bg-brand-50 px-3 py-1 rounded-full mb-3">
          Step 2 of 2
        </span>
        <h2 className="font-display text-3xl font-bold text-slate-900 mb-1">
          Shareholder Details
        </h2>
        <p className="text-slate-500 text-sm">
          Enter details for{' '}
          <strong className="text-slate-700">{count} shareholder{count !== 1 ? 's' : ''}</strong>
        </p>
      </div>

      {apiError && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-5">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-4 mb-6">
          {shareholders.map((sh, idx) => {
            const err = errors[idx] ?? {};
            return (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-brand-200 transition-colors duration-200"
              >
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold tracking-wider uppercase text-slate-500">
                    Shareholder {idx + 1}
                  </span>
                </div>

                <div className="p-4 grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">First Name</label>
                    <input
                      type="text"
                      placeholder="Aarav"
                      value={sh.first_name}
                      onChange={(e) => handleChange(idx, 'first_name', e.target.value)}
                      autoComplete="off"
                      className={inputCls(!!err.first_name)}
                    />
                    {err.first_name && (
                      <p className="mt-1 text-xs text-red-500">{err.first_name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name</label>
                    <input
                      type="text"
                      placeholder="Sharma"
                      value={sh.last_name}
                      onChange={(e) => handleChange(idx, 'last_name', e.target.value)}
                      autoComplete="off"
                      className={inputCls(!!err.last_name)}
                    />
                    {err.last_name && (
                      <p className="mt-1 text-xs text-red-500">{err.last_name}</p>
                    )}
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Nationality</label>
                    <select
                      value={sh.nationality}
                      onChange={(e) => handleChange(idx, 'nationality', e.target.value)}
                      className={inputCls(!!err.nationality)}
                    >
                      <option value="">Select nationality…</option>
                      {NATIONALITIES.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                    {err.nationality && (
                      <p className="mt-1 text-xs text-red-500">{err.nationality}</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 py-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 active:scale-[0.98]"
          >
            ← Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-[2] flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm py-3.5 rounded-xl transition-all duration-150 shadow-md shadow-brand-200 hover:shadow-lg hover:shadow-brand-200 active:scale-[0.98]"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Submitting…
              </>
            ) : (
              'Submit Incorporation ✓'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ShareholderInfoStep;
