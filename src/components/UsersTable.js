'use client';

import { useMemo, useState, useTransition } from 'react';

const ROLES = ['ALL', 'USER', 'ADMIN', 'MODERATOR'];
const ROLE_OPTIONS = ['USER', 'ADMIN', 'MODERATOR'];
const STATUSES = ['ALL', 'PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED'];
const STATUS_OPTIONS = ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED'];

const BUTTON_BASE_CLASSES =
  'inline-flex shrink-0 items-center justify-center rounded-lg transition focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50';

const VARIANT_CLASSES = {
  red: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/40',
  green: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500/40',
  neutral:
    'border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 focus:ring-slate-400/40',
};

const SELECT_CLASSES = {
  card: 'w-full rounded border bg-white px-2 py-1.5 text-sm text-gray-900',
  table: 'w-full min-w-0 rounded border bg-white px-1.5 py-1 text-xs',
};

const USER_META_FIELDS = [
  {
    key: 'phone',
    label: 'Phone',
    getValue: (user) => user.phone || '—',
  },
  {
    key: 'verified',
    label: 'Verified',
    getValue: (user) => (user.emailVerified ? 'Yes' : 'No'),
  },
  {
    key: 'lastLogin',
    label: 'Last Login',
    getValue: (user) => formatDate(user.lastLoginAt),
  },
  {
    key: 'created',
    label: 'Created',
    getValue: (user) => formatDate(user.createdAt),
  },
];

function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getButtonSizeClasses(variant) {
  return variant === 'card' ? 'h-9 w-9' : 'h-8 w-8';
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

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-3.5 w-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function ActionIconButton({
  ariaLabel,
  title,
  disabled,
  onClick,
  color = 'green',
  sizeVariant = 'table',
  children,
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`${BUTTON_BASE_CLASSES} ${VARIANT_CLASSES[color]} ${getButtonSizeClasses(sizeVariant)}`}
    >
      {children}
    </button>
  );
}

function InlineFieldSelect({
  label,
  email,
  value,
  options,
  isModified,
  disabled,
  onChange,
  sizeVariant = 'table',
}) {
  return (
    <select
      aria-label={`${label} for ${email}`}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`${SELECT_CLASSES[sizeVariant]} ${
        isModified ? 'border-green-600 ring-1 ring-green-600/30' : ''
      }`}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export default function UsersTable({
  users,
  onSoftDelete,
  deletingUserId,
  onEditUser,
  onUserUpdated,
}) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [feedback, setFeedback] = useState(null);
  const [pendingEdits, setPendingEdits] = useState({});
  const [savingUserId, setSavingUserId] = useState(null);
  const [isPending, startTransition] = useTransition();

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const draft = pendingEdits[user.id];
      const currentRole = draft?.role ?? user.role;
      const currentStatus = draft?.status ?? user.status;

      const matchesRole = roleFilter === 'ALL' || currentRole === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || currentStatus === statusFilter;
      const matchesQuery =
        !query ||
        user.email.toLowerCase().includes(query) ||
        (user.name && user.name.toLowerCase().includes(query)) ||
        (user.phone && user.phone.toLowerCase().includes(query));

      return matchesRole && matchesStatus && matchesQuery;
    });
  }, [users, search, roleFilter, statusFilter, pendingEdits]);

  function clearPendingEdit(userId) {
    setPendingEdits((current) => {
      if (!(userId in current)) return current;
      const { [userId]: _removed, ...rest } = current;
      return rest;
    });
  }

  function handleDraftChange(user, field, nextValue) {
    setFeedback(null);
    setPendingEdits((current) => {
      const prevDraft = current[user.id] || {};
      const nextDraft = {
        role: field === 'role' ? nextValue : prevDraft.role ?? user.role,
        status: field === 'status' ? nextValue : prevDraft.status ?? user.status,
      };

      if (nextDraft.role === user.role && nextDraft.status === user.status) {
        const { [user.id]: _removed, ...rest } = current;
        return rest;
      }

      return { ...current, [user.id]: nextDraft };
    });
  }

  function handleDiscardDraft(userId) {
    if (savingUserId === userId) return;
    clearPendingEdit(userId);
  }

  async function handleConfirmInlineUpdate(user) {
    const draft = pendingEdits[user.id];
    if (!draft || savingUserId) return;

    setSavingUserId(user.id);
    setFeedback(null);

    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: user.id,
          email: user.email,
          name: user.name ?? '',
          phone: user.phone ?? '',
          avatarUrl: user.avatarUrl ?? '',
          role: draft.role,
          status: draft.status,
          emailVerified: Boolean(user.emailVerified),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.success || !data.user) {
        throw new Error(data?.error || 'Failed to update user.');
      }

      startTransition(() => {
        onUserUpdated?.(data.user);
      });

      clearPendingEdit(user.id);
      setFeedback(`Updated ${user.email}`);
    } catch (err) {
      setFeedback(err?.message || 'Could not update user.');
    } finally {
      setSavingUserId(null);
    }
  }

  function renderRowActions(user, sizeVariant) {
    const hasPendingChanges = Boolean(pendingEdits[user.id]);
    const isSaving = savingUserId === user.id;
    const isDeleting = deletingUserId === user.id;

    if (hasPendingChanges) {
      return (
        <div className="flex shrink-0 items-center gap-1.5">
          <ActionIconButton
            color="green"
            sizeVariant={sizeVariant}
            disabled={isSaving}
            ariaLabel={`Confirm changes for ${user.email}`}
            title={isSaving ? 'Saving...' : `Confirm changes for ${user.email}`}
            onClick={() => handleConfirmInlineUpdate(user)}
          >
            <CheckIcon />
          </ActionIconButton>
          <ActionIconButton
            color="neutral"
            sizeVariant={sizeVariant}
            disabled={isSaving}
            ariaLabel={`Discard changes for ${user.email}`}
            title={`Discard changes for ${user.email}`}
            onClick={() => handleDiscardDraft(user.id)}
          >
            <CloseIcon />
          </ActionIconButton>
        </div>
      );
    }

    return (
      <div className="flex shrink-0 items-center gap-1.5">
        <ActionIconButton
          color="red"
          sizeVariant={sizeVariant}
          disabled={Boolean(deletingUserId)}
          ariaLabel={`Soft-delete ${user.email}`}
          title={isDeleting ? 'Deleting...' : `Soft-delete ${user.email}`}
          onClick={() => onSoftDelete?.(user)}
        >
          <TrashIcon />
        </ActionIconButton>
        <ActionIconButton
          color="green"
          sizeVariant={sizeVariant}
          disabled={Boolean(deletingUserId) || Boolean(savingUserId)}
          ariaLabel={`Edit ${user.email}`}
          title={`Edit ${user.email}`}
          onClick={() => onEditUser?.(user)}
        >
          <EditIcon />
        </ActionIconButton>
      </div>
    );
  }

  function renderRoleSelect(user, sizeVariant) {
    const draft = pendingEdits[user.id];
    const isSaving = savingUserId === user.id;

    return (
      <InlineFieldSelect
        label="Role"
        email={user.email}
        value={draft?.role ?? user.role}
        options={ROLE_OPTIONS}
        isModified={Boolean(draft && draft.role !== user.role)}
        disabled={isSaving || isPending || deletingUserId === user.id}
        sizeVariant={sizeVariant}
        onChange={(nextRole) => handleDraftChange(user, 'role', nextRole)}
      />
    );
  }

  function renderStatusSelect(user, sizeVariant) {
    const draft = pendingEdits[user.id];
    const isSaving = savingUserId === user.id;

    return (
      <InlineFieldSelect
        label="Status"
        email={user.email}
        value={draft?.status ?? user.status}
        options={STATUS_OPTIONS}
        isModified={Boolean(draft && draft.status !== user.status)}
        disabled={isSaving || isPending || deletingUserId === user.id}
        sizeVariant={sizeVariant}
        onChange={(nextStatus) => handleDraftChange(user, 'status', nextStatus)}
      />
    );
  }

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
        <p
          role="status"
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
        >
          {feedback}
        </p>
      )}
      </div>

      {/* Mobile Card View (< md) */}
      <div className="space-y-3 md:hidden">
        {filteredUsers.length === 0 ? (
          <div className="rounded border p-6 text-center text-sm text-gray-500">
            No users match the current filters.
          </div>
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

                {renderRowActions(user, 'card')}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex flex-col gap-1 text-gray-600">
                  <span>Role</span>
                  {renderRoleSelect(user, 'card')}
                </label>

                <label className="flex flex-col gap-1 text-gray-600">
                  <span>Status</span>
                  {renderStatusSelect(user, 'card')}
                </label>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 border-t pt-2.5 text-xs">
                {USER_META_FIELDS.map((field) => (
                  <div key={field.key}>
                    <dt className="text-gray-500">{field.label}</dt>
                    <dd className="font-medium text-gray-800">{field.getValue(user)}</dd>
                  </div>
                ))}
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
                  <td className="px-3 py-2.5">{renderRoleSelect(user, 'table')}</td>
                  <td className="px-3 py-2.5">{renderStatusSelect(user, 'table')}</td>
                  <td className="px-3 py-2.5 text-xs">
                    {user.emailVerified ? 'Yes' : 'No'}
                  </td>
                  <td className="px-3 py-2.5 text-xs leading-tight">
                    {formatDate(user.lastLoginAt)}
                  </td>
                  <td className="px-3 py-2.5 text-xs leading-tight">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-2.5 py-2.5">{renderRowActions(user, 'table')}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}