import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { BidProvider } from "./context/BidContext";
import EventList from "./components/EventList";
import Chat from "./components/Chat";
import Profile from "./components/Profile";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Organizer from "./components/Organizer";
import SignIn from "./SignIn/SignIn";
import SignUp from "./SignUp/SignUp";

const App = () => {
  return (
    <BidProvider>
      <Router>
        <Header />
        <Routes>
          <Route path="/" element={<EventList />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/organizer" element={<Organizer />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
        </Routes>
        <Footer />
      </Router>
    </BidProvider>
  );
};

export default App;
