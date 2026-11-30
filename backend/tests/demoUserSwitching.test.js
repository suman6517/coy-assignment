const request = require('supertest');
const app = require('../src/app');
const { Swipe, Match, User } = require('../src/models');
const { resetDatabase, addSwipe, addMatch } = require('./helpers/database');

const DEMO_HEADER = 'X-Demo-User-Id';

describe('development demo user switching', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  test('lists eligible demo users with safe public fields only', async () => {
    await request(app).post('/swipe').set(DEMO_HEADER, '1').send({
      targetUserId: 2,
      action: 'LIKE',
    });

    const response = await request(app).get('/demo-users').expect(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.users.map((user) => user.id)).toEqual([1, 2, 3, 4, 5, 6]);

    const payload = JSON.stringify(response.body).toLowerCase();
    expect(payload).not.toContain('likedyou');
    expect(payload).not.toContain('swiperid');
    expect(payload).not.toContain('targetid');
    expect(payload).not.toContain('incoming');
    expect(payload).not.toContain('"action"');
  });

  test('POST /demo-users/select validates and returns a safe existing user', async () => {
    const selected = await request(app)
      .post('/demo-users/select')
      .send({ userId: 2 })
      .expect(200);

    expect(selected.body.data.user).toMatchObject({ id: 2, name: 'Rahul' });
    expect(JSON.stringify(selected.body).toLowerCase()).not.toContain('likedyou');

    await request(app).post('/demo-users/select').send({ userId: 999 }).expect(404);
    await request(app).post('/demo-users/select').send({ userId: '2' }).expect(400);
    await request(app).post('/demo-users/select').send({ userId: 2, extra: true }).expect(400);
  });

  test('GET /me uses the validated demo user override', async () => {
    const alex = await request(app).get('/me').set(DEMO_HEADER, '1').expect(200);
    const rahul = await request(app).get('/me').set(DEMO_HEADER, '2').expect(200);

    expect(alex.body.data.id).toBe(1);
    expect(rahul.body.data.id).toBe(2);
    expect(rahul.body.data.name).toBe('Rahul');

    await request(app).get('/me').set(DEMO_HEADER, 'abc').expect(400);
    await request(app).get('/me').set(DEMO_HEADER, '0').expect(400);
    await request(app).get('/me').set(DEMO_HEADER, '999').expect(404);
  });

  test('feed, swipes and matches are scoped to two different selected users', async () => {
    await request(app)
      .post('/swipe')
      .set(DEMO_HEADER, '1')
      .send({ targetUserId: 2, action: 'LIKE' })
      .expect(201);

    const userTwoBeforeMatch = await request(app)
      .get('/matches')
      .set(DEMO_HEADER, '2')
      .expect(200);
    expect(userTwoBeforeMatch.body.data.matches).toEqual([]);

    const userOneFeed = await request(app).get('/feed').set(DEMO_HEADER, '1').expect(200);
    expect(userOneFeed.body.data.profiles.map((profile) => profile.id)).not.toContain(2);

    const mutual = await request(app)
      .post('/swipe')
      .set(DEMO_HEADER, '2')
      .send({ targetUserId: 1, action: 'LIKE' })
      .expect(201);

    expect(mutual.body.data.isMatch).toBe(true);
    expect(mutual.body.data.match.user.id).toBe(1);

    const userOneMatches = await request(app).get('/matches').set(DEMO_HEADER, '1').expect(200);
    const userTwoMatches = await request(app).get('/matches').set(DEMO_HEADER, '2').expect(200);

    expect(userOneMatches.body.data.matches).toHaveLength(1);
    expect(userOneMatches.body.data.matches[0].user.id).toBe(2);
    expect(userTwoMatches.body.data.matches).toHaveLength(1);
    expect(userTwoMatches.body.data.matches[0].user.id).toBe(1);
    expect(await Swipe.count()).toBe(2);
    expect(await Match.count({ where: { userOneId: 1, userTwoId: 2 } })).toBe(1);
  });

  test('reset requires confirmation and clears only selected-user swipe and match data', async () => {
    await addSwipe({ swiperId: 1, targetId: 2, action: 'LIKE' });
    await addSwipe({ swiperId: 2, targetId: 1, action: 'LIKE' });
    await addSwipe({ swiperId: 1, targetId: 3, action: 'PASS' });
    await addSwipe({ swiperId: 3, targetId: 4, action: 'PASS' });
    await addSwipe({ swiperId: 2, targetId: 3, action: 'LIKE' });
    await addMatch({ userOneId: 1, userTwoId: 2 });
    await addMatch({ userOneId: 3, userTwoId: 4 });

    const usersBefore = await User.count();
    const users = await request(app).get('/demo-users').expect(200);
    expect(users.body.data.users).toHaveLength(6);

    await request(app)
      .post('/demo-users/reset')
      .set(DEMO_HEADER, '1')
      .send({})
      .expect(400);
    await request(app)
      .post('/demo-users/reset')
      .set(DEMO_HEADER, '1')
      .send({ confirm: true, userId: 3 })
      .expect(400);

    const response = await request(app)
      .post('/demo-users/reset')
      .set(DEMO_HEADER, '1')
      .send({ confirm: true })
      .expect(200);

    expect(response.body.data.deletedSwipes).toBe(2);
    expect(response.body.data.deletedMatches).toBe(1);
    expect(await User.count()).toBe(usersBefore);
    expect(await Swipe.count({ where: { swiperId: 1 } })).toBe(0);
    expect(await Swipe.count({ where: { swiperId: 2, targetId: 1 } })).toBe(1);
    expect(await Swipe.count({ where: { swiperId: 3, targetId: 4 } })).toBe(1);
    expect(await Swipe.count({ where: { swiperId: 2, targetId: 3 } })).toBe(1);
    expect(await Match.count({ where: { userOneId: 1, userTwoId: 2 } })).toBe(0);
    expect(await Match.count({ where: { userOneId: 3, userTwoId: 4 } })).toBe(1);
    expect((await request(app).get('/demo-users').expect(200)).body.data.users).toHaveLength(6);
  });

  test('production disables demo routes and forbids a selected-user override', async () => {
    const originalNodeEnv = process.env.NODE_ENV;
    let productionApp;
    let productionSequelize;

    await jest.isolateModulesAsync(async () => {
      process.env.NODE_ENV = 'production';
      productionApp = require('../src/app');
      productionSequelize = require('../src/models').sequelize;
    });

    try {
      await request(productionApp).get('/demo-users').expect(404);
      await request(productionApp).post('/demo-users/select').send({ userId: 2 }).expect(404);
      await request(productionApp).post('/demo-users/reset').send({ confirm: true }).expect(404);
      await request(productionApp).get('/me').set(DEMO_HEADER, '2').expect(403);
      await request(productionApp).get('/feed').set(DEMO_HEADER, '2').expect(403);
      await request(productionApp)
        .post('/swipe')
        .set(DEMO_HEADER, '2')
        .send({ targetUserId: 1, action: 'LIKE' })
        .expect(403);
    } finally {
      process.env.NODE_ENV = originalNodeEnv;
      await productionSequelize?.close();
    }
  });
});