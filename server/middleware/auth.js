import jwt from 'jsonwebtoken';

// In a real application, you should store this in an environment variable (.env)
const SECRET_KEY = process.env.JWT_SECRET || 'your_super_secret_key_change_me_later';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    // Format expected: "Bearer TOKEN"
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access token required' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token' });
        
        req.user = user;
        next();
    });
};

const requireAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'FLEET_ADMIN') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
};

const requireRequester = (req, res, next) => {
    if (req.user && req.user.role === 'DRIVER_REQUESTER') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied. Driver / Requester role required.' });
    }
};

module.exports = { authenticateToken, requireAdmin, requireRequester, SECRET_KEY };
