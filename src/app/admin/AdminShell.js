'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ADMIN_URL } from '../Utilities.js';

const navigation = [
  { label: 'Dashboard', href: ADMIN_URL, icon: 'dashboard' },
  { label: 'Orders', href: `${ADMIN_URL}/orders`, icon: 'orders' },
  { label: 'Products', href: `${ADMIN_URL}/products`, icon: 'products' },
  { label: 'Sale summary', href: `${ADMIN_URL}/sale-summary`, icon: 'sale-summary' },
];

function NavigationIcon({ name }) {
  const paths = {
    dashboard: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </>
    ),
    products: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    orders: (
      <>
        <path d="M7 3h10v18H7z" />
        <path d="M10 8h4M10 12h4M10 16h4" />
      </>
    ),
    'sale-summary': (
      <>
        <path d="M14 16H17.8C18.9201 16 19.4802 16 19.908 15.782C20.2843 15.5903 20.5903 15.2843 20.782 14.908C21 14.4802 21 13.9201 21 12.8V6.2C21 5.0799 21 4.51984 20.782 4.09202C20.5903 3.71569 20.2843 3.40973 19.908 3.21799C19.4802 3 18.9201 3 17.8 3H9.2C8.07989 3 7.51984 3 7.09202 3.21799C6.71569 3.40973 6.40973 3.71569 6.21799 4.09202C6.01338 4.49359 6.00082 5.01165 6.00005 6M18 6L13 11L10 8M18 6V9M18 6H15M9 12C9 13.1046 8.10457 14 7 14C5.89543 14 5 13.1046 5 12C5 10.8954 5.89543 10 7 10C8.10457 10 9 10.8954 9 12ZM7 17C7.92997 17 8.39496 17 8.77646 17.1022C9.81173 17.3796 10.6204 18.1883 10.8978 19.2235C11 19.605 11 20.07 11 21H3C3 20.07 3 19.605 3.10222 19.2235C3.37962 18.1883 4.18827 17.3796 5.22354 17.1022C5.60504 17 6.07003 17 7 17Z" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const closeDrawer = () => setIsDrawerOpen(false);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100 lg:flex">
      {isDrawerOpen && (
        <button
          type="button"
          aria-label="Close admin navigation"
          onClick={closeDrawer}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        id="admin-navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-slate-950 text-slate-300 shadow-2xl transition-all duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'w-72 lg:w-20' : 'w-72'}`}
      >
        <div
          className={`flex items-center border-b border-white/10 py-6 ${
            isCollapsed ? 'justify-center px-3' : 'justify-between px-6'
          }`}
        >
          <Link
            href={ADMIN_URL}
            onClick={closeDrawer}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500 text-lg font-bold text-white">
              A
            </span>
            {!isCollapsed && (
              <span className="truncate">
                <span className="block text-sm font-bold tracking-wide text-white">ANHQUOC</span>
                <span className="block text-xs text-slate-400">Store administration</span>
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Close admin navigation"
            onClick={closeDrawer}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="px-3 pt-6">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Workspace
            </p>
          )}
          <nav aria-label="Admin navigation" className="mt-3 space-y-1">
            {navigation.map((item) => {
              const isActive =
                item.href === ADMIN_URL
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeDrawer}
                  aria-current={isActive ? 'page' : undefined}
                  title={isCollapsed ? item.label : undefined}
                  className={`flex items-center rounded-xl py-3 text-sm font-medium transition ${
                    isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
                  } ${
                    isActive
                      ? 'bg-blue-500/15 text-blue-300'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <NavigationIcon name={item.icon} />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                  {!isCollapsed && isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-400" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto space-y-1 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            aria-controls="admin-navigation"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden w-full items-center rounded-xl py-3 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white lg:flex ${
              isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            }`}
          >
            <svg
              aria-hidden="true"
              className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                isCollapsed ? 'rotate-180' : ''
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
            {!isCollapsed && <span className="truncate">Collapse sidebar</span>}
          </button>

          <Link
            href="/"
            onClick={closeDrawer}
            title={isCollapsed ? 'Back to storefront' : undefined}
            className={`flex items-center rounded-xl py-3 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white ${
              isCollapsed ? 'justify-center px-2' : 'gap-3 px-3'
            }`}
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6M9 12h12" />
              <path d="M3 4v16" />
            </svg>
            {!isCollapsed && <span className="truncate">Back to storefront</span>}
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 flex items-center gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label="Open admin navigation"
            aria-expanded={isDrawerOpen}
            aria-controls="admin-navigation"
            onClick={() => setIsDrawerOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          >
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div>
            <p className="text-sm font-semibold text-slate-900">Admin dashboard</p>
            <p className="text-xs text-slate-500">Manage your store</p>
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}