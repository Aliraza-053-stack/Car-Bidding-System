import React, { createContext, useState, useContext } from "react";

const BidContext = createContext();

export const BidProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [bids, setBids] = useState([]);

  const addEvent = (event) => {
    setEvents([...events, event]);
  };

  const addBid = (event) => {
    setBids([...bids, event]);
  };

  return (
    <BidContext.Provider value={{ events, addEvent, bids, addBid }}>
      {children}
    </BidContext.Provider>
  );
};

export const useBidContext = () => useContext(BidContext);
