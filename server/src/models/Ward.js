const mongoose = require('mongoose');

const wardSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ward name is required'],
      trim: true,
    },
    number: {
      type: Number,
      required: [true, 'Ward number is required'],
      unique: true,
    },
    zone: {
      type: String,
      required: [true, 'Zone is required'],
      trim: true,
    },
    centroid: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      // GeoJSON order: [longitude, latitude]
      coordinates: {
        type: [Number],
        required: [true, 'Centroid coordinates [lng, lat] are required'],
        validate: {
          validator: (coords) => Array.isArray(coords) && coords.length === 2,
          message: 'Centroid coordinates must be [longitude, latitude]',
        },
      },
    },
    officer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

wardSchema.index({ centroid: '2dsphere' });

module.exports = mongoose.model('Ward', wardSchema);
