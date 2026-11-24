export default function InformationCard({ label, value, hint, valueClassName = '' }) {
  return (
    <article className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-3 text-4xl font-bold tracking-tight text-slate-900 ${valueClassName}`}>
        {value}
      </p>
      {hint ? <p className="mt-1 text-sm text-slate-500">{hint}</p> : null}
    </article>
  );
}
