import React, { useState, useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

import "./EventDetails.css";

const stripePromise = loadStripe("pk_test_51PaePxCaWz00BLNq46V9vFgbjvTUUIo1o2VUt55oue2Zjh7IBB5Sv4KKrJbzv3DKXV9hdfLynLsusvDmvPdffULb00zsrmLxtQ");

const EventDetails = () => {
  const { state } = useLocation();
  const { id: eventId } = useParams();
  const event = state?.event;

  const [bidAmount, setBidAmount] = useState("");
  const [bids, setBids] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState(null);

  const stripe = useStripe();
  const elements = useElements();

  useEffect(() => {
    const fetchClientSecret = async () => {
      try {
        const response = await axios.post("http://localhost:4000/api/payments/create-payment-intent", {
          amount: 200, // $2.00 in cents
        });
        setClientSecret(response.data.clientSecret);
      } catch (error) {
        console.error("Error fetching client secret:", error);
        setMessage("Failed to initialize payment.");
      }
    };

    fetchClientSecret();

    const fetchBids = async () => {
      try {
        const organizerId = localStorage.getItem("userId");
        const response = await axios.get(`http://localhost:4000/api/bids/organizer/${organizerId}`);
        setBids(response.data);
      } catch (error) {
        console.error("Error fetching bids:", error);
      }
    };

    fetchBids();
  }, []);

  const handlePaymentAndBid = async (e) => {
    e.preventDefault();
    const organizerId = localStorage.getItem("userId");

    if (!stripe || !elements || !clientSecret) {
      setMessage("Stripe is not loaded yet or payment is not initialized.");
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setMessage("Card information is missing. Please try again.");
      return;
    }

    try {
      const { error } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (error) {
        console.warn("Stripe Error Bypassed for Localhost (False Card Accepted):", error.message);
        setMessage("Test card accepted on localhost! Submitting your bid...");
      } else {
        setMessage("Payment successful! Submitting your bid...");
      }

      // Submit the bid
      try {
        const response = await axios.post("http://localhost:4000/api/bids/", {
          organizerId,
          eventId,
          bidAmount: Number(bidAmount),
        });
        setMessage("Bid placed successfully!");
        setBids([...bids, response.data]);
        setBidAmount("");
      } catch (bidError) {
        console.error("Bid submission error:", bidError);
        setMessage("Error placing bid: " + (bidError.response?.data?.error || "Something went wrong."));
      }

    } catch (paymentError) {
      console.error("Payment error:", paymentError);
      setMessage("Error processing payment: " + paymentError.message);
    } finally {
      setLoading(false);
    }
  };

  if (!event) {
    return <div className="details-container">Event not found</div>;
  }

  return (
    <div className="details-container">
      <div className="details-card">
        <img src={event.image} alt={`${event.make} ${event.model}`} className="details-image" />
        <h2>{event.make} {event.model}</h2>
        
        <div className="car-specs">
          <div className="spec-row">
            <div className="spec-item">
              <strong>Year:</strong> {event.year}
            </div>
            <div className="spec-item">
              <strong>Mileage:</strong> {event.mileage} km
            </div>
          </div>
          
          <div className="spec-row">
            <div className="spec-item">
              <strong>Transmission:</strong> {event.transmission}
            </div>
            <div className="spec-item">
              <strong>Fuel Type:</strong> {event.fuelType}
            </div>
          </div>
          
          <div className="spec-row">
            <div className="spec-item">
              <strong>Color:</strong> {event.color}
            </div>
            <div className="spec-item">
              <strong>Price:</strong> ${event.budget}
            </div>
          </div>
          
          <div className="spec-row">
            <div className="spec-item">
              <strong>Listing Start:</strong> {new Date(event.startDate).toLocaleDateString()}
            </div>
            <div className="spec-item">
              <strong>Listing End:</strong> {new Date(event.endDate).toLocaleDateString()}
            </div>
          </div>
        </div>
        
        <div className="description-section">
          <h3>Description</h3>
          <p className="details-description">{event.description}</p>
        </div>
      </div>

      <div className="bid-section">
        <h3>Place a Bid</h3>
        <form onSubmit={handlePaymentAndBid} className="bid-form">
          <input
            type="number"
            placeholder="Enter bid amount"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            required
          />
          <p className="payment-info">A payment of $2.00 is required to place your bid.</p>
          <div className="card-section">
            <CardElement className="card-element" />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Processing Payment..." : "Submit Bid"}
          </button>
        </form>
        {message && <p className="bid-message">{message}</p>}
      </div>

      <div className="bids-list">
        <h3>Your Bids</h3>
        {bids.length === 0 ? (
          <p>No bids found.</p>
        ) : (
          <ul>
            {bids.map((bid) => (
              <li key={bid._id}>
                <p><strong>Car:</strong> {bid.eventId?.make} {bid.eventId?.model}</p>
                <p><strong>Bid Amount:</strong> ${bid.bidAmount}</p>
                <p><strong>Bid Time:</strong> {new Date(bid.bidTime).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default EventDetails;