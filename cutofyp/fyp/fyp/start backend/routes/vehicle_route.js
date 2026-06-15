import express from 'express';
import multer from 'multer';
import { createVehicle, getAllVehicles, getVehicleById, updateVehicle, deleteVehicle, getPlatformStats } from '../controllers/vehicleController.js';
import { verifyToken } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Routes
router.get('/stats', getPlatformStats);
router.post('/', verifyToken, authorizeRoles('seller'), upload.array('images', 5), createVehicle);
router.get('/', getAllVehicles);
router.get('/:id', getVehicleById);
router.put('/:id', verifyToken, authorizeRoles('seller', 'admin'), updateVehicle);
router.delete('/:id', verifyToken, authorizeRoles('seller', 'admin'), deleteVehicle);
router.post('/:id/extend-auction', verifyToken, authorizeRoles('seller'), async (req, res) => {
    try {
        const { extraDays } = req.body;
        if (!extraDays || extraDays < 1 || extraDays > 30) {
            return res.status(400).json({ error: 'extraDays must be between 1 and 30' });
        }
        const vehicle = await (await import('../models/vehicle_model.js')).default.findById(req.params.id);
        if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
        if (vehicle.sellerId.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Only the seller can extend this auction' });
        }
        // Extend from now if already ended, or from current end time if still active
        const base = vehicle.auctionEndTime && new Date(vehicle.auctionEndTime) > new Date()
            ? new Date(vehicle.auctionEndTime)
            : new Date();
        base.setDate(base.getDate() + Number(extraDays));
        vehicle.auctionEndTime = base;
        await vehicle.save();
        res.status(200).json({ message: 'Auction extended successfully', auctionEndTime: vehicle.auctionEndTime });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default router;
