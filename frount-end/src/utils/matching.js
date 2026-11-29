/**
 * Pure matching helpers. No React and no storage here.
 * Keeping this logic separate makes it easy to test or move to a backend.
 */

/** Profiles that have not been swiped on yet, in their original order. */
export function getAvailableProfiles(profiles, swipedIds) {
  return profiles.filter((profile) => !swipedIds.has(profile.id));
}

/**
 * Private helper: whether the other person already liked the current user.
 * Only `isMutualMatch` should use this, so likes are never exposed in the UI.
 */
export function hasLikedUser(profile) {
  return Boolean(profile?.likedYou);
}

/** A match exists only when the current user likes someone who liked them. */
export function isMutualMatch(profile, action) {
  return action === 'like' && hasLikedUser(profile);
}

/** Turn stored match ids back into full profile objects. */
export function getMatchedProfiles(profiles, matchIds) {
  const ids = new Set(matchIds);
  return profiles.filter((profile) => ids.has(profile.id));
}
