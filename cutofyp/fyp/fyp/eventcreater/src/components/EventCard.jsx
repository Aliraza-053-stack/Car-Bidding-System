import React from "react";
import "./EventCard.css";

const EventCard = ({ event, onBid }) => {
  return (
    <div className="event-card">
      <img src={event.image} alt={event.name} />
      <h3>{event.name}</h3>
      <p>Price: {event.price}</p>
      <p>Location: {event.location}</p>
      <button onClick={() => onBid(event)}>Bid</button>
    </div>
  );
};

export default EventCard;
