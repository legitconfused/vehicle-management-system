/* eslint-disable */
const express = require('express');
const { authenticateToken, requireAdmin, requireRequester } = require('../middleware/auth');
const {
    createReport,
    getUserReports,
    getAdminReports,
    getReportDetails,
    postReportMessage,
    updateReportStatus,
} = require('../controllers/reports');

const router = express.Router();

router.post('/', authenticateToken, requireRequester, createReport);
router.get('/', authenticateToken, requireRequester, getUserReports);
router.get('/admin', authenticateToken, requireAdmin, getAdminReports);
router.get('/:id', authenticateToken, getReportDetails);
router.post('/:id/messages', authenticateToken, postReportMessage);
router.put('/:id/status', authenticateToken, requireAdmin, updateReportStatus);

module.exports = router;
