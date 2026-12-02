'use client';

import { useCallback, useEffect, useState } from 'react';

export function useUsers({ enabled = true, endpoint = '/api/admin/users' } = {}) {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      const data = await response.json();
    
      if (!response.ok || !Array.isArray(data?.users)) {
        throw new Error(data?.error || 'Unable to load users.');
      }

      setUsers(data.users);
      return data.users;
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load users.';
      setError(message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    loadUsers();
  }, [enabled, loadUsers]);

  return {
    users,
    setUsers,
    isLoading,
    error,
    setError,
    loadUsers,
  };
}