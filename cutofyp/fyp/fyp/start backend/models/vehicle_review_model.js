import mongoose from 'mongoose';

const vehicleReviewSchema = new mongoose.Schema({
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true,
    },
    reviewerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// One review per user per vehicle
vehicleReviewSchema.index({ vehicleId: 1, reviewerId: 1 }, { unique: true });

const VehicleReview = mongoose.model('VehicleReview', vehicleReviewSchema);

export default VehicleReview;
