const request = require('supertest');
const app = require('../src/app');
const { profiles } = require('../src/data/seedProfiles');
const { resetDatabase, addSwipe, count } = require('./helpers/database');

const rahul = profiles.find((profile) => profile.id === 2);

describe('GET /matches', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  test('returns only mutual matches with safe profile fields', async () => {
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });
    await request(app).post('/swipe').send({ targetUserId: 2, action: 'LIKE' }).expect(201);

    const response = await request(app).get('/matches').expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.matches).toHaveLength(1);
    expect(response.body.data.matches[0]).toEqual({
      id: expect.any(Number),
      user: {
        id: 2,
        name: 'Rahul',
        age: 27,
        image: rahul.image,
        city: 'Bengaluru, India',
        bio: expect.any(String),
        interests: expect.any(Array),
      },
    });
  });

  test('hides one-sided likes and passes', async () => {
    await request(app).post('/swipe').send({ targetUserId: 3, action: 'LIKE' }).expect(201);
    await addSwipe({ swiperId: 4, targetId: 1, action: 'LIKE' });
    await request(app).post('/swipe').send({ targetUserId: 4, action: 'PASS' }).expect(201);

    const response = await request(app).get('/matches').expect(200);

    expect(response.body.data.matches).toEqual([]);
  });

  test('returns an empty array when there are no matches', async () => {
    const response = await request(app).get('/matches').expect(200);

    expect(response.body.data.matches).toEqual([]);
  });

  test('does not return duplicate matches', async () => {
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });
    await request(app).post('/swipe').send({ targetUserId: 2, action: 'LIKE' }).expect(201);
    await request(app).post('/swipe').send({ targetUserId: 2, action: 'LIKE' }).expect(409);

    const response = await request(app).get('/matches').expect(200);

    expect(response.body.data.matches).toHaveLength(1);
    expect(await count('Matches', {})).toBe(1);
  });

  test('supports pagination', async () => {
    for (const otherId of [2, 4]) {
      await addSwipe({ swiperId: otherId, targetId: 1, action: 'LIKE' });
      await request(app).post('/swipe').send({ targetUserId: otherId, action: 'LIKE' }).expect(201);
    }

    const firstPage = await request(app).get('/matches?limit=1').expect(200);
    const secondPage = await request(app).get('/matches?limit=1&offset=1').expect(200);

    expect(firstPage.body.data.matches).toHaveLength(1);
    expect(secondPage.body.data.matches).toHaveLength(1);
    expect(firstPage.body.data.matches[0].id).not.toBe(secondPage.body.data.matches[0].id);
  });
});
