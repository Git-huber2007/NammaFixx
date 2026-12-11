const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../src/app');
const User = require('../src/models/User');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Auth API (/api/auth)', () => {
  const validCitizen = {
    name: 'Asha Rao',
    email: 'asha@example.com',
    phone: '9876543210',
    password: 'password123',
  };

  it('registers a citizen, sets httpOnly cookie, and ignores role escalation attempts', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validCitizen, role: 'admin' });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('citizen');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/i);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send(validCitizen);
    const res = await request(app).post('/api/auth/register').send(validCitizen);

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('logs in with valid credentials and returns user on GET /me', async () => {
    await request(app).post('/api/auth/register').send(validCitizen);

    const agent = request.agent(app);
    const loginRes = await agent.post('/api/auth/login').send({
      email: validCitizen.email,
      password: validCitizen.password,
    });

    expect(loginRes.statusCode).toBe(200);
    expect(loginRes.body.data.user.email).toBe(validCitizen.email);

    const meRes = await agent.get('/api/auth/me');
    expect(meRes.statusCode).toBe(200);
    expect(meRes.body.data.user.email).toBe(validCitizen.email);
  });

  it('rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send(validCitizen);

    const res = await request(app).post('/api/auth/login').send({
      email: validCitizen.email,
      password: 'wrongpassword',
    });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects GET /me without cookie with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  it('blocks deactivated user from logging in', async () => {
    const passwordHash = await bcrypt.hash('password123', 12);
    await User.create({
      name: 'Inactive User',
      email: 'inactive@example.com',
      passwordHash,
      role: 'citizen',
      isActive: false,
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'inactive@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(403);
  });

  it('changes password and logs out', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(validCitizen);

    const cpRes = await agent.patch('/api/auth/change-password').send({
      currentPassword: validCitizen.password,
      newPassword: 'newpassword123',
    });
    expect(cpRes.statusCode).toBe(200);

    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.statusCode).toBe(200);

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.statusCode).toBe(401);
  });
});
