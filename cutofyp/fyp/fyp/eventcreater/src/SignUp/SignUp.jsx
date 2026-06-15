import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./SignUp.css";

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: "",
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
      const response = await axios.post("http://localhost:4000/api/users/signup", formData);
      localStorage.setItem("userId", response.data.user.id);
      localStorage.setItem("token", response.data.token);
      setMessage("User created successfully!");
      navigate("/");
    } catch (error) {
      setMessage("Error creating user: " + (error.response?.data?.error || "Something went wrong!"));
    }
  };

  return (
    <div className="sign-up-container">
      <div className="sign-up-card">
        <h2 className="sign-up-title">Sign Up</h2>
        <form onSubmit={handleSubmit} className="sign-up-form">
          <label className="sign-up-label">
            Name:
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="sign-up-input"
            />
          </label>
          <label className="sign-up-label">
            Email:
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="sign-up-input"
            />
          </label>
          <label className="sign-up-label">
            Password:
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="sign-up-input"
            />
          </label>
          <button type="submit" className="sign-up-button">Sign Up</button>
        </form>
        {message && <p className="sign-up-message">{message}</p>}
      </div>
    </div>
  );
};

export default SignUp;
