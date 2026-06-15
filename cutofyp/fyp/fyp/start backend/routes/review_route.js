import express from 'express';
import Review from '../models/review_model.js'; // Adjust the path if needed

const router = express.Router();

// POST: Create a new review
router.post('/', async (req, res) => {
    try {
        const review = new Review(req.body);
        const savedReview = await review.save();
        res.status(201).json(savedReview);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET: Get all reviews
router.get('/', async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('eventId', 'title')
            .populate('reviewerId', 'name email')
            .populate('revieweeId', 'name email');
        res.status(200).json(reviews);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET: Get a review by ID
router.get('/:id', async (req, res) => {
    try {
        const review = await Review.findById(req.params.id)
            .populate('eventId', 'title')
            .populate('reviewerId', 'name email')
            .populate('revieweeId', 'name email');
        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }
        res.status(200).json(review);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
