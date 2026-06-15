import React, { createContext, useState, useContext } from "react";

const BidContext = createContext();

export const BidProvider = ({ children }) => {
  const [bids, setBids] = useState([]);

  const addBid = (event) => {
    setBids([...bids, event]);
  };

  return (
    <BidContext.Provider value={{ bids, addBid }}>
      {children}
    </BidContext.Provider>
  );
};

export const useBidContext = () => {
  return useContext(BidContext);
};
