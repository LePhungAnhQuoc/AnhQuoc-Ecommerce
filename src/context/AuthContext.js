'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';

const AuthContext = createContext(null);
const STORAGE_KEY = 'anhquoc-store-session';

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getStoredUser() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storedUser = window.localStorage.getItem(STORAGE_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { clearCart } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    const hydrateAuth = async () => {
      let storedUser = getStoredUser();

      try {
        if (storedUser?.role === 'ADMIN') {
          const response = await fetch('/api/auth/session', {
            cache: 'no-store',
            signal: controller.signal,
          });
          if (!response.ok) storedUser = null;
        }

        if (!storedUser) {
          window.localStorage.removeItem(STORAGE_KEY);
        }
        setUser(storedUser);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Failed to validate the admin session.', error);
          window.localStorage.removeItem(STORAGE_KEY);
          setUser(null);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    const timeoutId = requestAnimationFrame(hydrateAuth);
    return () => {
      cancelAnimationFrame(timeoutId);
      controller.abort();
    };
  }, []);

  const login = async (email, password) => {
    if (!isValidEmail(email)) {
      return { success: false, error: 'Enter a valid email address.' };
    }

    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    try {
      setIsLoading(true);
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        return {
          success: false,
          error: data?.error || 'Unable to sign in right now. Please try again.',
        };
      }

      const nextUser = data.user;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      }
      setUser(nextUser);
      return { success: true, user: nextUser };
    } catch {
      return {
        success: false,
        error: 'Unable to sign in right now. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    const response = await fetch('/api/auth/logout', { method: 'POST' });
    if (!response.ok) {
      throw new Error('Unable to sign out securely. Please try again.');
    }

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setUser(null);
    clearCart();
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);