const request = require('supertest');
const app = require('../src/app');
const { profiles } = require('../src/data/seedProfiles');
const SwipeService = require('../src/services/SwipeService');
const { resetDatabase, addSwipe, addMatch, count } = require('./helpers/database');

const rahul = profiles.find((profile) => profile.id === 2);

const swipe = (targetUserId, action) =>
  request(app).post('/swipe').send({ targetUserId, action });

describe('POST /swipe', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  test('saves a LIKE that is not mutual', async () => {
    const response = await swipe(5, 'LIKE').expect(201);

    expect(response.body.data).toEqual({ isMatch: false });
    expect(response.body.message).toBe('Swipe recorded successfully');
    expect(await count('Swipes', { swiperId: 1, targetId: 5, action: 'LIKE' })).toBe(1);
    expect(await count('Matches', {})).toBe(0);
  });

  test('saves a PASS', async () => {
    const response = await swipe(5, 'PASS').expect(201);

    expect(response.body.data.isMatch).toBe(false);
    expect(await count('Swipes', { swiperId: 1, targetId: 5, action: 'PASS' })).toBe(1);
  });

  test('rejects invalid actions and missing target ids', async () => {
    await swipe(5, 'LOVE').expect(400);
    await request(app).post('/swipe').send({ action: 'LIKE' }).expect(400);
    await swipe(999, 'LIKE').expect(404);
    await swipe(0, 'LIKE').expect(400);
  });

  test('rejects self-swipes', async () => {
    const response = await swipe(1, 'LIKE').expect(400);

    expect(response.body.success).toBe(false);
    expect(await count('Swipes', {})).toBe(0);
  });

  test('rejects a duplicate swipe without changing the original action', async () => {
    await swipe(5, 'LIKE').expect(201);

    const response = await swipe(5, 'PASS').expect(409);

    expect(response.body.success).toBe(false);
    expect(await count('Swipes', { swiperId: 1, targetId: 5, action: 'LIKE' })).toBe(1);
    expect(await count('Swipes', { swiperId: 1, targetId: 5, action: 'PASS' })).toBe(0);
  });

  test('rejects attempts to supply the logged-in user id', async () => {
    await request(app)
      .post('/swipe')
      .send({ targetUserId: 5, action: 'LIKE', currentUserId: 2 })
      .expect(400);

    expect(await count('Swipes', {})).toBe(0);
  });

  test('creates a match when the other user already liked the current user', async () => {
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });

    const response = await swipe(2, 'LIKE').expect(201);

    expect(response.body.message).toBe("It's a match!");
    expect(response.body.data.isMatch).toBe(true);
    expect(response.body.data.match.user).toEqual({
      id: 2,
      name: 'Rahul',
      image: rahul.image,
    });
    expect(await count('Matches', { userOneId: 1, userTwoId: 2 })).toBe(1);
  });

  test('does not create a match for a one-sided LIKE', async () => {
    await swipe(2, 'LIKE').expect(201);

    expect(await count('Matches', {})).toBe(0);
  });

  test('a PASS never creates a match, even when the other user liked first', async () => {
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });

    const response = await swipe(2, 'PASS').expect(201);

    expect(response.body.data.isMatch).toBe(false);
    expect(await count('Matches', {})).toBe(0);
  });

  test('prevents duplicate matches on repeated swipes', async () => {
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });

    await swipe(2, 'LIKE').expect(201);
    await swipe(2, 'LIKE').expect(409);

    expect(await count('Matches', {})).toBe(1);
  });

  test('keeps a single swipe and match when identical requests race', async () => {
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });

    const results = await Promise.allSettled([swipe(2, 'LIKE'), swipe(2, 'LIKE')]);
    const statuses = results
      .map((result) => (result.status === 'fulfilled' ? result.value.status : 'rejected'))
      .sort();

    expect(statuses).toEqual([201, 409]);
    expect(await count('Swipes', { swiperId: 1, targetId: 2 })).toBe(1);
    expect(await count('Matches', {})).toBe(1);
  });

  test('creates one match when opposite-direction LIKEs run concurrently', async () => {
    const results = await Promise.all([
      SwipeService.recordSwipe({ currentUserId: 1, targetUserId: 2, action: 'LIKE' }),
      SwipeService.recordSwipe({ currentUserId: 2, targetUserId: 1, action: 'LIKE' }),
    ]);

    expect(results.filter((result) => result.isMatch)).toHaveLength(1);
    expect(await count('Swipes', {})).toBe(2);
    expect(await count('Matches', { userOneId: 1, userTwoId: 2 })).toBe(1);

    const response = await request(app).get('/matches').expect(200);
    expect(response.body.data.matches).toHaveLength(1);
    expect(response.body.data.matches[0].user.id).toBe(2);
  });

  test('database constraints reject non-canonical or duplicate matches', async () => {
    await addMatch({ userOneId: 1, userTwoId: 2 });

    await expect(addMatch({ userOneId: 1, userTwoId: 2 })).rejects.toThrow();
    await expect(addMatch({ userOneId: 3, userTwoId: 2 })).rejects.toThrow();
    expect(await count('Matches', {})).toBe(1);
  });
});
