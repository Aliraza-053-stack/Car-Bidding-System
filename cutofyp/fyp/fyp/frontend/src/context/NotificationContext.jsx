import React, { createContext, useState, useContext, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCircle, AlertCircle } from 'lucide-react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [notifications, setNotifications] = useState([]);

    const addNotification = useCallback((message, type = 'info') => {
        const id = Date.now();
        setNotifications(prev => [{ id, message, type, createdAt: Date.now(), read: false }, ...prev]);
    }, []);

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
    }, []);

    const clearReadNotifications = useCallback(() => {
        setNotifications(prev => prev.filter(notification => !notification.read));
    }, []);

    const unreadCount = notifications.filter(notification => !notification.read).length;

    return (
        <NotificationContext.Provider value={{ addNotification, notifications, unreadCount, markAllAsRead, clearReadNotifications }}>
            {children}
            <div className="fixed top-20 right-5 z-[100] flex flex-col gap-4 max-w-sm w-full sm:w-auto pointer-events-none">
                <AnimatePresence>
                    {notifications.map((notification) => (
                        <motion.div
                            key={notification.id}
                            initial={{ opacity: 0, x: 50, scale: 0.9, height: 0 }}
                            animate={{ opacity: 1, x: 0, scale: 1, height: 'auto' }}
                            exit={{ opacity: 0, x: 100, scale: 0.9, height: 0 }}
                            transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
                            layout
                            className={`relative overflow-hidden p-4 rounded-2xl shadow-2xl backdrop-blur-xl border flex items-start gap-4 pointer-events-auto group ${
                                notification.type === 'success' ? 'bg-white/80 border-green-200 text-gray-800' :
                                notification.type === 'error' ? 'bg-white/80 border-red-200 text-gray-800' :
                                'bg-white/80 border-blue-200 text-gray-800'
                            }`}
                        >
                            <div className={`mt-0.5 p-2 rounded-xl shadow-sm ${
                                notification.type === 'success' ? 'bg-gradient-to-br from-green-400 to-green-600 text-white' :
                                notification.type === 'error' ? 'bg-gradient-to-br from-red-400 to-red-600 text-white' :
                                'bg-gradient-to-br from-blue-400 to-blue-600 text-white'
                            }`}>
                                {notification.type === 'success' ? <CheckCircle size={20} /> :
                                 notification.type === 'error' ? <AlertCircle size={20} /> :
                                 <Bell size={20} />}
                            </div>
                            
                            <div className="flex-1 pr-6 pt-1">
                                <p className="font-bold text-sm tracking-wide text-gray-900 mb-0.5">
                                    {notification.type === 'success' ? 'Success' : notification.type === 'error' ? 'Error' : 'Notification'}
                                </p>
                                <p className="font-medium text-xs text-gray-600 leading-relaxed">
                                    {notification.message}
                                </p>
                            </div>
                            
                            <button 
                                onClick={() => removeNotification(notification.id)}
                                className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all"
                            >
                                <X size={14} strokeWidth={3} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);
