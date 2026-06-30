/* eslint-disable */
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to the SQLite database:', err.message);
    } else {
        console.log('Connected to the SQLite database successfully.');
    }
});

const profileColumns = [
    { name: 'staff_id', definition: 'TEXT' },
    { name: 'department', definition: 'TEXT' },
    { name: 'phone', definition: 'TEXT' },
    { name: 'address', definition: 'TEXT' },
    { name: 'emergency_contact', definition: 'TEXT' },
];

db.serialize(() => {
    db.all('PRAGMA table_info(users)', (err, columns) => {
        if (err) {
            console.error('Error reading users table info:', err.message);
            return;
        }

        const existingColumns = new Set(columns.map((column) => column.name));

        profileColumns.forEach((column) => {
            if (!existingColumns.has(column.name)) {
                db.run(`ALTER TABLE users ADD COLUMN ${column.name} ${column.definition}`, (alterErr) => {
                    if (alterErr) {
                        console.error(`Error adding users.${column.name}:`, alterErr.message);
                    }
                });
            }
        });
    });

    db.run(`
        CREATE TABLE IF NOT EXISTS maintenance_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_request_id INTEGER NOT NULL,
            vehicle_id INTEGER NOT NULL,
            reporter_id INTEGER NOT NULL,
            fault_description TEXT,
            reported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            resolved INTEGER DEFAULT 0,
            FOREIGN KEY (trip_request_id) REFERENCES trip_requests (id),
            FOREIGN KEY (vehicle_id) REFERENCES vehicles (id),
            FOREIGN KEY (reporter_id) REFERENCES users (id)
        )
    `, (createErr) => {
        if (createErr) {
            console.error('Error creating maintenance_logs table:', createErr.message);
        }
    });

    db.run(`
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            reporter_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            conclusion TEXT,
            status TEXT DEFAULT 'Open' CHECK(status IN ('Open', 'Under Review', 'Suspended', 'Meeting Requested', 'Closed')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (reporter_id) REFERENCES users (id)
        )
    `, (createErr) => {
        if (createErr) {
            console.error('Error creating reports table:', createErr.message);
        }
    });

    db.run(`
        CREATE TABLE IF NOT EXISTS report_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            report_id INTEGER NOT NULL,
            sender_id INTEGER NOT NULL,
            message TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (report_id) REFERENCES reports (id),
            FOREIGN KEY (sender_id) REFERENCES users (id)
        )
    `, (createErr) => {
        if (createErr) {
            console.error('Error creating report_messages table:', createErr.message);
        }
    });
});

module.exports = db;
