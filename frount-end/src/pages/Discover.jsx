import { useCallback } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';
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

function Banner({ tone, icon: Icon, message, actionLabel, onAction, onDismiss }) {
  const tones = {
    error: 'border-rose-200 bg-rose-50 text-rose-700',
    info: 'border-brand-200 bg-brand-50 text-brand-700',
  };

  return (
    <div
      className={`mb-4 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${tones[tone]}`}
      role="status"
    >
      <Icon size={18} className="shrink-0" />
      <span className="flex-1">{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 font-bold transition hover:bg-white/60"
        >
          <RefreshCw size={14} />
          {actionLabel}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 rounded-lg p-1 transition hover:bg-white/60"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export default function Discover({ data, onNavigate }) {
  const {
    feed,
    currentUser,
    lastMatch,
    feedStatus,
    feedError,
    feedRefreshNotice,
    notice,
    swipeError,
    retryAfterMs,
    isSwiping,
    canRetrySwipe,
    swipe,
    retrySwipe,
    refreshFeed,
    dismissMatch,
    dismissNotice,
    dismissSwipeError,
  } = data;

  const currentProfile = feed[0] ?? null;
  const nextProfile = feed[1] ?? null;
  const matchOpen = Boolean(lastMatch);
  const interactionsDisabled =
    isSwiping || retryAfterMs > 0 || matchOpen || feedStatus !== 'ready' || !currentProfile;

  const handleSwipe = useCallback(
    (action) => {
      if (currentProfile) swipe(currentProfile, action === 'like' ? 'LIKE' : 'PASS');
    },
    [currentProfile, swipe],
  );

  const handleRefreshFeed = useCallback(() => {
    refreshFeed({ manual: true });
  }, [refreshFeed]);

  const { dragX, dragY, isDragging, exiting, triggerSwipe, handlers } = useSwipe({
    onSwipe: handleSwipe,
    disabled: interactionsDisabled,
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
        {feedStatus === 'ready' && currentProfile && (
          <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm ring-1 ring-slate-200/70">
            {feed.length} left
          </span>
        )}
      </header>

      {feedError && feed.length > 0 && (
        <Banner tone="error" icon={AlertCircle} message={feedError} actionLabel="Retry" onAction={handleRefreshFeed} />
      )}
      {notice && (
        <Banner tone="info" icon={CheckCircle2} message={notice} onDismiss={dismissNotice} />
      )}
      {swipeError && (
        <Banner
          tone="error"
          icon={AlertCircle}
          message={swipeError}
          actionLabel={canRetrySwipe ? 'Try again' : undefined}
          onAction={canRetrySwipe ? retrySwipe : undefined}
          onDismiss={dismissSwipeError}
        />
      )}

      {feedStatus === 'loading' && feed.length === 0 ? (
        <LoadingCard />
      ) : feedError && feed.length === 0 ? (
        <div className="rounded-[2rem] bg-white/70 shadow-sm ring-1 ring-slate-200/70">
          <EmptyState
            icon={AlertCircle}
            title="Couldn't load profiles"
            description={feedError}
            actionLabel="Try again"
            onAction={handleRefreshFeed}
          />
        </div>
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
            disabled={interactionsDisabled}
          />
          <p className="mt-4 text-center text-xs text-slate-400">
            {isSwiping
              ? 'Saving your swipe…'
              : retryAfterMs > 0
                ? 'Please wait a moment before swiping again.'
                : 'Drag the card or use the buttons'}
          </p>
        </>
      ) : (
        <div className="rounded-[2rem] bg-white/70 shadow-sm ring-1 ring-slate-200/70">
          <EmptyState
            icon={CheckCircle2}
            title="You're all caught up!"
            description={
              feedRefreshNotice ||
              "You've seen everyone for now. Check back later for new profiles."
            }
            actionLabel="View matches"
            onAction={() => onNavigate('matches')}
            secondaryLabel="Refresh feed"
            onSecondary={handleRefreshFeed}
          />
        </div>
      )}

      {lastMatch && (
        <MatchModal
          user={lastMatch.user}
          currentUser={currentUser}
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
