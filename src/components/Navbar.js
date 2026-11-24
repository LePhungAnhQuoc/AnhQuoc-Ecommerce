'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ADMIN_EMAIL, ADMIN_URL } from '../app/Utilities';

function ProfileMenuIcon({ name }) {
  const paths = {
    storeFront: (
      <>
        <path d="M3 9l2-5h14l2 5" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
        <path d="M3 9h18M4 9v2a2 2 0 0 0 4 0V9m2 0v2a2 2 0 0 0 4 0V9m2 0v2a2 2 0 0 0 4 0V9" />
      </>
    ),
    adminDashboard: (
      <>
        <path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" />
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
    adminOrders: (
      <>
        <path d="M4 5h16v15H4zM8 9h8M8 13h5" />
        <path d="m8 3 1 2M16 3l-1 2" />
      </>
    ),
    signOut: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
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

export default function Navbar() {
  const { cart } = useCart();
  const { user, isLoading, logout } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [profileMenuError, setProfileMenuError] = useState('');
  const profileMenuRef = useRef(null);
  const profileButtonRef = useRef(null);
  const pathname = usePathname();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isAdmin = user?.email === ADMIN_EMAIL;
  const displayName = user?.name || user?.email || '';
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  useEffect(() => {
    if (!isProfileMenuOpen) return;

    const handlePointerDown = (event) => {
      if (
        !profileMenuRef.current?.contains(event.target)
        && !profileButtonRef.current?.contains(event.target)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
        profileButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileMenuOpen]);

  const closeProfileMenu = () => setIsProfileMenuOpen(false);

  if (pathname === '/login') return null;

  return (
    <nav className="relative flex items-center justify-between gap-2 bg-gray-900 p-3 text-white shadow-md sm:p-4">
      <Link href="/" className="text-lg font-bold tracking-wide sm:text-xl">
        AnhQuoc Store
      </Link>
      <div className="flex items-center gap-2">
        {!isLoading && (user ? (
          <div>
            <button
              ref={profileButtonRef}
              type="button"
              onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
              aria-label={`${displayName} profile menu`}
              aria-expanded={isProfileMenuOpen}
              aria-controls="profile-menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 p-0.5 text-sm font-bold text-blue-800 ring-2 ring-white/20 transition hover:ring-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
            >
              <span className="flex h-full w-full items-center justify-center rounded-full bg-blue-500 text-white">
                {initials}
              </span>
            </button>
          </div>
        ) : (
          <Link href="/login" className="rounded-lg border border-gray-600 px-2 py-2 text-xs hover:bg-gray-800 sm:px-3 sm:text-sm">
            Sign in
          </Link>
        ))}
        <Link href="/cart" className="relative rounded-lg bg-blue-600 px-3 py-2 hover:bg-blue-700 sm:px-4">
          🛒 Cart
          {totalItems > 0 && (
            <span className="absolute -right-2 -top-2 rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
              {totalItems}
            </span>
          )}
        </Link>
      </div>
      {isProfileMenuOpen && user && (
        <div
          id="profile-menu"
          ref={profileMenuRef}
          className="absolute right-3 top-full z-50 mt-3 w-[min(20rem,calc(100vw-1.5rem))] rounded-3xl border border-slate-200 bg-slate-100 p-3 text-slate-800 shadow-2xl"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-white p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{displayName}</p>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
            </div>
          </div>

          <div className="mt-2 space-y-1">
            {profileMenuError && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {profileMenuError}
              </p>
            )}
            {isAdmin ? (
              <>
                {pathname.startsWith(ADMIN_URL) ? (
                  <>
                    <Link
                      href="/"
                      onClick={closeProfileMenu}
                      className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
                    >
                      <ProfileMenuIcon name="storeFront" />
                      Back to storefront
                    </Link>
                  </>
                ) : (
                  <Link
                    href={ADMIN_URL}
                    onClick={closeProfileMenu}
                    className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
                  >
                    <ProfileMenuIcon name="adminDashboard" />
                    Dashboard
                  </Link>
                )}
                <Link
                  href={ADMIN_URL + '/orders'}
                  onClick={closeProfileMenu}
                  className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
                >
                  <ProfileMenuIcon name="adminOrders" />
                  Manage orders
                </Link>
                <Link
                  href={ADMIN_URL + '/products'}
                  onClick={closeProfileMenu}
                  className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
                >
                  <ProfileMenuIcon name="products" />
                  Manage products
                </Link>
              </>
            ) : (
              <Link
                href="/orders"
                onClick={closeProfileMenu}
                className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-medium transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
              >
                <ProfileMenuIcon name="orders" />
                My orders
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                setProfileMenuError('');
                try {
                  await logout();
                  closeProfileMenu();
                  window.location.href = '/login';
                } catch (error) {
                  setProfileMenuError(error.message);
                }
              }}
              className="flex w-full items-center gap-3 rounded-xl bg-white px-4 py-3 text-left text-sm font-medium transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              <ProfileMenuIcon name="signOut" />
              Sign out
            </button>
          </div>
        </div>
      )
      }
    </nav >
  );
}