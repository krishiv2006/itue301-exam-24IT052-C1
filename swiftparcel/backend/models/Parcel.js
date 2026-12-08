import mongoose from 'mongoose';

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: true,
    },
    destinationCity: {
      type: String,
      required: [true, 'destinationCity is required'],
      trim: true,
    },
    weightKg: {
      type: Number,
      required: true,
      min: [0.1, 'weightKg must be at least 0.1'],
      max: [30, 'weightKg must be at most 30'],
    },
    serviceType: {
      type: String,
      enum: ['standard', 'express'],
      required: true,
    },
    charge: { type: Number, required: true, min: [0, 'charge must be at least 0'] },
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  {
    timestamps: true,
    collection: 'Parcel',
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true, versionKey: false },
  }
);

parcelSchema.index({ customerId: 1, createdAt: -1 });

parcelSchema.virtual('id').get(function id() {
  return this._id.toString();
});

const Parcel = mongoose.model('Parcel', parcelSchema);

export default Parcel;
