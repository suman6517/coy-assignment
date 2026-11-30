const request = require('supertest');
const app = require('../src/app');
const { sequelize } = require('../src/models');
const { resetDatabase } = require('./helpers/database');

describe('GET /me', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  test('returns only public fields for the server-configured user', async () => {
    const response = await request(app).get('/me').expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBe(1);
    expect(Object.keys(response.body.data).sort()).toEqual([
      'age',
      'bio',
      'city',
      'college',
      'id',
      'image',
      'interests',
      'name',
    ]);
    expect(JSON.stringify(response.body).toLowerCase()).not.toContain('likedyou');
  });

  test('ignores client-supplied user ids', async () => {
    const response = await request(app)
      .get('/me?userId=2')
      .set('x-user-id', '2')
      .expect(200);

    expect(response.body.data.id).toBe(1);
  });

  test('returns 404 when the configured user does not exist', async () => {
    await sequelize.query('DELETE FROM `Users` WHERE id = 1');

    const response = await request(app).get('/me').expect(404);
    expect(response.body.success).toBe(false);
  });
});
