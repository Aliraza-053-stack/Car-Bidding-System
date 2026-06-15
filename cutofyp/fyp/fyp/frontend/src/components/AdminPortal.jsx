import React, { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Users, Package, DollarSign, TrendingUp, Shield, 
    Trash2, CheckCircle, XCircle, Search, Filter,
    BarChart3, Activity, AlertTriangle, Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "../context/NotificationContext";

const AdminPortal = () => {
    const navigate = useNavigate();
    const { addNotification } = useNotification();
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalVehicles: 0,
        totalRevenue: 0,
        activeAuctions: 0
    });
    const [users, setUsers] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        const role = localStorage.getItem("role");
        const token = localStorage.getItem("token");
        if (role !== "admin" || !token) {
            navigate("/");
            return;
        }

        const fetchAdminData = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };
                const [usersRes, vehiclesRes, transRes, statsRes] = await Promise.all([
                    axios.get("http://localhost:4000/api/users", config),
                    axios.get("http://localhost:4000/api/vehicles", config),
                    axios.get("http://localhost:4000/api/transactions", config),
                    axios.get("http://localhost:4000/api/vehicles/stats", config)
                ]);

                setUsers(usersRes.data);
                setVehicles(vehiclesRes.data);
                setTransactions(transRes.data);
                setStats({
                    totalUsers: usersRes.data.length,
                    totalVehicles: vehiclesRes.data.length,
                    totalRevenue: (transRes.data || []).reduce((acc, curr) => acc + (curr.amount || 0), 0),
                    activeAuctions: (vehiclesRes.data || []).filter(v => v.status === 'available').length
                });
            } catch (err) {
                console.error("Failed to fetch admin data", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, [navigate]);

    const handleDeleteUser = async (id) => {
        if (window.confirm("Are you sure? This will delete the user and all their data.")) {
            try {
                const token = localStorage.getItem("token");
                await axios.delete(`http://localhost:4000/api/users/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUsers(users.filter(u => u._id !== id));
                addNotification("User deleted successfully.", "success");
            } catch (err) {
                addNotification("Failed to delete user.", "error");
            }
        }
    };

    const handleDeleteVehicle = async (id) => {
        if (window.confirm("Are you sure? This will remove the listing.")) {
            try {
                const token = localStorage.getItem("token");
                await axios.delete(`http://localhost:4000/api/vehicles/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setVehicles(vehicles.filter(v => v._id !== id));
                addNotification("Listing removed successfully.", "success");
            } catch (err) {
                addNotification("Failed to delete vehicle.", "error");
            }
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pt-20">
            {/* Sidebar-like Header for Mobile, Real Sidebar for Desktop */}
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col lg:flex-row gap-10">
                    
                    {/* Admin Navigation */}
                    <div className="lg:w-72 flex-shrink-0">
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 sticky top-28">
                            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-50">
                                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
                                    <Shield className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h2 className="font-black text-gray-900 tracking-tighter">Admin Portal</h2>
                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Master Control</p>
                                </div>
                            </div>

                            <nav className="space-y-2">
                                {[
                                    { id: "overview", label: "Dashboard", icon: BarChart3 },
                                    { id: "users", label: "Users", icon: Users },
                                    { id: "vehicles", label: "Inventory", icon: Package },
                                    { id: "transactions", label: "Financials", icon: DollarSign }
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                                            activeTab === tab.id 
                                            ? "bg-blue-600 text-white shadow-xl shadow-blue-500/20" 
                                            : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                                        }`}
                                    >
                                        <tab.icon className={`w-5 h-5 mr-4 ${activeTab === tab.id ? "text-white" : "text-gray-300"}`} />
                                        {tab.label}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 space-y-10">
                        
                        {/* Tab Content: Overview */}
                        {activeTab === "overview" && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                                        <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
                                            <Users className="w-6 h-6 text-blue-600" />
                                        </div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Users</p>
                                        <p className="text-4xl font-black text-gray-900 tracking-tighter">{stats.totalUsers}</p>
                                    </div>
                                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center mb-6">
                                            <Package className="w-6 h-6 text-orange-600" />
                                        </div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Listings</p>
                                        <p className="text-4xl font-black text-gray-900 tracking-tighter">{stats.totalVehicles}</p>
                                    </div>
                                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                                        <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mb-6">
                                            <TrendingUp className="w-6 h-6 text-green-600" />
                                        </div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Platform Revenue</p>
                                        <p className="text-4xl font-black text-gray-900 tracking-tighter">${(stats.totalRevenue || 0).toLocaleString()}</p>
                                    </div>
                                    <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                                        <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center mb-6">
                                            <Activity className="w-6 h-6 text-purple-600" />
                                        </div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Live Auctions</p>
                                        <p className="text-4xl font-black text-gray-900 tracking-tighter">{stats.activeAuctions}</p>
                                    </div>
                                </div>

                                {/* Recent Activity */}
                                <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100">
                                    <h3 className="text-2xl font-black text-gray-900 tracking-tighter mb-8 flex items-center">
                                        <Activity className="w-6 h-6 mr-3 text-blue-600" /> Recent Transactions
                                    </h3>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead>
                                                <tr className="border-b border-gray-50">
                                                    <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Buyer</th>
                                                    <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Vehicle</th>
                                                    <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                                                    <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {transactions.slice(0, 5).map(tx => (
                                                    <tr key={tx._id} className="group">
                                                        <td className="py-6">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center font-black text-xs text-gray-500">
                                                                    {tx.buyerId?.name?.charAt(0)}
                                                                </div>
                                                                <p className="font-bold text-gray-900">{tx.buyerId?.name}</p>
                                                            </div>
                                                        </td>
                                                        <td className="py-6 font-medium text-gray-600">{tx.vehicleId?.make} {tx.vehicleId?.model}</td>
                                                        <td className="py-6 font-black text-gray-900">${(tx.amount || 0).toLocaleString()}</td>
                                                        <td className="py-6">
                                                            <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-green-50 text-green-600">
                                                                {tx.status}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Tab Content: Users */}
                        {activeTab === "users" && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100">
                                <div className="flex justify-between items-center mb-10">
                                    <h3 className="text-3xl font-black text-gray-900 tracking-tighter">Manage Users</h3>
                                    <div className="flex gap-4">
                                        <div className="px-4 py-2 bg-gray-50 rounded-xl border border-gray-100 text-[10px] font-black text-gray-500 uppercase">
                                            Total: {users.length}
                                        </div>
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-50">
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">User Info</th>
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">ID</th>
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {users.map(u => (
                                                <tr key={u._id} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="py-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-black">
                                                                {u.name?.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <p className="font-black text-gray-900">{u.name}</p>
                                                                <p className="text-xs text-gray-500 font-medium">{u.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-6">
                                                        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                                            u.role === 'admin' ? 'bg-purple-50 text-purple-600' :
                                                            u.role === 'seller' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-600'
                                                        }`}>
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td className="py-6 text-xs font-mono text-gray-400">{u._id}</td>
                                                    <td className="py-6 text-right">
                                                        {u.role !== 'admin' && (
                                                            <button 
                                                                onClick={() => handleDeleteUser(u._id)}
                                                                className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm"
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                        {/* Inventory & Financials would follow similar modern patterns... */}
                        {activeTab === "vehicles" && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {vehicles.map(v => (
                                    <div key={v._id} className="bg-white rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-sm flex">
                                        <div className="w-48 h-full bg-gray-100 relative">
                                            <img src={v.images?.[0] || 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=500&auto=format&fit=crop'} alt={v.model} className="w-full h-full object-cover" />
                                            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest">
                                                {v.status}
                                            </div>
                                        </div>
                                        <div className="flex-1 p-8">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{v.make}</p>
                                                    <h4 className="text-xl font-black text-gray-900 tracking-tighter">{v.model}</h4>
                                                </div>
                                                <button 
                                                    onClick={() => handleDeleteVehicle(v._id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-50">
                                                <div>
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Current Bid</p>
                                                    <p className="text-xl font-black text-gray-900">${(v.currentBid || v.startingBid).toLocaleString()}</p>
                                                </div>
                                                <button onClick={() => navigate(`/vehicle/${v._id}`)} className="p-3 bg-gray-900 text-white rounded-xl hover:bg-black transition-all">
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        )}

                        {activeTab === "transactions" && (
                            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-white rounded-[3rem] p-10 shadow-sm border border-gray-100">
                                <div className="flex justify-between items-center mb-10">
                                    <h3 className="text-3xl font-black text-gray-900 tracking-tighter">Financial Audit</h3>
                                    <div className="px-6 py-3 bg-green-50 text-green-600 rounded-2xl font-black text-sm uppercase tracking-widest">
                                        Total: ${(stats.totalRevenue || 0).toLocaleString()}
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-gray-50">
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Asset</th>
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Parties</th>
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Capital</th>
                                                <th className="pb-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {transactions.map(tx => (
                                                <tr key={tx._id}>
                                                    <td className="py-6">
                                                        <p className="font-black text-gray-900 tracking-tighter">{tx.vehicleId?.make} {tx.vehicleId?.model}</p>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">VIN: {tx._id.slice(-8)}</p>
                                                    </td>
                                                    <td className="py-6">
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-bold text-gray-900 flex items-center"><CheckCircle className="w-3 h-3 mr-2 text-blue-500" /> B: {tx.buyerId?.name}</p>
                                                            <p className="text-xs font-bold text-gray-900 flex items-center"><CheckCircle className="w-3 h-3 mr-2 text-green-500" /> S: {tx.sellerId?.name}</p>
                                                        </div>
                                                    </td>
                                                    <td className="py-6">
                                                        <p className="text-xl font-black text-gray-900">${(tx.amount || 0).toLocaleString()}</p>
                                                        <p className="text-[10px] font-black text-green-600 uppercase tracking-widest">Success</p>
                                                    </td>
                                                    <td className="py-6 text-xs font-bold text-gray-400">{new Date(tx.createdAt).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </motion.div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPortal;
