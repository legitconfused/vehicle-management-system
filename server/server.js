import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import tripRequestRoutes from './routes/tripRequests.js';
import reportRoutes from './routes/reports.js';
import adminTripRequestRoutes from './routes/adminTripRequests.js';

// Initialize database connection
import './db.js';

const app = express();
const PORT = 5000;

// Set up CORS to accept requests from frontend
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/trip-requests', tripRequestRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminTripRequestRoutes);

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
