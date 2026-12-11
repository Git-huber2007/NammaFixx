const express = require('express');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../src/config/env');
const User = require('../src/models/User');
const { protect, authorize } = require('../src/middleware/auth');
const errorHandler = require('../src/middleware/errorHandler');

let mongoServer;

// Minimal test app exercising protect + authorize middleware
function createRbacTestApp() {
  const testApp = express();
  testApp.use(cookieParser());
  testApp.get('/admin-only', protect, authorize('admin'), (req, res) => {
    res.status(200).json({ success: true, role: req.user.role });
  });
  testApp.use(errorHandler);
  return testApp;
}

const testApp = createRbacTestApp();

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

async function createUserAndCookie(role) {
  const passwordHash = await bcrypt.hash('pass1234', 12);
  const user = await User.create({
    name: `${role} user`,
    email: `${role}@example.com`,
    passwordHash,
    role,
    ward: role === 'officer' ? new mongoose.Types.ObjectId() : undefined,
  });
  const token = jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: '1d' });
  return `token=${token}`;
}

describe('RBAC Middleware (protect & authorize)', () => {
  it('returns 401 when no token cookie is provided', async () => {
    const res = await request(testApp).get('/admin-only');
    expect(res.statusCode).toBe(401);
  });

  it('returns 403 when citizen calls admin-only route', async () => {
    const cookie = await createUserAndCookie('citizen');
    const res = await request(testApp).get('/admin-only').set('Cookie', cookie);
    expect(res.statusCode).toBe(403);
  });

  it('returns 403 when officer calls admin-only route', async () => {
    const cookie = await createUserAndCookie('officer');
    const res = await request(testApp).get('/admin-only').set('Cookie', cookie);
    expect(res.statusCode).toBe(403);
  });

  it('returns 200 when admin calls admin-only route', async () => {
    const cookie = await createUserAndCookie('admin');
    const res = await request(testApp).get('/admin-only').set('Cookie', cookie);
    expect(res.statusCode).toBe(200);
    expect(res.body.role).toBe('admin');
  });
});
