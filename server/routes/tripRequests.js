/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable */
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const {
    requireRequester,
    getTripRequests,
    getTripHistory,
    getApprovedDispatchTrips,
    createTripRequest,
    completeTripRequest,
} = require('../controllers/tripRequests');

const router = express.Router();

router.get('/', authenticateToken, requireRequester, getTripRequests);
router.get('/history', authenticateToken, requireRequester, getTripHistory);
router.get('/dispatch', authenticateToken, requireRequester, getApprovedDispatchTrips);
router.post('/', authenticateToken, requireRequester, createTripRequest);
router.post('/:id/complete', authenticateToken, requireRequester, completeTripRequest);

module.exports = router;
