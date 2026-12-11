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

  // Add 3 Koramangala (#151) showcase tickets for Officer Urgent SLA Digest, Community Priority & Before/After slider
  const koramangala = wards.find((w) => w.number === 151);
  if (koramangala) {
    const kNow = new Date();
    const [kLng, kLat] = koramangala.centroid.coordinates;
    const beforeSvg =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360"><rect width="600" height="360" fill="#2c241e"/><circle cx="300" cy="190" r="85" fill="#14110e" stroke="#e8481f" stroke-width="6"/><text x="300" y="60" fill="#f4efe6" font-family="monospace" font-size="22" text-anchor="middle">BEFORE: KORAMANGALA 80FT RD</text></svg>'
      );
    const afterSvg =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360"><rect width="600" height="360" fill="#0f3d38"/><rect x="80" y="140" width="440" height="110" rx="8" fill="#1b5e55" stroke="#34d399" stroke-width="4"/><text x="300" y="60" fill="#f4efe6" font-family="monospace" font-size="22" text-anchor="middle">AFTER: REPAIRED &amp; VERIFIED</text></svg>'
      );

    complaintsToInsert.push(
      {
        ticketId: `NF-${year}-000041`,
        title: 'Urgent deep pothole near Sony World Signal (Koramangala)',
        description: 'Large crater on 80 Feet Road causing severe two-wheeler congestion.',
        category: 'POTHOLE',
        location: { type: 'Point', coordinates: [kLng, kLat] },
        address: '80 Feet Road, Koramangala 4th Block, Bengaluru',
        ward: koramangala._id,
        createdBy: citizens[0]._id,
        assignedTo: koramangala.officer,
        status: 'ASSIGNED',
        slaDeadline: new Date(kNow.getTime() + 2 * 60 * 60 * 1000),
        upvoteCount: 6,
        priorityScore: 12,
        history: [
          { status: 'SUBMITTED', note: 'Complaint submitted by citizen.', by: citizens[0]._id, role: 'citizen', at: kNow },
          { status: 'ASSIGNED', note: 'Auto-assigned to Koramangala Ward Officer.', by: citizens[0]._id, role: 'system', at: kNow },
        ],
        createdAt: kNow,
        updatedAt: kNow,
      },
      {
        ticketId: `NF-${year}-000042`,
        title: 'Overflowing waste point near Forum Mall (Koramangala)',
        description: 'Morning waste collection missed; garbage spilling onto service road.',
        category: 'GARBAGE',
        location: { type: 'Point', coordinates: [kLng + 0.002, kLat + 0.001] },
        address: 'Hosur Road, Koramangala, Bengaluru',
        ward: koramangala._id,
        createdBy: citizens[1]._id,
        assignedTo: koramangala.officer,
        status: 'IN_PROGRESS',
        slaDeadline: new Date(kNow.getTime() + 18 * 60 * 60 * 1000),
        upvoteCount: 3,
        priorityScore: 6,
        history: [
          { status: 'SUBMITTED', note: 'Complaint submitted by citizen.', by: citizens[1]._id, role: 'citizen', at: kNow },
          { status: 'ASSIGNED', note: 'Auto-assigned to Koramangala Ward Officer.', by: citizens[1]._id, role: 'system', at: kNow },
          { status: 'IN_PROGRESS', note: 'Compactor vehicle dispatched.', by: koramangala.officer, role: 'officer', at: kNow },
        ],
        createdAt: kNow,
        updatedAt: kNow,
      },
      {
        ticketId: `NF-${year}-000043`,
        title: 'Dark streetlight stretch fixed near BDA Complex (Koramangala)',
        description: 'Three consecutive LED poles were out along 3rd Block park lane.',
        category: 'STREETLIGHT',
        location: { type: 'Point', coordinates: [kLng - 0.002, kLat - 0.001] },
        address: '3rd Block, Koramangala, Bengaluru',
        ward: koramangala._id,
        createdBy: citizens[0]._id,
        assignedTo: koramangala.officer,
        status: 'RESOLVED',
        slaDeadline: new Date(kNow.getTime() + 24 * 60 * 60 * 1000),
        upvoteCount: 5,
        priorityScore: 10,
        images: [{ url: beforeSvg, publicId: 'demo-before-43' }],
        resolutionImages: [{ url: afterSvg, publicId: 'demo-after-43' }],
        resolutionNote: 'Replaced faulty LED driver & verified illumination on-site.',
        resolvedAt: kNow,
        history: [
          { status: 'SUBMITTED', note: 'Complaint submitted by citizen.', by: citizens[0]._id, role: 'citizen', at: kNow },
          { status: 'ASSIGNED', note: 'Auto-assigned to Koramangala Ward Officer.', by: citizens[0]._id, role: 'system', at: kNow },
          { status: 'IN_PROGRESS', note: 'Electrical team inspecting feeder.', by: koramangala.officer, role: 'officer', at: kNow },
          { status: 'RESOLVED', note: 'Replaced faulty LED driver & verified illumination on-site.', by: koramangala.officer, role: 'officer', at: kNow },
        ],
        createdAt: kNow,
        updatedAt: kNow,
      }
    );
  }

  await Complaint.insertMany(complaintsToInsert);
  await mongoose.connection.db
    .collection('counters')
    .updateOne(
      { _id: `complaint_${year}` },
      { $set: { seq: complaintsToInsert.length } },
      { upsert: true }
    );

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
