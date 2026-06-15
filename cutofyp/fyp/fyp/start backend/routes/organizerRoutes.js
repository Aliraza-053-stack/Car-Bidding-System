import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organizer from '../models/OrganizerModel.js'; // Adjust the path as needed

const router = express.Router();
const JWT_SECRET = '123456'; // Replace with a secure secret key

// POST: Sign Up
router.post('/signup', async (req, res) => {
    const { name, email, password, phone, organizationName } = req.body;

    try {
        // Check if the organizer already exists
        const existingOrganizer = await Organizer.findOne({ email });
        if (existingOrganizer) {
            return res.status(400).json({ error: 'Organizer already exists' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new organizer
        const newOrganizer = new Organizer({
            name,
            email,
            password: hashedPassword,
            phone,
            organizationName,
        });

        const savedOrganizer = await newOrganizer.save();

        // Generate a JWT token
        const token = jwt.sign({ id: savedOrganizer._id }, JWT_SECRET, { expiresIn: '1h' });

        res.status(201).json({
            message: 'Organizer signed up successfully!',
            token,
            organizer: {
                id: savedOrganizer._id,
                name: savedOrganizer.name,
                email: savedOrganizer.email,
            },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST: Sign In
router.post('/signin', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Find organizer by email
        const organizer = await Organizer.findOne({ email });
        if (!organizer) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Check if the password matches
        const isMatch = await bcrypt.compare(password, organizer.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Generate a JWT token
        const token = jwt.sign({ id: organizer._id }, JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({
            message: 'Organizer signed in successfully!',
            token,
            organizer: {
                id: organizer._id,
                name: organizer.name,
                email: organizer.email,
            },
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
