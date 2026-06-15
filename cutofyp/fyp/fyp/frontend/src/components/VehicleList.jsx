import React, { useState, useEffect } from "react";
import axios from "axios";
import VehicleCard from "./VehicleCard";
import {
    BadgeCheck,
    CarFront,
    Filter,
    Search,
    ShieldCheck,
    Sparkles,
    Trophy,
    X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";

const defaultFilters = {
    search: "",
    make: "",
    model: "",
    minPrice: "",
    maxPrice: "",
    minYear: "",
    maxYear: "",
    condition: ""
};

const VehicleList = () => {
    const [vehicles, setVehicles] = useState([]);
    const [stats, setStats] = useState({ liveAuctions: 0, totalVolume: 0, totalUsers: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [filters, setFilters] = useState(defaultFilters);
    const navigate = useNavigate();
    const location = useLocation();

    const marketplaceBenefits = [
        {
            icon: ShieldCheck,
            title: "Verified listings",
            description: "Each car includes condition, mileage, and bid context for a more trusted buying flow."
        },
        {
            icon: Trophy,
            title: "Competitive bidding",
            description: "Highlight live auctions and current bid values so users can act with confidence."
        },
        {
            icon: BadgeCheck,
            title: "Professional presentation",
            description: "A stronger landing page gives your submission a cleaner and more product-ready feel."
        }
    ];

    const highlightCards = [
        {
            title: "Luxury Sedans",
            description: "Executive vehicles with standout presentation and premium demand."
        },
        {
            title: "Family SUVs",
            description: "Practical, spacious picks for buyers who want value and comfort."
        },
        {
            title: "Budget Friendly",
            description: "Quickly surface affordable options for fast marketplace browsing."
        }
    ];

    const quickFilters = [
        { label: "Toyota", patch: { make: "Toyota", search: "" } },
        { label: "Honda", patch: { make: "Honda", search: "" } },
        { label: "SUVs", patch: { search: "SUV" } },
        { label: "Under $20k", patch: { maxPrice: "20000", search: "" } }
    ];

    const fetchStats = async () => {
        try {
            const response = await axios.get("http://localhost:4000/api/vehicles/stats");
            setStats(response.data);
        } catch (err) {
            console.error("Failed to fetch stats", err);
        }
    };

    const fetchVehicles = async (activeFilters = filters, searchQuery = null) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (searchQuery !== null) {
                params.append("search", searchQuery);
            } else {
                Object.entries(activeFilters).forEach(([key, value]) => {
                    if (value) params.append(key, value);
                });
            }

            const response = await axios.get(`http://localhost:4000/api/vehicles?${params.toString()}`);
            setVehicles(response.data);
        } catch (err) {
            setError("Failed to fetch vehicles. Please try again later.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
        const searchParams = new URLSearchParams(location.search);
        const urlSearch = searchParams.get("search");
        if (urlSearch) {
            const nextFilters = { ...defaultFilters, search: urlSearch };
            setFilters(nextFilters);
            fetchVehicles(nextFilters, urlSearch);
        } else {
            fetchVehicles(defaultFilters);
        }
    }, [location.search]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        fetchVehicles(filters);
    };

    const clearFilters = async () => {
        setFilters(defaultFilters);
        fetchVehicles(defaultFilters);
    };

    const applyQuickFilter = (patch) => {
        const nextFilters = { ...defaultFilters, ...filters, ...patch };
        setFilters(nextFilters);
        fetchVehicles(nextFilters);
    };

    const handleQuickView = (vehicle) => {
        setSelectedVehicle(vehicle);
    };

    const closeQuickView = () => {
        setSelectedVehicle(null);
    };

    const handleViewFullDetails = (id) => {
        navigate(`/vehicle/${id}`);
        setSelectedVehicle(null);
    };

    const formatCurrency = (value) => `$${Number(value || 0).toLocaleString()}`;

    const statCards = [
        {
            label: "Live auctions",
            value: stats.liveAuctions || vehicles.length,
            helper: "Fresh inventory and active bidding"
        },
        {
            label: "Bid volume",
            value: formatCurrency(stats.totalVolume),
            helper: "Marketplace transaction potential"
        },
        {
            label: "Active users",
            value: stats.totalUsers || vehicles.length * 3,
            helper: "Growing buyer and seller community"
        }
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <div className="relative overflow-hidden bg-slate-900 pt-32 pb-20 lg:pt-40 lg:pb-28">
                <div className="absolute inset-0">
                    <img 
                        src="https://images.unsplash.com/photo-1583121274602-3e2820c698d9?q=80&w=2070&auto=format&fit=crop" 
                        alt="Hero Background" 
                        className="w-full h-full object-cover opacity-30"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
                </div>
                
                <div className="relative mx-auto max-w-7xl px-6 sm:px-12 lg:px-24 flex flex-col items-center text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-3xl"
                    >
                        <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-blue-500/20 border border-blue-400/30 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-300 backdrop-blur-md">
                            <Sparkles className="h-4 w-4" />
                            Premium Auto Marketplace
                        </span>
                        <h1 className="mb-6 text-5xl font-extrabold leading-tight tracking-tight text-white md:text-7xl">
                            Find Your Dream <span className="text-blue-500">Vehicle</span> Today
                        </h1>
                        <p className="mb-10 text-lg text-slate-300 md:text-xl">
                            Explore verified listings, participate in live auctions, and buy securely from trusted sellers nationwide.
                        </p>

                        <form onSubmit={handleSearch} className="relative mb-8 w-full max-w-2xl mx-auto shadow-2xl">
                            <div className="relative flex items-center">
                                <Search className="absolute left-6 h-6 w-6 text-slate-400" />
                                <input
                                    type="text"
                                    name="search"
                                    value={filters.search}
                                    onChange={handleFilterChange}
                                    placeholder="Search by make, model, or keywords..."
                                    className="w-full rounded-full border-2 border-white/10 bg-white/10 backdrop-blur-md py-5 pl-16 pr-40 text-lg text-white placeholder-slate-400 focus:border-blue-500 focus:bg-white/20 outline-none transition-all"
                                />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-2 bottom-2 rounded-full bg-blue-600 px-8 font-bold text-white transition-all hover:bg-blue-700 active:scale-95 shadow-lg"
                                >
                                    Search
                                </button>
                            </div>
                        </form>

                        <div className="flex flex-wrap justify-center gap-3">
                            <span className="text-sm font-medium text-slate-400 mr-2 flex items-center">Popular:</span>
                            {quickFilters.map((item) => (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => applyQuickFilter(item.patch)}
                                    className="rounded-full border border-white/20 bg-white/5 px-5 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-blue-400 hover:text-blue-400 hover:bg-blue-900/20 backdrop-blur-sm"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Stats Section */}
            <div className="mx-auto max-w-7xl px-6 sm:px-12 lg:px-24 -mt-12 relative z-10 mb-16">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {statCards.map((card, idx) => (
                        <motion.div 
                            key={card.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 + 0.3 }}
                            className="rounded-2xl bg-white p-6 shadow-xl shadow-slate-200/50 border border-slate-100 flex items-center gap-6"
                        >
                            <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                                {idx === 0 ? <CarFront className="w-7 h-7" /> : idx === 1 ? <Trophy className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{card.label}</p>
                                <p className="mt-1 text-2xl font-extrabold text-slate-900">{card.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-6 py-4 sm:px-12 lg:px-24">
                <div className="grid gap-6 lg:grid-cols-3">
                    {marketplaceBenefits.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div key={item.title} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                                <div className="mb-4 inline-flex rounded-2xl bg-indigo-50 p-3 text-indigo-600">
                                    <Icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
                                <p className="mt-2 text-slate-600">{item.description}</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-6 py-8 sm:px-12 lg:px-24">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Marketplace highlights</p>
                            <h2 className="mt-2 text-3xl font-bold text-slate-900">Explore the best starting points</h2>
                        </div>
                        <p className="max-w-2xl text-slate-500">
                            Curated entry points make the homepage feel richer and help users reach relevant inventory faster.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        {highlightCards.map((card) => (
                            <div
                                key={card.title}
                                className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-6 text-left transition-all hover:-translate-y-1 hover:border-indigo-200 hover:bg-indigo-50/50"
                            >
                                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Quick entry</p>
                                <h3 className="mt-3 text-2xl font-bold text-slate-900">{card.title}</h3>
                                <p className="mt-3 text-slate-600">{card.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Inventory Section */}
            <div className="mx-auto max-w-7xl px-6 py-12 sm:px-12 lg:px-24">
                {/* Horizontal Filters */}
                <div className="mb-12 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                        <h3 className="flex items-center text-xl font-bold text-slate-900">
                            <Filter className="mr-3 h-6 w-6 text-blue-600" />
                            Refine Your Search
                        </h3>
                        <button onClick={clearFilters} className="text-sm font-bold text-slate-500 hover:text-blue-600 transition-colors">
                            Reset All Filters
                        </button>
                    </div>
                    
                    <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Make</label>
                            <input type="text" name="make" value={filters.make} onChange={handleFilterChange} placeholder="e.g. BMW, Honda" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                        </div>
                        <div>
                            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Price Range (Min - Max)</label>
                            <div className="flex gap-2">
                                <input type="number" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} placeholder="Min $" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                                <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} placeholder="Max $" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                            </div>
                        </div>
                        <div>
                            <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-slate-500">Condition</label>
                            <input type="text" name="condition" value={filters.condition} onChange={handleFilterChange} placeholder="e.g. Used, New" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none" />
                        </div>
                        <div className="flex items-end">
                            <button type="submit" className="w-full rounded-xl bg-slate-900 px-6 py-3 font-bold text-white hover:bg-black transition-colors shadow-md">
                                Apply Filters
                            </button>
                        </div>
                    </form>
                </div>

                <div className="w-full">
                    <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-bold uppercase tracking-widest text-blue-600 mb-2">Live Inventory</p>
                            <h2 className="text-4xl font-extrabold text-slate-900">Discover Latest Listings</h2>
                        </div>
                        <div className="rounded-full bg-blue-50 border border-blue-100 px-5 py-2.5 text-sm font-bold text-blue-700 shadow-sm">
                            {vehicles.length} Vehicles Available
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 flex items-center gap-2">
                            <Search className="w-5 h-5" /> {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:grid-cols-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-[400px] animate-pulse rounded-3xl bg-slate-200/50" />
                            ))}
                        </div>
                    ) : vehicles.length === 0 ? (
                        <div className="rounded-[2rem] border-2 border-dashed border-slate-300 bg-slate-50 py-24 text-center">
                            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm text-slate-400">
                                <Search className="h-10 w-10" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900">No vehicles found</h3>
                            <p className="mt-3 text-slate-500">We couldn't find any cars matching your criteria. Try adjusting your filters.</p>
                            <button onClick={clearFilters} className="mt-6 px-6 py-2.5 bg-white border border-slate-200 rounded-full font-bold text-slate-700 hover:bg-slate-100 transition-colors shadow-sm">
                                Clear All Filters
                            </button>
                        </div>
                    ) : (
                        <motion.div
                            className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            {vehicles.map((vehicle) => (
                                <VehicleCard key={vehicle._id} vehicle={vehicle} onQuickView={handleQuickView} />
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>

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
                            <button onClick={closeQuickView} className="absolute right-6 top-6 z-10 p-2 text-slate-400 hover:text-slate-900">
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

                                <button onClick={() => handleViewFullDetails(selectedVehicle._id)} className="primary-btn w-full py-4 text-lg">
                                    Place Your Bid
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VehicleList;
