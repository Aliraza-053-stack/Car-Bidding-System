import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu, User, LogOut, Heart, Shield, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { useWishlist } from "../context/WishlistContext";
import { useNotification } from "../context/NotificationContext";
import { MessageSquare } from "lucide-react";

const Header = ({ isAuthenticated, setIsAuthenticated }) => {
  const navigate = useNavigate();
  const { wishlist } = useWishlist();
  const [role, setRole] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const { notifications, unreadCount, markAllAsRead, clearReadNotifications } = useNotification();

  useEffect(() => {
    const userRole = localStorage.getItem("role");
    setRole(userRole);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    
    const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            setIsDropdownOpen(false);
        }
        if (notifRef.current && !notifRef.current.contains(event.target)) {
            clearReadNotifications();
            setIsNotifOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
        window.removeEventListener("scroll", handleScroll);
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    const currentRole = localStorage.getItem("role");

    if (!isAuthenticated || !userId || !token || currentRole === "admin") {
      setChatUnreadCount(0);
      return undefined;
    }

    const authConfig = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    const normalizeContact = (user) => {
      if (!user) return null;
      const id = typeof user === "string" ? user : user._id;
      if (!id) return null;
      return { _id: id, name: user.name || "User" };
    };

    const loadUnreadChats = async () => {
      try {
        const lastReadAt = Number(localStorage.getItem("chatLastReadAt") || 0);
        const userResponse = await axios.get(`http://localhost:4000/api/users/${userId}`, authConfig);
        const currentUser = userResponse.data;
        let contacts = [];

        if (currentUser.role === "buyer") {
          const bidsResponse = await axios.get(`http://localhost:4000/api/bids/user/${userId}`);
          const sellerIds = [...new Set(
            (bidsResponse.data || [])
              .map((bid) => bid.vehicleId?.sellerId)
              .filter(Boolean)
              .map((id) => String(id))
          )];
          contacts = sellerIds.map((id) => normalizeContact({ _id: id })).filter(Boolean);
        } else if (currentUser.role === "seller") {
          const vehiclesResponse = await axios.get(`http://localhost:4000/api/vehicles?sellerId=${userId}`);
          const bidsPerVehicle = await Promise.all(
            (vehiclesResponse.data || []).map((vehicle) =>
              axios
                .get(`http://localhost:4000/api/bids/vehicle/${vehicle._id}`)
                .then((response) => response.data || [])
                .catch(() => [])
            )
          );

          const uniqueBidders = new Map();
          bidsPerVehicle.flat().forEach((bid) => {
            const bidder = normalizeContact(bid.bidderId);
            if (bidder && !uniqueBidders.has(bidder._id)) {
              uniqueBidders.set(bidder._id, bidder);
            }
          });
          contacts = Array.from(uniqueBidders.values());
        }

        const conversations = await Promise.all(
          contacts.map((contact) =>
            axios
              .get(`http://localhost:4000/api/chats/${userId}/${contact._id}`)
              .then((response) => response.data?.messages || [])
              .catch(() => [])
          )
        );

        const unreadConversations = conversations.filter((messages) =>
          (messages || []).some((message) => {
            const senderId = typeof message.sender === "string" ? message.sender : message.sender?._id;
            const messageTime = new Date(message.timestamp || 0).getTime();
            return senderId && senderId !== userId && messageTime > lastReadAt;
          })
        ).length;

        setChatUnreadCount(unreadConversations);
      } catch (error) {
        console.error("Failed to load unread chats", error);
      }
    };

    loadUnreadChats();
    const interval = setInterval(loadUnreadChats, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated, isNotifOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    setIsAuthenticated(false);
    setIsDropdownOpen(false);
    navigate("/signin");
  };

  const handleNotificationsToggle = () => {
    if (!isNotifOpen) {
      markAllAsRead();
    } else {
      clearReadNotifications();
    }
    setIsNotifOpen(!isNotifOpen);
  };

  const markChatsAsRead = () => {
    localStorage.setItem("chatLastReadAt", Date.now().toString());
    setChatUnreadCount(0);
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? "bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 py-3" 
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div 
            className="flex-shrink-0 flex items-center cursor-pointer group" 
            onClick={() => navigate("/")}
          >
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mr-3 group-hover:rotate-6 transition-all duration-300 shadow-lg shadow-indigo-200">
                <Shield className="text-white h-6 w-6" />
            </div>
            <span className={`text-2xl font-bold tracking-tight transition-colors duration-300 ${isScrolled ? 'text-slate-900' : 'text-white'}`}>
              Car<span className="text-indigo-600">Bidding</span>
            </span>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`text-sm font-semibold transition-all hover:text-indigo-600 ${isScrolled ? 'text-slate-600' : 'text-white/90'}`}
            >
              Marketplace
            </Link>

            {role === "seller" && (
              <Link 
                to="/create" 
                className={`text-sm font-semibold transition-all hover:text-indigo-600 ${isScrolled ? 'text-slate-600' : 'text-white/90'}`}
              >
                Sell
              </Link>
            )}

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                {role !== 'admin' && (
                  <>
                    <Link 
                      to="/profile" 
                      className={`p-2 rounded-lg transition-all relative ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}
                    >
                      <Heart className="h-5 w-5" />
                      {wishlist.length > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                              {wishlist.length}
                          </span>
                      )}
                    </Link>
                  </>
                )}
                
                <Link 
                  to="/chat" 
                  className={`p-2 rounded-lg transition-all relative ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}
                  onClick={markChatsAsRead}
                >
                  <MessageSquare className="h-5 w-5" />
                  {chatUnreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] font-bold h-4 min-w-4 px-1 rounded-full flex items-center justify-center">
                      {chatUnreadCount}
                    </span>
                  )}
                </Link>

                {role !== 'admin' && (
                  <>
                    {/* Notification */}
                    <div className="relative" ref={notifRef}>
                        <button 
                            onClick={handleNotificationsToggle}
                            className={`p-2 rounded-lg transition-all relative ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}
                        >
                            <Bell className="h-5 w-5" />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-indigo-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        <AnimatePresence>
                            {isNotifOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute right-0 mt-4 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 overflow-hidden"
                                >
                                    <div className="px-4 py-3 border-b border-slate-50 flex justify-between items-center">
                                        <p className="text-xs font-bold text-slate-400 uppercase">Notifications</p>
                                    </div>
                                    <div className="max-h-80 overflow-y-auto">
                                        {notifications?.length > 0 ? (
                                            notifications.map(notif => (
                                                <div key={notif.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer">
                                                    <p className="text-sm font-bold text-slate-900">{notif.type}</p>
                                                    <p className="text-xs text-slate-500 line-clamp-2">{notif.message}</p>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-8 text-center">
                                                <Bell className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                                                <p className="text-sm text-slate-400">No notifications</p>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                  </>
                )}

                <div className="relative" ref={dropdownRef}>
                    <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center focus:outline-none"
                    >
                        <div className="h-9 w-9 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-100">
                            <User className="h-5 w-5 text-white" />
                        </div>
                    </button>

                    <AnimatePresence>
                        {isDropdownOpen && (
                            <motion.div 
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 mt-4 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50"
                            >
                                <div className="px-4 py-3 border-b border-slate-50">
                                    <p className="text-xs font-bold text-slate-400 uppercase">Profile</p>
                                    <p className="text-sm font-bold text-slate-900 truncate">{localStorage.getItem('userName') || 'User'}</p>
                                </div>
                                <Link 
                                    to={role === 'admin' ? "/admin" : "/profile"}
                                    className="flex items-center px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                                    onClick={() => setIsDropdownOpen(false)}
                                >
                                    <User className="w-4 h-4 mr-3" /> Dashboard
                                </Link>
                                <button 
                                    onClick={handleLogout}
                                    className="flex items-center w-full px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                                >
                                    <LogOut className="w-4 h-4 mr-3" /> Sign Out
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  to="/signin" 
                  className={`px-5 py-2 text-sm font-semibold transition-all ${isScrolled ? 'text-slate-600 hover:text-indigo-600' : 'text-white/90 hover:text-white'}`}
                >
                  Sign In
                </Link>
                <Link 
                  to="/signup" 
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-200 active:scale-95"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 rounded-lg"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className={isScrolled ? 'text-slate-900' : 'text-white'} />
            ) : (
              <Menu className={isScrolled ? 'text-slate-900' : 'text-white'} />
            )}
          </button>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden mt-4 rounded-3xl border border-white/20 bg-slate-950/90 backdrop-blur-xl shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-white/10">
                <p className="text-white font-semibold">Car Bidding</p>
                <p className="text-slate-400 text-sm">Live car auctions and verified marketplace listings.</p>
              </div>

              <div className="flex flex-col p-3">
                <Link
                  to="/"
                  className="px-4 py-3 rounded-2xl text-white hover:bg-white/10 transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Marketplace
                </Link>

                {role === "seller" && (
                  <Link
                    to="/create"
                    className="px-4 py-3 rounded-2xl text-white hover:bg-white/10 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sell Vehicle
                  </Link>
                )}

                {isAuthenticated ? (
                  <>
                    {role !== "admin" && (
                      <Link
                        to={role === "admin" ? "/admin" : "/profile"}
                        className="px-4 py-3 rounded-2xl text-white hover:bg-white/10 transition-colors"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Dashboard
                      </Link>
                    )}
                    <Link
                      to="/chat"
                      className="px-4 py-3 rounded-2xl text-white hover:bg-white/10 transition-colors"
                      onClick={() => {
                        markChatsAsRead();
                        setIsMobileMenuOpen(false);
                      }}
                    >
                      Messages
                      {chatUnreadCount > 0 ? ` (${chatUnreadCount})` : ""}
                    </Link>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleLogout();
                      }}
                      className="mx-1 mt-2 rounded-2xl bg-rose-500 px-4 py-3 text-left font-medium text-white hover:bg-rose-600 transition-colors"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-3 p-2">
                    <Link
                      to="/signin"
                      className="rounded-2xl border border-white/10 px-4 py-3 text-center text-white hover:bg-white/10 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/signup"
                      className="rounded-2xl bg-indigo-600 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-700 transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};


export default Header;
