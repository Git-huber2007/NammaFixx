const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Ward = require('../src/models/Ward');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await User.deleteMany({});
  await Ward.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

async function createAuthCookie(role) {
  const passwordHash = await bcrypt.hash('pass1234', 12);
  const user = await User.create({
    name: `${role} user`,
    email: `${role}-${Date.now()}@nammafix.in`,
    passwordHash,
    role,
    ward: role === 'officer' ? new mongoose.Types.ObjectId() : undefined,
  });
  const token = jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: '1d' });
  return `token=${token}`;
}

describe('Admin Wards & Officers API (/api/admin)', () => {
  it('blocks citizen from accessing /api/admin/wards with 403', async () => {
    const citizenCookie = await createAuthCookie('citizen');
    const res = await request(app).get('/api/admin/wards').set('Cookie', citizenCookie);
    expect(res.statusCode).toBe(403);
  });

  it('allows admin to create, list, and update a ward', async () => {
    const adminCookie = await createAuthCookie('admin');

    const createRes = await request(app)
      .post('/api/admin/wards')
      .set('Cookie', adminCookie)
      .send({ name: 'Koramangala', number: 151, zone: 'South', lng: 77.6245, lat: 12.9352 });

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.ward.name).toBe('Koramangala');

    const listRes = await request(app).get('/api/admin/wards').set('Cookie', adminCookie);
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.data.wards).toHaveLength(1);

    const wardId = createRes.body.data.ward._id;
    const patchRes = await request(app)
      .patch(`/api/admin/wards/${wardId}`)
      .set('Cookie', adminCookie)
      .send({ zone: 'South-East' });

    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.data.ward.zone).toBe('South-East');
  });

  it('allows admin to create an officer linked to a ward and deactivate them', async () => {
    const adminCookie = await createAuthCookie('admin');

    const ward = await Ward.create({
      name: 'Indiranagar',
      number: 80,
      zone: 'East',
      centroid: { type: 'Point', coordinates: [77.6408, 12.9784] },
    });

    const offRes = await request(app)
      .post('/api/admin/officers')
      .set('Cookie', adminCookie)
      .send({
        name: 'Indiranagar Officer',
        email: 'officer.indiranagar@nammafix.in',
        password: 'Password@123',
        wardId: ward._id.toString(),
      });

    expect(offRes.statusCode).toBe(201);
    expect(offRes.body.data.officer.role).toBe('officer');

    const updatedWard = await Ward.findById(ward._id);
    expect(String(updatedWard.officer)).toBe(String(offRes.body.data.officer.id));

    // Deactivate officer
    const deactivateRes = await request(app)
      .patch(`/api/admin/users/${offRes.body.data.officer.id}/status`)
      .set('Cookie', adminCookie)
      .send({ isActive: false });

    expect(deactivateRes.statusCode).toBe(200);
    expect(deactivateRes.body.data.user.isActive).toBe(false);

    // Deactivated officer cannot log in
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'officer.indiranagar@nammafix.in',
      password: 'Password@123',
    });
    expect(loginRes.statusCode).toBe(403);
  });
});
