'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
      <path fill="#4285F4" d="M21.35 12.2c0-.74-.07-1.45-.18-2.14H12v4.05h5.24a4.48 4.48 0 0 1-1.94 2.94v2.64h3.14c1.84-1.7 2.91-4.2 2.91-7.49Z" />
      <path fill="#34A853" d="M12 21.8c2.62 0 4.82-.87 6.44-2.11l-3.14-2.64c-.87.58-1.98.93-3.3.93a5.7 5.7 0 0 1-5.38-3.97H3.38v2.69A9.98 9.98 0 0 0 12 21.8Z" />
      <path fill="#FBBC05" d="M6.62 14.01A5.95 5.95 0 0 1 6.31 12c0-.7.12-1.38.31-2.01V7.3H3.38A9.99 9.99 0 0 0 2 12c0 1.61.38 3.14 1.38 4.7l3.24-2.69Z" />
      <path fill="#EA4335" d="M12 6.02c1.43 0 2.71.49 3.72 1.45l2.79-2.79A9.6 9.6 0 0 0 12 2.2a9.98 9.98 0 0 0-8.62 5.1l3.24 2.69A5.7 5.7 0 0 1 12 6.02Z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-slate-700">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.87c-2.78.61-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.55 9.55 0 0 1 12 6.2c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.86v2.37c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-[#1877F2]">
      <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.71 4.53-4.71 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.28h3.32l-.53 3.49h-2.79V24C19.61 23.09 24 18.1 24 12.07Z" />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.5 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a17 17 0 0 1-2.1 3.1M6.2 6.2C4 7.8 3 12 3 12s3.5 7 9 7a9.7 9.7 0 0 0 3.1-.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('demo@anhquoc.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    const result = await login(email.trim(), password);
    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    router.push('/');
  };

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#ffc1a8] px-5 py-10">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_78%_30%,rgba(255,246,211,.9),transparent_30%),radial-gradient(circle_at_22%_75%,rgba(255,145,111,.48),transparent_24%),linear-gradient(135deg,#ffd0b8_0%,#ffe3c9_52%,#ffc7a8_100%)]" />
      <div className="absolute -bottom-24 -left-24 -z-10 h-72 w-72 rounded-[45%] bg-[#ff9b7c]/45 blur-[2px]" />
      <div className="absolute -right-28 -top-28 -z-10 h-96 w-96 rounded-full bg-white/20" />

      <section className="grid w-full max-w-5xl items-center gap-8 lg:grid-cols-[420px_1fr]">
        <div className="relative z-10 mx-auto w-full max-w-sm rounded-[20px] bg-white px-9 py-8 shadow-[0_18px_50px_rgba(255,124,76,.16)]">
          <h1 className="mt-1 text-[34px] font-black tracking-tight text-slate-800">Login</h1>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="mb-1 block text-[10px] font-medium text-slate-600">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="username@gmail.com"
                className="h-10 w-full rounded-[6px] border border-slate-200 bg-white px-3 text-xs text-slate-800 outline-none transition placeholder:text-slate-300 focus:border-[#ff7043] focus:ring-2 focus:ring-[#ff7043]/10"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-[10px] font-medium text-slate-600">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Password"
                  className="h-10 w-full rounded-[6px] border border-slate-200 bg-white px-3 pr-10 text-xs text-slate-800 outline-none transition placeholder:text-slate-300 focus:border-[#ff7043] focus:ring-2 focus:ring-[#ff7043]/10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="h-10 w-full rounded-[6px] bg-[#ff5a32] text-xs font-bold text-white shadow-[0_8px_18px_rgba(255,90,50,.18)] transition hover:bg-[#ed4a24] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting || isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>

        <div className="hidden min-h-[420px] items-center justify-center lg:flex">
          <svg viewBox="0 0 520 420" role="img" aria-label="Shopping bags, delivery boxes, and a cart" className="w-full max-w-[520px] drop-shadow-[0_28px_30px_rgba(185,91,55,.12)]">
            <g fill="#b9d75a">
              <ellipse cx="74" cy="117" rx="8" ry="16" transform="rotate(-24 74 117)" />
              <ellipse cx="442" cy="123" rx="17" ry="7" transform="rotate(-24 442 123)" />
              <ellipse cx="93" cy="304" rx="12" ry="6" transform="rotate(32 93 304)" />
              <ellipse cx="456" cy="300" rx="13" ry="6" transform="rotate(-32 456 300)" />
            </g>
            <g fill="#eca13e">
              <ellipse cx="119" cy="73" rx="18" ry="6" transform="rotate(-24 119 73)" />
              <ellipse cx="397" cy="80" rx="20" ry="7" transform="rotate(10 397 80)" />
              <ellipse cx="123" cy="359" rx="16" ry="5" transform="rotate(-35 123 359)" />
              <ellipse cx="397" cy="356" rx="18" ry="6" transform="rotate(30 397 356)" />
            </g>
            <path d="M100 340h320" stroke="#e8a28a" strokeOpacity=".25" strokeWidth="18" strokeLinecap="round" />

            <g transform="rotate(-9 160 235)">
              <path d="M102 154h116l-8 163h-99Z" fill="#f37a50" />
              <path d="M102 154h116l-9 30H103Z" fill="#e96842" />
              <path d="M132 158c0-26 11-42 28-42s28 16 28 42" fill="none" stroke="#a9573e" strokeWidth="9" strokeLinecap="round" />
              <path d="M139 233h41" stroke="#ffe5d4" strokeWidth="8" strokeLinecap="round" />
              <path d="M160 212v42" stroke="#ffe5d4" strokeWidth="8" strokeLinecap="round" />
            </g>

            <g transform="rotate(8 355 211)">
              <path d="M297 141h112l-8 168h-96Z" fill="#f3a94e" />
              <path d="M297 141h112l-8 29H298Z" fill="#e99438" />
              <path d="M326 145c0-25 11-40 28-40s28 15 28 40" fill="none" stroke="#b87732" strokeWidth="9" strokeLinecap="round" />
              <path d="M337 222h34" stroke="#fff0d6" strokeWidth="8" strokeLinecap="round" />
            </g>

            <g transform="translate(184 217)">
              <path d="M0 40h139l-14 92H29L13 18H-8" fill="none" stroke="#674a3d" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M22 51h109l-8 56H34Z" fill="#ff6842" />
              <path d="M40 60v35M67 60v35M94 60v35" stroke="#ffb38b" strokeWidth="5" strokeLinecap="round" />
              <circle cx="48" cy="148" r="13" fill="#674a3d" />
              <circle cx="113" cy="148" r="13" fill="#674a3d" />
              <circle cx="48" cy="148" r="5" fill="#ffe4d2" />
              <circle cx="113" cy="148" r="5" fill="#ffe4d2" />
            </g>

            <g transform="rotate(-8 275 137)">
              <path d="M230 91h93v90h-93Z" fill="#ffe8d5" />
              <path d="m230 91 46-31 47 31-47 32Z" fill="#fff2e5" />
              <path d="M276 123v58" stroke="#f4bd96" strokeWidth="4" />
              <path d="m230 91 46 32 47-32" fill="none" stroke="#f4bd96" strokeWidth="4" />
              <path d="M263 100h26" stroke="#f06c46" strokeWidth="6" strokeLinecap="round" />
            </g>

            <g transform="rotate(7 270 286)">
              <path d="M237 254h70v66h-70Z" fill="#ed845a" />
              <path d="m237 254 35-24 35 24-35 22Z" fill="#ffb180" />
              <path d="M272 276v44M237 254l35 22 35-22" fill="none" stroke="#ffe3cb" strokeWidth="4" />
            </g>

            <path d="m364 185 5-14 5 14 14 5-14 5-5 14-5-14-14-5Z" fill="#ffdc68" />
            <circle cx="153" cy="122" r="7" fill="#ffdc68" />
            <circle cx="423" cy="231" r="6" fill="#f47756" />
          </svg>
        </div>
      </section>
    </main>
  );
}