import { useEffect } from 'react';
import { Heart, MessageCircle, X } from 'lucide-react';
import ProfileImage from './ProfileImage';

export default function MatchModal({ user, currentUser, onContinue, onViewMatches }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onContinue();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onContinue]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-title"
    >
      <div className="animate-pop-in relative w-full max-w-sm overflow-hidden rounded-[2rem] bg-white p-8 text-center shadow-2xl">
        <button
          type="button"
          onClick={onContinue}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={18} />
        </button>

        <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-brand-100 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-violet-100 blur-3xl" />

        <div className="relative mx-auto mb-7 flex items-center justify-center">
          <ProfileImage
            src={currentUser?.image}
            name={currentUser?.name ?? 'You'}
            loading="eager"
            className="h-28 w-28 rounded-2xl ring-4 ring-white shadow-xl"
          />
          <div className="z-10 -mx-3 flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/40">
            <Heart size={20} fill="currentColor" />
          </div>
          <ProfileImage
            src={user?.image}
            name={user?.name ?? 'Your match'}
            loading="eager"
            className="h-28 w-28 rounded-2xl ring-4 ring-white shadow-xl"
          />
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
          Mutual like
        </p>
        <h2
          id="match-title"
          className="mt-2 bg-gradient-to-r from-brand-500 to-violet-600 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent"
        >
          It’s a Match!
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          You and <span className="font-semibold text-slate-700">{user?.name ?? 'them'}</span>{' '}
          liked each other. This could be the start of something good.
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600 active:scale-[0.98]"
        >
          Keep discovering
        </button>
        <button
          type="button"
          onClick={onViewMatches}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-brand-600"
        >
          <MessageCircle size={16} />
          View matches
        </button>
      </div>
    </div>
  );
}
