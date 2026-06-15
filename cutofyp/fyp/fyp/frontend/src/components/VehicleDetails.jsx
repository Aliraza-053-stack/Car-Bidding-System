import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Shield, CheckCircle, AlertCircle, ChevronRight, Gauge, Zap, Calendar, DollarSign, X, MessageSquare, TrendingUp, CreditCard, Truck, Star, RefreshCw, TimerOff, AlertTriangle } from "lucide-react";
import { useNotification } from "../context/NotificationContext";
import VehicleCard from "./VehicleCard";
import { useStripe, useElements, CardElement } from "@stripe/react-stripe-js";

const socket = io("http://localhost:4000");

const VehicleDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addNotification } = useNotification();
    const [vehicle, setVehicle] = useState(null);
    const [similarVehicles, setSimilarVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [bidAmount, setBidAmount] = useState("");
    const [currentBid, setCurrentBid] = useState(0);
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [buyLoading, setBuyLoading] = useState(false);
    const [user, setUser] = useState(null);
    const [activeImage, setActiveImage] = useState(0);
    const [bids, setBids] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [reviews, setReviews] = useState([]);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [reviewHover, setReviewHover] = useState(0);
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [auctionEnded, setAuctionEnded] = useState(false);
    const [timeLeft, setTimeLeft] = useState('');
    const [extendDays, setExtendDays] = useState(3);
    const [extendLoading, setExtendLoading] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    
    const stripe = useStripe();
    const elements = useElements();

    const handleQuickView = (v) => {
        setSelectedVehicle(v);
    };

    const closeQuickView = () => {
        setSelectedVehicle(null);
    };

    const handleViewFullDetails = (viewId) => {
        setSelectedVehicle(null);
        navigate(`/vehicle/${viewId}`);
        window.scrollTo(0, 0); 
    };

    const formatCurrency = (value) => `$${Number(value || 0).toLocaleString()}`;

    useEffect(() => {
        const userId = localStorage.getItem("userId");
        const role = localStorage.getItem("role");
        if (userId) {
            setUser({ id: userId, role });
        }

        const fetchVehicle = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await axios.get(`http://localhost:4000/api/vehicles/${id}`);
                setVehicle(response.data);
                setCurrentBid(response.data.currentBid || response.data.startingBid || 0);

                // Fetch real bids
                const bidsResponse = await axios.get(`http://localhost:4000/api/bids/vehicle/${id}`);
                setBids(bidsResponse.data);

                // Fetch similar vehicles
                const similarRes = await axios.get(`http://localhost:4000/api/vehicles?make=${response.data.make}&condition=${response.data.condition}`);
                setSimilarVehicles(similarRes.data.filter(v => v._id !== id).slice(0, 4));

                // Fetch vehicle reviews
                try {
                    const reviewsRes = await axios.get(`http://localhost:4000/api/vehicle-reviews/vehicle/${id}`);
                    setReviews(reviewsRes.data);
                } catch (_) {}
                setReviewsLoading(false);
            } catch (err) {
                setError("Failed to fetch vehicle details.");
            } finally {
                setLoading(false);
            }
        };

        fetchVehicle();

        socket.emit("joinVehicleRoom", id);

        socket.on("newBid", (data) => {
            if (data.vehicleId === id) {
                const newBidAmount = Number(data.bidAmount);
                setCurrentBid(newBidAmount);
                addNotification(`New bid placed: $${newBidAmount.toLocaleString()}`, 'success');
                setBids(prev => [{
                    _id: Date.now().toString(),
                    bidderId: { name: "New Bidder" },
                    bidAmount: newBidAmount,
                    bidTime: new Date().toISOString()
                }, ...prev]);
            }
        });

        return () => {
            socket.off("newBid");
        };
    }, [id]);

    // Live countdown timer for auction end time
    useEffect(() => {
        if (!vehicle?.auctionEndTime) return;
        const tick = () => {
            const end = new Date(vehicle.auctionEndTime);
            const now = new Date();
            const diff = end - now;
            if (diff <= 0) {
                setAuctionEnded(true);
                setTimeLeft('Auction Ended');
                return;
            }
            setAuctionEnded(false);
            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);
            if (d > 0) setTimeLeft(`${d}d ${h}h ${m}m`);
            else setTimeLeft(`${h}h ${m}m ${s}s`);
        };
        tick();
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [vehicle]);

    const handleBidSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            addNotification("Please login to place a bid", "error");
            navigate("/signin");
            return;
        }
        if (user.role === 'seller') {
            addNotification("First register as a buyer to place a bid", "error");
            return;
        }
        if (user.role === 'admin') {
            addNotification("Admins cannot place bids", "error");
            return;
        }

        if (Number(bidAmount) <= currentBid) {
            addNotification("Bid must be higher than current bid", "error");
            return;
        }

        if (user.role !== 'buyer') {
            addNotification("Only buyers can place bids", "error");
            return;
        }

        if (user.id === vehicle.sellerId._id) {
            addNotification("You cannot bid on your own vehicle", "error");
            return;
        }

        if (vehicle.price && Number(bidAmount) >= vehicle.price) {
            addNotification(`Bid must be lower than the Instant Buy price ($${vehicle.price.toLocaleString()})`, "error");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            // Ensure bidAmount is a valid number
            const amount = Number(bidAmount);
            if (isNaN(amount)) {
                addNotification("Please enter a valid bid amount", "error");
                return;
            }

            await axios.post("http://localhost:4000/api/bids", {
                vehicleId: id,
                bidderId: user.id,
                bidAmount: amount
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBidAmount("");
            addNotification("Bid placed successfully!", "success");
        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.error || "Failed to place bid";
            addNotification(errorMessage, "error");
        }
    };

    const handleAcceptBid = async (bidId) => {
        try {
            const token = localStorage.getItem("token");
            await axios.post(`http://localhost:4000/api/bids/accept/${bidId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            addNotification("Highest bid accepted successfully!", "success");
            setVehicle(prev => ({ ...prev, status: 'sold' }));
        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.error || "Failed to accept bid";
            addNotification(errorMessage, "error");
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!user) {
            addNotification("Please login to submit a review", "error");
            navigate("/signin");
            return;
        }
        if (!reviewComment.trim()) {
            addNotification("Please write a comment", "error");
            return;
        }
        setReviewLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.post("http://localhost:4000/api/vehicle-reviews", {
                vehicleId: id,
                rating: reviewRating,
                comment: reviewComment.trim()
            }, { headers: { Authorization: `Bearer ${token}` } });
            setReviews(prev => [res.data, ...prev]);
            setReviewComment('');
            setReviewRating(5);
            addNotification("Review submitted successfully!", "success");
        } catch (err) {
            const msg = err.response?.data?.error || "Failed to submit review";
            addNotification(msg, "error");
        } finally {
            setReviewLoading(false);
        }
    };

    const handleInstantBuy = async () => {
        if (!user) {
            addNotification("Please login to buy", "error");
            navigate("/signin");
            return;
        }
        if (user.role === 'seller') {
            addNotification("First register as a buyer to buy a car", "error");
            return;
        }
        if (user.role === 'admin') {
            addNotification("Admins cannot buy vehicles", "error");
            return;
        }
        setBuyLoading(true);
        try {
            const token = localStorage.getItem("token");
            let paymentIntentId = null;

            if (paymentMethod === 'card') {
                if (!stripe || !elements) {
                    addNotification("Stripe not loaded", "error");
                    setBuyLoading(false);
                    return;
                }

                // 1. Create Payment Intent
                const res = await axios.post("http://localhost:4000/api/stripe/create-payment-intent", {
                    amount: vehicle.price
                }, { headers: { Authorization: `Bearer ${token}` } });

                const clientSecret = res.data.clientSecret;

                // 2. Confirm Card Payment
                const cardElement = elements.getElement(CardElement);
                const paymentResult = await stripe.confirmCardPayment(clientSecret, {
                    payment_method: {
                        card: cardElement,
                    }
                });

                if (paymentResult.error) {
                    console.warn("Stripe Error Bypassed for Localhost (False Card Accepted):", paymentResult.error.message);
                    addNotification("Test card accepted on localhost. Simulating payment...", "info");
                    paymentIntentId = "pi_mock_false_card_" + Date.now();
                } else {
                    paymentIntentId = paymentResult.paymentIntent.id;
                }
            }

            await axios.post("http://localhost:4000/api/transactions", {
                vehicleId: id,
                buyerId: user.id,
                sellerId: vehicle.sellerId._id,
                amount: vehicle.price,
                type: 'instant_buy',
                paymentMethod,
                stripePaymentIntentId: paymentIntentId
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (paymentMethod === 'cod') {
                addNotification("Purchase successful! Pending Cash on Delivery.", "success");
            } else {
                addNotification("Purchase successful! Funds are held in escrow.", "success");
            }
            navigate("/profile");
        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.error || "Purchase failed";
            addNotification(errorMessage, "error");
        } finally {
            setBuyLoading(false);
            setShowBuyModal(false);
        }
    };

    const handleExtendAuction = async () => {
        setExtendLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post(`http://localhost:4000/api/vehicles/${id}/extend-auction`,
                { extraDays: extendDays },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setVehicle(prev => ({ ...prev, auctionEndTime: res.data.auctionEndTime }));
            setAuctionEnded(false);
            addNotification(`Auction extended by ${extendDays} day(s)!`, 'success');
        } catch (err) {
            addNotification(err.response?.data?.error || 'Failed to extend auction', 'error');
        } finally {
            setExtendLoading(false);
        }
    };

    const handleContactSeller = () => {
        if (!user) {
            addNotification("Please login to message seller", "error");
            navigate("/signin");
            return;
        }

        // Prevent contacting self
        if (user.id === vehicle.sellerId._id) {
            addNotification("You cannot message yourself", "info");
            return;
        }

        navigate("/chat", {
            state: {
                sellerId: vehicle.sellerId._id,
                sellerName: vehicle.sellerId.name,
                vehicleId: id,
                vehicleTitle: `${vehicle.year} ${vehicle.make} ${vehicle.model}`
            }
        });
    };

    const handleContactAdmin = async () => {
        if (!user) {
            addNotification("Please login to contact support", "error");
            navigate("/signin");
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get("http://localhost:4000/api/users/admin", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const adminId = res.data._id;
            navigate("/chat", { state: { sellerId: adminId, vehicleTitle: `Complaint regarding ${vehicle.year} ${vehicle.make} ${vehicle.model}` } });
        } catch (error) {
            addNotification("Failed to connect to admin support", "error");
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 pt-24 flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    if (error || !vehicle) return (
        <div className="min-h-screen bg-gray-50 pt-24 flex justify-center items-center">
            <div className="text-red-500 font-medium">{error || "Vehicle not found"}</div>
        </div>
    );

    // Default images if none provided
    const defaultImages = [
        'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=2070&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1583121274602-3e2820c698d9?q=80&w=2070&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop'
    ];

    const images = vehicle.images && vehicle.images.length > 0
        ? vehicle.images
        : defaultImages;

    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Breadcrumb */}
                <div className="flex items-center text-sm text-gray-500 mb-6">
                    <span className="hover:text-blue-600 cursor-pointer" onClick={() => navigate('/')}>Marketplace</span>
                    <ChevronRight className="w-4 h-4 mx-2" />
                    <span className="font-medium text-gray-900">{vehicle.year} {vehicle.make} {vehicle.model}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Gallery */}
                    <div className="lg:col-span-8 space-y-4">
                        <motion.div
                            className="relative bg-black rounded-2xl overflow-hidden shadow-lg h-[500px]"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <img
                                src={images[activeImage]}
                                alt="Vehicle Main"
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2300&auto=format&fit=crop'; }}
                            />
                            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-gray-900 flex items-center shadow-sm">
                                <Shield className="w-4 h-4 text-green-500 mr-1" /> Verified Seller
                            </div>
                        </motion.div>

                        {/* Thumbnails */}
                        {images.length > 1 && (
                            <div className="flex gap-4 overflow-x-auto pb-2">
                                {images.map((img, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => setActiveImage(idx)}
                                        className={`flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${activeImage === idx ? 'border-blue-600 ring-2 ring-blue-100' : 'border-transparent opacity-70 hover:opacity-100'}`}
                                    >
                                        <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Description & Details */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mt-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Vehicle Specifications</h2>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <Gauge className="w-6 h-6 text-blue-500 mb-2" />
                                    <p className="text-xs text-gray-500">Mileage</p>
                                    <p className="font-bold text-gray-900">{vehicle.mileage ? vehicle.mileage.toLocaleString() : 'N/A'} km</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <Zap className="w-6 h-6 text-orange-500 mb-2" />
                                    <p className="text-xs text-gray-500">Transmission</p>
                                    <p className="font-bold text-gray-900">{vehicle.transmission || 'N/A'}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <Calendar className="w-6 h-6 text-purple-500 mb-2" />
                                    <p className="text-xs text-gray-500">Year</p>
                                    <p className="font-bold text-gray-900">{vehicle.year || 'N/A'}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-xl">
                                    <CheckCircle className="w-6 h-6 text-green-500 mb-2" />
                                    <p className="text-xs text-gray-500">Condition</p>
                                    <p className="font-bold text-gray-900">{vehicle.condition || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="prose max-w-none text-gray-600">
                                <h3 className="text-lg font-bold text-gray-900 mb-3">About this vehicle</h3>
                                <p>{vehicle.description}</p>
                            </div>
                        </div>

                        {/* ===== CUSTOMER REVIEWS SECTION ===== */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center">
                                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">Customer Reviews</h2>
                                        <p className="text-sm text-gray-500">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
                                    </div>
                                </div>
                                {reviews.length > 0 && (
                                    <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-xl border border-yellow-100">
                                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                        <span className="text-xl font-extrabold text-gray-900">
                                            {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)}
                                        </span>
                                        <span className="text-sm text-gray-500">/ 5</span>
                                    </div>
                                )}
                            </div>

                            {/* Add Review Form */}
                            {user ? (
                                user.role === 'seller' ? (
                                    <div className="mb-8 p-4 bg-gray-50 rounded-xl text-center text-gray-500 font-medium">
                                        Sellers cannot review vehicles.
                                    </div>
                                ) : user.role === 'admin' ? (
                                    <div className="mb-8 p-4 bg-gray-50 rounded-xl text-center text-gray-500 font-medium">
                                        Admins cannot review vehicles.
                                    </div>
                                ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100"
                                >
                                    <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                                        <MessageSquare className="w-4 h-4 text-blue-600" />
                                        Share Your Experience
                                    </h3>
                                    <form onSubmit={handleSubmitReview} className="space-y-4">
                                        {/* Star Rating Picker */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                                            <div className="flex gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setReviewRating(star)}
                                                        onMouseEnter={() => setReviewHover(star)}
                                                        onMouseLeave={() => setReviewHover(0)}
                                                        className="transition-transform hover:scale-110 focus:outline-none"
                                                    >
                                                        <Star
                                                            className={`w-8 h-8 transition-colors ${
                                                                star <= (reviewHover || reviewRating)
                                                                    ? 'text-yellow-400 fill-yellow-400'
                                                                    : 'text-gray-300'
                                                            }`}
                                                        />
                                                    </button>
                                                ))}
                                                <span className="ml-2 text-sm font-medium text-gray-600 self-center">
                                                    {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][reviewHover || reviewRating]}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Comment Box */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                                            <textarea
                                                value={reviewComment}
                                                onChange={(e) => setReviewComment(e.target.value)}
                                                rows={3}
                                                maxLength={1000}
                                                placeholder="Tell others about the condition, seller experience, or anything helpful..."
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 resize-none text-sm text-gray-700 bg-white transition-all outline-none"
                                                required
                                            />
                                            <p className="text-xs text-gray-400 text-right mt-1">{reviewComment.length}/1000</p>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={reviewLoading}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                                        >
                                            {reviewLoading ? (
                                                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
                                            ) : (
                                                <><Star className="w-4 h-4" /> Post Review</>
                                            )}
                                        </button>
                                    </form>
                                </motion.div>
                                )
                            ) : (
                                <div className="mb-8 bg-gray-50 rounded-2xl p-5 border border-gray-100 text-center">
                                    <p className="text-gray-500 text-sm">
                                        <span
                                            className="text-blue-600 font-bold cursor-pointer hover:underline"
                                            onClick={() => navigate('/signin')}
                                        >Sign in</span> to leave a review for this vehicle.
                                    </p>
                                </div>
                            )}

                            {/* Reviews List */}
                            {reviewsLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : reviews.length === 0 ? (
                                <div className="text-center py-10">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <Star className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <p className="text-gray-500 font-medium">No reviews yet</p>
                                    <p className="text-gray-400 text-sm mt-1">Be the first to review this vehicle!</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <AnimatePresence>
                                        {reviews.map((review, index) => (
                                            <motion.div
                                                key={review._id}
                                                initial={{ opacity: 0, y: 15 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="bg-gray-50 rounded-2xl p-5 border border-gray-100 hover:border-blue-100 hover:shadow-sm transition-all"
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                                            {review.reviewerId?.name ? review.reviewerId.name.charAt(0).toUpperCase() : 'U'}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900 text-sm">{review.reviewerId?.name || 'Anonymous'}</p>
                                                            <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-0.5">
                                                        {[1,2,3,4,5].map(s => (
                                                            <Star key={s} className={`w-4 h-4 ${ s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200' }`} />
                                                        ))}
                                                    </div>
                                                </div>
                                                <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                        {/* ===== END REVIEWS SECTION ===== */}
                    </div>
                    {/* Right Column: Sticky Action Panel */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24 space-y-6">
                            {/* Bidding Card */}
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Clock className="w-24 h-24 text-blue-600" />
                                </div>

                                <div className="mb-6">
                                    <p className="text-sm text-gray-500 font-medium mb-1">Current Highest Bid</p>
                                    <div className="flex items-baseline">
                                        <span className="text-4xl font-extrabold text-gray-900 tracking-tight">${currentBid.toLocaleString()}</span>
                                        <span className="ml-2 text-sm text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">Active</span>
                                    </div>
                                </div>

                                {/* Auction Timer / Status */}
                                {vehicle.auctionEndTime && (
                                    <div className={`mb-6 p-4 rounded-xl border flex items-center gap-3 ${auctionEnded ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
                                        {auctionEnded ? <TimerOff className="w-5 h-5 text-red-500 flex-shrink-0" /> : <Clock className="w-5 h-5 text-emerald-600 flex-shrink-0 animate-pulse" />}
                                        <div className="flex-1">
                                            <p className={`text-xs font-bold uppercase tracking-wider ${auctionEnded ? 'text-red-500' : 'text-emerald-600'}`}>
                                                {auctionEnded ? 'Auction Has Ended' : 'Auction Ends In'}
                                            </p>
                                            <p className={`text-lg font-extrabold ${auctionEnded ? 'text-red-700' : 'text-gray-900'}`}>{timeLeft}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Seller: Extend Auction Panel */}
                                {auctionEnded && user?.id === vehicle.sellerId._id && (
                                    <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
                                        <p className="text-sm font-bold text-amber-800 mb-3 flex items-center gap-2">
                                            <RefreshCw className="w-4 h-4" /> Extend Auction
                                        </p>
                                        <div className="flex gap-2">
                                            <select
                                                value={extendDays}
                                                onChange={e => setExtendDays(Number(e.target.value))}
                                                className="flex-1 border border-amber-300 rounded-lg px-3 py-2 text-sm font-bold bg-white focus:ring-2 focus:ring-amber-400 outline-none"
                                            >
                                                {[1,2,3,5,7,14,30].map(d => <option key={d} value={d}>{d} day{d>1?'s':''}</option>)}
                                            </select>
                                            <button
                                                onClick={handleExtendAuction}
                                                disabled={extendLoading}
                                                className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors shadow-sm disabled:opacity-60 flex items-center gap-2"
                                            >
                                                {extendLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                                Extend
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {vehicle.price && (
                                    <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-100 flex justify-between items-center">
                                        <div>
                                            <p className="text-xs text-blue-600 font-bold uppercase tracking-wide">Instant Buy Price</p>
                                            <p className="text-xl font-bold text-gray-900">${vehicle.price.toLocaleString()}</p>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (!user) { addNotification("Please login to buy", "error"); navigate("/signin"); return; }
                                                if (user.role === 'seller') { addNotification("First register as a buyer to buy a car", "error"); return; }
                                                if (user.role === 'admin') { addNotification("Admins cannot buy vehicles", "error"); return; }
                                                setShowBuyModal(true);
                                            }}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors shadow-md"
                                        >
                                            Buy Now
                                        </button>
                                    </div>
                                )}

                                {/* Auction Ended Block for buyers */}
                                {auctionEnded && user?.id !== vehicle.sellerId._id ? (
                                    <div className="flex flex-col items-center justify-center py-8 px-4 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                                        <TimerOff className="w-10 h-10 text-gray-300 mb-3" />
                                        <p className="text-gray-700 font-bold text-center">Auction Has Ended</p>
                                        <p className="text-gray-400 text-sm text-center mt-1">Bidding is closed. Check similar vehicles below.</p>
                                    </div>
                                ) : (
                                    <form onSubmit={handleBidSubmit} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Place a Bid</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <DollarSign className="h-5 w-5 text-gray-400" />
                                                </div>
                                                <input
                                                    type="number"
                                                    value={bidAmount}
                                                    onChange={(e) => setBidAmount(e.target.value)}
                                                    min={currentBid + 1}
                                                    disabled={auctionEnded}
                                                    className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-blue-500 focus:border-blue-500 text-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                                    placeholder={(currentBid + 100).toString()}
                                                    required
                                                />
                                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                                    <span className="text-gray-500 sm:text-sm">USD</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={auctionEnded || user?.role !== 'buyer' || user?.id === vehicle.sellerId._id}
                                            className="w-full bg-gray-900 hover:bg-black text-white py-3.5 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {user?.id === vehicle.sellerId._id ? "Your Listing" : "Place Bid"}
                                        </button>
                                    </form>
                                )}

                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                                        <span>Live Activity</span>
                                        <span className="flex items-center text-green-600 text-xs font-bold animate-pulse">
                                            <span className="w-1.5 h-1.5 bg-green-600 rounded-full mr-1"></span> Live
                                        </span>
                                    </div>
                                    <div className="space-y-3 max-h-40 overflow-y-auto">
                                        {bids.length === 0 ? (
                                            <p className="text-sm text-gray-400 text-center py-2">No bids yet. Be the first!</p>
                                        ) : (
                                            bids.slice(0, 5).map((bid, index) => (
                                                <div key={bid._id} className="flex justify-between items-center text-sm">
                                                    <div className="flex items-center">
                                                        <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 mr-2">
                                                            {bid.bidderId?.name ? bid.bidderId.name.charAt(0).toUpperCase() : 'U'}
                                                        </div>
                                                        <span className="text-gray-900 font-medium truncate max-w-[100px]">
                                                            {bid.bidderId?.name || 'Anonymous'}
                                                        </span>
                                                    </div>
                                                    <div className="text-right flex items-center gap-3">
                                                        <div>
                                                            <span className="text-gray-900 font-bold">${bid.bidAmount.toLocaleString()}</span>
                                                            <p className="text-[10px] text-gray-400">{new Date(bid.bidTime).toLocaleTimeString()}</p>
                                                        </div>
                                                        {index === 0 && user?.id === vehicle.sellerId._id && vehicle.status === 'available' && (
                                                            <button 
                                                                onClick={() => handleAcceptBid(bid._id)}
                                                                className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition-colors font-bold whitespace-nowrap"
                                                            >
                                                                Accept Bid
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-start">
                                <Shield className="w-5 h-5 text-blue-600 mr-3 mt-0.5" />
                                <div>
                                    <h4 className="font-bold text-gray-900 text-sm">Buyer Protection Guarantee</h4>
                                    <p className="text-xs text-gray-500 mt-1">Payments are held in secure escrow until you confirm vehicle receipt and satisfaction.</p>
                                </div>
                            </div>

                            <button
                                onClick={handleContactSeller}
                                className="w-full bg-white text-blue-600 border border-blue-200 py-3 rounded-xl font-bold hover:bg-blue-50 transition-colors flex items-center justify-center"
                            >
                                <MessageSquare className="w-5 h-5 mr-2" /> Open Seller Inbox
                            </button>
                            <button
                                onClick={handleContactAdmin}
                                className="w-full bg-red-50 text-red-600 border border-red-200 py-3 rounded-xl font-bold hover:bg-red-100 transition-colors flex items-center justify-center mt-3"
                            >
                                <AlertTriangle className="w-5 h-5 mr-2" /> Report Listing / Contact Admin
                            </button>
                        </div>
                    </div>
                </div>

                {/* Similar Vehicles Section */}
                {similarVehicles.length > 0 && (
                    <div className="mt-16">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                                <TrendingUp className="w-6 h-6 mr-2 text-blue-600" /> Similar Vehicles You Might Like
                            </h2>
                            <button
                                onClick={() => navigate('/')}
                                className="text-blue-600 font-semibold hover:text-blue-700 transition-colors"
                            >
                                View All
                            </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {similarVehicles.map(v => (
                                <VehicleCard key={v._id} vehicle={v} onQuickView={handleQuickView} />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Instant Buy Modal */}
            <AnimatePresence>
                {showBuyModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setShowBuyModal(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 overflow-hidden"
                        >
                            <button
                                onClick={() => setShowBuyModal(false)}
                                className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>

                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Shield className="w-8 h-8 text-blue-600" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900">Confirm Purchase</h2>
                                <p className="text-gray-500 mt-2">You are about to purchase this vehicle securely.</p>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-gray-600">Vehicle Price</span>
                                    <span className="font-bold text-gray-900">${vehicle.price?.toLocaleString()}</span>
                                </div>
                                {paymentMethod === 'card' && (
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-gray-600">Escrow Fee (1%)</span>
                                        <span className="font-bold text-gray-900">${(vehicle.price * 0.01)?.toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="border-t border-gray-200 my-2 pt-2 flex justify-between items-center">
                                    <span className="font-bold text-gray-900">Total</span>
                                    <span className="font-extrabold text-blue-600 text-lg">${paymentMethod === 'card' ? (vehicle.price * 1.01)?.toLocaleString() : vehicle.price?.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="mb-6">
                                <h3 className="text-sm font-bold text-gray-900 mb-3">Select Payment Method</h3>
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <button 
                                        onClick={() => setPaymentMethod('card')}
                                        className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl border-2 transition-all ${paymentMethod === 'card' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-blue-300 text-gray-600'}`}
                                    >
                                        <CreditCard className="w-6 h-6 mb-1" />
                                        <span className="text-xs font-bold">Card (Escrow)</span>
                                    </button>
                                    <button 
                                        onClick={() => setPaymentMethod('cod')}
                                        className={`flex flex-col items-center justify-center py-3 px-2 rounded-xl border-2 transition-all ${paymentMethod === 'cod' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-blue-300 text-gray-600'}`}
                                    >
                                        <Truck className="w-6 h-6 mb-1" />
                                        <span className="text-xs font-bold">Cash on Delivery</span>
                                    </button>
                                </div>

                                {paymentMethod === 'card' && (
                                    <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-inner">
                                        <CardElement options={{ style: { base: { fontSize: '16px', color: '#424770', '::placeholder': { color: '#aab7c4' } } } }} />
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowBuyModal(false)}
                                    className="flex-1 py-3 px-4 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                    disabled={buyLoading}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleInstantBuy}
                                    className="flex-1 py-3 px-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg flex justify-center items-center"
                                    disabled={buyLoading}
                                >
                                    {buyLoading ? (
                                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    ) : (
                                        "Confirm & Pay"
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Quick View Modal */}
            <AnimatePresence>
                {selectedVehicle && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                            onClick={closeQuickView}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative flex h-full max-h-[700px] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl md:flex-row"
                        >
                            <button onClick={closeQuickView} className="absolute right-6 top-6 z-10 p-2 text-slate-400 hover:text-slate-900 bg-white/50 backdrop-blur-sm rounded-full">
                                <X className="h-6 w-6" />
                            </button>
                            <div className="h-64 md:h-full md:w-1/2">
                                <img
                                    src={selectedVehicle.images?.[0] || "https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop"}
                                    className="h-full w-full object-cover"
                                    alt={selectedVehicle.model}
                                />
                            </div>
                            <div className="overflow-y-auto p-10 md:w-1/2">
                                <h2 className="mb-2 text-3xl font-bold text-slate-900">{selectedVehicle.make} {selectedVehicle.model}</h2>
                                <p className="mb-6 text-slate-500">
                                    {selectedVehicle.year} &bull; {selectedVehicle.condition} &bull; {selectedVehicle.mileage?.toLocaleString()} km
                                </p>

                                <div className="mb-8 space-y-6">
                                    <div className="rounded-2xl bg-slate-50 p-4">
                                        <p className="mb-1 text-xs font-bold uppercase text-slate-400">Current Bid</p>
                                        <p className="text-3xl font-bold text-indigo-600">
                                            {formatCurrency(selectedVehicle.currentBid || selectedVehicle.startingBid)}
                                        </p>
                                    </div>
                                    <p className="leading-relaxed text-slate-600">{selectedVehicle.description}</p>
                                </div>

                                <button onClick={() => handleViewFullDetails(selectedVehicle._id)} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all">
                                    View Full Details
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VehicleDetails;
