const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Ward = require('../src/models/Ward');
const User = require('../src/models/User');
const Complaint = require('../src/models/Complaint');
const { calculateSlaDeadline } = require('../src/utils/sla');

const BANGALORE_WARDS = require('./bangaloreWards');

const CITIZENS = [
  { name: 'Asha Rao', email: 'asha@nammafix.in', phone: '9876543210' },
  { name: 'Karthik Gowda', email: 'karthik@nammafix.in', phone: '9876543211' },
  { name: 'Meera Nair', email: 'meera@nammafix.in', phone: '9876543212' },
  { name: 'Rohan Kulkarni', email: 'rohan@nammafix.in', phone: '9876543213' },
  { name: 'Divya Shetty', email: 'divya@nammafix.in', phone: '9876543214' },
];

const SAMPLE_ISSUES = [
  { title: 'Deep pothole near main junction', category: 'POTHOLE' },
  { title: 'Overflowing garbage bin on 4th Cross', category: 'GARBAGE' },
  { title: 'Streetlight flickering and dark at night', category: 'STREETLIGHT' },
  { title: 'Drinking water pipe leakage on footpath', category: 'WATER_LEAK' },
  { title: 'Blocked stormwater drain causing waterlogging', category: 'DRAINAGE' },
  { title: 'Broken footpath slab near bus stop', category: 'OTHER' },
];

const SAMPLE_STATUSES = [
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
  'REOPENED',
];

async function seedDatabase() {
  await connectDB();

  console.log('[seed] Clearing existing Complaints, Users, and Wards...');
  await Complaint.deleteMany({});
  await User.deleteMany({});
  await Ward.deleteMany({});

  const passwordHash = await bcrypt.hash('Password@123', 12);

  // 1. Seed Admin
  const admin = await User.create({
    name: 'BBMP Chief Admin',
    email: 'admin@nammafix.in',
    phone: '9900000001',
    passwordHash,
    role: 'admin',
  });

  // 2. Seed all 198 BBMP wards + 1 Officer per Ward
  const wards = [];
  for (const w of BANGALORE_WARDS) {
    const ward = await Ward.create({
      name: w.name,
      number: w.number,
      zone: w.zone,
      centroid: { type: 'Point', coordinates: w.coordinates },
    });

    const slug = w.name.toLowerCase().replace(/\s+/g, '');
    const officer = await User.create({
      name: `${w.name} Ward Officer`,
      email: `officer.${slug}@nammafix.in`,
      phone: `99000${String(w.number).padStart(5, '0')}`,
      passwordHash,
      role: 'officer',
      ward: ward._id,
    });

    ward.officer = officer._id;
    await ward.save();
    wards.push(ward);
  }

  // 3. Seed 5 Citizens
  const citizens = [];
  for (const c of CITIZENS) {
    const citizen = await User.create({
      ...c,
      passwordHash,
      role: 'citizen',
    });
    citizens.push(citizen);
  }

  // 4. Seed 40 sample complaints across wards and statuses
  const complaintsToInsert = [];
  const year = new Date().getFullYear();

  for (let i = 0; i < 40; i++) {
    const ward = wards[i % wards.length];
    const citizen = citizens[i % citizens.length];
    const issue = SAMPLE_ISSUES[i % SAMPLE_ISSUES.length];
    const status = SAMPLE_STATUSES[i % SAMPLE_STATUSES.length];

    const createdAt = new Date(Date.now() - (i + 1) * 12 * 60 * 60 * 1000);
    // Make every 8th open complaint overdue for escalation demo
    const isOverdueDemo = i % 8 === 0 && ['ASSIGNED', 'IN_PROGRESS', 'REOPENED'].includes(status);
    const slaDeadline = isOverdueDemo
      ? new Date(Date.now() - 6 * 60 * 60 * 1000)
      : calculateSlaDeadline(issue.category, createdAt);

    const [baseLng, baseLat] = ward.centroid.coordinates;
    const jitterLng = baseLng + ((i % 5) - 2) * 0.002;
    const jitterLat = baseLat + ((i % 3) - 1) * 0.002;

    const history = [
      {
        status: 'SUBMITTED',
        note: 'Complaint submitted by citizen.',
        by: citizen._id,
        role: 'citizen',
        at: createdAt,
      },
      {
        status: 'ASSIGNED',
        note: `Auto-assigned to ${ward.name} Ward Officer.`,
        by: citizen._id,
        role: 'system',
        at: createdAt,
      },
    ];

    if (['IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'].includes(status)) {
      history.push({
        status: 'IN_PROGRESS',
        note: 'Field team dispatched for inspection.',
        by: ward.officer,
        role: 'officer',
        at: new Date(createdAt.getTime() + 2 * 60 * 60 * 1000),
      });
    }
    if (['RESOLVED', 'CLOSED', 'REOPENED'].includes(status)) {
      history.push({
        status: 'RESOLVED',
        note: 'Issue fixed and site cleaned.',
        by: ward.officer,
        role: 'officer',
        at: new Date(createdAt.getTime() + 8 * 60 * 60 * 1000),
      });
    }
    if (status === 'CLOSED') {
      history.push({
        status: 'CLOSED',
        note: 'Citizen confirmed resolution.',
        by: citizen._id,
        role: 'citizen',
        at: new Date(createdAt.getTime() + 12 * 60 * 60 * 1000),
      });
    }

    complaintsToInsert.push({
      ticketId: `NF-${year}-${String(i + 1).padStart(6, '0')}`,
      title: `${issue.title} (${ward.name})`,
      description: `Reported in ${ward.name}: ${issue.title.toLowerCase()}. Needs prompt civic attention.`,
      category: issue.category,
      location: { type: 'Point', coordinates: [jitterLng, jitterLat] },
      address: `Main Road, ${ward.name}, Bengaluru`,
      ward: ward._id,
      createdBy: citizen._id,
      assignedTo: ward.officer,
      status,
      slaDeadline,
      upvoteCount: i % 4,
      priorityScore: (i % 4) * 2,
      rating: status === 'CLOSED' ? ((i % 2) + 4) : null,
      resolutionNote: ['RESOLVED', 'CLOSED'].includes(status) ? 'Work completed.' : '',
      rejectionReason: status === 'REJECTED' ? 'Outside BBMP ward boundary.' : '',
      resolvedAt: ['RESOLVED', 'CLOSED'].includes(status)
        ? new Date(createdAt.getTime() + 8 * 60 * 60 * 1000)
        : null,
      closedAt: status === 'CLOSED' ? new Date(createdAt.getTime() + 12 * 60 * 60 * 1000) : null,
      history,
      createdAt,
      updatedAt: createdAt,
    });
  }

  await Complaint.insertMany(complaintsToInsert);

  console.log(
    `[seed] Seeded ${wards.length} wards, 1 admin (${admin.email}), ${wards.length} officers, ${citizens.length} citizens, and ${complaintsToInsert.length} complaints.`
  );
  console.log('[seed] Demo password for all accounts: Password@123');

  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
