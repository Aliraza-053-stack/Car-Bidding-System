import React, { createContext, useState, useContext, useEffect } from 'react';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
    const [wishlist, setWishlist] = useState(() => {
        const saved = localStorage.getItem('wishlist');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }, [wishlist]);

    const toggleWishlist = (vehicle) => {
        setWishlist(prev => {
            const exists = prev.find(item => item._id === vehicle._id);
            if (exists) {
                return prev.filter(item => item._id !== vehicle._id);
            } else {
                return [...prev, vehicle];
            }
        });
    };

    const isInWishlist = (id) => {
        return wishlist.some(item => item._id === id);
    };

    return (
        <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist }}>
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => useContext(WishlistContext);
