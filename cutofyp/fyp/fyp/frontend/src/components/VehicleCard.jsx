import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, Eye, Gauge, Zap, Heart, TrendingUp } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import axios from "axios";

const VehicleCard = ({ vehicle, onQuickView }) => {
  const navigate = useNavigate();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [bids, setBids] = useState([]);

  useEffect(() => {
    axios.get(`http://localhost:4000/api/bids/vehicle/${vehicle._id}`)
      .then(res => setBids(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, [vehicle._id]);

  const handleDetails = () => {
    navigate(`/vehicle/${vehicle._id}`);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(vehicle);
  };

  const calculateTimeLeft = () => {
    let end;
    if (vehicle.auctionEndTime) {
      end = new Date(vehicle.auctionEndTime);
    } else {
      end = new Date(vehicle.createdAt);
      end.setDate(end.getDate() + 3);
    }

    const now = new Date();
    const diff = end - now;
    if (diff <= 0) return "Auction Ended";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h ${minutes}m`;
  };

  return (
    <motion.div
      className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-2xl transition-all duration-500 group cursor-pointer relative"
      whileHover={{ y: -10 }}
      layout
      onClick={handleDetails}
    >
      <div className="relative h-64 overflow-hidden">
        <img
          src={vehicle.images && vehicle.images.length > 0 ? vehicle.images[0] : 'https://images.unsplash.com/photo-1503376763036-066120622c74?q=80&w=2070&auto=format&fit=crop'}
          alt={`${vehicle.make} ${vehicle.model}`}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=2070&auto=format&fit=crop'; }}
        />

        {/* Dynamic Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {vehicle.status === 'available' && (
            <div className="bg-indigo-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center shadow-lg uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-white rounded-full mr-2 animate-pulse"></span> Live
            </div>
          )}
          <div className="bg-white/90 backdrop-blur-md text-slate-900 text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-sm uppercase tracking-wider">
            {vehicle.condition}
          </div>
        </div>

        <div className="absolute top-4 right-4">
          <motion.button
            className={`w-10 h-10 rounded-xl backdrop-blur-md shadow-lg flex items-center justify-center transition-all ${isInWishlist(vehicle._id) ? 'bg-rose-500 text-white' : 'bg-white/80 text-slate-900 hover:bg-white'}`}
            whileTap={{ scale: 0.9 }}
            onClick={handleWishlist}
          >
            <Heart className={`w-4 h-4 ${isInWishlist(vehicle._id) ? 'fill-current' : ''}`} />
          </motion.button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 pr-4">
            <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">{vehicle.make}</p>
            <h3 className="text-xl font-bold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">
              {vehicle.model} <span className="text-slate-400 font-medium ml-1">{vehicle.year}</span>
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Bid</p>
            <p className="text-xl font-bold text-slate-900">${(vehicle.currentBid || vehicle.startingBid || 0).toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-50 mb-6">
          <div className="flex items-center">
            <Gauge className="w-4 h-4 text-slate-400 mr-2" />
            <span className="text-xs font-semibold text-slate-600">{vehicle.mileage?.toLocaleString()} km</span>
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 text-slate-400 mr-2" />
            <span className="text-xs font-semibold text-slate-600">{calculateTimeLeft()}</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {bids.length === 0 ? (
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">No bids yet</span>
            ) : (
              <>
                <div className="flex -space-x-2">
                  {bids.slice(0, 3).map((bid, i) => (
                    <div key={i} className="w-7 h-7 rounded-full border-2 border-white bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm">
                      <span className="text-[9px] font-black text-white">
                        {bid.bidderId?.name ? bid.bidderId.name.charAt(0).toUpperCase() : '?'}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-500" />
                  <span className="text-[10px] font-bold text-slate-500">{bids.length} bid{bids.length !== 1 ? 's' : ''}</span>
                </div>
              </>
            )}
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); onQuickView(vehicle); }}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 underline underline-offset-4 transition-colors"
          >
            Quick View
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default VehicleCard;
