const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Mock Cloudinary upload so tests don't require live credentials
jest.mock('../src/config/cloudinary', () => ({
  uploadImages: jest.fn(async (files) =>
    (files || []).map((_, idx) => ({
      url: `https://res.cloudinary.com/demo/image/upload/after-${idx}.jpg`,
      publicId: `nammafix/resolutions/after-${idx}`,
    }))
  ),
}));

const app = require('../src/app');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Ward = require('../src/models/Ward');
const Complaint = require('../src/models/Complaint');
const Comment = require('../src/models/Comment');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Comment.deleteMany({});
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

describe('Officer Workflow & Comments (/api/complaints)', () => {
  async function setupFixture() {
    const passwordHash = await bcrypt.hash('pass1234', 12);
    const ward1 = await Ward.create({
      name: 'Koramangala',
      number: 151,
      zone: 'South',
      centroid: { type: 'Point', coordinates: [77.6245, 12.9352] },
    });
    const ward2 = await Ward.create({
      name: 'Indiranagar',
      number: 80,
      zone: 'East',
      centroid: { type: 'Point', coordinates: [77.6408, 12.9784] },
    });

    const officer1 = await User.create({
      name: 'Officer One',
      email: 'off1@nammafix.in',
      passwordHash,
      role: 'officer',
      ward: ward1._id,
    });
    const officer2 = await User.create({
      name: 'Officer Two',
      email: 'off2@nammafix.in',
      passwordHash,
      role: 'officer',
      ward: ward2._id,
    });
    const citizen = await User.create({
      name: 'Asha Citizen',
      email: 'asha@nammafix.in',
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
      ticketId: 'NF-2026-000001',
      title: 'Broken streetlight near park',
      description: 'Streetlight has been completely dark for three nights.',
      category: 'STREETLIGHT',
      location: { type: 'Point', coordinates: [77.6245, 12.9352] },
      ward: ward1._id,
      createdBy: citizen._id,
      assignedTo: officer1._id,
      status: 'ASSIGNED',
      history: [{ status: 'ASSIGNED', note: 'Auto-assigned', by: citizen._id, role: 'system' }],
    });

    return { officer1, officer2, citizen, otherCitizen, complaint };
  }

  it('blocks officer from another ward from updating status (403)', async () => {
    const { officer2, complaint } = await setupFixture();

    const res = await request(app)
      .patch(`/api/complaints/${complaint._id}/status`)
      .set('Cookie', signCookie(officer2))
      .send({ status: 'IN_PROGRESS', note: 'Trying another ward' });

    expect(res.statusCode).toBe(403);
  });

  it('requires at least 1 after photo when resolving (400 without photo, 200 with photo)', async () => {
    const { officer1, complaint } = await setupFixture();
    const cookie = signCookie(officer1);

    // Move ASSIGNED -> IN_PROGRESS
    const startRes = await request(app)
      .patch(`/api/complaints/${complaint._id}/status`)
      .set('Cookie', cookie)
      .send({ status: 'IN_PROGRESS', note: 'Team dispatched' });
    expect(startRes.statusCode).toBe(200);
    expect(startRes.body.data.complaint.status).toBe('IN_PROGRESS');

    // Resolve without photo -> 400
    const noPhotoRes = await request(app)
      .post(`/api/complaints/${complaint._id}/resolve`)
      .set('Cookie', cookie)
      .field('note', 'Fixed the bulb');
    expect(noPhotoRes.statusCode).toBe(400);

    // Resolve with 1 photo -> 200
    const withPhotoRes = await request(app)
      .post(`/api/complaints/${complaint._id}/resolve`)
      .set('Cookie', cookie)
      .field('note', 'Replaced LED bulb and tested')
      .attach('images', Buffer.from('fake-image-bytes'), {
        filename: 'after.jpg',
        contentType: 'image/jpeg',
      });

    expect(withPhotoRes.statusCode).toBe(200);
    expect(withPhotoRes.body.data.complaint.status).toBe('RESOLVED');
    expect(withPhotoRes.body.data.complaint.resolutionImages).toHaveLength(1);
    expect(withPhotoRes.body.data.complaint.resolvedAt).toBeTruthy();
  });

  it('requires a reason when rejecting a complaint', async () => {
    const { officer1, complaint } = await setupFixture();
    const cookie = signCookie(officer1);

    const noReasonRes = await request(app)
      .patch(`/api/complaints/${complaint._id}/status`)
      .set('Cookie', cookie)
      .send({ status: 'REJECTED', note: '' });
    expect(noReasonRes.statusCode).toBe(400);

    const okRes = await request(app)
      .patch(`/api/complaints/${complaint._id}/status`)
      .set('Cookie', cookie)
      .send({ status: 'REJECTED', note: 'Outside BBMP limits' });
    expect(okRes.statusCode).toBe(200);
    expect(okRes.body.data.complaint.status).toBe('REJECTED');
    expect(okRes.body.data.complaint.rejectionReason).toBe('Outside BBMP limits');
  });

  it('allows participants to comment and blocks unrelated citizens (403)', async () => {
    const { officer1, citizen, otherCitizen, complaint } = await setupFixture();

    const officerComment = await request(app)
      .post(`/api/complaints/${complaint._id}/comments`)
      .set('Cookie', signCookie(officer1))
      .send({ text: 'Electrician scheduled for today.' });
    expect(officerComment.statusCode).toBe(201);

    const citizenList = await request(app)
      .get(`/api/complaints/${complaint._id}/comments`)
      .set('Cookie', signCookie(citizen));
    expect(citizenList.statusCode).toBe(200);
    expect(citizenList.body.data.comments).toHaveLength(1);

    const blockedRes = await request(app)
      .post(`/api/complaints/${complaint._id}/comments`)
      .set('Cookie', signCookie(otherCitizen))
      .send({ text: 'Unauthorized comment' });
    expect(blockedRes.statusCode).toBe(403);
  });
});
