const router = require('express').Router();
const c = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('doctor'));

router.get('/patients', c.getPatients);
router.get('/patients/:id/checkins', c.getPatientCheckIns);
router.get('/flagged', c.getFlagged);

module.exports = router;
