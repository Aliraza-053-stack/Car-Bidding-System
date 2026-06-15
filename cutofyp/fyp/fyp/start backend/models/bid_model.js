// models/bid_model.js
import mongoose from 'mongoose';

const bidSchema = new mongoose.Schema({
    bidderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true,
    },
    bidAmount: {
        type: Number,
        required: true,
    },
    bidTime: {
        type: Date,
        default: Date.now,
    },
});

// Index for efficient querying of highest bid
bidSchema.index({ vehicleId: 1, bidAmount: -1 });

const Bid = mongoose.model('Bid', bidSchema);

export default Bid;
