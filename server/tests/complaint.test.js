const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Ward = require('../src/models/Ward');
const Complaint = require('../src/models/Complaint');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Complaint.deleteMany({});
  await User.deleteMany({});
  await Ward.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

function signCookie(user) {
  const token = jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: '1d' });
  return `token=${token}`;
}

describe('Complaint Core API (/api/complaints)', () => {
  it('auto-assigns a citizen complaint to the nearest ward officer and enforces role-scoped reads', async () => {
    const passwordHash = await bcrypt.hash('pass1234', 12);

    const ward1 = await Ward.create({
      name: 'Koramangala',
      number: 151,
      zone: 'South',
      centroid: { type: 'Point', coordinates: [77.6245, 12.9352] },
    });
    const ward2 = await Ward.create({
      name: 'Whitefield',
      number: 84,
      zone: 'Mahadevapura',
      centroid: { type: 'Point', coordinates: [77.7499, 12.9698] },
    });

    const officer1 = await User.create({
      name: 'Koramangala Officer',
      email: 'off1@nammafix.in',
      passwordHash,
      role: 'officer',
      ward: ward1._id,
    });
    ward1.officer = officer1._id;
    await ward1.save();

    const officer2 = await User.create({
      name: 'Whitefield Officer',
      email: 'off2@nammafix.in',
      passwordHash,
      role: 'officer',
      ward: ward2._id,
    });

    const citizen1 = await User.create({
      name: 'Citizen One',
      email: 'c1@nammafix.in',
      passwordHash,
      role: 'citizen',
    });
    const citizen2 = await User.create({
      name: 'Citizen Two',
      email: 'c2@nammafix.in',
      passwordHash,
      role: 'citizen',
    });

    // Citizen 1 creates complaint near Koramangala
    const createRes = await request(app)
      .post('/api/complaints')
      .set('Cookie', signCookie(citizen1))
      .field('title', 'Pothole near Sony Signal')
      .field('description', 'Deep pothole causing traffic slowdown near the junction.')
      .field('category', 'POTHOLE')
      .field('lng', '77.6250')
      .field('lat', '12.9350')
      .field('address', '80 Feet Road, Koramangala');

    expect(createRes.statusCode).toBe(201);
    const complaint = createRes.body.data.complaint;
    expect(complaint.ticketId).toMatch(/^NF-\d{4}-\d{6}$/);
    expect(complaint.status).toBe('ASSIGNED');
    expect(String(complaint.ward._id)).toBe(String(ward1._id));
    expect(String(complaint.assignedTo._id)).toBe(String(officer1._id));
    expect(complaint.slaDeadline).toBeTruthy();
    expect(complaint.history).toHaveLength(2);

    // Officer 1 sees it in their ward list; Officer 2 does not
    const off1List = await request(app).get('/api/complaints').set('Cookie', signCookie(officer1));
    expect(off1List.body.data.total).toBe(1);

    const off2List = await request(app).get('/api/complaints').set('Cookie', signCookie(officer2));
    expect(off2List.body.data.total).toBe(0);

    // Citizen 2 cannot view Citizen 1's complaint (403)
    const c2Detail = await request(app)
      .get(`/api/complaints/${complaint._id}`)
      .set('Cookie', signCookie(citizen2));
    expect(c2Detail.statusCode).toBe(403);

    // Officer 2 cannot view Ward 1's complaint (403)
    const off2Detail = await request(app)
      .get(`/api/complaints/${complaint._id}`)
      .set('Cookie', signCookie(officer2));
    expect(off2Detail.statusCode).toBe(403);
  });
});
