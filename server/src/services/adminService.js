const bcrypt = require('bcryptjs');
const Ward = require('../models/Ward');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { sanitizeUser } = require('./authService');

const SALT_ROUNDS = 12;

async function listWards() {
  return Ward.find().populate('officer', 'name email phone isActive').sort({ number: 1 });
}

async function createWard({ name, number, zone, lng, lat }) {
  const existing = await Ward.findOne({ number });
  if (existing) {
    throw new ApiError(409, `Ward number ${number} already exists.`);
  }

  return Ward.create({
    name,
    number,
    zone,
    centroid: {
      type: 'Point',
      coordinates: [Number(lng), Number(lat)],
    },
  });
}

async function updateWard(wardId, { name, number, zone, lng, lat, officerId }) {
  const ward = await Ward.findById(wardId);
  if (!ward) {
    throw new ApiError(404, 'Ward not found.');
  }

  if (number !== undefined && Number(number) !== ward.number) {
    const duplicate = await Ward.findOne({ number: Number(number), _id: { $ne: wardId } });
    if (duplicate) {
      throw new ApiError(409, `Ward number ${number} already exists.`);
    }
    ward.number = Number(number);
  }

  if (name !== undefined) ward.name = name;
  if (zone !== undefined) ward.zone = zone;
  if (lng !== undefined && lat !== undefined) {
    ward.centroid = { type: 'Point', coordinates: [Number(lng), Number(lat)] };
  }

  if (officerId !== undefined) {
    if (officerId === null || officerId === '') {
      ward.officer = null;
    } else {
      const officer = await User.findOne({ _id: officerId, role: 'officer' });
      if (!officer) {
        throw new ApiError(404, 'Officer not found.');
      }
      ward.officer = officer._id;
      officer.ward = ward._id;
      await officer.save();
    }
  }

  await ward.save();
  return Ward.findById(ward._id).populate('officer', 'name email phone isActive');
}

async function listOfficers() {
  return User.find({ role: 'officer' })
    .populate('ward', 'name number zone')
    .sort({ createdAt: -1 });
}

async function createOfficer({ name, email, phone, password, wardId }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const ward = await Ward.findById(wardId);
  if (!ward) {
    throw new ApiError(404, 'Assigned ward not found.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const officer = await User.create({
    name,
    email,
    phone: phone || '',
    passwordHash,
    role: 'officer',
    ward: ward._id,
  });

  // Link the ward to this officer
  ward.officer = officer._id;
  await ward.save();

  return {
    ...sanitizeUser(officer),
    ward: { _id: ward._id, name: ward.name, number: ward.number, zone: ward.zone },
  };
}

async function setUserStatus(userId, isActive, currentAdminId) {
  if (String(userId) === String(currentAdminId) && !isActive) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.isActive = Boolean(isActive);
  await user.save();

  return sanitizeUser(user);
}

module.exports = {
  listWards,
  createWard,
  updateWard,
  listOfficers,
  createOfficer,
  setUserStatus,
};
