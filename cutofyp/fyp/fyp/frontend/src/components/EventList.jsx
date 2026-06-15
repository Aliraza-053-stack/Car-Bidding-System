import React, { useState, useEffect } from "react";
import axios from "axios";
import "./EventList.css";
import EventCard from "./EventCard";
import { useBidContext } from "../context/BidContext";

const EventList = () => {
  const { addBid } = useBidContext();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get("http://localhost:4000/api/events/");
        setEvents(response.data);
      } catch (err) {
        setError("Failed to fetch events. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleBid = (event) => {
    addBid(event);
    alert(`You placed a bid on ${event.title}`);
  };

  if (loading) return <div>Loading events...</div>;
  if (error) return <div>{error}</div>;

  return (
    <div className="event-list">
      {events.map((event) => (
        <EventCard key={event._id} event={event} onBid={handleBid} />
      ))}
    </div>
  );
};

export default EventList;
