import React from 'react';

interface Props {
  currentStep: number; // 0 or 1
}

const steps = ['Company Info', 'Shareholders'];

const StepIndicator: React.FC<Props> = ({ currentStep }) => (
  <div className="flex items-center gap-0 mb-8">
    {steps.map((label, i) => {
      const done = i < currentStep;
      const active = i === currentStep;
      return (
        <React.Fragment key={label}>
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300
                ${done ? 'bg-emerald-500 border-emerald-500 text-white'
                  : active ? 'bg-brand-600 border-brand-600 text-white'
                  : 'bg-white border-slate-200 text-slate-400'}`}
            >
              {done ? '✓' : i + 1}
            </div>
            <span
              className={`text-xs font-semibold transition-colors duration-200
                ${active || done ? 'text-slate-700' : 'text-slate-400'}`}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-3 rounded transition-colors duration-500
              ${done ? 'bg-emerald-400' : 'bg-slate-200'}`}
            />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default StepIndicator;
