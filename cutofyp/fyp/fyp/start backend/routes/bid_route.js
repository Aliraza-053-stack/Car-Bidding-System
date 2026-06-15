import express from 'express';
import { placeBid, getBidsByVehicle, getBidsByUser, acceptBid, acceptHighestBid } from '../controllers/bidController.js';
import { verifyToken } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';

const router = express.Router();

router.post('/', verifyToken, authorizeRoles('buyer'), placeBid);
router.post('/accept/:id', verifyToken, authorizeRoles('seller'), acceptBid);
router.post('/accept-highest/:vehicleId', verifyToken, authorizeRoles('seller'), acceptHighestBid);
router.get('/vehicle/:vehicleId', getBidsByVehicle);
router.get('/user/:userId', getBidsByUser);

export default router;
