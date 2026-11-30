import { AlertCircle, Heart, MapPin, RefreshCw } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import ProfileImage from '../components/ProfileImage';

function MatchesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-80 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/70"
        >
          <div className="skeleton-shimmer h-64 w-full" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-32 rounded bg-slate-100" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Matches({ matches, status, error, onRetry, onNavigate }) {
  const loading = status === 'loading' && matches.length === 0;

  return (
    <section>
      <header className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
          Connections
        </p>
        <h1 className="mt-1 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-slate-800">
          Matches
          {matches.length > 0 && (
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-500">
              {matches.length}
            </span>
          )}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          People you liked who liked you back.
        </p>
      </header>

      {error && matches.length > 0 && (
        <div className="mb-5 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle size={18} className="shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 font-bold transition hover:bg-white/60"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <MatchesSkeleton />
      ) : error && matches.length === 0 ? (
        <div className="rounded-[2rem] bg-white/70 shadow-sm ring-1 ring-slate-200/70">
          <EmptyState
            icon={AlertCircle}
            title="Couldn't load matches"
            description={error}
            actionLabel="Try again"
            onAction={onRetry}
          />
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-[2rem] bg-white/70 shadow-sm ring-1 ring-slate-200/70">
          <EmptyState
            icon={Heart}
            title="No matches yet"
            description="When you like someone who already likes you, they’ll show up here. Head to Discover to find your person."
            actionLabel="Discover people"
            onAction={() => onNavigate('discover')}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => {
            const user = match.user ?? {};
            return (
              <article
                key={match.id}
                className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/70 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="relative h-64">
                  <ProfileImage
                    src={user.image}
                    name={user.name}
                    className="h-full w-full"
                  />
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brand-500 shadow-md backdrop-blur">
                    <Heart size={13} fill="currentColor" />
                    Matched
                  </span>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent px-4 pb-4 pt-12 text-white">
                    <h2 className="text-xl font-bold tracking-tight">
                      {user.name}, {user.age}
                    </h2>
                    {user.city && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/85">
                        <MapPin size={13} />
                        {user.city}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 p-4">
                  {(user.interests ?? []).slice(0, 3).map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-600"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
