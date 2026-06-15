import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";

import { BidProvider } from "./context/BidContext";
import { WishlistProvider } from "./context/WishlistContext";
import { NotificationProvider } from "./context/NotificationContext";
import VehicleList from "./components/VehicleList"; // Updated
import VehicleDetails from "./components/VehicleDetails"; // Updated
import Chat from "./components/Chat";
import Profile from "./components/Profile";
import AdminPortal from "./components/AdminPortal";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Organizer from "./pages/Organizer";
import ProfileEvent from "./components/ProfileEvent";
import Terms from "./components/Terms";
import Privacy from "./components/Privacy";
import Contact from "./components/Contact";

// Replace with your Stripe publishable key
const stripePromise = loadStripe("pk_test_51PaePxCaWz00BLNq46V9vFgbjvTUUIo1o2VUt55oue2Zjh7IBB5Sv4KKrJbzv3DKXV9hdfLynLsusvDmvPdffULb00zsrmLxtQ");

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem("userId"));
  const role = localStorage.getItem("role");

  // Protected Route Component
  const ProtectedRoute = ({ children, allowedRoles }) => {
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("role");

    if (!userId) return <Navigate to="/signin" replace />;
    if (allowedRoles && !allowedRoles.includes(userRole)) return <Navigate to="/" replace />;
    
    return children;
  };

  return (
    <BidProvider>
      <NotificationProvider>
        <WishlistProvider>
          <Router>
            <Header isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} />
            <Routes>
              <Route path="/" element={<VehicleList />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/signin" element={<SignIn setIsAuthenticated={setIsAuthenticated} />} />
              <Route path="/signup" element={<SignUp />} />
              
              {/* Authenticated Routes */}
              <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              
              {/* Role-Specific Routes */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminPortal /></ProtectedRoute>} />
              <Route path="/create" element={<ProtectedRoute allowedRoles={['seller']}><Organizer /></ProtectedRoute>} />
              
              <Route
                path="/vehicle/:id"
                element={
                  <Elements stripe={stripePromise}>
                    <VehicleDetails />
                  </Elements>
                }
              />
              <Route path="/event-details/:id" element={<ProfileEvent />} />
            </Routes>
            <Footer />
          </Router>
        </WishlistProvider>
      </NotificationProvider>
    </BidProvider>
  );
};

export default App;
