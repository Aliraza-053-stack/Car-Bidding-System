import React, { useState, useEffect } from "react"; 
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Organizer.css";

const Organizer = () => {
  const navigate = useNavigate();
  const [eventDetails, setEventDetails] = useState({
    title: "",
    description: "",
    budget: "",
    startDate: "",
    endDate: "",
    image: null,
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Check if user is logged in by checking localStorage
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("You need to sign in to create an event.");
      navigate("/signin");
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEventDetails({ ...eventDetails, [name]: value });
  };

  const handleImageChange = (e) => {
    setEventDetails({ ...eventDetails, image: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const userId = localStorage.getItem("userId");
  
    if (!userId) {
      alert("You need to sign in to create an event.");
      navigate("/signin");
      return;
    }
  
    // Validate required fields
    if (
      !eventDetails.title ||
      !eventDetails.description ||
      !eventDetails.budget ||
      !eventDetails.startDate ||
      !eventDetails.endDate
    ) {
      setMessage("All fields are required.");
      return;
    }
  
    try {
      const formData = new FormData();
      formData.append("title", eventDetails.title);
      formData.append("description", eventDetails.description);
      formData.append("budget", eventDetails.budget);
      formData.append("startDate", eventDetails.startDate);
      formData.append("endDate", eventDetails.endDate);
      formData.append("createrId", userId);
      if (eventDetails.image) {
        formData.append("image", eventDetails.image);
      }
  
      // Debug log
      for (const pair of formData.entries()) {
        console.log(`${pair[0]}: ${pair[1]}`);
      }
  
      const response = await axios.post("http://localhost:4000/api/events", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
  
      setMessage("Event created successfully!");
      setEventDetails({
        title: "",
        description: "",
        budget: "",
        startDate: "",
        endDate: "",
        image: null,
      });
    } catch (error) {
      setMessage(
        "Error creating event: " + (error.response?.data?.error || "Something went wrong!")
      );
    }
  };
  

  return (
    <div className="organizer">
      <h2>Create a New Event</h2>
      <form className="organizer-form" onSubmit={handleSubmit}>
        <label htmlFor="title">Event Title</label>
        <input
          id="title"
          type="text"
          name="title"
          value={eventDetails.title}
          onChange={handleChange}
          placeholder="Enter event title"
          required
        />

        <label htmlFor="description">Event Description</label>
        <textarea
          id="description"
          name="description"
          value={eventDetails.description}
          onChange={handleChange}
          placeholder="Enter event description"
          required
        ></textarea>

        <label htmlFor="budget">Budget ($)</label>
        <input
          id="budget"
          type="number"
          name="budget"
          value={eventDetails.budget}
          onChange={handleChange}
          placeholder="Enter event budget"
          required
        />

        <label htmlFor="startDate">Start Date and Time</label>
        <input
          id="startDate"
          type="datetime-local"
          name="startDate"
          value={eventDetails.startDate}
          onChange={handleChange}
          required
        />

        <label htmlFor="endDate">End Date and Time</label>
        <input
          id="endDate"
          type="datetime-local"
          name="endDate"
          value={eventDetails.endDate}
          onChange={handleChange}
          required
        />

        <label htmlFor="image">Event Image</label>
        <input
          id="image"
          type="file"
          name="image"
          onChange={handleImageChange}
          accept="image/*"
        />

        <button type="submit">Add Event</button>
      </form>
      {message && <p className="organizer-message">{message}</p>}
    </div>
  );
};

export default Organizer;
