import express from 'express';
import Notification from '../models/notification_model.js'; // Adjust the path if needed

const router = express.Router();

// POST: Create a new notification
router.post('/', async (req, res) => {
    try {
        const notification = new Notification(req.body);
        const savedNotification = await notification.save();
        res.status(201).json(savedNotification);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET: Get all notifications
router.get('/', async (req, res) => {
    try {
        const notifications = await Notification.find().populate('userId', 'name email');
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET: Get a notification by ID
router.get('/:id', async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id).populate('userId', 'name email');
        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }
        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
