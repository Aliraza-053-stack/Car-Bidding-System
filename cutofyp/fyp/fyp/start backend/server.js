// server.js
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { connectDB, downloadDatabase } from './config/db.js';
import userRoutes from './routes/user_route.js';
import stripePayment from './routes/stripe.js';
import userChats from './routes/chatRoutes.js';
import organizerRoutes from './routes/organizerRoutes.js';
import bidRoutes from './routes/bid_route.js';
import vehicleRoutes from './routes/vehicle_route.js';
import notificationRoutes from './routes/notification_route.js';
import reviewRoutes from './routes/review_route.js';
import vehicleReviewRoutes from './routes/vehicle_review_route.js';
import transactionRoutes from './routes/transcation_route.js';

import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for now, restrict in production
        methods: ["GET", "POST"]
    }
});

const PORT = 4000;

// Security Middleware
app.use(helmet());
app.use(cors()); // Allow requests from your frontend origin
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request Logging Middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500,
    message: { error: 'Too many requests, please try again later.' },
    skip: (req) => req.path.startsWith('/api/users/signup') || req.path.startsWith('/api/users/signin')
});
app.use(limiter);

// Connect to MongoDB
connectDB();

// Socket.io connection
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Join a room based on vehicle ID for real-time updates
    socket.on('joinVehicleRoom', (vehicleId) => {
        socket.join(vehicleId);
        console.log(`User ${socket.id} joined vehicle room: ${vehicleId}`);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// Make io available in routes
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.use('/api/users', userRoutes);
app.use('/api/payments/', stripePayment);
app.use('/api/chats', userChats);
app.use('/api/organizers', organizerRoutes);
app.use('/api/bids', bidRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/vehicle-reviews', vehicleReviewRoutes);
app.use('/api/transactions', transactionRoutes);

// Define a simple route
app.get('/', (req, res) => {
    res.send('Vehicle Bidding Platform API is running');
});

// Start the server
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
