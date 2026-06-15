import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['buyer', 'seller', 'admin'], 
        required: true, 
        default: 'buyer'
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    contactDetails: {
        phone: String,
        address: String,
        city: String,
        country: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    profilePicture: {
        type: String,
        default: ''
    }
});

const User = mongoose.model('User', userSchema);

export default User;
