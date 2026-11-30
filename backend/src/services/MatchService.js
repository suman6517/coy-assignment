const AppError = require('../utils/AppError');
const UserRepository = require('../repositories/UserRepository');
const MatchRepository = require('../repositories/MatchRepository');
const { toMatchProfile } = require('../utils/presentProfile');

async function getMatches({ currentUserId, limit, offset }) {
  const currentUser = await UserRepository.findById(currentUserId);
  if (!currentUser) {
    throw AppError.notFound('Current user not found');
  }

  const rows = await MatchRepository.findForUser({ userId: currentUserId, limit, offset });

  // The unique pair constraint prevents duplicates; de-duplication by id also
  // protects against unexpected duplicate rows from older data.
  const seen = new Set();
  const matches = [];
  for (const match of rows) {
    if (seen.has(match.id)) continue;
    seen.add(match.id);
    matches.push(toMatchProfile(match, currentUserId));
  }

  return { matches, pagination: { limit, offset } };
}

module.exports = { getMatches };
