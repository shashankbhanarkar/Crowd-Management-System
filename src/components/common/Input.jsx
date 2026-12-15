// Labelled input. `trailing` renders a control (e.g. the password toggle) inside the field.
export default function Input({ id, label, trailing = null, className = '', ...rest }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          className={`w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition-shadow focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 ${trailing ? 'pr-11' : ''}`}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center pr-2">{trailing}</div>}
      </div>
    </div>
  );
}
