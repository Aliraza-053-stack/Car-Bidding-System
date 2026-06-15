import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema({
    make: {
        type: String,
        required: [true, 'Make is required'],
        trim: true
    },
    model: {
        type: String,
        required: [true, 'Model is required'],
        trim: true
    },
    year: {
        type: Number,
        required: [true, 'Year is required'],
        min: [1900, 'Year must be after 1900'],
        max: [new Date().getFullYear() + 1, `Year can't be in the future`]
    },
    mileage: {
        type: Number,
        required: [true, 'Mileage is required'],
        min: [0, 'Mileage must be positive']
    },
    engineSize: {
        type: String, // e.g., "2.0L", "V8"
        required: false
    },
    transmission: {
        type: String,
        enum: ['Automatic', 'Manual', 'CVT', 'DCT'],
        required: true
    },
    condition: {
        type: String,
        enum: ['New', 'Used', 'Certified Pre-Owned'],
        required: true
    },
    images: [{
        type: String, // URLs to images
        required: false
    }],
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    price: { // Instant Buy Price
        type: Number,
        required: false
    },
    startingBid: {
        type: Number,
        required: false
    },
    currentBid: {
        type: Number,
        default: 0
    },
    auctionEndTime: {
        type: Date,
        required: false // If it's an auction
    },
    status: {
        type: String,
        enum: ['available', 'sold', 'pending'],
        default: 'available'
    },
    description: {
        type: String,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

vehicleSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;
