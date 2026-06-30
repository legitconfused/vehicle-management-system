/* eslint-disable */
const express = require('express');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { getPendingTripRequests, updateTripRequestStatus } = require('../controllers/adminTripRequests');

const router = express.Router();

router.get('/trip-requests', authenticateToken, requireAdmin, getPendingTripRequests);
router.put('/trip-requests/:id/status', authenticateToken, requireAdmin, updateTripRequestStatus);

module.exports = router;
