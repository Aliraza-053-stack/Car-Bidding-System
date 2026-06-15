import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Event from '../models/event_model.js'; // Adjust the path as needed

const router = express.Router();

// Cloudinary Configuration
cloudinary.config({
    cloud_name: 'dbfo54fd9', // Replace with your Cloudinary cloud name
    api_key: '393341454417347', // Replace with your Cloudinary API key
    api_secret: 'ljOGXV_jJul6GJCIqfq70FfTsEA', // Replace with your Cloudinary API secret
});

// Multer Configuration (In-Memory Storage)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// POST: Create a new event with image upload
router.post('/', upload.single('image'), async (req, res) => {
    try {
        const { make,model,year,mileage,transmission,fuelType,color, description, createrId, budget, startDate, endDate } = req.body;
        let imagePath = null;

        // Upload image to Cloudinary if provided
        if (req.file) {
            const uploadResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream((error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                });
                uploadStream.end(req.file.buffer);
            });
            imagePath = uploadResult.secure_url; // Cloudinary image URL
        }

        // Create a new event
        const event = new Event({
make,
model,
year,
mileage,
transmission,
fuelType,
color,
 description,
  createrId,
   budget,
    startDate,
     endDate,
            image: imagePath,
        });

        const savedEvent = await event.save();
        res.status(201).json(savedEvent);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET: Get all events
router.get('/', async (req, res) => {
    try {
        const events = await Event.find().populate('createrId', 'name email');
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET: Get events by createrId
router.get('/creator/:createrId', async (req, res) => {
    try {
        const { createrId } = req.params;
        const events = await Event.find({ createrId }).populate('createrId', 'name email');
        if (!events.length) {
            return res.status(404).json({ error: 'No events found for this creator' });
        }
        res.status(200).json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET: Get an event by ID
router.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).populate('createrId', 'name email');
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.status(200).json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE: Delete all events
router.delete('/delete-all', async (req, res) => {
    try {
        const result = await Event.deleteMany({});
        res.status(200).json({ message: 'All events deleted successfully', deletedCount: result.deletedCount });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
