const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to the SQLite database:', err.message);
        return;
    }
    console.log('Connected to the SQLite database successfully.');
});

db.serialize(() => {
    // Create users table
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'DRIVER_REQUESTER' CHECK(role IN ('FLEET_ADMIN', 'DRIVER_REQUESTER')),
            staff_id TEXT,
            department TEXT,
            phone TEXT,
            address TEXT,
            emergency_contact TEXT
        )
    `, (err) => {
        if (err) console.error("Error creating users table:", err.message);
        else console.log("Users table created or already exists.");
    });

    // Create vehicles table
    db.run(`
        CREATE TABLE IF NOT EXISTS vehicles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            make_model TEXT NOT NULL,
            license_plate TEXT UNIQUE NOT NULL,
            status TEXT DEFAULT 'Available' CHECK(status IN ('Available', 'In-Use', 'Maintenance')),
            current_mileage INTEGER DEFAULT 0
        )
    `, (err) => {
        if (err) console.error("Error creating vehicles table:", err.message);
        else console.log("Vehicles table created or already exists.");
    });

    // Create trip_requests table
    db.run(`
        CREATE TABLE IF NOT EXISTS trip_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            requester_id INTEGER NOT NULL,
            vehicle_id INTEGER,
            destination TEXT NOT NULL,
            purpose TEXT NOT NULL,
            status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Approved', 'Completed', 'Rejected')),
            start_time DATETIME NOT NULL,
            end_time DATETIME NOT NULL,
            FOREIGN KEY (requester_id) REFERENCES users (id),
            FOREIGN KEY (vehicle_id) REFERENCES vehicles (id)
        )
    `, (err) => {
        if (err) console.error("Error creating trip_requests table:", err.message);
        else console.log("Trip_requests table created or already exists.");
    });
});

db.close((err) => {
    if (err) {
        console.error("Error closing the database:", err.message);
    } else {
        console.log('Database connection closed.');
    }
});
