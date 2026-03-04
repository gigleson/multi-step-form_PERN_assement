import React, { useState } from 'react';
import { useDraft } from '../hooks/useDraft';
import CompanyInfoStep from '../components/CompanyInfoStep';
import ShareholderInfoStep from '../components/ShareholderInfoStep';
import SuccessScreen from '../components/SuccessScreen';
import StepIndicator from '../components/StepIndicator';
import type { DraftState } from '../types';

const IncorporationPage: React.FC = () => {
  const { draft, saveDraft, clearDraft } = useDraft();

  const [step, setStep] = useState<number>(() => {
    if (!draft) return 0;
    if (draft.completed) return 2;
    if (draft.company_id) return 1;
    return 0;
  });

  
  const handleStep1Complete = (data: Partial<DraftState>) => {
    saveDraft(data);
    setStep(1);
  };

  const handleStep2Complete = () => {
    saveDraft({ completed: true });
    setStep(2);
  };

  const handleReset = () => {
    clearDraft();
    setStep(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-brand-50 flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
           
          </div>
          <a
            href="/admin"
            className="text-xs font-semibold text-brand-600 border border-brand-200 hover:bg-brand-50 px-3.5 py-1.5 rounded-lg transition-colors"
          >
            Admin Registry →
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-lg">
          {/* Decorative title above card */}
          {step < 2 && (
            <div className="text-center mb-8">
              <h1 className="font-display text-5xl font-bold text-slate-900 leading-tight mb-2">
                Register Your
                <br />
                <span className="text-brand-600">Company</span>
              </h1>
              <p className="text-slate-500 text-sm">
                Two quick steps to get incorporated
              </p>
            </div>
          )}

          <div className="bg-white rounded-3xl shadow-card-lg border border-slate-100 p-8">
            {/* Progress bar */}
            {step < 2 && (
              <div className="mb-6">
                <div className="h-1 bg-slate-100 rounded-full overflow-hidden mb-1">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full transition-all duration-500"
                    style={{ width: `${((step + 1) / 2) * 100}%` }}
                  />
                </div>
                <StepIndicator currentStep={step} />
              </div>
            )}

            {step === 0 && (
              <CompanyInfoStep draft={draft} onComplete={handleStep1Complete} />
            )}
            {step === 1 && (
              <ShareholderInfoStep
                draft={draft}
                onComplete={handleStep2Complete}
                onBack={() => setStep(0)}
              />
            )}
            {step === 2 && (
              <SuccessScreen draft={draft} onReset={handleReset} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default IncorporationPage;
