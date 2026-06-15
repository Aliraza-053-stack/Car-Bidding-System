import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Upload, Car, Calendar, Gauge, Zap, DollarSign, FileText, X } from "lucide-react";
import { useNotification } from "../context/NotificationContext";

const VehicleForm = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [vehicleDetails, setVehicleDetails] = useState({
    make: "",
    model: "",
    year: "",
    mileage: "",
    engineSize: "",
    transmission: "Automatic",
    condition: "Used",
    price: "",
    startingBid: "",
    auctionEndTime: "",
    description: "",
  });
  const [images, setImages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const role = localStorage.getItem("role");
    
    if (!userId) {
      addNotification("Please sign in to list a vehicle.", "error");
      navigate("/signin");
    } else if (role !== 'seller') {
      addNotification("Only sellers can list vehicles. Please register as a seller.", "error");
      navigate("/");
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setVehicleDetails({ ...vehicleDetails, [name]: value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 5) {
        addNotification("You can only upload a maximum of 5 images.", "error");
        return;
    }
    setImages(prev => [...prev, ...files]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");

    try {
      const formData = new FormData();
      Object.keys(vehicleDetails).forEach(key => {
        formData.append(key, vehicleDetails[key]);
      });
      
      formData.append("sellerId", userId);
      
      images.forEach(image => {
        formData.append("images", image);
      });

      await axios.post("http://localhost:4000/api/vehicles", formData, {
        headers: { 
          "Content-Type": "multipart/form-data",
          "Authorization": `Bearer ${token}`
        }
      });

      addNotification("Vehicle listed successfully!", "success");
      navigate("/profile"); 
    } catch (error) {
      addNotification("Failed to list vehicle. Please try again.", "error");
      setMessage("Error: " + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100"
        >
            <div className="bg-gray-900 px-8 py-6">
                <h2 className="text-2xl font-bold text-white flex items-center">
                    <Car className="w-6 h-6 mr-3 text-blue-500" />
                    List a Vehicle
                </h2>
                <p className="text-gray-400 mt-1">Enter your vehicle details to start an auction or sell instantly.</p>
            </div>
            
            <form className="p-8 space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
                        <input type="text" name="make" placeholder="e.g. Toyota" value={vehicleDetails.make} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                        <input type="text" name="model" placeholder="e.g. Camry" value={vehicleDetails.model} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Calendar className="w-4 h-4 mr-1" /> Year</label>
                        <input type="number" name="year" placeholder="e.g. 2022" value={vehicleDetails.year} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Gauge className="w-4 h-4 mr-1" /> Mileage (km)</label>
                        <input type="number" name="mileage" placeholder="e.g. 50000" value={vehicleDetails.mileage} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Zap className="w-4 h-4 mr-1" /> Engine Size</label>
                        <input type="text" name="engineSize" placeholder="e.g. 2.0L" value={vehicleDetails.engineSize} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Transmission</label>
                        <select name="transmission" value={vehicleDetails.transmission} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500">
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                            <option value="CVT">CVT</option>
                            <option value="DCT">DCT</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <select name="condition" value={vehicleDetails.condition} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500">
                        <option value="New">New</option>
                        <option value="Used">Used</option>
                        <option value="Certified Pre-Owned">Certified Pre-Owned</option>
                    </select>
                </div>

                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center"><DollarSign className="w-5 h-5 mr-2 text-green-600" /> Pricing</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Instant Buy Price ($)</label>
                            <input type="number" name="price" placeholder="e.g. 25000" value={vehicleDetails.price} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Starting Bid ($)</label>
                            <input type="number" name="startingBid" placeholder="e.g. 15000" value={vehicleDetails.startingBid} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Auction End Time</label>
                        <input type="datetime-local" name="auctionEndTime" value={vehicleDetails.auctionEndTime} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><FileText className="w-4 h-4 mr-1" /> Description</label>
                    <textarea name="description" placeholder="Detailed description of the vehicle..." value={vehicleDetails.description} onChange={handleChange} required rows="4" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"></textarea>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center"><Upload className="w-4 h-4 mr-1" /> Images (Max 5)</label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-500 transition-colors bg-gray-50">
                        <div className="space-y-1 text-center">
                            <Upload className="mx-auto h-12 w-12 text-gray-400" />
                            <div className="flex text-sm text-gray-600">
                                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                                    <span>Upload files</span>
                                    <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/*" onChange={handleImageChange} />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                            <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                        </div>
                    </div>
                    {images.length > 0 && (
                        <div className="mt-4 grid grid-cols-5 gap-4">
                            {images.map((img, idx) => (
                                <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                                    <img 
                                        src={URL.createObjectURL(img)} 
                                        alt={`Preview ${idx}`} 
                                        className="w-full h-full object-cover" 
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? "Listing..." : "List Vehicle"}
                </button>
            </form>
            {message && <div className="bg-red-50 text-red-600 p-4 text-center border-t border-red-100">{message}</div>}
        </motion.div>
      </div>
    </div>
  );
};

export default VehicleForm;
