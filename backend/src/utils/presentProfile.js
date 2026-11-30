/** Explicit allowlists: no swipe, match or private preference data can leak. */

function interestsOf(user) {
  return Array.isArray(user?.interests) ? user.interests : [];
}

function toFeedProfile(user) {
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    image: user.image ?? null,
    bio: user.bio ?? null,
    city: user.city ?? null,
    college: user.college ?? null,
    interests: interestsOf(user),
  };
}

function toMatchUser(user) {
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    image: user.image ?? null,
    city: user.city ?? null,
    bio: user.bio ?? null,
    interests: interestsOf(user),
  };
}

function toMatchProfile(match, currentUserId) {
  const otherUser = match.userOneId === currentUserId ? match.userTwo : match.userOne;
  return {
    id: match.id,
    user: toMatchUser(otherUser),
  };
}

module.exports = { toFeedProfile, toMatchUser, toMatchProfile };
