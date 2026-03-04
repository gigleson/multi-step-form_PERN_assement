import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  prefix?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, prefix, id, className = '', ...props }) => {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, '_');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted font-medium select-none">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          className={[
            'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-ink transition-all outline-none',
            'placeholder:text-ink-light',
            prefix ? 'pl-7' : '',
            error
              ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
              : 'border-slate-200 focus:border-brand focus:ring-2 focus:ring-brand/15',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: string[];
  placeholder?: string;
}

export const Select: React.FC<SelectProps> = ({
  label, error, options, placeholder = 'Select…', id, ...props
}) => {
  const selectId = id ?? label.toLowerCase().replace(/\s+/g, '_');
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <select
        id={selectId}
        className={[
          'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-ink transition-all outline-none',
          error
            ? 'border-danger focus:border-danger focus:ring-2 focus:ring-danger/20'
            : 'border-slate-200 focus:border-brand focus:ring-2 focus:ring-brand/15',
        ].join(' ')}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
};
