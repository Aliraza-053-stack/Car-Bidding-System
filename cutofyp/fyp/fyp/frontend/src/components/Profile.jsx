import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { User, Package, DollarSign, Users, Trash2, Calendar, Shield, ShoppingBag, TrendingUp, Grid, Heart, Eye, MessageSquare, Edit2, Camera, X, Save, Phone, MapPin, AlertTriangle } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useNotification } from "../context/NotificationContext";

const Profile = () => {
    const { wishlist, toggleWishlist } = useWishlist();
    const { addNotification } = useNotification();
    const [profile, setProfile] = useState(null);
    const [items, setItems] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [users, setUsers] = useState([]);
    const [error, setError] = useState("");
    const [stats, setStats] = useState({
        totalBids: 0,
        totalSpent: 0,
        totalEarned: 0,
        activeListings: 0
    });
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("bids");
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({ name: '', phone: '', city: '', country: '', profilePicture: '' });
    const [editLoading, setEditLoading] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            const userId = localStorage.getItem("userId");
            const token = localStorage.getItem("token");
            if (!userId || !token) {
                // Instead of setting error, just redirect to signin if not found in local storage
                navigate("/signin");
                return;
            }

            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };
                const profileResponse = await axios.get(`http://localhost:4000/api/users/${userId}`, config);
                const user = profileResponse.data;
                setProfile(user);

                // Set default tab based on role
                if (user.role === "seller") setActiveTab("listings");

                if (user.role === "seller") {
                    const vehiclesResponse = await axios.get(`http://localhost:4000/api/vehicles?sellerId=${userId}`, config);
                    const sellerVehicles = Array.isArray(vehiclesResponse.data) ? vehiclesResponse.data : [];
                    setItems(sellerVehicles);

                    const salesResponse = await axios.get(`http://localhost:4000/api/transactions/user/${userId}/seller`, config);
                    const sales = Array.isArray(salesResponse.data) ? salesResponse.data : [];
                    setTransactions(sales);

                    setStats({
                        activeListings: sellerVehicles.filter(v => v.status === 'available').length,
                        totalEarned: sales.reduce((acc, curr) => acc + (curr.amount || 0), 0),
                        totalBids: 0,
                        totalSpent: 0
                    });
                } else if (user.role === "buyer") {
                    const bidsResponse = await axios.get(`http://localhost:4000/api/bids/user/${userId}`, config);
                    const buyerBids = Array.isArray(bidsResponse.data) ? bidsResponse.data : [];
                    setItems(buyerBids);

                    const purchasesResponse = await axios.get(`http://localhost:4000/api/transactions/user/${userId}/buyer`, config);
                    const purchases = Array.isArray(purchasesResponse.data) ? purchasesResponse.data : [];
                    setTransactions(purchases);

                    setStats({
                        totalBids: buyerBids.length,
                        totalSpent: purchases.reduce((acc, curr) => acc + (curr.amount || 0), 0),
                        activeListings: 0,
                        totalEarned: 0
                    });
                } else if (user.role === "admin") {
                    navigate('/admin'); // Redirect admins to their portal
                }
            } catch (err) {
                console.error(err);
                if (err.response && (err.response.status === 404 || err.response.status === 401)) {
                    // User not found or unauthorized, clear session
                    localStorage.removeItem("userId");
                    localStorage.removeItem("role");
                    localStorage.removeItem("token");
                    navigate("/signin");
                    return;
                }
                setError("Failed to fetch profile data. Please try again.");
            }
        };

        fetchProfile();
    }, [navigate]);

    const openEditModal = () => {
        setEditForm({
            name: profile?.name || '',
            phone: profile?.contactDetails?.phone || '',
            city: profile?.contactDetails?.city || '',
            country: profile?.contactDetails?.country || '',
            profilePicture: profile?.profilePicture || ''
        });
        setShowEditModal(true);
    };

    const handlePictureChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            addNotification('Image must be under 2MB', 'error');
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => setEditForm(prev => ({ ...prev, profilePicture: reader.result }));
        reader.readAsDataURL(file);
    };

    const handleSaveProfile = async () => {
        setEditLoading(true);
        try {
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');
            const res = await axios.put(`http://localhost:4000/api/users/${userId}`, editForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProfile(res.data);
            setShowEditModal(false);
            addNotification('Profile updated successfully!', 'success');
        } catch (err) {
            addNotification(err.response?.data?.error || 'Failed to update profile', 'error');
        } finally {
            setEditLoading(false);
        }
    };

    const handleConfirmReceipt = async (transactionId) => {
        if (window.confirm("Are you sure you have received the vehicle and want to release the funds to the seller?")) {
            try {
                const token = localStorage.getItem("token");
                await axios.put(`http://localhost:4000/api/transactions/${transactionId}/confirm`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addNotification("Funds released to seller. Thank you for using our escrow service!", "success");
                // Refresh transactions
                const userId = localStorage.getItem("userId");
                const purchasesResponse = await axios.get(`http://localhost:4000/api/transactions/user/${userId}/buyer`);
                setTransactions(purchasesResponse.data);
            } catch (err) {
                addNotification("Failed to confirm receipt.", "error");
                console.error(err);
            }
        }
    };

    const handleAcceptHighestBid = async (vehicleId) => {
        if (window.confirm("Are you sure you want to accept the highest bid for this vehicle? This will mark it as sold.")) {
            try {
                const token = localStorage.getItem("token");
                await axios.post(`http://localhost:4000/api/bids/accept-highest/${vehicleId}`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                addNotification("Highest bid accepted successfully!", "success");
                // Refresh items
                setItems(prev => prev.map(item => item._id === vehicleId ? { ...item, status: 'sold' } : item));
            } catch (err) {
                addNotification(err.response?.data?.error || "Failed to accept highest bid.", "error");
            }
        }
    };

    const handleUpdateStatus = async (vehicleId, newStatus) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:4000/api/vehicles/${vehicleId}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setItems(prev => prev.map(item => item._id === vehicleId ? { ...item, status: newStatus } : item));
            addNotification(`Vehicle status updated to ${newStatus}.`, "success");
        } catch (err) {
            addNotification("Failed to update status.", "error");
        }
    };

    const handleDeleteVehicle = async (id, e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this vehicle?")) {
            try {
                const token = localStorage.getItem("token");
                await axios.delete(`http://localhost:4000/api/vehicles/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setItems(items.filter(item => item._id !== id));
                addNotification("Vehicle deleted successfully.", "success");
            } catch (err) {
                addNotification("Failed to delete vehicle.", "error");
            }
        }
    };

    const handleContactAdmin = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get("http://localhost:4000/api/users/admin", {
                headers: { Authorization: `Bearer ${token}` }
            });
            const adminId = res.data._id;
            navigate("/chat", { state: { sellerId: adminId } });
        } catch (error) {
            addNotification("Failed to connect to admin support", "error");
        }
    };

    if (error) return (
        <div className="min-h-screen bg-gray-50 pt-24 flex justify-center items-center">
            <div className="bg-red-50 text-red-600 px-6 py-4 rounded-xl shadow-sm border border-red-100 font-medium">
                {error}
            </div>
        </div>
    );

    if (!profile) return (
        <div className="min-h-screen bg-gray-50 pt-24 flex justify-center items-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Profile Header - Premium Glass Design */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden bg-gray-900 rounded-[3rem] p-8 md:p-12 mb-12 shadow-2xl group"
                >
                    {/* Background Decorative Elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] rounded-full -mr-20 -mt-20 group-hover:bg-blue-600/30 transition-colors duration-1000"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/20 blur-[100px] rounded-full -ml-20 -mb-20 group-hover:bg-indigo-600/30 transition-colors duration-1000"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                        {/* Profile Picture */}
                        <div className="relative flex-shrink-0">
                            <div className="w-28 h-28 rounded-[2rem] overflow-hidden shadow-xl border-4 border-white/10">
                                {profile.profilePicture ? (
                                    <img src={profile.profilePicture} alt={profile.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                                        <span className="text-4xl font-black text-white">{profile.name?.charAt(0).toUpperCase()}</span>
                                    </div>
                                )}
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-green-500 w-8 h-8 rounded-full border-4 border-gray-900 flex items-center justify-center shadow-lg">
                                <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                            </div>
                        </div>

                        <div className="text-center md:text-left flex-1">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-2">
                                <h1 className="text-4xl font-black text-white tracking-tighter">{profile.name}</h1>
                                <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-blue-400 text-xs font-black tracking-widest uppercase">
                                    {profile.role}
                                </span>
                            </div>
                            <p className="text-gray-400 font-medium text-lg mb-3">{profile.email}</p>
                            {profile.contactDetails?.phone && (
                                <p className="text-gray-500 text-sm mb-1 flex items-center gap-2 justify-center md:justify-start">
                                    <Phone className="w-3 h-3" /> {profile.contactDetails.phone}
                                </p>
                            )}
                            {profile.contactDetails?.city && (
                                <p className="text-gray-500 text-sm mb-4 flex items-center gap-2 justify-center md:justify-start">
                                    <MapPin className="w-3 h-3" /> {profile.contactDetails.city}{profile.contactDetails?.country ? `, ${profile.contactDetails.country}` : ''}
                                </p>
                            )}

                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 flex items-center">
                                    <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                                    <span className="text-xs font-bold text-gray-400">Joined {new Date(profile.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                                </div>
                                <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 flex items-center">
                                    <Shield className="w-4 h-4 text-blue-500 mr-2" />
                                    <span className="text-xs font-bold text-gray-400">Identity Verified</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={openEditModal}
                                className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-2xl font-bold text-sm border border-white/10 transition-all flex items-center"
                            >
                                <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                            </motion.button>
                            {profile.role === "seller" && (
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => navigate('/create')}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-500/20 transition-all flex items-center"
                                >
                                    <Package className="w-5 h-5 mr-3" /> List New Vehicle
                                </motion.button>
                            )}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleContactAdmin}
                                className="bg-red-500/10 hover:bg-red-500/20 text-red-100 px-6 py-3 rounded-2xl font-bold text-sm border border-red-500/20 transition-all flex items-center justify-center mt-2"
                            >
                                <AlertTriangle className="w-4 h-4 mr-2 text-red-400" /> File Complaint / Support
                            </motion.button>
                        </div>
                    </div>
                </motion.div>

                {/* Analytics Section - Premium Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-500">
                            <Grid className="w-7 h-7 text-blue-600 group-hover:text-white transition-colors duration-500" />
                        </div>
                        <p className="text-xs text-gray-400 font-black uppercase tracking-widest mb-1">Active Listings</p>
                        <p className="text-4xl font-black text-gray-900 tracking-tighter">{stats.activeListings || wishlist.length}</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-600 transition-colors duration-500">
                            <TrendingUp className="w-7 h-7 text-green-600 group-hover:text-white transition-colors duration-500" />
                        </div>
                        <p className="text-xs text-gray-400 font-black uppercase tracking-widest mb-1">{profile.role === 'seller' ? 'Revenue' : 'Investment'}</p>
                        <p className="text-4xl font-black text-gray-900 tracking-tighter">${(profile.role === 'seller' ? stats.totalEarned : stats.totalSpent).toLocaleString()}</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-purple-600 transition-colors duration-500">
                            <ShoppingBag className="w-7 h-7 text-purple-600 group-hover:text-white transition-colors duration-500" />
                        </div>
                        <p className="text-xs text-gray-400 font-black uppercase tracking-widest mb-1">Deals Won</p>
                        <p className="text-4xl font-black text-gray-900 tracking-tighter">{transactions.length}</p>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-600 transition-colors duration-500">
                            <Heart className="w-7 h-7 text-red-600 group-hover:text-white transition-colors duration-500" />
                        </div>
                        <p className="text-xs text-gray-400 font-black uppercase tracking-widest mb-1">Watchlist</p>
                        <p className="text-4xl font-black text-gray-900 tracking-tighter">{wishlist.length}</p>
                    </motion.div>
                </div>

                {/* Dashboard Content with Tab Navigation */}
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Tab Navigation Sidebar */}
                    <div className="lg:w-64">
                        <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-gray-100 sticky top-28">
                            <nav className="space-y-2">
                                {profile.role === 'buyer' && (
                                    <>
                                        <TabButton id="bids" activeTab={activeTab} setActiveTab={setActiveTab} icon={Package} label="My Active Bids" />
                                        <TabButton id="wishlist" activeTab={activeTab} setActiveTab={setActiveTab} icon={Heart} label="My Wishlist" />
                                        <TabButton id="purchases" activeTab={activeTab} setActiveTab={setActiveTab} icon={ShoppingBag} label="Purchase History" />
                                    </>
                                )}
                                {profile.role === 'seller' && (
                                    <>
                                        <TabButton id="listings" activeTab={activeTab} setActiveTab={setActiveTab} icon={Grid} label="My Listings" />
                                        <TabButton id="sales" activeTab={activeTab} setActiveTab={setActiveTab} icon={TrendingUp} label="Sales History" />
                                    </>
                                )}
                            </nav>
                        </div>
                    </div>

                    {/* Tab Content Area */}
                    <div className="flex-1">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                {profile.role === "seller" && (
                                    <>
                                        {activeTab === 'listings' && <SellerListings items={items} navigate={navigate} onAcceptHighest={handleAcceptHighestBid} onUpdateStatus={handleUpdateStatus} onDelete={handleDeleteVehicle} />}
                                        {activeTab === 'sales' && <SalesHistory transactions={transactions} />}
                                    </>
                                )}

                                {profile.role === "buyer" && (
                                    <>
                                        {activeTab === 'bids' && <BuyerBids items={items.filter(item => item.vehicleId)} navigate={navigate} />}
                                        {activeTab === 'wishlist' && <BuyerWishlist wishlist={wishlist} toggleWishlist={toggleWishlist} navigate={navigate} />}
                                        {activeTab === 'purchases' && <PurchaseHistory transactions={transactions.filter(item => item.vehicleId)} onConfirm={handleConfirmReceipt} navigate={navigate} />}
                                    </>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Edit Profile Modal */}
            <AnimatePresence>
                {showEditModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setShowEditModal(false)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 z-10"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-black text-gray-900">Edit Profile</h2>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                    <X className="w-5 h-5 text-gray-500" />
                                </button>
                            </div>

                            {/* Profile Picture Upload */}
                            <div className="flex flex-col items-center mb-8">
                                <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-4 border-gray-100 shadow-lg mb-3">
                                    {editForm.profilePicture ? (
                                        <img src={editForm.profilePicture} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                                            <span className="text-3xl font-black text-white">{profile?.name?.charAt(0).toUpperCase()}</span>
                                        </div>
                                    )}
                                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                                        <Camera className="w-6 h-6 text-white" />
                                        <input type="file" accept="image/*" className="hidden" onChange={handlePictureChange} />
                                    </label>
                                </div>
                                <p className="text-xs text-gray-400 font-medium">Click to change photo (max 2MB)</p>
                            </div>

                            {/* Form Fields */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        value={editForm.name}
                                        onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                        placeholder="Your full name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Phone</label>
                                    <input
                                        type="tel"
                                        value={editForm.phone}
                                        onChange={e => setEditForm(p => ({ ...p, phone: e.target.value }))}
                                        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                        placeholder="+92 300 0000000"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-2">City</label>
                                        <input
                                            type="text"
                                            value={editForm.city}
                                            onChange={e => setEditForm(p => ({ ...p, city: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                            placeholder="Lahore"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Country</label>
                                        <input
                                            type="text"
                                            value={editForm.country}
                                            onChange={e => setEditForm(p => ({ ...p, country: e.target.value }))}
                                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                            placeholder="Pakistan"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={editLoading}
                                    className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-60"
                                >
                                    {editLoading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                                    {editLoading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

// Helper Components for Tabs
const TabButton = ({ id, activeTab, setActiveTab, icon: Icon, label }) => (
    <button
        onClick={() => setActiveTab(id)}
        className={`w-full flex items-center px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === id
            ? "bg-blue-600 text-white shadow-xl shadow-blue-500/20"
            : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
            }`}
    >
        <Icon className={`w-5 h-5 mr-4 ${activeTab === id ? "text-white" : "text-gray-300"}`} />
        {label}
    </button>
);

const SellerListings = ({ items, navigate, onAcceptHighest, onUpdateStatus, onDelete }) => (
    <div className="space-y-8">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter">My Active Listings</h2>
        {items.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-200 text-gray-500">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Package className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="font-bold text-lg">No listings yet.</h3>
                <p>Start selling today to see your vehicles here.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {items.map(vehicle => (
                    <div key={vehicle._id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                        <div className="h-56 bg-gray-100 relative cursor-pointer" onClick={() => navigate(`/vehicle/${vehicle._id}`)}>
                            <img src={vehicle.images?.[0] || '/default-car.jpg'} alt={vehicle.model} className="w-full h-full object-cover" />
                            <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${vehicle.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                {vehicle.status}
                            </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                            <h3 className="font-black text-gray-900 tracking-tighter text-xl cursor-pointer" onClick={() => navigate(`/vehicle/${vehicle._id}`)}>{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                            <div className="mt-4 flex justify-between items-center pt-4 border-t border-gray-50">
                                <span className="text-sm font-bold text-gray-500">Current Bid</span>
                                <span className="font-black text-blue-600 text-lg">${(vehicle.currentBid || 0).toLocaleString()}</span>
                            </div>
                            
                            <div className="mt-6 space-y-3">
                                {vehicle.status === 'available' && vehicle.currentBid > 0 && (
                                    <button 
                                        onClick={() => onAcceptHighest(vehicle._id)}
                                        className="w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center"
                                    >
                                        <Shield className="w-4 h-4 mr-2" /> Accept Highest Bid
                                    </button>
                                )}
                                
                                <div className="flex gap-2">
                                    <select 
                                        value={vehicle.status} 
                                        onChange={(e) => onUpdateStatus(vehicle._id, e.target.value)}
                                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="available">Available</option>
                                        <option value="sold">Sold</option>
                                        <option value="pending">Pending</option>
                                    </select>
                                    
                                    <button 
                                        onClick={(e) => onDelete(vehicle._id, e)}
                                        className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"
                                        title="Delete Listing"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
);

const SalesHistory = ({ transactions }) => (
    <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter mb-8">Sales History</h2>
        {transactions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No sales transactions yet.</div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-100">
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Vehicle</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Buyer</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {transactions.map(tx => (
                            <tr key={tx._id} className="hover:bg-gray-50/50">
                                <td className="py-6 font-bold text-gray-900">{tx.vehicleId?.make || 'Deleted'} {tx.vehicleId?.model || 'Vehicle'}</td>
                                <td className="py-6 text-gray-600">{tx.buyerId?.name}</td>
                                <td className="py-6 font-black text-green-600">${(tx.amount || 0).toLocaleString()}</td>
                                <td className="py-6"><span className="px-3 py-1 rounded-full text-[10px] font-black bg-blue-50 text-blue-600 capitalize">{tx.status}</span></td>
                                <td className="py-6 text-gray-500 text-sm">{new Date(tx.createdAt).toLocaleDateString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </div>
);

const BuyerBids = ({ items, navigate }) => (
    <div className="space-y-8">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter">My Active Bids</h2>
        {items.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-200 text-gray-500">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Package className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="font-bold text-lg">You haven't placed any bids yet.</h3>
                <p>Start bidding to see your active items here.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {items.map(bid => (
                    <div key={bid._id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => bid.vehicleId?._id && navigate(`/vehicle/${bid.vehicleId._id}`)}>
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="font-black text-gray-900 tracking-tighter text-lg">
                                {bid.vehicleId && typeof bid.vehicleId === 'object' ? `${bid.vehicleId.year} ${bid.vehicleId.make} ${bid.vehicleId.model}` : 'Deleted Vehicle'}
                            </h3>
                            <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-3 py-1 rounded-full uppercase tracking-widest">Active</span>
                        </div>
                        <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-50">
                            <span className="text-sm font-bold text-gray-500">Your Bid</span>
                            <span className="font-black text-lg text-gray-900">${(bid.bidAmount || 0).toLocaleString()}</span>
                        </div>
                        {bid.vehicleId?.sellerId && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate("/chat", {
                                        state: {
                                            sellerId: bid.vehicleId.sellerId,
                                            vehicleId: bid.vehicleId._id,
                                            vehicleTitle: `${bid.vehicleId.year} ${bid.vehicleId.make} ${bid.vehicleId.model}`
                                        }
                                    });
                                }}
                                className="mt-5 inline-flex items-center rounded-xl bg-blue-50 px-4 py-2 text-xs font-black uppercase tracking-widest text-blue-700 transition-colors hover:bg-blue-100"
                            >
                                <MessageSquare className="mr-2 h-4 w-4" />
                                Message Seller
                            </button>
                        )}
                    </div>
                ))}
            </div>
        )}
    </div>
);

const BuyerWishlist = ({ wishlist, toggleWishlist, navigate }) => (
    <div className="space-y-8">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter">My Wishlist</h2>
        {wishlist.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-gray-200 text-gray-500">
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Heart className="w-8 h-8 text-gray-300" />
                </div>
                <h3 className="font-bold text-lg">Your wishlist is empty.</h3>
                <p>Browse cars and click the heart to add them.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {wishlist.map(vehicle => (
                    <div key={vehicle._id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden group">
                        <div className="h-56 bg-gray-100 relative overflow-hidden">
                            <img src={vehicle.images?.[0] || 'https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop'} alt={vehicle.model} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <button
                                onClick={() => toggleWishlist(vehicle)}
                                className="absolute top-4 right-4 p-3 bg-red-500 text-white rounded-2xl shadow-lg"
                            >
                                <Heart size={16} className="fill-current" />
                            </button>
                        </div>
                        <div className="p-6">
                            <h3 className="font-black text-gray-900 tracking-tighter text-xl">{vehicle.year} {vehicle.make} {vehicle.model}</h3>
                            <div className="mt-6 flex justify-between items-center pt-6 border-t border-gray-50">
                                <span className="font-black text-blue-600 text-lg">${(vehicle.currentBid || vehicle.startingBid || 0).toLocaleString()}</span>
                                <button
                                    onClick={() => navigate(`/vehicle/${vehicle._id}`)}
                                    className="text-xs bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg flex items-center transition-colors font-bold"
                                >
                                    <Eye size={14} className="mr-2" /> View
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
);

const PurchaseHistory = ({ transactions, onConfirm, navigate }) => (
    <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100">
        <h2 className="text-3xl font-black text-gray-900 tracking-tighter mb-8">Purchase History</h2>
        {transactions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No purchases yet.</div>
        ) : (
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-100">
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Vehicle</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Seller</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                            <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {transactions.map(tx => (
                            <tr key={tx._id} className="hover:bg-gray-50/50">
                                <td className="py-6 font-bold text-gray-900">
                                    {tx.vehicleId && typeof tx.vehicleId === 'object' ? `${tx.vehicleId.make} ${tx.vehicleId.model}` : 'Deleted Vehicle'}
                                </td>
                                <td className="py-6 text-gray-600">{tx.sellerId?.name || 'Unknown'}</td>
                                <td className="py-6 font-black text-gray-900">${(tx.amount || 0).toLocaleString()}</td>
                                <td className="py-6"><span className="px-3 py-1 rounded-full text-[10px] font-black bg-yellow-50 text-yellow-700 capitalize">{tx.status}</span></td>
                                <td className="py-6">
                                    <div className="flex flex-wrap gap-2">
                                        {tx.sellerId?._id && (
                                            <button
                                                onClick={() => navigate("/chat", {
                                                    state: {
                                                        sellerId: tx.sellerId._id,
                                                        vehicleId: tx.vehicleId?._id,
                                                        vehicleTitle: tx.vehicleId ? `${tx.vehicleId.make} ${tx.vehicleId.model}` : "Purchased Vehicle"
                                                    }
                                                })}
                                                className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-lg transition-colors font-bold"
                                            >
                                                Message Seller
                                            </button>
                                        )}
                                        {tx.status === 'held' && (
                                            <button
                                                onClick={() => onConfirm(tx._id)}
                                                className="text-xs bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors font-bold"
                                            >
                                                Confirm Receipt
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </div>
);

export default Profile;
