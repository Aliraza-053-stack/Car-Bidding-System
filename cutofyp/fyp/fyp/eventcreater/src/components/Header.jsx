import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Header.css";

const Header = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    navigate("/signin");
  };

  const userId = localStorage.getItem("userId");

  return (
    <header className="header">
      <div className="header-container">
        <h1 className="header-title">Event Bidding</h1>
        <nav className="nav">
          <Link to="/organizer" className="nav-link">Add</Link>
          <Link to="/chat" className="nav-link">Chat</Link>
          <Link to="/profile" className="nav-link">Profile</Link>
          {userId ? (
            <button className="nav-link logout-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/signin" className="nav-link">Sign In</Link>
              <Link to="/signup" className="nav-link">Sign Up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
