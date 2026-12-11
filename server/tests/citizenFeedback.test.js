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

describe('Citizen Feedback, Upvotes & Duplicate Detection', () => {
  async function setupFixture(status = 'RESOLVED') {
    const passwordHash = await bcrypt.hash('pass1234', 12);
    const ward = await Ward.create({
      name: 'Koramangala',
      number: 151,
      zone: 'South',
      centroid: { type: 'Point', coordinates: [77.6245, 12.9352] },
    });
    const owner = await User.create({
      name: 'Owner Citizen',
      email: 'owner@nammafix.in',
      passwordHash,
      role: 'citizen',
    });
    const otherCitizen = await User.create({
      name: 'Other Citizen',
      email: 'other@nammafix.in',
      passwordHash,
      role: 'citizen',
    });

    const complaint = await Complaint.create({
      ticketId: 'NF-2026-000100',
      title: 'Water leak on 5th Block',
      description: 'Pipe leaking heavily near the corner.',
      category: 'WATER_LEAK',
      location: { type: 'Point', coordinates: [77.6245, 12.9352] },
      ward: ward._id,
      createdBy: owner._id,
      status,
      history: [{ status, note: 'Initial', by: owner._id, role: 'citizen' }],
    });

    return { ward, owner, otherCitizen, complaint };
  }

  it('allows owner citizen to close a RESOLVED complaint with rating, blocks non-owner', async () => {
    const { owner, otherCitizen, complaint } = await setupFixture('RESOLVED');

    const forbidden = await request(app)
      .post(`/api/complaints/${complaint._id}/close`)
      .set('Cookie', signCookie(otherCitizen))
      .send({ rating: 5 });
    expect(forbidden.statusCode).toBe(403);

    const okRes = await request(app)
      .post(`/api/complaints/${complaint._id}/close`)
      .set('Cookie', signCookie(owner))
      .send({ rating: 5 });

    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.complaint.status).toBe('CLOSED');
    expect(okRes.body.data.complaint.rating).toBe(5);
    expect(okRes.body.data.complaint.closedAt).toBeTruthy();
  });

  it('allows owner citizen to reopen a RESOLVED complaint with reason and 0.5x SLA', async () => {
    const { owner, complaint } = await setupFixture('RESOLVED');

    const beforeMs = Date.now();
    const res = await request(app)
      .post(`/api/complaints/${complaint._id}/reopen`)
      .set('Cookie', signCookie(owner))
      .send({ reason: 'Water is still leaking from the joint.' });

    expect(res.statusCode).toBe(200);
    const updated = res.body.data.complaint;
    expect(updated.status).toBe('REOPENED');

    // WATER_LEAK SLA is 48h, so 0.5x is ~24h
    const diffHours = (new Date(updated.slaDeadline).getTime() - beforeMs) / (1000 * 60 * 60);
    expect(diffHours).toBeGreaterThan(23.5);
    expect(diffHours).toBeLessThan(24.5);
  });

  it('toggles upvote for other citizens and blocks self-upvote', async () => {
    const { owner, otherCitizen, complaint } = await setupFixture('ASSIGNED');

    const selfUpvote = await request(app)
      .post(`/api/complaints/${complaint._id}/upvote`)
      .set('Cookie', signCookie(owner));
    expect(selfUpvote.statusCode).toBe(400);

    const up1 = await request(app)
      .post(`/api/complaints/${complaint._id}/upvote`)
      .set('Cookie', signCookie(otherCitizen));
    expect(up1.statusCode).toBe(200);
    expect(up1.body.data.upvoted).toBe(true);
    expect(up1.body.data.upvoteCount).toBe(1);
    expect(up1.body.data.priorityScore).toBeGreaterThanOrEqual(2);

    const up2 = await request(app)
      .post(`/api/complaints/${complaint._id}/upvote`)
      .set('Cookie', signCookie(otherCitizen));
    expect(up2.statusCode).toBe(200);
    expect(up2.body.data.upvoted).toBe(false);
    expect(up2.body.data.upvoteCount).toBe(0);
  });

  it('finds nearby open duplicates within 50m and excludes closed/far ones', async () => {
    const { ward, owner, otherCitizen, complaint } = await setupFixture('ASSIGNED');

    // Closed complaint at same spot should NOT be returned
    await Complaint.create({
      ticketId: 'NF-2026-000101',
      title: 'Old closed water leak',
      description: 'Already fixed last week.',
      category: 'WATER_LEAK',
      location: { type: 'Point', coordinates: [77.6245, 12.9352] },
      ward: ward._id,
      createdBy: owner._id,
      status: 'CLOSED',
    });

    const res = await request(app)
      .get('/api/complaints/nearby')
      .query({ lat: 12.9352, lng: 77.6245, category: 'WATER_LEAK' })
      .set('Cookie', signCookie(otherCitizen));

    expect(res.statusCode).toBe(200);
    expect(res.body.data.duplicates).toHaveLength(1);
    expect(res.body.data.duplicates[0].ticketId).toBe(complaint.ticketId);
  });
});
