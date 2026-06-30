/* eslint-disable */
const db = require('../db');

const requireAdminAction = (req, res, next) => {
    if (req.user && req.user.role === 'FLEET_ADMIN') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
};

const toReportResponse = (report) => ({
    id: report.id,
    title: report.title,
    description: report.description,
    conclusion: report.conclusion,
    status: report.status,
    createdAt: report.created_at,
    updatedAt: report.updated_at,
    reporterId: report.reporter_id,
    reporterName: report.reporter_name,
});

const toReportMessageResponse = (message) => ({
    id: message.id,
    reportId: message.report_id,
    senderId: message.sender_id,
    message: message.message,
    createdAt: message.created_at,
});

const createReport = (req, res) => {
    const { title, description, conclusion } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ error: 'Report title is required' });
    }

    if (typeof description !== 'string' || !description.trim()) {
        return res.status(400).json({ error: 'Report description is required' });
    }

    const insertSql = `
        INSERT INTO reports (reporter_id, title, description, conclusion)
        VALUES (?, ?, ?, ?)
    `;

    db.run(insertSql, [req.user.id, title.trim(), description.trim(), conclusion ? conclusion.trim() : null], function (err) {
        if (err) {
            return res.status(500).json({ error: 'Database error while creating report' });
        }

        const selectSql = `
            SELECT id, title, description, conclusion, status, created_at, updated_at, reporter_id
            FROM reports
            WHERE id = ?
        `;

        db.get(selectSql, [this.lastID], (getErr, report) => {
            if (getErr || !report) {
                return res.status(500).json({ error: 'Report created but could not be reloaded' });
            }

            res.status(201).json({ report: toReportResponse(report) });
        });
    });
};

const getUserReports = (req, res) => {
    const sql = `
        SELECT r.id, r.title, r.description, r.conclusion, r.status, r.created_at, r.updated_at
        FROM reports r
        WHERE r.reporter_id = ?
        ORDER BY r.updated_at DESC, r.created_at DESC
    `;

    db.all(sql, [req.user.id], (err, reports) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching reports' });
        }

        res.json({ reports: reports.map(toReportResponse) });
    });
};

const getAdminReports = (req, res) => {
    const sql = `
        SELECT r.id, r.title, r.description, r.conclusion, r.status, r.created_at, r.updated_at, r.reporter_id,
               u.name AS reporter_name
        FROM reports r
        LEFT JOIN users u ON r.reporter_id = u.id
        ORDER BY r.status ASC, r.updated_at DESC, r.created_at DESC
    `;

    db.all(sql, [], (err, reports) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching admin reports' });
        }

        res.json({ reports: reports.map(toReportResponse) });
    });
};

const getReportDetails = (req, res) => {
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
        return res.status(400).json({ error: 'Invalid report identifier' });
    }

    const detailSql = `
        SELECT r.id, r.title, r.description, r.conclusion, r.status, r.created_at, r.updated_at, r.reporter_id,
               u.name AS reporter_name
        FROM reports r
        LEFT JOIN users u ON r.reporter_id = u.id
        WHERE r.id = ?
    `;

    db.get(detailSql, [reportId], (err, report) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching report details' });
        }

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        if (req.user.role !== 'FLEET_ADMIN' && report.reporter_id !== req.user.id) {
            return res.status(403).json({ error: 'Access denied to this report' });
        }

        const messagesSql = `
            SELECT id, report_id, sender_id, message, created_at
            FROM report_messages
            WHERE report_id = ?
            ORDER BY created_at ASC, id ASC
        `;

        db.all(messagesSql, [reportId], (msgErr, messages) => {
            if (msgErr) {
                return res.status(500).json({ error: 'Database error while fetching report messages' });
            }

            res.json({
                report: toReportResponse(report),
                messages: messages.map(toReportMessageResponse),
            });
        });
    });
};

const postReportMessage = (req, res) => {
    const reportId = Number(req.params.id);
    const { message } = req.body;

    if (!Number.isInteger(reportId) || reportId <= 0) {
        return res.status(400).json({ error: 'Invalid report identifier' });
    }

    if (typeof message !== 'string' || !message.trim()) {
        return res.status(400).json({ error: 'Message text is required' });
    }

    const reportSql = `SELECT reporter_id FROM reports WHERE id = ?`;
    db.get(reportSql, [reportId], (err, report) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while verifying report' });
        }

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        if (req.user.role !== 'FLEET_ADMIN' && report.reporter_id !== req.user.id) {
            return res.status(403).json({ error: 'Access denied to post messages for this report' });
        }

        const insertSql = `
            INSERT INTO report_messages (report_id, sender_id, message)
            VALUES (?, ?, ?)
        `;

        db.run(insertSql, [reportId, req.user.id, message.trim()], function (insertErr) {
            if (insertErr) {
                return res.status(500).json({ error: 'Database error while posting message' });
            }

            const lastMessageId = this.lastID;
            const selectSql = `
                SELECT id, report_id, sender_id, message, created_at
                FROM report_messages
                WHERE id = ?
            `;

            db.get(selectSql, [lastMessageId], (msgErr, createdMessage) => {
                if (msgErr || !createdMessage) {
                    return res.status(500).json({ error: 'Message posted but could not be retrieved' });
                }

                res.status(201).json({ message: toReportMessageResponse(createdMessage) });
            });
        });
    });
};

const updateReportStatus = (req, res) => {
    const reportId = Number(req.params.id);
    const { status } = req.body;

    if (!Number.isInteger(reportId) || reportId <= 0) {
        return res.status(400).json({ error: 'Invalid report identifier' });
    }

    const validStatuses = ['Suspended', 'Meeting Requested', 'Under Review', 'Closed'];
    if (typeof status !== 'string' || !validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid report status' });
    }

    const sql = `
        UPDATE reports
        SET status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `;

    db.run(sql, [status, reportId], function (err) {
        if (err) {
            return res.status(500).json({ error: 'Database error while updating report status' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json({ message: 'Report status updated successfully', status });
    });
};

module.exports = {
    requireAdminAction,
    createReport,
    getUserReports,
    getAdminReports,
    getReportDetails,
    postReportMessage,
    updateReportStatus,
};
