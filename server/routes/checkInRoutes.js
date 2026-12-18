const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/checkInController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const rules = (required) => {
  const opt = (chain, msg) => (required ? chain.exists().withMessage(msg) : chain.optional());
  return [
    opt(body('painLevel'), 'Pain level is required').isInt({ min: 1, max: 10 }).withMessage('Pain level must be 1-10'),
    opt(body('temperature'), 'Temperature is required').isFloat({ min: 34, max: 43 }).withMessage('Temperature must be 34-43 C'),
    opt(body('medicationTaken'), 'Medication field is required').isBoolean().withMessage('Medication must be true or false'),
    body('symptoms').optional().isArray().withMessage('Symptoms must be a list'),
    body('notes').optional().isLength({ max: 500 }).withMessage('Notes max 500 characters'),
  ];
};

router.use(protect, authorize('patient'));

router.route('/').get(c.getMyCheckIns).post(rules(true), validate, c.createCheckIn);
router.route('/:id').put(rules(false), validate, c.updateCheckIn).delete(c.deleteCheckIn);

module.exports = router;
