const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, SECRET_KEY } = require('../middleware/auth');

const router = express.Router();

const requesterRole = 'DRIVER_REQUESTER';

const toUserResponse = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    staffId: user.staff_id || '',
    department: user.department || '',
    phone: user.phone || '',
    address: user.address || '',
    emergencyContact: user.emergency_contact || '',
});

const requireRequester = (req, res, next) => {
    if (req.user && req.user.role === requesterRole) {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Driver / Requester role required.' });
    }
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Default to DRIVER_REQUESTER if an invalid or no role is provided
    const userRole = role === 'FLEET_ADMIN' ? 'FLEET_ADMIN' : requesterRole;

    try {
        // Hash the password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        const sql = `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`;
        
        db.run(sql, [name, email, passwordHash, userRole], function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ error: 'Email already exists' });
                }
                return res.status(500).json({ error: 'Database error while creating user' });
            }
            
            res.status(201).json({ 
                message: 'User registered successfully', 
                user: toUserResponse({
                    id: this.lastID,
                    name,
                    email,
                    role: userRole,
                })
            });
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const sql = `SELECT * FROM users WHERE email = ?`;
    
    db.get(sql, [email], async (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        try {
            // Compare the provided password with the hashed password in the DB
            const match = await bcrypt.compare(password, user.password_hash);
            
            if (!match) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            // Create a JWT token
            const payload = { id: user.id, role: user.role };
            const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '24h' });

            res.json({
                message: 'Login successful',
                token,
                user: toUserResponse(user)
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Internal server error' });
        }
    });
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, requireRequester, (req, res) => {
    const sql = `
        SELECT id, name, email, role, staff_id, department, phone, address, emergency_contact
        FROM users
        WHERE id = ?
    `;

    db.get(sql, [req.user.id], (err, user) => {
        if (err) {
            return res.status(500).json({ error: 'Database error while fetching profile' });
        }

        if (!user) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        res.json({ user: toUserResponse(user) });
    });
});

// PUT /api/auth/profile
const saveRequesterProfile = (req, res) => {
    const {
        name,
        staffId,
        department,
        phone,
        address,
        emergencyContact,
    } = req.body;

    if (!name || !name.trim()) {
        return res.status(400).json({ error: 'Full name is required' });
    }

    const sql = `
        UPDATE users
        SET name = ?,
            staff_id = ?,
            department = ?,
            phone = ?,
            address = ?,
            emergency_contact = ?,
            role = ?
        WHERE id = ?
    `;

    const values = [
        name.trim(),
        staffId ? staffId.trim() : null,
        department ? department.trim() : null,
        phone ? phone.trim() : null,
        address ? address.trim() : null,
        emergencyContact ? emergencyContact.trim() : null,
        requesterRole,
        req.user.id,
    ];

    db.run(sql, values, function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error while saving profile' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ error: 'Profile not found' });
        }

        const selectSql = `
            SELECT id, name, email, role, staff_id, department, phone, address, emergency_contact
            FROM users
            WHERE id = ?
        `;

        db.get(selectSql, [req.user.id], (selectErr, user) => {
            if (selectErr) {
                return res.status(500).json({ error: 'Profile saved, but could not be reloaded' });
            }

            res.json({
                message: 'Profile saved successfully',
                user: toUserResponse(user),
            });
        });
    });
};

router.post('/profile', authenticateToken, requireRequester, saveRequesterProfile);
router.put('/profile', authenticateToken, requireRequester, saveRequesterProfile);

module.exports = router;
