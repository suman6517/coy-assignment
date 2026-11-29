import { Heart, X } from 'lucide-react';

/** Explicit actions for desktop users (and anyone who prefers tapping). */
export default function SwipeButtons({ onLike, onPass, disabled = false }) {
  return (
    <div className="mt-6 flex items-center justify-center gap-6">
      <button
        type="button"
        onClick={onPass}
        disabled={disabled}
        aria-label="Pass"
        className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-500 shadow-lg shadow-slate-900/10 ring-1 ring-black/5 transition duration-200 hover:-translate-y-0.5 hover:text-rose-500 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
      >
        <X size={28} strokeWidth={2.6} />
      </button>

      <button
        type="button"
        onClick={onLike}
        disabled={disabled}
        aria-label="Like"
        className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/30 transition duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
      >
        <Heart size={27} strokeWidth={2.4} fill="currentColor" />
      </button>
    </div>
  );
}
