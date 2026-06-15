import React from "react";
import { useNavigate } from "react-router-dom";
import "./EventCard.css";

const EventCard = ({ event }) => {
  const currentDate = new Date();
  const endDate = new Date(event.endDate);
  const navigate = useNavigate();

  // Only display events within the date range
  if (currentDate > endDate) {
    return null;
  }

  const handleDetails = () => {
    navigate(`/event/${event._id}`, { state: { event } });
  };

  return (
    <div className="event-card" onClick={handleDetails}>
      <div className="image-container">
        <img 
          src={event.image || '/default-car-image.jpg'} 
          alt={`${event.make} ${event.model}`} 
          className="event-image" 
          onError={(e) => {
            e.target.src = '/default-car-image.jpg';
          }}
        />
      </div>
      <div className="card-content">
        <h3 className="car-title">{event.make} {event.model}</h3>
        <div className="car-specs">
          <div className="spec-item">
            <span className="spec-label">Year:</span>
            <span className="spec-value">{event.year}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Price:</span>
            <span className="spec-value">${event.budget}</span>
          </div>
          <div className="spec-item">
            <span className="spec-label">Mileage:</span>
            <span className="spec-value">{event.mileage} km</span>
          </div>
        </div>
        <div className="date-section">
          <span className="date-label">Auction ends:</span>
          <span className="date-value">{endDate.toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

export default EventCard;