const mongoose = require('mongoose');
const { STATUSES } = require('../utils/statusMachine');

const CATEGORIES = ['GARBAGE', 'STREETLIGHT', 'WATER_LEAK', 'POTHOLE', 'DRAINAGE', 'OTHER'];

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const historySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      enum: CATEGORIES,
      required: [true, 'Category is required'],
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      // GeoJSON order: [longitude, latitude]
      coordinates: {
        type: [Number],
        required: [true, 'Location coordinates [lng, lat] are required'],
      },
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    ward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ward',
      required: true,
    },
    images: [imageSchema],
    resolutionImages: [imageSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: STATUSES,
      default: 'SUBMITTED',
    },
    slaDeadline: {
      type: Date,
      default: null,
    },
    escalationLevel: {
      type: Number,
      min: 0,
      max: 2,
      default: 0,
    },
    isEscalated: {
      type: Boolean,
      default: false,
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    upvoteCount: {
      type: Number,
      default: 0,
    },
    priorityScore: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    resolutionNote: {
      type: String,
      default: '',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    history: [historySchema],
    resolvedAt: {
      type: Date,
      default: null,
    },
    closedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

complaintSchema.index({ location: '2dsphere' });
complaintSchema.index({ ward: 1, status: 1 });
complaintSchema.index({ createdBy: 1 });
complaintSchema.index({ priorityScore: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
module.exports.CATEGORIES = CATEGORIES;
