import React, { useState, useEffect } from "react";  
import axios from "axios";
import "./Profile.css";

const Profile = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      const createrId = localStorage.getItem("userId"); // Get createrId from local storage

      if (!createrId) {
        setError("User not logged in");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`http://localhost:4000/api/events/creator/${createrId}`);
        setEvents(response.data);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to fetch events");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) {
    return <div className="profile">Loading...</div>;
  }

  if (error) {
    return <div className="profile">Error: {error}</div>;
  }

  return (
    <div className="profile">
      <h2>Your Events</h2>
      {events.length === 0 ? (
        <p>No events created yet.</p>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div className="event-card" key={event._id}>
              <img
                src={event.image}
                alt={event.title}
                className="event-image"
              />
              <div className="event-details">
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                <p><em>Created by: {event.createrId.name} ({event.createrId.email})</em></p>
                <p>Budget: ${event.budget}</p>
                <p>Status: <strong>{event.status}</strong></p>
                <p>
                  Start: {new Date(event.startDate).toLocaleString()} <br />
                  End: {new Date(event.endDate).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;
