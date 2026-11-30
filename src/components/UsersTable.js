'use client';

import { useMemo, useState, useTransition } from 'react';

const ROLES = ['ALL', 'USER', 'ADMIN', 'MODERATOR'];
const ROLE_OPTIONS = ['USER', 'ADMIN', 'MODERATOR'];
const STATUSES = ['ALL', 'PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED'];
const STATUS_OPTIONS = ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED'];

function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function UserAvatar({ user }) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name || user.email}
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />
    );
  }

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold text-gray-700">
      {(user.name || user.email).charAt(0).toUpperCase()}
    </div>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
}

function DeleteButton({ user, onSoftDelete, deletingUserId, variant = 'table' }) {
  const isDeleting = deletingUserId === user.id;

  const sizeClasses =
    variant === 'card'
      ? 'h-9 w-9 shrink-0'
      : 'h-8 w-8 shrink-0';

  return (
    <button
      type="button"
      aria-label={`Soft-delete ${user.email}`}
      title={isDeleting ? 'Deleting...' : `Soft-delete ${user.email}`}
      disabled={Boolean(deletingUserId)}
      onClick={() => onSoftDelete?.(user)}
      className={`inline-flex items-center justify-center rounded-lg bg-red-600 text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses}`}
    >
      <TrashIcon />
    </button>
  );
}

function EditButton({ user, onEditUser, disabled, variant = 'table' }) {
  const sizeClasses =
    variant === 'card'
      ? 'h-9 w-9 shrink-0'
      : 'h-8 w-8 shrink-0';

  return (
    <button
      type="button"
      aria-label={`Edit ${user.email}`}
      title={`Edit ${user.email}`}
      disabled={Boolean(disabled)}
      onClick={() => onEditUser?.(user)}
      className={`inline-flex items-center justify-center rounded-lg bg-green-600 text-white transition hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500/40 disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses}`}
    >
      <EditIcon />
    </button>
  );
}

function EditIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export default function UsersTable({ users, onSoftDelete, deletingUserId, onEditUser }) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState(null);
  const [isPending, startTransition] = useTransition();

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || user.status === statusFilter;
      const matchesQuery =
        !query ||
        user.email.toLowerCase().includes(query) ||
        (user.name && user.name.toLowerCase().includes(query)) ||
        (user.phone && user.phone.toLowerCase().includes(query));

      return matchesRole && matchesStatus && matchesQuery;
    });
  }, [users, search, roleFilter, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Responsive Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or phone..."
          className="w-full rounded border px-3 py-2 text-sm sm:w-72"
        />

        <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-3">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm sm:w-auto"
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                Role: {role}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm sm:w-auto"
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                Status: {status}
              </option>
            ))}
          </select>
        </div>

        {feedback && (
          <span className="text-sm text-gray-600" role="status">
            {feedback}
          </span>
        )}
      </div>

      {/* Mobile Card View (< md) */}
      <div className="space-y-3 md:hidden">
        {filteredUsers.length === 0 ? (
          <td colSpan={7} className="px-4 py-8 text-center text-gray-500 lg:col-span-8">
            No users match the current filters.
          </td>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className="space-y-3 rounded border bg-white p-4 shadow-2xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <UserAvatar user={user} />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-gray-900">
                      {user.name || 'Unnamed User'}
                    </div>
                    <div className="truncate text-xs text-gray-500">{user.email}</div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <DeleteButton
                    user={user}
                    variant="card"
                    onSoftDelete={onSoftDelete}
                    deletingUserId={deletingUserId}
                  />
                  <EditButton
                    user={user}
                    variant="card"
                    onEditUser={onEditUser}
                    disabled={deletingUserId}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex flex-col gap-1 text-gray-600">
                  <span>Role</span>
                  <select
                    aria-label={`Role for ${user.email}`}
                    value={user.role}
                    disabled={isPending}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    className="w-full rounded border bg-white px-2 py-1.5 text-sm text-gray-900"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1 text-gray-600">
                  <span>Status</span>
                  <select
                    aria-label={`Status for ${user.email}`}
                    value={user.status}
                    disabled={isPending}
                    onChange={(e) => handleStatusChange(user.id, e.target.value)}
                    className="w-full rounded border bg-white px-2 py-1.5 text-sm text-gray-900"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t pt-2.5 text-xs">
                <div>
                  <dt className="text-gray-500">Phone</dt>
                  <dd className="font-medium text-gray-800">{user.phone || '—'}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Verified</dt>
                  <dd className="font-medium text-gray-800">
                    {user.emailVerified ? 'Yes' : 'No'}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Last Login</dt>
                  <dd className="font-medium text-gray-800">
                    {formatDate(user.lastLoginAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">Created</dt>
                  <dd className="font-medium text-gray-800">
                    {formatDate(user.createdAt)}
                  </dd>
                </div>
              </dl>
            </div>
          ))
        )}
      </div>

      {/* Desktop / Tablet Table View (>= md) */}
      <div className="hidden rounded border md:block">
        <table className="w-full table-fixed divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-[26%] px-3 py-2.5 font-medium lg:w-[24%]">User</th>
              <th className="hidden w-[12%] px-3 py-2.5 font-medium lg:table-cell">Phone</th>
              <th className="w-[14%] px-3 py-2.5 font-medium lg:w-[12%]">Role</th>
              <th className="w-[18%] px-3 py-2.5 font-medium lg:w-[18%]">Status</th>
              <th className="w-[8%] px-3 py-2.5 font-medium lg:w-[8%]">Verified</th>
              <th className="w-[10%] px-3 py-2.5 font-medium">Last Login</th>
              <th className="w-[10%] px-3 py-2.5 font-medium">Created</th>
              <th className="w-[13%] px-3 py-2.5 font-medium lg:w-[10%]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                  No users match the current filters.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar user={user} />
                      <div className="min-w-0">
                        <div className="truncate font-medium">
                          {user.name || 'Unnamed User'}
                        </div>
                        <div className="truncate text-xs text-gray-500">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden truncate px-3 py-2.5 text-xs lg:table-cell">
                    {user.phone || '—'}
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      aria-label={`Role for ${user.email}`}
                      value={user.role}
                      disabled={isPending}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className="w-full min-w-0 rounded border bg-white px-1.5 py-1 text-xs"
                    >
                      {ROLE_OPTIONS.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      aria-label={`Status for ${user.email}`}
                      value={user.status}
                      disabled={isPending}
                      onChange={(e) => handleStatusChange(user.id, e.target.value)}
                      className="w-full min-w-0 rounded border bg-white px-1.5 py-1 text-xs"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2.5 text-xs">
                    {user.emailVerified ? 'Yes' : 'No'}
                  </td>
                  <td className="px-3 py-2.5 text-xs leading-tight">
                    {formatDate(user.lastLoginAt)}
                  </td>
                  <td className="px-3 py-2.5 text-xs leading-tight">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-2.5 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <DeleteButton
                        user={user}
                        variant="table"
                        onSoftDelete={onSoftDelete}
                        deletingUserId={deletingUserId}
                      />
                      <EditButton
                        user={user}
                        variant="table"
                        onEditUser={onEditUser}
                        disabled={deletingUserId}
                      />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}