import DateFilter from './DateFilter.jsx';

export default function PageHeader({ title }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-base font-semibold text-ink-900">{title}</h1>
      <DateFilter />
    </div>
  );
}
