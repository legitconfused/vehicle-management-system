/* eslint-disable */
const db = require('../db');

const requesterRole = 'DRIVER_REQUESTER';

const toTripRequestResponse = (request) => ({
    id: request.id,
    requesterId: request.requester_id,
    vehicleId: request.vehicle_id,
    destination: request.destination,
    purpose: request.purpose,
    status: request.status,
    date: request.start_time,
});

const toDispatchTripResponse = (trip) => ({
    id: trip.id,
    destination: trip.destination,
    purpose: trip.purpose,
    status: trip.status,
    date: trip.start_time,
    vehicle: {
        id: trip.vehicle_id,
        licensePlate: trip.license_plate,
        makeModel: trip.make_model,
        currentMileage: trip.current_mileage,
    },
});

const requireRequester = (req, res, next) => {
    if (req.user && req.user.role === requesterRole) {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Driver / Requester role required.' });
    }
};

const getTripRequests = (req, res) => {
    const sql = `
        SELECT id, requester_id, vehicle_id, destination, purpose, status, start_time
        FROM trip_requests
        WHERE requester_id = ?
        ORDER BY id DESC
    `;

    db.all(sql, [req.user.id], (err, requests) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching trip requests' });
        }

        res.json({ requests: requests.map(toTripRequestResponse) });
    });
};

const getTripHistory = (req, res) => {
    const sql = `
        SELECT id, destination, purpose, status, start_time
        FROM trip_requests
        WHERE requester_id = ?
        ORDER BY start_time DESC, id DESC
    `;

    db.all(sql, [req.user.id], (err, history) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching trip history' });
        }

        res.json({ history: history.map((record) => ({
            id: record.id,
            destination: record.destination,
            purpose: record.purpose,
            status: record.status,
            date: record.start_time,
        })) });
    });
};

const getApprovedDispatchTrips = (req, res) => {
    const sql = `
        SELECT
            trip_requests.id,
            trip_requests.destination,
            trip_requests.purpose,
            trip_requests.status,
            trip_requests.start_time,
            vehicles.id AS vehicle_id,
            vehicles.license_plate,
            vehicles.make_model,
            vehicles.current_mileage
        FROM trip_requests
        INNER JOIN vehicles ON trip_requests.vehicle_id = vehicles.id
        WHERE trip_requests.requester_id = ?
          AND trip_requests.status = 'Approved'
        ORDER BY trip_requests.start_time ASC, trip_requests.id DESC
    `;

    db.all(sql, [req.user.id], (err, trips) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching dispatch trips' });
        }

        res.json({ trips: trips.map(toDispatchTripResponse) });
    });
};

const completeTripRequest = (req, res) => {
    const tripId = Number(req.params.id);
    const { finalMileage, faultDescription } = req.body;

    if (!Number.isInteger(tripId) || tripId <= 0) {
        return res.status(400).json({ error: 'Invalid trip identifier' });
    }

    if (!Number.isInteger(finalMileage) || finalMileage <= 0) {
        return res.status(400).json({ error: 'Final mileage must be a positive number' });
    }

    if (faultDescription != null && typeof faultDescription !== 'string') {
        return res.status(400).json({ error: 'Fault description must be text' });
    }

    const normalizedFault = typeof faultDescription === 'string' ? faultDescription.trim() : '';

    const selectSql = `
        SELECT id, requester_id, vehicle_id, status
        FROM trip_requests
        WHERE id = ? AND requester_id = ?
    `;

    db.get(selectSql, [tripId, req.user.id], (err, trip) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while verifying trip' });
        }

        if (!trip) {
            return res.status(404).json({ error: 'Trip request not found' });
        }

        if (trip.status !== 'Approved') {
            return res.status(400).json({ error: 'Only approved trips can be completed' });
        }

        const rollback = (message, status = 500) => {
            db.run('ROLLBACK', () => {
                res.status(status).json({ error: message });
            });
        };

        db.serialize(() => {
            db.run('BEGIN TRANSACTION', (beginErr) => {
                if (beginErr) {
                    return res.status(500).json({ error: 'Could not start database transaction' });
                }

                const updateTripSql = `
                    UPDATE trip_requests
                    SET status = 'Completed'
                    WHERE id = ? AND requester_id = ?
                `;

                db.run(updateTripSql, [tripId, req.user.id], function (updateErr) {
                    if (updateErr || this.changes === 0) {
                        return rollback('Unable to mark trip as completed');
                    }

                    const updateVehicleMileage = () => {
                        const vehicleSql = `
                            UPDATE vehicles
                            SET current_mileage = ?
                            WHERE id = ? AND (current_mileage IS NULL OR current_mileage <= ?)
                        `;

                        db.run(vehicleSql, [finalMileage, trip.vehicle_id, finalMileage], (vehicleErr) => {
                            if (vehicleErr) {
                                return rollback('Error updating vehicle mileage');
                            }

                            db.run('COMMIT', (commitErr) => {
                                if (commitErr) {
                                    return rollback('Could not commit transaction');
                                }

                                res.json({ message: 'Trip completed successfully' });
                            });
                        });
                    };

                    if (!normalizedFault) {
                        return updateVehicleMileage();
                    }

                    const insertFaultSql = `
                        INSERT INTO maintenance_logs (trip_request_id, vehicle_id, reporter_id, fault_description)
                        VALUES (?, ?, ?, ?)
                    `;

                    db.run(insertFaultSql, [tripId, trip.vehicle_id, req.user.id, normalizedFault], (faultErr) => {
                        if (faultErr) {
                            return rollback('Could not log vehicle fault');
                        }

                        updateVehicleMileage();
                    });
                });
            });
        });
    });
};

const createTripRequest = (req, res) => {
    const { destination, date, purpose } = req.body;

    if (
        typeof destination !== 'string' ||
        typeof date !== 'string' ||
        typeof purpose !== 'string' ||
        !destination.trim() ||
        !date.trim() ||
        !purpose.trim()
    ) {
        return res.status(400).json({ error: 'Destination, date, and purpose are required' });
    }

    const tripDate = date.trim();
    const parsedDate = new Date(tripDate);

    if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ error: 'Trip date must be valid' });
    }

    const sql = `
        INSERT INTO trip_requests (requester_id, destination, purpose, start_time, end_time)
        VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
        req.user.id,
        destination.trim(),
        purpose.trim(),
        tripDate,
        tripDate,
    ];

    db.run(sql, values, function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error while creating trip request' });
        }

        const selectSql = `
            SELECT id, requester_id, vehicle_id, destination, purpose, status, start_time
            FROM trip_requests
            WHERE id = ?
        `;

        db.get(selectSql, [this.lastID], (selectErr, request) => {
            if (selectErr) {
                return res.status(500).json({ error: 'Trip request created, but could not be reloaded' });
            }

            res.status(201).json({
                message: 'Trip request submitted successfully',
                request: toTripRequestResponse(request),
            });
        });
    });
};

module.exports = {
    requireRequester,
    getTripRequests,
    getTripHistory,
    getApprovedDispatchTrips,
    createTripRequest,
    completeTripRequest,
};
