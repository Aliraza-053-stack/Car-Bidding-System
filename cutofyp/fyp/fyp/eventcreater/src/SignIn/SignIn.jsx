import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./SignIn.css";

const SignIn = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:4000/api/users/signin", formData);
      localStorage.setItem("userId", response.data.user.id);
      localStorage.setItem("token", response.data.token);
      setMessage("Login successful!");
      navigate("/");
    } catch (error) {
      setMessage("Error: " + (error.response?.data?.error || "Something went wrong!"));
    }
  };

  return (
    <div className="sign-in-container">
      <div className="sign-in-card">
        <h2 className="sign-in-title">Sign In</h2>
        <form onSubmit={handleSubmit} className="sign-in-form">
          <label className="sign-in-label">
            Email:
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="sign-in-input"
            />
          </label>
          <label className="sign-in-label">
            Password:
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="sign-in-input"
            />
          </label>
          <button type="submit" className="sign-in-button">
            Sign In
          </button>
        </form>
        {message && <p className="sign-in-message">{message}</p>}
      </div>
    </div>
  );
};

export default SignIn;
