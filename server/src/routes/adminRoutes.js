const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

const router = express.Router();

// Every route in this file requires an authenticated Admin
router.use(protect, authorize('admin'));

const createWardRules = [
  body('name').trim().notEmpty().withMessage('Ward name is required.'),
  body('number').isInt({ min: 1 }).withMessage('Ward number must be a positive integer.'),
  body('zone').trim().notEmpty().withMessage('Zone is required.'),
  body('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required.'),
  body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required.'),
];

const updateWardRules = [
  param('id').isMongoId().withMessage('Invalid ward ID.'),
  body('number').optional().isInt({ min: 1 }).withMessage('Ward number must be a positive integer.'),
  body('lng').optional().isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude.'),
  body('lat').optional().isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude.'),
];

const createOfficerRules = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('wardId').isMongoId().withMessage('Valid wardId is required.'),
];

const userStatusRules = [
  param('id').isMongoId().withMessage('Invalid user ID.'),
  body('isActive').isBoolean().withMessage('isActive must be a boolean.'),
];

router.get('/wards', adminController.getWards);
router.post('/wards', createWardRules, validate, adminController.createWard);
router.patch('/wards/:id', updateWardRules, validate, adminController.updateWard);

router.get('/officers', adminController.getOfficers);
router.post('/officers', createOfficerRules, validate, adminController.createOfficer);

router.patch('/users/:id/status', userStatusRules, validate, adminController.updateUserStatus);
router.get('/analytics', adminController.getAnalytics);
router.post('/run-escalation', adminController.runEscalation);

module.exports = router;
