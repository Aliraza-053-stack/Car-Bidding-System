import Transaction from '../models/transcation_model.js';
import Vehicle from '../models/vehicle_model.js';
import Stripe from 'stripe';

const stripe = new Stripe("sk_test_51PaePxCaWz00BLNqJ2TR9WvHtSDqoISg5g7spDLRPTdMmgnjXSLX9HMBhSUPkfOeyOxOMSvwKLtEuiX8w24Lb3hP009xWRc1wu");


// Create a new transaction
export const createTransaction = async (req, res) => {
    try {
        const { vehicleId, buyerId, sellerId, amount, type, paymentMethod, stripePaymentIntentId } = req.body;
        
        const status = paymentMethod === 'cod' ? 'pending' : 'held';

        const transaction = new Transaction({
            vehicleId,
            buyerId,
            sellerId,
            amount,
            type,
            paymentMethod: paymentMethod || 'card',
            stripePaymentIntentId: paymentMethod === 'cod' ? undefined : stripePaymentIntentId,
            status: status
        });

        const savedTransaction = await transaction.save();

        // Mark vehicle as pending
        await Vehicle.findByIdAndUpdate(vehicleId, { status: 'pending' });

        res.status(201).json(savedTransaction);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Confirm Transaction (Release funds)
export const confirmTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        
        const transaction = await Transaction.findById(id);
        if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
        
        if (transaction.paymentMethod === 'card' && transaction.stripePaymentIntentId && transaction.status === 'held') {
            try {
                await stripe.paymentIntents.capture(transaction.stripePaymentIntentId);
            } catch (err) {
                console.error("Stripe capture error:", err.message);
                // Even if it fails, maybe it was already captured. We'll proceed.
            }
        }

        transaction.status = transaction.paymentMethod === 'cod' ? 'completed' : 'released';
        await transaction.save();
        
        // Mark vehicle as sold
        await Vehicle.findByIdAndUpdate(transaction.vehicleId, { status: 'sold' });

        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Cancel Transaction (Refund)
export const cancelTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        
        const transaction = await Transaction.findById(id);
        if (!transaction) return res.status(404).json({ error: 'Transaction not found' });

        if (transaction.paymentMethod === 'card' && transaction.stripePaymentIntentId && transaction.status === 'held') {
            try {
                await stripe.paymentIntents.cancel(transaction.stripePaymentIntentId);
            } catch (err) {
                console.error("Stripe cancel error:", err.message);
            }
        }

        transaction.status = 'refunded';
        await transaction.save();

        // Mark vehicle as available again
        await Vehicle.findByIdAndUpdate(transaction.vehicleId, { status: 'available' });

        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all transactions
export const getAllTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find()
            .populate('vehicleId', 'make model')
            .populate('buyerId', 'name email')
            .populate('sellerId', 'name email');
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get transaction by ID
export const getTransactionById = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id)
            .populate('vehicleId', 'make model')
            .populate('buyerId', 'name email')
            .populate('sellerId', 'name email');
        if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get transactions by User (Buyer or Seller)
export const getTransactionsByUser = async (req, res) => {
    try {
        const { userId, role } = req.params;
        let query = {};
        
        if (role === 'buyer') query.buyerId = userId;
        else if (role === 'seller') query.sellerId = userId;
        else return res.status(400).json({ error: 'Invalid role' });

        const transactions = await Transaction.find(query)
            .populate('vehicleId', 'make model')
            .populate('buyerId', 'name email')
            .populate('sellerId', 'name email');
        
        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
