import React, { useState } from 'react';
import { companyApi } from '../api/company';
import type { DraftState } from '../types';

interface Props {
  draft: DraftState | null;
  onComplete: (data: Partial<DraftState>) => void;
}

interface FormState {
  company_name: string;
  num_shareholders: string;
  total_capital: string;
}

interface FormErrors {
  company_name?: string;
  num_shareholders?: string;
  total_capital?: string;
}

const CompanyInfoStep: React.FC<Props> = ({ draft, onComplete }) => {
  const [form, setForm] = useState<FormState>({
    company_name: draft?.company_name ?? '',
    num_shareholders: draft?.num_shareholders?.toString() ?? '',
    total_capital: draft?.total_capital?.toString() ?? '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!form.company_name.trim()) e.company_name = 'Company name is required';
    const n = Number(form.num_shareholders);
    if (!form.num_shareholders || n < 1) e.num_shareholders = 'At least 1 shareholder required';
    else if (n > 100) e.num_shareholders = 'Maximum 100 shareholders';
    const cap = Number(form.total_capital);
    if (form.total_capital === '' || cap < 0) e.total_capital = 'Enter a valid amount (≥ 0)';
    return e;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');

    const payload = {
      company_name: form.company_name.trim(),
      num_shareholders: Number(form.num_shareholders),
      total_capital: Number(form.total_capital),
    };

    try {
      const res = draft?.company_id
        ? await companyApi.update(draft.company_id, payload)
        : await companyApi.create(payload);

      onComplete({ ...payload, company_id: res.data!.id });
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to save. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase text-brand-500 bg-brand-50 px-3 py-1 rounded-full mb-3">
          Step 1 of 2
        </span>
        <h2 className="font-display text-3xl font-bold text-slate-900 mb-1">
          Company Information
        </h2>
        <p className="text-slate-500 text-sm">Tell us about the company you want to register</p>
      </div>

      {draft?.company_id && (
        <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium px-4 py-3 rounded-xl mb-6">
          <span className="text-base">💾</span>
          Draft saved — your progress is safe
        </div>
      )}

      {apiError && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-5">
          {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Company Name
          </label>
          <input
            name="company_name"
            type="text"
            placeholder="e.g. Acme Technologies Pvt. Ltd."
            value={form.company_name}
            onChange={handleChange}
            autoComplete="off"
            className={`w-full px-4 py-3 rounded-xl border text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-150
              ${errors.company_name
                ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
                : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
              }`}
          />
          {errors.company_name && (
            <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.company_name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Number of Shareholders
          </label>
          <input
            name="num_shareholders"
            type="number"
            min="1"
            max="100"
            placeholder="e.g. 3"
            value={form.num_shareholders}
            onChange={handleChange}
            className={`w-full px-4 py-3 rounded-xl border text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-150
              ${errors.num_shareholders
                ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
                : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
              }`}
          />
          {errors.num_shareholders && (
            <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.num_shareholders}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Total Capital Invested
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium select-none">
              
            </span>
            <input
              name="total_capital"
              type="number"
              min="0"
              step="0.01"
              placeholder="50000"
              value={form.total_capital}
              onChange={handleChange}
              className={`w-full pl-8 pr-4 py-3 rounded-xl border text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-150
                ${errors.total_capital
                  ? 'border-red-400 bg-red-50 focus:ring-2 focus:ring-red-200'
                  : 'border-slate-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100'
                }`}
            />
          </div>
          {errors.total_capital && (
            <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.total_capital}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm py-3.5 rounded-xl transition-all duration-150 shadow-md shadow-brand-200 hover:shadow-lg hover:shadow-brand-200 active:scale-[0.98]"
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Saving…
            </>
          ) : (
            'Save & Continue →'
          )}
        </button>
      </form>
    </div>
  );
};

export default CompanyInfoStep;
