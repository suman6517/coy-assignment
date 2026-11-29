import { useCallback, useEffect, useMemo, useState } from 'react';
import { profiles } from '../data/profiles';
import {
  getAvailableProfiles,
  getMatchedProfiles,
  isMutualMatch,
} from '../utils/matching';
import {
  clearState,
  createInitialState,
  loadState,
  saveState,
} from '../utils/storage';

/**
 * Owns all demo data and persistence. UI components receive plain values and
 * callbacks, so this hook can later be swapped for API-backed data fetching.
 */
export function useAppData() {
  const [data, setData] = useState(loadState);
  const [lastMatchId, setLastMatchId] = useState(null);

  useEffect(() => {
    saveState(data);
  }, [data]);

  const swipedIds = useMemo(() => new Set(Object.keys(data.swiped)), [data.swiped]);

  const availableProfiles = useMemo(
    () => getAvailableProfiles(profiles, swipedIds),
    [swipedIds],
  );

  const matches = useMemo(
    () => getMatchedProfiles(profiles, data.matches),
    [data.matches],
  );

  const lastMatchProfile = useMemo(
    () => matches.find((profile) => profile.id === lastMatchId) ?? null,
    [matches, lastMatchId],
  );

  const swipe = useCallback((profile, action) => {
    if (!profile || (action !== 'like' && action !== 'pass')) return;

    const matched = isMutualMatch(profile, action);

    setData((previous) => {
      // Guard against the same profile being recorded twice.
      if (previous.swiped[profile.id]) return previous;

      return {
        swiped: {
          ...previous.swiped,
          [profile.id]: { action, at: Date.now() },
        },
        likes:
          action === 'like' && !previous.likes.includes(profile.id)
            ? [...previous.likes, profile.id]
            : previous.likes,
        passes:
          action === 'pass' && !previous.passes.includes(profile.id)
            ? [...previous.passes, profile.id]
            : previous.passes,
        matches:
          matched && !previous.matches.includes(profile.id)
            ? [...previous.matches, profile.id]
            : previous.matches,
      };
    });

    if (matched) setLastMatchId(profile.id);
  }, []);

  const dismissMatch = useCallback(() => setLastMatchId(null), []);

  const reset = useCallback(() => {
    clearState();
    setData(createInitialState());
    setLastMatchId(null);
  }, []);

  return {
    availableProfiles,
    matches,
    lastMatchProfile,
    swipe,
    dismissMatch,
    reset,
  };
}
