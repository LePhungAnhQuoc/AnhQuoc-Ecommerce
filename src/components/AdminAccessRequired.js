import Link from 'next/link';

export default function AdminAccessRequired() {
  return (
    <main className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
      <h1 className="text-2xl font-bold text-slate-900">Admin access required</h1>
      <p className="mt-2 text-slate-600">Sign in with the store admin account to manage orders.</p>
      <Link href="/login" className="mt-5 inline-block rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
        Sign in
      </Link>
    </main>
  );
}
