import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getCurrentUser,
  getDemoUsers,
  getFeed,
  getMatches,
  isAbortError,
  readStoredDemoUserId,
  resetDemoData as resetDemoDataRequest,
  selectDemoUser,
  submitSwipe,
  writeStoredDemoUserId,
} from '../services/api.js';

const PAGE_SIZE = 50;

async function fetchAllPages(fetchPage, key, signal) {
  const items = [];
  let offset = 0;

  while (true) {
    const page = await fetchPage({ limit: PAGE_SIZE, offset, signal });
    const batch = page?.[key] ?? [];
    items.push(...batch);

    if (batch.length < PAGE_SIZE) break;
    offset += batch.length;
  }

  return items;
}

function messageOf(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}

/** Makes a new match visible immediately, before GET /matches finishes. */
function optimisticMatch(match, profile) {
  if (!match?.id || !profile) return null;
  return {
    id: match.id,
    user: { ...profile, ...(match.user ?? {}) },
  };
}

/** API-backed demo state. MySQL is the single source of truth. */
export function useAppData() {
  const [feed, setFeed] = useState([]);
  const [matches, setMatches] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [feedStatus, setFeedStatus] = useState('loading');
  const [matchesStatus, setMatchesStatus] = useState('loading');
  const [feedError, setFeedError] = useState('');
  const [feedRefreshNotice, setFeedRefreshNotice] = useState('');
  const [matchesError, setMatchesError] = useState('');
  const [notice, setNotice] = useState('');
  const [swipeError, setSwipeError] = useState('');
  const [failedSwipe, setFailedSwipe] = useState(null);
  const [retryAfterMs, setRetryAfterMs] = useState(0);
  const [pendingIds, setPendingIds] = useState([]);
  const [lastMatch, setLastMatch] = useState(null);
  const [demoUsers, setDemoUsers] = useState([]);
  const [demoUsersStatus, setDemoUsersStatus] = useState('loading');
  const [demoUsersError, setDemoUsersError] = useState('');
  const [demoUserError, setDemoUserError] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(() => readStoredDemoUserId());
  const [isSwitchingUser, setIsSwitchingUser] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const feedRequestRef = useRef(0);
  const matchesRequestRef = useRef(0);
  const currentUserRequestRef = useRef(0);
  const demoUsersRequestRef = useRef(0);
  const userVersionRef = useRef(0);
  const feedControllerRef = useRef(null);
  const matchesControllerRef = useRef(null);
  const pendingRef = useRef(new Map());
  const retryTimerRef = useRef(null);

  const clearUserState = useCallback(() => {
    setFeed([]);
    setMatches([]);
    setCurrentUser(null);
    setLastMatch(null);
    setFeedStatus('loading');
    setMatchesStatus('loading');
    setFeedError('');
    setFeedRefreshNotice('');
    setMatchesError('');
    setNotice('');
    setSwipeError('');
    setFailedSwipe(null);
    setRetryAfterMs(0);
    setPendingIds([]);
    pendingRef.current.clear();
    window.clearTimeout(retryTimerRef.current);
    retryTimerRef.current = null;
  }, []);

  const refreshFeed = useCallback(async ({ silent = false, manual = false } = {}) => {
    feedControllerRef.current?.abort();
    const controller = new AbortController();
    feedControllerRef.current = controller;
    const requestId = ++feedRequestRef.current;

    if (!silent) {
      setFeedStatus('loading');
      setFeedError('');
    }

    try {
      const profiles = await fetchAllPages(getFeed, 'profiles', controller.signal);
      if (requestId !== feedRequestRef.current) return;

      setFeed(profiles);
      setFeedStatus('ready');
      setFeedError('');
      if (profiles.length > 0) {
        setFeedRefreshNotice('');
      } else if (manual) {
        setFeedRefreshNotice(
          'No new profiles are available right now. Check back later for new people.',
        );
      }
    } catch (error) {
      if (isAbortError(error) || requestId !== feedRequestRef.current) return;
      setFeedError(messageOf(error, 'Could not load profiles.'));
      setFeedStatus('error');
    } finally {
      if (feedControllerRef.current === controller) feedControllerRef.current = null;
    }
  }, []);

  const refreshMatches = useCallback(async ({ silent = false } = {}) => {
    matchesControllerRef.current?.abort();
    const controller = new AbortController();
    matchesControllerRef.current = controller;
    const requestId = ++matchesRequestRef.current;

    if (!silent) {
      setMatchesStatus('loading');
      setMatchesError('');
    }

    try {
      const items = await fetchAllPages(getMatches, 'matches', controller.signal);
      if (requestId !== matchesRequestRef.current) return;

      setMatches(items);
      setMatchesStatus('ready');
      setMatchesError('');
    } catch (error) {
      if (isAbortError(error) || requestId !== matchesRequestRef.current) return;
      setMatchesError(messageOf(error, 'Could not load matches.'));
      setMatchesStatus('error');
    } finally {
      if (matchesControllerRef.current === controller) matchesControllerRef.current = null;
    }
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    const requestId = ++currentUserRequestRef.current;
    try {
      const user = await getCurrentUser();
      if (requestId !== currentUserRequestRef.current) return;
      setCurrentUser(user);
      setSelectedUserId(user.id);
    } catch {
      if (requestId === currentUserRequestRef.current) setCurrentUser(null);
    }
  }, []);

  const refreshDemoUsers = useCallback(async () => {
    const requestId = ++demoUsersRequestRef.current;
    setDemoUsersStatus('loading');
    setDemoUsersError('');

    try {
      const users = await getDemoUsers();
      if (requestId !== demoUsersRequestRef.current) return;

      setDemoUsers(users);
      setDemoUsersStatus('ready');
      const savedUserId = readStoredDemoUserId();
      if (savedUserId && !users.some((user) => user.id === savedUserId)) {
        writeStoredDemoUserId(null);
        setSelectedUserId(null);
      } else if (savedUserId) {
        setSelectedUserId(savedUserId);
      }
    } catch (error) {
      if (requestId !== demoUsersRequestRef.current) return;
      setDemoUsers([]);
      setDemoUsersStatus('error');
      setDemoUsersError(messageOf(error, 'Could not load demo users.'));
      // In production, demo switching is intentionally unavailable.
      if (error?.status === 404) {
        writeStoredDemoUserId(null);
        setSelectedUserId(null);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      await refreshDemoUsers();
      if (cancelled) return;
      void refreshFeed();
      void refreshMatches();
      void refreshCurrentUser();
    }

    void initialize();

    return () => {
      cancelled = true;
      feedControllerRef.current?.abort();
      matchesControllerRef.current?.abort();
      feedRequestRef.current += 1;
      matchesRequestRef.current += 1;
      currentUserRequestRef.current += 1;
      demoUsersRequestRef.current += 1;
      window.clearTimeout(retryTimerRef.current);
    };
  }, [refreshFeed, refreshMatches, refreshCurrentUser, refreshDemoUsers]);

  const switchDemoUser = useCallback(
    async (userId) => {
      const id = Number(userId);
      if (!Number.isSafeInteger(id) || id < 1 || id === selectedUserId) return;

      const version = ++userVersionRef.current;
      feedControllerRef.current?.abort();
      matchesControllerRef.current?.abort();
      feedRequestRef.current += 1;
      matchesRequestRef.current += 1;
      currentUserRequestRef.current += 1;

      clearUserState();
      setDemoUserError('');
      setIsSwitchingUser(true);

      try {
        const user = await selectDemoUser(id);
        if (version !== userVersionRef.current) return;

        writeStoredDemoUserId(id);
        setSelectedUserId(id);
        setCurrentUser(user);
        await Promise.all([
          refreshCurrentUser(),
          refreshFeed(),
          refreshMatches(),
        ]);
      } catch (error) {
        if (version !== userVersionRef.current) return;
        setDemoUserError(messageOf(error, 'Could not switch demo user.'));
        await Promise.all([
          refreshCurrentUser(),
          refreshFeed(),
          refreshMatches(),
        ]);
      } finally {
        if (version === userVersionRef.current) setIsSwitchingUser(false);
      }
    },
    [clearUserState, refreshCurrentUser, refreshFeed, refreshMatches, selectedUserId],
  );

  const resetDemoData = useCallback(async () => {
    if (isResetting) return;

    const version = ++userVersionRef.current;
    feedControllerRef.current?.abort();
    matchesControllerRef.current?.abort();
    feedRequestRef.current += 1;
    matchesRequestRef.current += 1;
    currentUserRequestRef.current += 1;

    clearUserState();
    setDemoUserError('');
    setIsResetting(true);

    try {
      await resetDemoDataRequest();
      if (version !== userVersionRef.current) return;

      setNotice('Demo data reset. Your feed and matches were reloaded.');
      await Promise.all([
        refreshCurrentUser(),
        refreshFeed(),
        refreshMatches(),
      ]);
    } catch (error) {
      if (version !== userVersionRef.current) return;
      setDemoUserError(messageOf(error, 'Could not reset demo data.'));
      await Promise.all([
        refreshCurrentUser(),
        refreshFeed(),
        refreshMatches(),
      ]);
    } finally {
      if (version === userVersionRef.current) setIsResetting(false);
    }
  }, [clearUserState, isResetting, refreshCurrentUser, refreshFeed, refreshMatches]);

  const swipe = useCallback(
    async (profile, action) => {
      if (!profile || (action !== 'LIKE' && action !== 'PASS')) return;

      const id = Number(profile.id);
      if (!Number.isInteger(id) || pendingRef.current.has(id)) return;

      const version = userVersionRef.current;
      const index = feed.findIndex((item) => item.id === profile.id);
      pendingRef.current.set(id, { profile, index: index < 0 ? 0 : index });
      setPendingIds([...pendingRef.current.keys()]);
      setSwipeError('');
      setFailedSwipe(null);
      setNotice('');

      // Optimistic removal keeps the swiped card from returning while saving.
      setFeed((previous) => previous.filter((item) => item.id !== profile.id));

      try {
        const result = await submitSwipe(id, action);
        if (version !== userVersionRef.current) return;

        if (result?.isMatch && result.match) {
          const match = optimisticMatch(result.match, profile);
          if (match) {
            setMatches((previous) =>
              previous.some((item) => item.id === match.id)
                ? previous
                : [match, ...previous],
            );
          }
          setLastMatch(result.match);
          await refreshMatches({ silent: true });
        }
      } catch (error) {
        if (version !== userVersionRef.current) return;

        if (error?.status === 409) {
          setNotice('That profile was already swiped. Your feed has been refreshed.');
          await Promise.all([
            refreshFeed({ silent: true }),
            refreshMatches({ silent: true }),
          ]);
          return;
        }

        if (error?.status === 429) {
          const wait = error.retryAfterMs ?? 5000;
          setRetryAfterMs(wait);
          window.clearTimeout(retryTimerRef.current);
          retryTimerRef.current = window.setTimeout(() => setRetryAfterMs(0), wait);
        }

        setSwipeError(messageOf(error, 'Could not save that swipe.'));
        setFailedSwipe({ profile, action });

        // Bring the card back at its original position; nothing was persisted.
        setFeed((previous) => {
          if (previous.some((item) => item.id === profile.id)) return previous;
          const next = [...previous];
          const entry = pendingRef.current.get(id);
          next.splice(Math.min(entry?.index ?? 0, next.length), 0, profile);
          return next;
        });
      } finally {
        if (version === userVersionRef.current) {
          pendingRef.current.delete(id);
          setPendingIds([...pendingRef.current.keys()]);
        }
      }
    },
    [feed, refreshFeed, refreshMatches],
  );

  const retrySwipe = useCallback(() => {
    if (!failedSwipe || retryAfterMs > 0 || pendingIds.length > 0) return;
    swipe(failedSwipe.profile, failedSwipe.action);
  }, [failedSwipe, pendingIds.length, retryAfterMs, swipe]);

  const dismissMatch = useCallback(() => setLastMatch(null), []);
  const dismissNotice = useCallback(() => setNotice(''), []);
  const dismissSwipeError = useCallback(() => {
    setSwipeError('');
    setFailedSwipe(null);
  }, []);

  return {
    feed,
    matches,
    currentUser,
    lastMatch,
    feedStatus,
    matchesStatus,
    feedError,
    feedRefreshNotice,
    matchesError,
    notice,
    swipeError,
    retryAfterMs,
    isSwiping: pendingIds.length > 0 || isSwitchingUser || isResetting,
    canRetrySwipe:
      Boolean(failedSwipe) &&
      retryAfterMs === 0 &&
      pendingIds.length === 0 &&
      !isSwitchingUser &&
      !isResetting,
    swipe,
    retrySwipe,
    refreshFeed,
    refreshMatches,
    demoUsers,
    demoUsersStatus,
    demoUsersError,
    demoUserError,
    selectedUserId,
    isSwitchingUser,
    isResetting,
    switchDemoUser,
    resetDemoData,
    dismissMatch,
    dismissNotice,
    dismissSwipeError,
  };
}
