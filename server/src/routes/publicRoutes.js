const express = require('express');
const publicController = require('../controllers/publicController');

const router = express.Router();

router.get('/scorecard', publicController.getScorecard);
router.get('/stats', publicController.getStats);
router.get('/track/:ticketId', publicController.trackTicket);
router.get('/heatmap', publicController.getHeatmap);
router.post('/bot', publicController.askBot);

module.exports = router;
