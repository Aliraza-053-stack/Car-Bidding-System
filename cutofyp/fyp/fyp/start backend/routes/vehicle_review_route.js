import express from 'express';
import VehicleReview from '../models/vehicle_review_model.js';
import { verifyToken } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';

const router = express.Router();

// GET: All reviews for a specific vehicle
router.get('/vehicle/:vehicleId', async (req, res) => {
    try {
        const reviews = await VehicleReview.find({ vehicleId: req.params.vehicleId })
            .populate('reviewerId', 'name')
            .sort({ createdAt: -1 });
        res.status(200).json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST: Create a review for a vehicle
router.post('/', verifyToken, authorizeRoles('buyer'), async (req, res) => {
    try {
        const { vehicleId, rating, comment } = req.body;
        const reviewerId = req.user.id || req.user._id;

        // Prevent duplicate reviews
        const existing = await VehicleReview.findOne({ vehicleId, reviewerId });
        if (existing) {
            return res.status(400).json({ error: 'You have already reviewed this vehicle.' });
        }

        const review = new VehicleReview({ vehicleId, reviewerId, rating, comment });
        const saved = await review.save();
        const populated = await saved.populate('reviewerId', 'name');
        res.status(201).json(populated);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE: Delete own review
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const review = await VehicleReview.findById(req.params.id);
        if (!review) return res.status(404).json({ error: 'Review not found' });

        const reviewerId = req.user.id || req.user._id;
        if (review.reviewerId.toString() !== reviewerId.toString()) {
            return res.status(403).json({ error: 'You can only delete your own review' });
        }

        await review.deleteOne();
        res.status(200).json({ message: 'Review deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
