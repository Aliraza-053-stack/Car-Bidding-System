import Bid from '../models/bid_model.js';
import Vehicle from '../models/vehicle_model.js';
import Transaction from '../models/transcation_model.js';
import Notification from '../models/notification_model.js';

// Place a new bid
export const placeBid = async (req, res) => {
    try {
        const { vehicleId, bidderId, bidAmount } = req.body;

        // Check if vehicle exists
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }

        // Validate bid amount
        if (bidAmount <= vehicle.currentBid) {
            return res.status(400).json({ error: 'Bid amount must be higher than current bid' });
        }
        
        if (vehicle.startingBid && bidAmount < vehicle.startingBid) {
            return res.status(400).json({ error: 'Bid amount must be at least the starting bid' });
        }

        if (vehicle.price && bidAmount >= vehicle.price) {
            return res.status(400).json({ error: `Bid amount must be less than the instant buy price ($${vehicle.price})` });
        }

        const newBid = new Bid({
            vehicleId,
            bidderId,
            bidAmount
        });

        const savedBid = await newBid.save();

        // Update vehicle current bid
        vehicle.currentBid = bidAmount;
        await vehicle.save();

        // Emit socket event for real-time update
        if (req.io) {
            req.io.to(vehicleId).emit('newBid', {
                bidAmount,
                bidderId, 
                vehicleId
            });
        }

        res.status(201).json(savedBid);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get all bids for a vehicle
export const getBidsByVehicle = async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const bids = await Bid.find({ vehicleId })
            .sort({ bidAmount: -1 })
            .populate('bidderId', 'name email'); // Populate bidder info
        res.status(200).json(bids);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get bids by user (buyer)
export const getBidsByUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const bids = await Bid.find({ bidderId: userId })
            .sort({ bidTime: -1 })
            .populate('vehicleId');
        res.status(200).json(bids);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Accept a bid (Seller only)
export const acceptBid = async (req, res) => {
    try {
        const { id } = req.params; // Bid ID
        const userId = req.user.id;

        const bid = await Bid.findById(id).populate('vehicleId');
        if (!bid) return res.status(404).json({ error: 'Bid not found' });

        const vehicle = bid.vehicleId;
        if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

        // Ensure user is the seller
        if (vehicle.sellerId.toString() !== userId) {
            return res.status(403).json({ error: 'Only the seller can accept bids for this vehicle' });
        }

        if (vehicle.status !== 'available') {
            return res.status(400).json({ error: 'Vehicle is no longer available' });
        }

        // Create transaction
        const transaction = new Transaction({
            vehicleId: vehicle._id,
            buyerId: bid.bidderId,
            sellerId: vehicle.sellerId,
            amount: bid.bidAmount,
            type: 'auction_win',
            paymentMethod: 'cod', // Default to COD for auction wins pending payment
            status: 'pending'
        });

        await transaction.save();

        // Update vehicle status
        vehicle.status = 'sold';
        await vehicle.save();

        // Create notification for buyer
        const notification = new Notification({
            userId: bid.bidderId,
            message: `Congratulations! Your bid of $${bid.bidAmount.toLocaleString()} for ${vehicle.year} ${vehicle.make} ${vehicle.model} has been accepted.`,
            type: 'bid_accepted'
        });
        await notification.save();

        res.status(200).json({ message: 'Bid accepted successfully', transaction });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// Accept the highest bid for a vehicle (Seller only)
export const acceptHighestBid = async (req, res) => {
    try {
        const { vehicleId } = req.params;
        const userId = req.user.id;

        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });

        // Ensure user is the seller
        if (vehicle.sellerId.toString() !== userId) {
            return res.status(403).json({ error: 'Only the seller can accept bids for this vehicle' });
        }

        if (vehicle.status !== 'available') {
            return res.status(400).json({ error: 'Vehicle is no longer available' });
        }

        // Find the highest bid
        const highestBid = await Bid.findOne({ vehicleId })
            .sort({ bidAmount: -1 })
            .populate('bidderId');

        if (!highestBid) {
            return res.status(400).json({ error: 'No bids found for this vehicle' });
        }

        // Create transaction
        const transaction = new Transaction({
            vehicleId: vehicle._id,
            buyerId: highestBid.bidderId._id,
            sellerId: vehicle.sellerId,
            amount: highestBid.bidAmount,
            type: 'auction_win',
            paymentMethod: 'cod', // Default to COD
            status: 'pending'
        });

        await transaction.save();

        // Update vehicle status
        vehicle.status = 'sold';
        await vehicle.save();

        // Create notification for buyer
        const notification = new Notification({
            userId: highestBid.bidderId._id,
            message: `Congratulations! Your bid of $${highestBid.bidAmount.toLocaleString()} for ${vehicle.year} ${vehicle.make} ${vehicle.model} has been accepted.`,
            type: 'bid_accepted'
        });
        await notification.save();

        res.status(200).json({ message: 'Highest bid accepted successfully', transaction });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
