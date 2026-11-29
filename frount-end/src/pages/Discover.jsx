import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import MatchModal from '../components/MatchModal';
import ProfileCard from '../components/ProfileCard';
import SwipeButtons from '../components/SwipeButtons';
import { useSwipe } from '../hooks/useSwipe';

function LoadingCard() {
  return (
    <div className="relative mx-auto h-[clamp(420px,62vh,560px)] w-full max-w-[400px]">
      <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-white shadow-[0_18px_50px_-18px_rgba(76,5,25,0.35)] ring-1 ring-black/5">
        <div className="skeleton-shimmer h-full w-full" />
        <div className="absolute inset-x-0 bottom-0 space-y-3 bg-gradient-to-t from-slate-900/10 to-transparent p-6 pt-20">
          <div className="h-7 w-40 rounded-lg bg-white/70" />
          <div className="h-4 w-56 rounded bg-white/60" />
          <div className="h-4 w-64 rounded bg-white/60" />
          <div className="flex gap-2 pt-1">
            <div className="h-6 w-16 rounded-full bg-white/70" />
            <div className="h-6 w-20 rounded-full bg-white/70" />
            <div className="h-6 w-14 rounded-full bg-white/70" />
          </div>
        </div>
      </div>
      <p className="absolute inset-x-0 -bottom-9 text-center text-xs font-medium text-slate-400">
        Finding people for you…
      </p>
    </div>
  );
}

export default function Discover({ data, onNavigate }) {
  const { availableProfiles, matches, lastMatchProfile, swipe, dismissMatch, reset } = data;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 500);
    return () => window.clearTimeout(timer);
  }, []);

  const currentProfile = availableProfiles[0] ?? null;
  const nextProfile = availableProfiles[1] ?? null;
  const matchOpen = Boolean(lastMatchProfile);

  const handleSwipe = useCallback(
    (action) => {
      if (currentProfile) swipe(currentProfile, action);
    },
    [currentProfile, swipe],
  );

  const { dragX, dragY, isDragging, exiting, triggerSwipe, handlers } = useSwipe({
    onSwipe: handleSwipe,
    disabled: isLoading || !currentProfile || matchOpen,
    resetKey: currentProfile?.id ?? 'none',
  });

  return (
    <section className="mx-auto w-full max-w-lg">
      <header className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">
            For you
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-800">
            Discover
          </h1>
          <p className="mt-1 text-sm text-slate-500">Swipe right to like, left to pass.</p>
        </div>
        {!isLoading && currentProfile && (
          <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm ring-1 ring-slate-200/70">
            {availableProfiles.length} left
          </span>
        )}
      </header>

      {isLoading ? (
        <LoadingCard />
      ) : currentProfile ? (
        <>
          <div className="relative mx-auto h-[clamp(420px,62vh,560px)] w-full max-w-[400px]">
            {nextProfile && (
              <ProfileCard
                key={`preview-${nextProfile.id}`}
                profile={nextProfile}
                preview
              />
            )}
            <ProfileCard
              key={currentProfile.id}
              profile={currentProfile}
              dragX={dragX}
              dragY={dragY}
              isDragging={isDragging}
              exiting={exiting}
              handlers={handlers}
            />
          </div>

          <SwipeButtons
            onLike={() => triggerSwipe('like')}
            onPass={() => triggerSwipe('pass')}
            disabled={matchOpen}
          />
          <p className="mt-4 text-center text-xs text-slate-400">
            Drag the card or use the buttons
          </p>
        </>
      ) : (
        <div className="rounded-[2rem] bg-white/70 shadow-sm ring-1 ring-slate-200/70">
          <EmptyState
            icon={CheckCircle2}
            title="You’re all caught up!"
            description={
              matches.length
                ? 'You’ve seen everyone for now. Check out your matches or start a fresh round.'
                : 'You’ve swiped through everyone. Start a fresh round to meet them again.'
            }
            actionLabel="Start over"
            onAction={reset}
            secondaryLabel={matches.length ? 'View matches' : undefined}
            onSecondary={matches.length ? () => onNavigate('matches') : undefined}
          />
        </div>
      )}

      {lastMatchProfile && (
        <MatchModal
          profile={lastMatchProfile}
          onContinue={dismissMatch}
          onViewMatches={() => {
            dismissMatch();
            onNavigate('matches');
          }}
        />
      )}
    </section>
  );
}
