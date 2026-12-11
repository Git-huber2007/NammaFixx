const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const officerController = require('../controllers/officerController');

const router = express.Router();

router.use(protect, authorize('officer'));
router.get('/stats', officerController.getStats);

module.exports = router;
