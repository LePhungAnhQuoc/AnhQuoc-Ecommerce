export default function InformationCard({ label, value, hint, valueClassName = '' }) {
  return (
    <article className="rounded-[1.75rem] bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-base font-medium text-gray-500">{label}</p>
      <p className={`mt-1.5 break-words text-2xl font-bold xl:text-3xl ${valueClassName}`}>
        {value}
      </p>
      {hint ? <p className="mt-1.5 text-sm text-gray-600">{hint}</p> : null}
    </article>
  );
}
