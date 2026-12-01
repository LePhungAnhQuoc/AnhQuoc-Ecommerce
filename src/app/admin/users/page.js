'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import UsersTable from '../../../components/UsersTable';
import AdminAccessRequired from '../../../components/AdminAccessRequired';
import { ADMIN_EMAIL, USER_ROLES, USER_STATUSES } from '../../Utilities';

const INITIAL_FORM = {
  email: '',
  name: '',
  phone: '',
  password: '',
  avatarUrl: '',
  role: 'USER',
  status: 'PENDING_VERIFICATION',
  emailVerified: false,
};

export default function UsersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [userToEdit, setUserToEdit] = useState(null);
  const [editForm, setEditForm] = useState(INITIAL_FORM);
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState('');

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await response.json();

      if (!response.ok || !Array.isArray(data?.users)) {
        throw new Error(data?.error || 'Unable to load users.');
      }

      setUsers(data.users);
    } catch (fetchError) {
      setError(fetchError.message || 'Unable to load users.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user || user.email !== ADMIN_EMAIL) {
      setIsLoading(false);
      return;
    }

    loadUsers();
  }, [authLoading, user, loadUsers]);

  const openModal = () => {
    setForm(INITIAL_FORM);
    setFormError('');
    setNotice('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (creating) return;
    setIsModalOpen(false);
    setFormError('');
  };

  const requestSoftDelete = (targetUser) => {
    if (!targetUser?.id || deletingUserId) return;
    setError('');
    setNotice('');
    setUserToDelete(targetUser);
  };

  const cancelSoftDelete = () => {
    if (deletingUserId) return;
    setUserToDelete(null);
  };

  const handleFieldChange = (field) => (event) => {
    const value =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    setCreating(true);
    setFormError('');
    setNotice('');

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok || !data?.success || !data.user) {
        throw new Error(data?.error || 'Unable to create user.');
      }

      if (data.user.status !== 'DELETED') {
        setUsers((current) => [data.user, ...current]);
      }

      setNotice(`Created user ${data.user.email}.`);
      setIsModalOpen(false);
      setForm(INITIAL_FORM);
    } catch (createError) {
      setFormError(createError.message || 'Unable to create user.');
    } finally {
      setCreating(false);
    }
  };

  const handleSoftDelete = async (targetUser) => {
    if (!targetUser?.id || deletingUserId) return;

    setDeletingUserId(targetUser.id);
    setError('');
    setNotice('');

    try {
      const response = await fetch(`/api/admin/users?id=${targetUser.id}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Unable to soft-delete user.');
      }

      setUsers((current) => current.filter((item) => item.id !== targetUser.id));
      setNotice(`Soft-deleted ${targetUser.email}.`);
      setUserToDelete(null);
    } catch (deleteError) {
      setError(deleteError.message || 'Unable to soft-delete user.');
    } finally {
      setDeletingUserId(null);
    }
  };

  const openEditModal = (targetUser) => {
    if (!targetUser?.id) return;
    setError('');
    setNotice('');
    setEditError('');
    setUserToEdit(targetUser);
    setEditForm({
      email: targetUser.email || '',
      name: targetUser.name || '',
      phone: targetUser.phone || '',
      password: '',
      avatarUrl: targetUser.avatarUrl || '',
      role: targetUser.role || 'USER',
      status: targetUser.status || 'PENDING_VERIFICATION',
      emailVerified: Boolean(targetUser.emailVerified),
    });
  };

  const closeEditModal = () => {
    if (updating) return;
    setUserToEdit(null);
    setEditError('');
  };

  const handleEditFieldChange = (field) => (event) => {
    const value =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setEditForm((current) => ({ ...current, [field]: value }));
  };

  const handleUpdateUser = async (event) => {
    event.preventDefault();
    if (!userToEdit?.id || updating) return;

    setUpdating(true);
    setEditError('');
    setNotice('');

    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: userToEdit.id,
          ...editForm,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data?.success || !data.user) {
        throw new Error(data?.error || 'Unable to update user.');
      }

      setUsers((current) => {
        if (data.user.status === 'DELETED') {
          return current.filter((item) => item.id !== data.user.id);
        }
        return current.map((item) =>
          item.id === data.user.id ? data.user : item
        );
      });

      setNotice(`Updated user ${data.user.email}.`);
      setUserToEdit(null);
    } catch (updateError) {
      setEditError(updateError.message || 'Unable to update user.');
    } finally {
      setUpdating(false);
    }
  };

  // Inline update handler for when a user is updated from the UsersTable component
  const handleUserUpdated = (updatedUser) => {
    setUsers((current) => {
      if (updatedUser.status === 'DELETED') {
        return current.filter((item) => item.id !== updatedUser.id);
      }
      const exists = current.some((item) => item.id === updatedUser.id);
      if (exists) {
        return current.map((item) =>
          item.id === updatedUser.id ? updatedUser : item
        );
      }
      return [updatedUser, ...current];
    });
  };

  if (authLoading || (user?.email === ADMIN_EMAIL && isLoading)) {
    return <p className="py-16 text-center text-slate-600">Loading users...</p>;
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return <AdminAccessRequired />;
  }

  const isConfirmingDelete = Boolean(userToDelete) && deletingUserId === userToDelete.id;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Users</h1>
          <p className="text-sm text-gray-500">
            Total active accounts: {users.length}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadUsers}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh users
          </button>
          <button
            type="button"
            onClick={openModal}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Add user
          </button>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {notice}
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <UsersTable
        users={users}
        onSoftDelete={requestSoftDelete}
        deletingUserId={deletingUserId}
        onEditUser={openEditModal}
        onUserUpdated={handleUserUpdated}
      />

      {userToEdit && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4 sm:items-center"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-user-title"
            className="my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 id="edit-user-title" className="text-lg font-bold text-slate-900">
                Edit user
              </h2>
              <button
                type="button"
                aria-label="Close edit modal"
                disabled={updating}
                onClick={closeEditModal}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                ✕
              </button>
            </header>

            <form
              onSubmit={handleUpdateUser}
              className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5"
            >
              {editError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
                >
                  {editError}
                </p>
              )}

              <div>
                <label htmlFor="edit-user-email" className="block text-sm font-medium text-slate-700">
                  Email *
                </label>
                <input
                  id="edit-user-email"
                  type="email"
                  required
                  value={editForm.email}
                  onChange={handleEditFieldChange('email')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-user-name" className="block text-sm font-medium text-slate-700">
                    Name
                  </label>
                  <input
                    id="edit-user-name"
                    type="text"
                    value={editForm.name}
                    onChange={handleEditFieldChange('name')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="edit-user-phone" className="block text-sm font-medium text-slate-700">
                    Phone
                  </label>
                  <input
                    id="edit-user-phone"
                    type="tel"
                    value={editForm.phone}
                    onChange={handleEditFieldChange('phone')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-user-role" className="block text-sm font-medium text-slate-700">
                    Role
                  </label>
                  <select
                    id="edit-user-role"
                    value={editForm.role}
                    onChange={handleEditFieldChange('role')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {USER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-user-status" className="block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    id="edit-user-status"
                    value={editForm.status}
                    onChange={handleEditFieldChange('status')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {USER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="edit-user-password" className="block text-sm font-medium text-slate-700">
                    New Password
                  </label>
                  <input
                    id="edit-user-password"
                    type="password"
                    value={editForm.password}
                    onChange={handleEditFieldChange('password')}
                    placeholder="Leave blank to keep current"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="edit-user-avatar" className="block text-sm font-medium text-slate-700">
                    Avatar URL
                  </label>
                  <input
                    id="edit-user-avatar"
                    type="url"
                    value={editForm.avatarUrl}
                    onChange={handleEditFieldChange('avatarUrl')}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={editForm.emailVerified}
                  onChange={handleEditFieldChange('emailVerified')}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Mark email as verified
              </label>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={updating}
                  onClick={closeEditModal}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {userToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) cancelSoftDelete();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="my-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 id="delete-user-title" className="text-lg font-bold text-slate-900">
                Confirm soft delete
              </h2>
              <button
                type="button"
                aria-label="Close confirmation modal"
                disabled={isConfirmingDelete}
                onClick={cancelSoftDelete}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
              >
                ✕
              </button>
            </header>

            <div className="space-y-4 p-5">
              <p className="text-sm text-slate-600">
                Are you sure you want to soft-delete{' '}
                <span className="font-semibold text-slate-900">
                  {userToDelete.name || userToDelete.email}
                </span>{' '}
                (<span className="text-slate-700">{userToDelete.email}</span>)? Their account
                status will be marked as <span className="font-medium">DELETED</span> and hidden
                from active users.
              </p>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={isConfirmingDelete}
                  onClick={cancelSoftDelete}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isConfirmingDelete}
                  onClick={() => handleSoftDelete(userToDelete)}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isConfirmingDelete ? 'Deleting...' : 'Confirm delete'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-user-title"
            className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 id="add-user-title" className="text-lg font-bold text-slate-900">
                Add new user
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeModal}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                ✕
              </button>
            </header>

            <form onSubmit={handleCreateUser} className="space-y-4 p-5">
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
                >
                  {formError}
                </p>
              )}

              <div>
                <label htmlFor="new-user-email" className="block text-sm font-medium text-slate-700">
                  Email *
                </label>
                <input
                  id="new-user-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleFieldChange('email')}
                  placeholder="user@example.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-user-name" className="block text-sm font-medium text-slate-700">
                    Name
                  </label>
                  <input
                    id="new-user-name"
                    type="text"
                    value={form.name}
                    onChange={handleFieldChange('name')}
                    placeholder="Jane Doe"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="new-user-phone" className="block text-sm font-medium text-slate-700">
                    Phone
                  </label>
                  <input
                    id="new-user-phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleFieldChange('phone')}
                    placeholder="+84 90 123 4567"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-user-role" className="block text-sm font-medium text-slate-700">
                    Role
                  </label>
                  <select
                    id="new-user-role"
                    value={form.role}
                    onChange={handleFieldChange('role')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {USER_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="new-user-status" className="block text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    id="new-user-status"
                    value={form.status}
                    onChange={handleFieldChange('status')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {USER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-user-password" className="block text-sm font-medium text-slate-700">
                    Initial Password
                  </label>
                  <input
                    id="new-user-password"
                    type="password"
                    value={form.password}
                    onChange={handleFieldChange('password')}
                    placeholder="Optional"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label htmlFor="new-user-avatar" className="block text-sm font-medium text-slate-700">
                    Avatar URL
                  </label>
                  <input
                    id="new-user-avatar"
                    type="url"
                    value={form.avatarUrl}
                    onChange={handleFieldChange('avatarUrl')}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.emailVerified}
                  onChange={handleFieldChange('emailVerified')}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Mark email as verified
              </label>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={creating}
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create user'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}