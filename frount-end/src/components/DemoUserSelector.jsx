import { UserRound } from 'lucide-react';

/** Minimal development-only demo user picker. */
export default function DemoUserSelector({
  users = [],
  selectedUserId,
  currentUser,
  disabled = false,
  onChange,
}) {
  if (!users.length) return null;

  const value = selectedUserId ?? currentUser?.id ?? '';
  const selectedUser = users.find((user) => user.id === Number(value)) ?? currentUser;
  const selectedName = selectedUser?.name ?? 'Select user';

  return (
    <div className="flex min-w-0 items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs shadow-sm ring-1 ring-slate-200/70">
      <UserRound size={14} className="shrink-0 text-brand-500" />
      <label htmlFor="demo-user-selector" className="hidden shrink-0 font-semibold text-slate-500 sm:inline">
        Demo user
      </label>
      <span className="hidden max-w-32 truncate font-bold text-slate-700 sm:inline">{selectedName}</span>
      <select
        id="demo-user-selector"
        aria-label={`Demo user, currently ${selectedName}`}
        value={value === '' ? '' : Number(value)}
        disabled={disabled}
        onChange={(event) => onChange?.(Number(event.target.value))}
        className="min-w-0 max-w-40 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 outline-none ring-1 ring-slate-200 focus:ring-brand-400 disabled:opacity-60"
      >
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name} (ID {user.id})
          </option>
        ))}
      </select>
    </div>
  );
}
