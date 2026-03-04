import React, { useEffect, useState } from 'react';
import { companyApi } from '../api/company';
import type { CompanyWithShareholders } from '../types';

const AdminPage: React.FC = () => {
  const [companies, setCompanies] = useState<CompanyWithShareholders[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const fetchCompanies = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await companyApi.getAll();
      setCompanies(res.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCompanies(); }, []);

  const toggle = (id: number) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const fmt = (n: string | number) =>
    Number(n).toLocaleString('en-US', { style: 'currency', currency: 'NRP' });

  const totals = companies.reduce(
    (acc, c) => ({
      capital: acc.capital + Number(c.total_capital),
      shareholders: acc.shareholders + c.shareholders.length,
    }),
    { capital: 0, shareholders: 0 }
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50 flex flex-col">
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
           
          </div>
          <a
            href="/"
            className="text-xs font-semibold text-brand-600 border border-brand-200 hover:bg-brand-50 px-3.5 py-1.5 rounded-lg transition-colors"
          >
            + New Incorporation
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10">
        {/* Page heading */}
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-slate-900 mb-1">Company Registry</h1>
          <p className="text-slate-500 text-sm">{companies.length} compan{companies.length !== 1 ? 'ies' : 'y'} registered</p>
        </div>

        {/* Stats */}
        {!loading && companies.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Total Companies', value: companies.length },
              { label: 'Total Shareholders', value: totals.shareholders },
              { label: 'Total Capital', value: fmt(totals.capital) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white border border-slate-100 rounded-2xl px-5 py-4 shadow-card">
                <p className="text-xs text-slate-500 font-medium mb-1">{label}</p>
                <p className="font-display text-2xl font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end mb-4">
          <button
            onClick={fetchCompanies}
            className="text-xs font-semibold text-slate-600 border border-slate-200 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
          >
            ↻ Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20">
            <div className="w-10 h-10 border-3 border-slate-200 border-t-brand-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-slate-500 text-sm">Loading registry…</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4 flex items-center justify-between">
            {error}
            <button onClick={fetchCompanies} className="underline text-xs ml-4">Retry</button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && companies.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🏢</div>
            <p className="text-slate-500 text-sm mb-6">No companies registered yet.</p>
            <a href="/" className="inline-flex items-center gap-2 bg-brand-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-brand-700 transition-colors shadow-md shadow-brand-200">
              Start an Incorporation
            </a>
          </div>
        )}

        {/* Company list */}
        {!loading && companies.length > 0 && (
          <div className="space-y-3">
            {companies.map((company) => (
              <div
                key={company.id}
                className="bg-white border border-slate-100 rounded-2xl shadow-card overflow-hidden hover:border-brand-100 transition-colors duration-200"
              >
                {/* Card header — clickable */}
                <button
                  onClick={() => toggle(company.id)}
                  className="w-full text-left px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors duration-150"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 text-xs font-bold">
                      #{company.id}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {company.company_name}
                        </h3>
                        <span className={`text-xs font-bold tracking-wider uppercase px-2 py-0.5 rounded-full
                          ${company.status === 'complete'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'}`}>
                          {company.status === 'complete' ? 'Registered' : 'Draft'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {company.num_shareholders} shareholder{company.num_shareholders !== 1 ? 's' : ''} · {fmt(company.total_capital)} · {new Date(company.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className="text-slate-400 text-sm ml-4">
                    {expanded[company.id] ? '▲' : '▼'}
                  </span>
                </button>

                {/* Expandable shareholders */}
                {expanded[company.id] && (
                  <div className="border-t border-slate-100 px-5 py-4 bg-slate-50 animate-slide-down">
                    {company.shareholders.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No shareholders recorded yet (draft in progress)</p>
                    ) : (
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left">
                            {['#', 'First Name', 'Last Name', 'Nationality'].map((h) => (
                              <th key={h} className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2 pr-4">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {company.shareholders.map((sh, i) => (
                            <tr key={sh.id}>
                              <td className="py-2 pr-4 text-slate-400 text-xs">{i + 1}</td>
                              <td className="py-2 pr-4 text-slate-700 font-medium">{sh.first_name}</td>
                              <td className="py-2 pr-4 text-slate-700 font-medium">{sh.last_name}</td>
                              <td className="py-2 text-slate-600">{sh.nationality}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
