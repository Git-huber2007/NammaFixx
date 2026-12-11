const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { CATEGORIES } = require('../models/Complaint');
const { STATUSES } = require('../utils/statusMachine');
const complaintController = require('../controllers/complaintController');

const router = express.Router();

router.use(protect);

const createComplaintRules = [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5–100 characters.'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be 10–1000 characters.'),
  body('category').isIn(CATEGORIES).withMessage('Invalid complaint category.'),
  body('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required.'),
  body('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required.'),
  body('address').optional().trim().isLength({ max: 250 }),
];

const idParamRule = [param('id').isMongoId().withMessage('Invalid complaint ID.')];

const statusUpdateRules = [
  ...idParamRule,
  body('status').isIn(STATUSES).withMessage('Invalid status value.'),
  body('note').optional().trim().isLength({ max: 500 }),
];

const assignRules = [
  ...idParamRule,
  body('officerId').isMongoId().withMessage('Valid officerId is required.'),
];

const commentRules = [
  ...idParamRule,
  body('text')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Comment must be 1–500 characters.'),
];

const nearbyRules = [
  query('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid lat is required.'),
  query('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid lng is required.'),
  query('category').isIn(CATEGORIES).withMessage('Valid category is required.'),
];

const closeRules = [
  ...idParamRule,
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5.'),
];

const reopenRules = [
  ...idParamRule,
  body('reason').trim().isLength({ min: 3, max: 500 }).withMessage('Reopen reason is required.'),
];

router.post(
  '/',
  authorize('citizen'),
  upload.array('images', 3),
  createComplaintRules,
  validate,
  complaintController.createComplaint
);

router.get('/', complaintController.getComplaints);
router.get(
  '/nearby',
  authorize('citizen'),
  nearbyRules,
  validate,
  complaintController.getNearbyDuplicates
);
router.get('/:id', idParamRule, validate, complaintController.getComplaintById);

router.patch(
  '/:id/status',
  authorize('officer', 'admin'),
  statusUpdateRules,
  validate,
  complaintController.updateStatus
);

router.post(
  '/:id/resolve',
  authorize('officer', 'admin'),
  upload.array('images', 3),
  idParamRule,
  validate,
  complaintController.resolveComplaint
);

router.patch(
  '/:id/assign',
  authorize('admin'),
  assignRules,
  validate,
  complaintController.assignComplaint
);

router.get('/:id/comments', idParamRule, validate, complaintController.getComments);
router.post('/:id/comments', commentRules, validate, complaintController.addComment);

router.post(
  '/:id/close',
  authorize('citizen'),
  closeRules,
  validate,
  complaintController.closeComplaint
);

router.post(
  '/:id/reopen',
  authorize('citizen'),
  reopenRules,
  validate,
  complaintController.reopenComplaint
);

router.post(
  '/:id/upvote',
  authorize('citizen'),
  idParamRule,
  validate,
  complaintController.toggleUpvote
);

module.exports = router;
