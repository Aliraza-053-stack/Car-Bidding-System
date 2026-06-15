import express from "express";
import Stripe from "stripe";

const router = express.Router();
// Ideally, use environment variables for keys
const stripe = new Stripe("sk_test_51PaePxCaWz00BLNqJ2TR9WvHtSDqoISg5g7spDLRPTdMmgnjXSLX9HMBhSUPkfOeyOxOMSvwKLtEuiX8w24Lb3hP009xWRc1wu");

// Create Payment Intent (Escrow: capture_method = manual)
router.post("/create-payment-intent", async (req, res) => {
  try {
    const { amount } = req.body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects amount in cents
      currency: "usd",
      payment_method_types: ["card"],
      capture_method: 'manual', // Hold funds
    });

    res.status(200).json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Capture Payment (Release funds to platform/seller)
router.post("/capture-payment", async (req, res) => {
    try {
        const { paymentIntentId } = req.body;
        const paymentIntent = await stripe.paymentIntents.capture(paymentIntentId);
        res.status(200).json(paymentIntent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Cancel Payment (Release hold back to buyer)
router.post("/cancel-payment", async (req, res) => {
    try {
        const { paymentIntentId } = req.body;
        const paymentIntent = await stripe.paymentIntents.cancel(paymentIntentId);
        res.status(200).json(paymentIntent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
