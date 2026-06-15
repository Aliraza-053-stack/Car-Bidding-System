import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Send, User, MessageSquare } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const getSenderId = (message) => {
  if (!message) return "";
  if (typeof message.sender === "string") return message.sender;
  if (message.sender?._id) return message.sender._id;
  if (message.senderId) return message.senderId;
  return "";
};

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [secondUser, setSecondUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("userId");
  const token = localStorage.getItem("token");
  const location = useLocation();
  const navigate = useNavigate();

  const sellerId = location.state?.sellerId;
  const vehicleTitle = location.state?.vehicleTitle;
  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  const conversationHint = useMemo(() => {
    if (vehicleTitle) {
      return `Conversation about ${vehicleTitle}`;
    }
    return "Start a conversation from any vehicle page or your buyer dashboard.";
  }, [vehicleTitle]);

  const normalizeContact = (user) => {
    if (!user) return null;
    const id = typeof user === "string" ? user : user._id;
    if (!id) return null;
    return {
      _id: id,
      name: user.name || "User",
      role: user.role || "",
      email: user.email || "",
    };
  };

  const markChatAsRead = () => {
    localStorage.setItem("chatLastReadAt", Date.now().toString());
  };

  const loadConversation = async (targetUser) => {
    const normalizedTarget = normalizeContact(targetUser);
    if (!userId || !normalizedTarget?._id) return;

    try {
      const [targetUserResponse, chatResponse] = await Promise.all([
        axios.get(`http://localhost:4000/api/users/${normalizedTarget._id}`, authConfig),
        axios.get(`http://localhost:4000/api/chats/${userId}/${normalizedTarget._id}`)
      ]);

      setSecondUser(targetUserResponse.data);
      setMessages(chatResponse.data.messages || []);
      setError("");
      markChatAsRead();
    } catch (err) {
      console.error("Chat load error:", err);
      setError("Unable to load this conversation right now.");
    } finally {
      setLoading(false);
    }
  };

  const loadContacts = async () => {
    if (!userId || !token) return [];

    try {
      const response = await axios.get(`http://localhost:4000/api/chats/user/${userId}/contacts`, authConfig);
      return (response.data || []).map(normalizeContact).filter(Boolean);
    } catch (err) {
      console.error("Contact load error:", err);
      return [];
    }
  };

  useEffect(() => {
    if (!userId) {
      navigate("/signin");
      return;
    }

    const initializeChat = async () => {
      setLoading(true);
      const availableContacts = await loadContacts();
      setContacts(availableContacts);

      const preferredContact =
        availableContacts.find((contact) => contact._id === sellerId) ||
        (sellerId ? { _id: sellerId } : availableContacts[0]);

      if (preferredContact?._id) {
        await loadConversation(preferredContact);
      } else {
        setSecondUser(null);
        setMessages([]);
        setError("");
        setLoading(false);
      }
    };

    initializeChat();
  }, [userId, sellerId, token, navigate]);

  useEffect(() => {
    if (!secondUser?._id) return undefined;
    markChatAsRead();

    const interval = setInterval(() => {
      loadConversation(secondUser);
    }, 3000);

    return () => clearInterval(interval);
  }, [secondUser?._id]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!userId || !secondUser?._id || !input.trim()) return;

    try {
      const response = await axios.post(
        `http://localhost:4000/api/chats/${userId}/${secondUser._id}`,
        {
          senderId: userId,
          message: input.trim(),
        }
      );
      setMessages(response.data.messages || []);
      setInput("");
      setError("");
      markChatAsRead();
    } catch (err) {
      console.error(err);
      setError("Failed to send message.");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-50 pt-24 flex justify-center items-center">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-indigo-600 border-t-transparent"></div>
    </div>
  );

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto h-[700px] flex gap-6">
            {/* Sidebar (Optional, for future multiple chats) */}
            <div className="hidden md:flex w-80 bg-white rounded-3xl border border-slate-100 shadow-sm flex-col overflow-hidden">
                <div className="p-6 border-b border-slate-50">
                    <h2 className="text-xl font-bold text-slate-900">Conversations</h2>
                </div>
                <div className="flex-1 overflow-y-auto p-3">
                    {contacts.length === 0 ? (
                      <div className="px-4 py-10 text-center text-slate-400">
                        <MessageSquare className="mx-auto mb-3 h-8 w-8 opacity-25" />
                        <p className="text-sm font-medium">No conversations yet</p>
                      </div>
                    ) : (
                      contacts.map((contact) => (
                        <button
                          key={contact._id}
                          type="button"
                          onClick={() => loadConversation(contact)}
                          className={`flex w-full items-center rounded-2xl border p-3 text-left transition-colors ${
                            secondUser?._id === contact._id
                              ? "border-indigo-100 bg-indigo-50"
                              : "border-transparent hover:bg-slate-50"
                          }`}
                        >
                          <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white">
                            <User className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <h3 className="truncate font-bold text-slate-900">{contact.name}</h3>
                            <p className="text-xs font-medium capitalize text-slate-500">{contact.role || "Contact"}</p>
                          </div>
                        </button>
                      ))
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between bg-white">
                    <div className="flex items-center">
                        <div className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mr-4">
                            <User className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">{secondUser?.name || "Select a chat"}</h2>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                              {secondUser ? conversationHint : "Inbox"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 space-y-4">
                    {!secondUser ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400">
                            <MessageSquare className="w-12 h-12 mb-4 opacity-20" />
                            <p className="text-sm font-medium">{error || "Open a seller inbox from a vehicle page, your bids, or the conversation list."}</p>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="h-full flex items-center justify-center">
                            <p className="text-sm font-bold text-slate-400 bg-white px-4 py-2 rounded-full shadow-sm">Say hello to {secondUser.name}!</p>
                        </div>
                    ) : (
                        messages.map((msg, index) => (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                key={index} 
                                className={`flex ${getSenderId(msg) === userId ? "justify-end" : "justify-start"}`}
                            >
                                <div 
                                    className={`max-w-[80%] px-5 py-3 rounded-2xl ${
                                        getSenderId(msg) === userId 
                                            ? "bg-indigo-600 text-white rounded-tr-none shadow-indigo-100 shadow-lg" 
                                            : "bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-sm"
                                    }`}
                                >
                                    <p className="text-sm leading-relaxed">{msg.message}</p>
                                    <p className={`text-[10px] mt-1.5 font-bold uppercase tracking-tighter ${getSenderId(msg) === userId ? "text-indigo-200" : "text-slate-400"}`}>
                                        {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ""}
                                    </p>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Input Area */}
                {secondUser && (
                    <div className="p-4 bg-white border-t border-slate-50">
                        <form onSubmit={handleSend} className="flex items-center gap-3">
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Write your message..." 
                                className="flex-1 px-5 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none text-sm font-medium"
                            />
                            <button 
                                type="submit"
                                disabled={!input.trim()}
                                className="p-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:opacity-50"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};


export default Chat;
