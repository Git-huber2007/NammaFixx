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
const Notification = require('../src/models/Notification');
const { runEscalationCheck, runAutoCloseCheck } = require('../src/services/escalationService');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Notification.deleteMany({});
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

describe('SLA Escalation & Auto-Close', () => {
  async function setupFixture() {
    const passwordHash = await bcrypt.hash('pass1234', 12);
    const ward = await Ward.create({
      name: 'Koramangala',
      number: 151,
      zone: 'South',
      centroid: { type: 'Point', coordinates: [77.6245, 12.9352] },
    });
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@nammafix.in',
      passwordHash,
      role: 'admin',
    });
    const officer = await User.create({
      name: 'Officer',
      email: 'officer@nammafix.in',
      passwordHash,
      role: 'officer',
      ward: ward._id,
    });
    const citizen = await User.create({
      name: 'Citizen',
      email: 'citizen@nammafix.in',
      passwordHash,
      role: 'citizen',
    });

    const pastDeadline = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const complaint = await Complaint.create({
      ticketId: 'NF-2026-000200',
      title: 'Overdue garbage pile',
      description: 'Garbage has not been cleared for two days.',
      category: 'GARBAGE',
      location: { type: 'Point', coordinates: [77.6245, 12.9352] },
      ward: ward._id,
      createdBy: citizen._id,
      assignedTo: officer._id,
      status: 'ASSIGNED',
      slaDeadline: pastDeadline,
      history: [{ status: 'ASSIGNED', note: 'Assigned', by: citizen._id, role: 'system' }],
    });

    return { admin, officer, citizen, complaint };
  }

  it('escalates overdue complaint to level 1, notifies admin & officer, and pushes deadline forward', async () => {
    const { admin, officer, complaint } = await setupFixture();

    const result1 = await runEscalationCheck();
    expect(result1.escalatedCount).toBe(1);

    const updated = await Complaint.findById(complaint._id);
    expect(updated.escalationLevel).toBe(1);
    expect(updated.isEscalated).toBe(true);
    expect(updated.slaDeadline.getTime()).toBeGreaterThan(Date.now());
    expect(updated.history.some((h) => h.status === 'ESCALATED')).toBe(true);

    const adminNotifs = await Notification.find({ user: admin._id });
    const officerNotifs = await Notification.find({ user: officer._id });
    expect(adminNotifs).toHaveLength(1);
    expect(officerNotifs).toHaveLength(1);

    // Running immediately again should not re-escalate
    const result2 = await runEscalationCheck();
    expect(result2.escalatedCount).toBe(0);
  });

  it('allows admin to trigger POST /api/admin/run-escalation and blocks citizen (403)', async () => {
    const { admin, citizen } = await setupFixture();

    const forbidden = await request(app)
      .post('/api/admin/run-escalation')
      .set('Cookie', signCookie(citizen));
    expect(forbidden.statusCode).toBe(403);

    const okRes = await request(app)
      .post('/api/admin/run-escalation')
      .set('Cookie', signCookie(admin));
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.escalatedCount).toBe(1);
  });

  it('auto-closes RESOLVED complaints older than 7 days', async () => {
    const { complaint } = await setupFixture();
    const eightDaysAgo = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000);
    complaint.status = 'RESOLVED';
    complaint.resolvedAt = eightDaysAgo;
    await complaint.save();

    const result = await runAutoCloseCheck();
    expect(result.autoClosedCount).toBe(1);

    const closed = await Complaint.findById(complaint._id);
    expect(closed.status).toBe('CLOSED');
    expect(closed.closedAt).toBeTruthy();
  });
});
