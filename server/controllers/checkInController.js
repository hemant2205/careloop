const CheckIn = require('../models/CheckIn');
const needsAttention = require('../utils/needsAttention');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/checkins  (patient)
exports.createCheckIn = asyncHandler(async (req, res) => {
  const { painLevel, temperature, medicationTaken, symptoms, notes, date } = req.body;
  const checkIn = await CheckIn.create({
    patient: req.user._id,
    painLevel,
    temperature,
    medicationTaken,
    symptoms,
    notes,
    date,
    flagged: needsAttention({ painLevel, temperature }),
  });
  res.status(201).json(checkIn);
});

// GET /api/checkins  (patient: own history, newest first)
exports.getMyCheckIns = asyncHandler(async (req, res) => {
  const filter = { patient: req.user._id };
  if (req.query.flagged === 'true') filter.flagged = true;
  const checkIns = await CheckIn.find(filter).sort({ date: -1 });
  res.json(checkIns);
});

// Helper: find a check-in that belongs to the logged-in patient
const findOwned = async (req, res) => {
  const checkIn = await CheckIn.findOne({ _id: req.params.id, patient: req.user._id });
  if (!checkIn) {
    res.status(404);
    throw new Error('Check-in not found');
  }
  return checkIn;
};

// PUT /api/checkins/:id
exports.updateCheckIn = asyncHandler(async (req, res) => {
  const checkIn = await findOwned(req, res);
  const fields = ['painLevel', 'temperature', 'medicationTaken', 'symptoms', 'notes', 'date'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) checkIn[f] = req.body[f];
  });
  checkIn.flagged = needsAttention(checkIn); // recompute after edits
  await checkIn.save();
  res.json(checkIn);
});

// DELETE /api/checkins/:id
exports.deleteCheckIn = asyncHandler(async (req, res) => {
  const checkIn = await findOwned(req, res);
  await checkIn.deleteOne();
  res.json({ message: 'Check-in deleted' });
});
