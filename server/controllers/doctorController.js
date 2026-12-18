const User = require('../models/User');
const CheckIn = require('../models/CheckIn');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/doctor/patients?search=name
exports.getPatients = asyncHandler(async (req, res) => {
  const filter = { role: 'patient' };
  if (req.query.search) filter.name = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const patients = await User.find(filter).select('name email createdAt').sort({ name: 1 });
  res.json(patients);
});

// GET /api/doctor/patients/:id/checkins
exports.getPatientCheckIns = asyncHandler(async (req, res) => {
  const patient = await User.findOne({ _id: req.params.id, role: 'patient' }).select('name email');
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }
  const checkIns = await CheckIn.find({ patient: patient._id }).sort({ date: -1 });
  res.json({ patient, checkIns });
});

// GET /api/doctor/flagged  (latest flagged check-ins across all patients)
exports.getFlagged = asyncHandler(async (req, res) => {
  const flagged = await CheckIn.find({ flagged: true })
    .populate('patient', 'name email')
    .sort({ date: -1 })
    .limit(50);
  res.json(flagged);
});
