import { Sparkles } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Sparkles,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}) {
  return (
    <div className="animate-card-in mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center">
      <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-[2rem] bg-gradient-to-br from-brand-100 to-violet-100 shadow-inner">
        <Icon size={40} className="text-brand-500" strokeWidth={1.8} />
        <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-400 shadow-md">
          <Sparkles size={16} />
        </span>
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-slate-800">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-500">{description}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-7 rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98]"
        >
          {actionLabel}
        </button>
      )}

      {secondaryLabel && onSecondary && (
        <button
          type="button"
          onClick={onSecondary}
          className="mt-3 rounded-2xl px-6 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-white hover:text-brand-600"
        >
          {secondaryLabel}
        </button>
      )}
    </div>
  );
}
