const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    painLevel: { type: Number, required: true, min: 1, max: 10 },
    temperature: { type: Number, required: true, min: 34, max: 43 }, // degrees Celsius
    medicationTaken: { type: Boolean, required: true },
    symptoms: { type: [String], default: [] },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    flagged: { type: Boolean, default: false },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CheckIn', checkInSchema);
