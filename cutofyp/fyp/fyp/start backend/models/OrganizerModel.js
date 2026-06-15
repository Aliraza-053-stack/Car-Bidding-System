import mongoose from 'mongoose';

const organizerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    organizationName: {
        type: String,
        trim: true,
    },
    
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Pre-save middleware to update the `updatedAt` field
organizerSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

const Organizer = mongoose.model('Organizer', organizerSchema);

export default Organizer;
