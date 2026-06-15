import Vehicle from '../models/vehicle_model.js';
import User from '../models/user_model.js';
import Transaction from '../models/transcation_model.js';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: 'dbfo54fd9', 
    api_key: '393341454417347', 
    api_secret: 'ljOGXV_jJul6GJCIqfq70FfTsEA', 
});

// Platform Statistics
export const getPlatformStats = async (req, res) => {
    try {
        const [totalVehicles, totalUsers, totalTransactions] = await Promise.all([
            Vehicle.countDocuments({ status: 'available' }),
            User.countDocuments(),
            Transaction.aggregate([{ $group: { _id: null, totalAmount: { $sum: "$amount" } } }])
        ]);

        res.status(200).json({
            liveAuctions: totalVehicles,
            totalUsers,
            totalVolume: totalTransactions[0]?.totalAmount || 0
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Create a new vehicle listing
export const createVehicle = async (req, res) => {
    try {
        const { 
            make, model, year, mileage, engineSize, transmission, 
            condition, price, startingBid, description, sellerId, auctionEndTime 
        } = req.body;
        
        let imageUrls = [];

        // Handle image upload via Cloudinary (assuming middleware handles the upload and puts urls in req.files)
        // Note: The previous implementation used req.file for single upload. We need to handle multiple.
        // For now, let's assume the frontend sends URLs or we adapt the previous single file logic to multiple.
        // If req.files is used by multer:
        if (req.files && req.files.length > 0) {
             const uploadPromises = req.files.map(file => {
                return new Promise((resolve, reject) => {
                    const uploadStream = cloudinary.uploader.upload_stream((error, result) => {
                        if (error) reject(error);
                        else resolve(result.secure_url);
                    });
                    uploadStream.end(file.buffer);
                });
            });
            imageUrls = await Promise.all(uploadPromises);
        }

        const newVehicle = new Vehicle({
            make, model, year, mileage, engineSize, transmission, condition,
            price, startingBid, description, sellerId, auctionEndTime,
            images: imageUrls
        });

        const savedVehicle = await newVehicle.save();
        res.status(201).json(savedVehicle);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get all vehicles with filtering and search
export const getAllVehicles = async (req, res) => {
    try {
        const { search, make, model, minPrice, maxPrice, minYear, maxYear, condition, transmission, sellerId } = req.query;
        const query = {};
        const andConditions = [];

        // If sellerId is provided, we might want to see all their vehicles, not just available ones
        if (sellerId) {
            query.sellerId = sellerId;
        } else {
            query.status = 'available';
        }

        const normalizedSearch = search?.trim();

        if (normalizedSearch) {
            const searchConditions = [
                { make: { $regex: normalizedSearch, $options: 'i' } },
                { model: { $regex: normalizedSearch, $options: 'i' } },
                { description: { $regex: normalizedSearch, $options: 'i' } },
                { transmission: { $regex: normalizedSearch, $options: 'i' } },
                { condition: { $regex: normalizedSearch, $options: 'i' } }
            ];

            if (!Number.isNaN(Number(normalizedSearch))) {
                searchConditions.push({ year: Number(normalizedSearch) });
            }

            andConditions.push({ $or: searchConditions });
        }

        if (make) andConditions.push({ make: { $regex: make.trim(), $options: 'i' } });
        if (model) andConditions.push({ model: { $regex: model.trim(), $options: 'i' } });
        if (condition) andConditions.push({ condition: { $regex: condition.trim(), $options: 'i' } });
        if (transmission) andConditions.push({ transmission: { $regex: transmission.trim(), $options: 'i' } });
        
        if (minPrice || maxPrice) {
            const numericMinPrice = minPrice ? Number(minPrice) : undefined;
            const numericMaxPrice = maxPrice ? Number(maxPrice) : undefined;
            const buildPriceCondition = (field) => {
                const condition = {};
                if (numericMinPrice !== undefined) condition.$gte = numericMinPrice;
                if (numericMaxPrice !== undefined) condition.$lte = numericMaxPrice;
                return { [field]: condition };
            };

            andConditions.push({
                $or: [
                    buildPriceCondition('price'),
                    buildPriceCondition('currentBid'),
                    buildPriceCondition('startingBid')
                ]
            });
        }

        if (minYear || maxYear) {
            const yearCondition = {};
            if (minYear) yearCondition.$gte = Number(minYear);
            if (maxYear) yearCondition.$lte = Number(maxYear);
            andConditions.push({ year: yearCondition });
        }

        if (andConditions.length > 0) {
            query.$and = andConditions;
        }

        const vehicles = await Vehicle.find(query).populate('sellerId', 'name email');
        res.status(200).json(vehicles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get a single vehicle by ID
export const getVehicleById = async (req, res) => {
    try {
        const vehicle = await Vehicle.findById(req.params.id).populate('sellerId', 'name email');
        if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
        res.status(200).json(vehicle);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update a vehicle
export const updateVehicle = async (req, res) => {
    try {
        const updatedVehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedVehicle) return res.status(404).json({ error: 'Vehicle not found' });
        res.status(200).json(updatedVehicle);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Delete a vehicle
export const deleteVehicle = async (req, res) => {
    try {
        const deletedVehicle = await Vehicle.findByIdAndDelete(req.params.id);
        if (!deletedVehicle) return res.status(404).json({ error: 'Vehicle not found' });
        res.status(200).json({ message: 'Vehicle deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
