// models/transcation_model.js
import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    vehicleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vehicle',
        required: true,
    },
    buyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    type: {
        type: String,
        enum: ['instant_buy', 'auction_win'],
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'held', 'released', 'refunded', 'completed', 'failed'],
        default: 'pending',
    },
    paymentMethod: {
        type: String,
        enum: ['card', 'cod'],
        required: true,
        default: 'card'
    },
    stripePaymentIntentId: {
        type: String,
        required: false // Required for Stripe integration
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
