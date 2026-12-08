import mongoose from 'mongoose';

const hubSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'name is required'], trim: true },
    city: { type: String, required: [true, 'city is required'], trim: true },
    pincode: {
      type: String,
      required: [true, 'pincode is required'],
      match: [/^\d{6}$/, 'pincode must be six digits'],
    },
    isOperational: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'Hub',
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true, versionKey: false },
  }
);

hubSchema.virtual('id').get(function id() {
  return this._id.toString();
});

const Hub = mongoose.model('Hub', hubSchema);

export default Hub;
