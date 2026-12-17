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

describe('Analytics, Officer Stats & Public Scorecard', () => {
  async function seedSampleData() {
    const passwordHash = await bcrypt.hash('pass1234', 12);
    const ward = await Ward.create({
      name: 'Jayanagar',
      number: 153,
      zone: 'South',
      centroid: { type: 'Point', coordinates: [77.5838, 12.9308] },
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

    const createdAt = new Date(Date.now() - 10 * 60 * 60 * 1000);
    const resolvedAt = new Date(Date.now() - 2 * 60 * 60 * 1000);

    await Complaint.create([
      {
        ticketId: 'NF-2026-000301',
        title: 'Closed pothole',
        description: 'Pothole fixed in Jayanagar.',
        category: 'POTHOLE',
        location: { type: 'Point', coordinates: [77.5838, 12.9308] },
        ward: ward._id,
        createdBy: citizen._id,
        assignedTo: officer._id,
        status: 'CLOSED',
        rating: 5,
        createdAt,
        resolvedAt,
        closedAt: resolvedAt,
      },
      {
        ticketId: 'NF-2026-000302',
        title: 'Open overdue garbage',
        description: 'Garbage bin overflowing.',
        category: 'GARBAGE',
        location: { type: 'Point', coordinates: [77.5838, 12.9308] },
        ward: ward._id,
        createdBy: citizen._id,
        assignedTo: officer._id,
        status: 'ASSIGNED',
        isEscalated: true,
        slaDeadline: new Date(Date.now() - 3 * 60 * 60 * 1000),
      },
    ]);

    return { admin, officer, citizen };
  }

  it('serves public scorecard and stats without authentication', async () => {
    await seedSampleData();

    const scRes = await request(app).get('/api/public/scorecard');
    expect(scRes.statusCode).toBe(200);
    expect(scRes.body.data.scorecard).toHaveLength(1);
    expect(scRes.body.data.scorecard[0].total).toBe(2);
    expect(scRes.body.data.scorecard[0].resolvedPct).toBe(50);
    expect(scRes.body.data.scorecard[0].avgRating).toBe(5);

    const statsRes = await request(app).get('/api/public/stats');
    expect(statsRes.statusCode).toBe(200);
    expect(statsRes.body.data.totalComplaints).toBe(2);
    expect(statsRes.body.data.resolvedComplaints).toBe(1);
  });

  it('returns officer ward stats for officer (200) and blocks citizen (403)', async () => {
    const { officer, citizen } = await seedSampleData();

    const forbidden = await request(app)
      .get('/api/officer/stats')
      .set('Cookie', signCookie(citizen));
    expect(forbidden.statusCode).toBe(403);

    const res = await request(app)
      .get('/api/officer/stats')
      .set('Cookie', signCookie(officer));
    expect(res.statusCode).toBe(200);
    expect(res.body.data.openCount).toBe(1);
    expect(res.body.data.overdueCount).toBe(1);
    expect(res.body.data.resolvedThisWeek).toBe(1);
  });

  it('returns admin analytics for admin (200) and blocks citizen (403)', async () => {
    const { admin, citizen } = await seedSampleData();

    const forbidden = await request(app)
      .get('/api/admin/analytics')
      .set('Cookie', signCookie(citizen));
    expect(forbidden.statusCode).toBe(403);

    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Cookie', signCookie(admin));
    expect(res.statusCode).toBe(200);
    expect(res.body.data.total).toBe(2);
    expect(res.body.data.slaBreachPct).toBe(50);
    expect(res.body.data.byWard).toHaveLength(1);
    expect(res.body.data.trend30Days.length).toBeGreaterThanOrEqual(1);
  });

  it('serves public ticket tracking without PII and public heatmap for open issues', async () => {
    await seedSampleData();

    const trackRes = await request(app).get('/api/public/track/nf-2026-000301');
    expect(trackRes.statusCode).toBe(200);
    expect(trackRes.body.data.complaint.ticketId).toBe('NF-2026-000301');
    expect(trackRes.body.data.complaint.createdBy).toBeUndefined();

    const missingRes = await request(app).get('/api/public/track/NF-2026-999999');
    expect(missingRes.statusCode).toBe(404);

    const heatRes = await request(app).get('/api/public/heatmap');
    expect(heatRes.statusCode).toBe(200);
    expect(heatRes.body.data.points).toHaveLength(1);
    expect(heatRes.body.data.points[0].ticketId).toBe('NF-2026-000302');
  });

  it('answers ticket, ward, SLA, and civic idea queries via POST /api/public/bot', async () => {
    await seedSampleData();

    const ticketBot = await request(app)
      .post('/api/public/bot')
      .send({ message: 'Status of NF-2026-000301?', lang: 'en' });
    expect(ticketBot.statusCode).toBe(200);
    expect(ticketBot.body.data.reply).toContain('NF-2026-000301');
    expect(ticketBot.body.data.link).toBe('/track/NF-2026-000301');

    const wardBot = await request(app)
      .post('/api/public/bot')
      .send({ message: 'How is Jayanagar doing?', lang: 'en' });
    expect(wardBot.statusCode).toBe(200);
    expect(wardBot.body.data.reply).toContain('Jayanagar');

    const ideaBot = await request(app)
      .post('/api/public/bot')
      .send({ message: 'Give me civic ideas', lang: 'en' });
    expect(ideaBot.statusCode).toBe(200);
    expect(ideaBot.body.data.reply).toContain('Upvote');
  });
});
