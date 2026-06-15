import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./ProfileEvent.css";

const EventDetails = () => {
  const { id: eventId } = useParams();
  const [event, setEvent] = useState(null);
  const [bids, setBids] = useState([]);
  const [outdatedEvents, setOutdatedEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch event details
    const fetchEvent = async () => {
      try {
        const response = await axios.get(`http://localhost:4000/api/events/${eventId}`);
        setEvent(response.data);
      } catch (err) {
        setError("Failed to fetch event details. Please try again.");
      }
    };

    // Fetch bids for the event
    const fetchBids = async () => {
      try {
        const response = await axios.get("http://localhost:4000/api/bids/");
        const eventBids = response.data.filter((bid) => bid.eventId._id === eventId);
        setBids(eventBids);
      } catch (err) {
        setError("Failed to fetch bids. Please try again.");
      }
    };

    // Fetch outdated events
    const fetchOutdatedEvents = async () => {
      try {
        const response = await axios.get("http://localhost:4000/api/events/");
        const currentTimestamp = new Date().getTime();
        const outdated = response.data.filter(
          (event) => new Date(event.endDate).getTime() < currentTimestamp
        );
        setOutdatedEvents(outdated);
      } catch (err) {
        setError("Failed to fetch outdated events. Please try again.");
      }
    };

    fetchEvent();
    fetchBids();
    fetchOutdatedEvents();
  }, [eventId]);

  if (error) {
    return <div className="event-details">{error}</div>;
  }

  if (!event) {
    return <div className="event-details">Loading...</div>;
  }

  return (
    <div className="event-details">
      <h2>{event.title}</h2>
      <p><strong>Description:</strong> {event.description}</p>
      <p><strong>Budget:</strong> ${event.budget}</p>
      <p><strong>Start Date:</strong> {new Date(event.startDate).toLocaleString()}</p>
      <p><strong>End Date:</strong> {new Date(event.endDate).toLocaleString()}</p>
      <p><strong>Status:</strong> {event.status}</p>
      {event.image && <img src={event.image} alt={event.title} className="event-image" />}

      <div className="bids-section">
        <h3>Bids on this Event</h3>
        {bids.length === 0 ? (
          <p>No bids have been placed on this event yet.</p>
        ) : (
          <ul className="bids-list">
            {bids.map((bid) => (
              <li key={bid._id} className="bid-item">
                <p><strong>Organizer Name:</strong> {bid.organizerId.name}</p>
                <p><strong>Bid Amount:</strong> ${bid.bidAmount}</p>
                <p><strong>Bid Time:</strong> {new Date(bid.bidTime).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="outdated-events-section">
        <h3>Outdated Events</h3>
        {outdatedEvents.length === 0 ? (
          <p>No outdated events found.</p>
        ) : (
          <ul className="outdated-events-list">
            {outdatedEvents.map((event) => (
              <li key={event._id} className="outdated-event-item">
                <p><strong>Title:</strong> {event.title}</p>
                <p><strong>Description:</strong> {event.description}</p>
                <p><strong>Budget:</strong> ${event.budget}</p>
                <p><strong>Start Date:</strong> {new Date(event.startDate).toLocaleString()}</p>
                <p><strong>End Date:</strong> {new Date(event.endDate).toLocaleString()}</p>
                <p><strong>Status:</strong> {event.status}</p>
                {event.image && (
                  <img src={event.image} alt={event.title} className="outdated-event-image" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default EventDetails;
