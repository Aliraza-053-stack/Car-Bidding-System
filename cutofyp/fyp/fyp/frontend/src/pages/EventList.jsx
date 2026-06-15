import React from "react";
import "./EventList.css";
import EventCard from "./EventCard";
import { useBidContext } from "../context/BidContext";

const EventList = () => {
  const { events, addBid } = useBidContext();

  const handleBid = (event) => {
    addBid(event);
    alert(`You placed a bid on ${event.title}`);
  };

  return (
    <div className="event-list">
      {events.length === 0 ? (
        <p>No events available. Organizers, add new events!</p>
      ) : (
        events.map((event, idx) => (
          <EventCard key={idx} event={event} onBid={handleBid} />
        ))
      )}
    </div>
  );
};

export default EventList;
