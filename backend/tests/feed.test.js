const request = require('supertest');
const app = require('../src/app');
const { resetDatabase, addProfile, addSwipe } = require('./helpers/database');

describe('GET /feed', () => {
  beforeEach(async () => {
    await resetDatabase();
    await addSwipe({ swiperId: 1, targetId: 2, action: 'LIKE' });
    await addSwipe({ swiperId: 1, targetId: 3, action: 'PASS' });
    await addSwipe({ swiperId: 4, targetId: 1, action: 'LIKE' });
  });

  test('returns unswiped profiles with only public fields', async () => {
    const response = await request(app).get('/feed').expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Feed retrieved successfully');
    expect(response.body.data.profiles.map((profile) => profile.id)).toEqual([4, 5, 6]);
    expect(Object.keys(response.body.data.profiles[0]).sort()).toEqual([
      'age',
      'bio',
      'city',
      'college',
      'id',
      'image',
      'interests',
      'name',
    ]);
  });

  test('excludes the current user even when nothing has been swiped', async () => {
    await resetDatabase();

    const response = await request(app).get('/feed').expect(200);
    const ids = response.body.data.profiles.map((profile) => profile.id);

    expect(ids).not.toContain(1);
    expect(ids).toEqual([2, 3, 4, 5, 6]);
  });

  test('excludes previously liked and passed profiles', async () => {
    const response = await request(app).get('/feed').expect(200);
    const ids = response.body.data.profiles.map((profile) => profile.id);

    expect(ids).not.toContain(2);
    expect(ids).not.toContain(3);
  });

  test('never exposes incoming likes or swipe information', async () => {
    const response = await request(app).get('/feed').expect(200);
    const payload = JSON.stringify(response.body).toLowerCase();

    expect(response.body.data.profiles.map((profile) => profile.id)).toContain(4);
    for (const secret of ['likedyou', 'swiperid', 'targetid', 'incoming', 'action']) {
      expect(payload).not.toContain(secret);
    }
  });

  test('returns an empty array when every profile has been swiped', async () => {
    await resetDatabase([]);

    const response = await request(app).get('/feed').expect(200);

    expect(response.body.data.profiles).toEqual([]);
    expect(response.headers['cache-control']).toBe('no-store');
  });

  test('refresh picks up newly added profiles without restoring old swipes', async () => {
    await resetDatabase([2, 3]);
    await addSwipe({ swiperId: 1, targetId: 2, action: 'LIKE' });
    await addSwipe({ swiperId: 1, targetId: 3, action: 'PASS' });

    const emptyFeed = await request(app).get('/feed').expect(200);
    expect(emptyFeed.body.data.profiles).toEqual([]);

    await addProfile(4);

    const refreshedFeed = await request(app).get('/feed').expect(200);
    expect(refreshedFeed.body.data.profiles.map((profile) => profile.id)).toEqual([4]);

    await addSwipe({ swiperId: 1, targetId: 4, action: 'PASS' });

    const emptyAgain = await request(app).get('/feed').expect(200);
    expect(emptyAgain.body.data.profiles).toEqual([]);
    expect(emptyAgain.body.data.profiles.map((profile) => profile.id)).not.toContain(4);
  });

  test('rejects requests from origins other than the frontend', async () => {
    const response = await request(app)
      .get('/feed')
      .set('Origin', 'https://malicious.example')
      .expect(403);

    expect(response.body).toEqual({
      success: false,
      message: 'Origin not allowed by CORS',
    });
  });

  test('supports pagination with a bounded limit', async () => {
    const response = await request(app).get('/feed?limit=2&offset=1').expect(200);

    expect(response.body.data.profiles.map((profile) => profile.id)).toEqual([5, 6]);
    expect(response.body.data.pagination).toEqual({ limit: 2, offset: 1 });

    await request(app).get('/feed?limit=500').expect(400);
    await request(app).get('/feed?offset=-1').expect(400);
  });
});
