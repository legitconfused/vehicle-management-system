/* eslint-disable */
const db = require('../db');
const { sendTripStatusEmail } = require('../utils/email');

const getPendingTripRequests = (req, res) => {
    const statusFilter = String(req.query.status || 'Pending');
    const validStatuses = ['Pending', 'Approved', 'Rejected', 'Completed'];

    if (!validStatuses.includes(statusFilter)) {
        return res.status(400).json({ error: 'Invalid status filter' });
    }

    const sql = `
        SELECT tr.id, u.name AS requester_name, tr.destination, tr.purpose, tr.status, tr.start_time
        FROM trip_requests tr
        INNER JOIN users u ON tr.requester_id = u.id
        WHERE tr.status = ?
        ORDER BY tr.start_time ASC, tr.id DESC
    `;

    db.all(sql, [statusFilter], (err, requests) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching trip requests' });
        }

        res.json({ requests: requests.map((request) => ({
            id: request.id,
            requesterName: request.requester_name,
            destination: request.destination,
            purpose: request.purpose,
            status: request.status,
            date: request.start_time,
        })) });
    });
};

const updateTripRequestStatus = (req, res) => {
    const tripId = Number(req.params.id);
    const { status, vehicleId } = req.body;
    const validStatuses = ['Approved', 'Rejected'];

    if (!Number.isInteger(tripId) || tripId <= 0) {
        return res.status(400).json({ error: 'Invalid trip identifier' });
    }

    if (typeof status !== 'string' || !validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status update' });
    }

    const selectSql = `
        SELECT tr.id, tr.requester_id, tr.destination, tr.purpose, tr.start_time, u.name AS requester_name, u.email
        FROM trip_requests tr
        INNER JOIN users u ON tr.requester_id = u.id
        WHERE tr.id = ?
    `;

    db.get(selectSql, [tripId], (selectErr, trip) => {
        if (selectErr) {
            return res.status(500).json({ error: 'Database error while locating trip request' });
        }

        if (!trip) {
            return res.status(404).json({ error: 'Trip request not found' });
        }

        const updateFields = ['status = ?'];
        const updateValues = [status];

        if (status === 'Approved' && Number.isInteger(vehicleId) && vehicleId > 0) {
            updateFields.push('vehicle_id = ?');
            updateValues.push(vehicleId);
        }

        updateValues.push(tripId);

        const updateSql = `
            UPDATE trip_requests
            SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `;

        db.run(updateSql, updateValues, function (updateErr) {
            if (updateErr) {
                return res.status(500).json({ error: 'Database error while updating trip status' });
            }

            sendTripStatusEmail({
                to: trip.email,
                name: trip.requester_name,
                status,
                destination: trip.destination,
                purpose: trip.purpose,
                startTime: trip.start_time,
            }).catch((emailErr) => {
                console.error('Failed to send trip status email:', emailErr);
            });

            res.json({ message: `Trip request ${status.toLowerCase()} successfully` });
        });
    });
};

module.exports = { getPendingTripRequests, updateTripRequestStatus };
