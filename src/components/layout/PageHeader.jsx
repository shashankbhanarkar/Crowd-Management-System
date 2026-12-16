import DateFilter from "./DateFilter.jsx";

export default function PageHeader({ title }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h1 className="text-xl font-medium text-[#1d1d1b]">{title}</h1>
      <div className="shrink-0"><DateFilter /></div>
    </div>
  );
}
