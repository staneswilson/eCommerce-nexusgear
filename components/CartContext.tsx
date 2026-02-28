'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type CartItem = {
    sku: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
};

type CartContextType = {
    cart: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (sku: string) => void;
    updateQuantity: (sku: string, quantity: number) => void;
    clearCart: () => void;
    cartTotal: number;
    cartCount: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isMounted, setIsMounted] = useState(false);

    // Hydrate cart from localStorage on mount
    useEffect(() => {
        setIsMounted(true);
        const savedCart = localStorage.getItem('hybrid_ecommerce_cart');
        if (savedCart) {
            try {
                setCart(JSON.parse(savedCart));
            } catch (e) {
                console.error('Failed to parse cart', e);
            }
        }
    }, []);

    // Sync state to localStorage
    useEffect(() => {
        if (isMounted) {
            localStorage.setItem('hybrid_ecommerce_cart', JSON.stringify(cart));
        }
    }, [cart, isMounted]);

    const addToCart = (newItem: CartItem) => {
        setCart(prev => {
            const existing = prev.find(item => item.sku === newItem.sku);
            if (existing) {
                return prev.map(item =>
                    item.sku === newItem.sku ? { ...item, quantity: item.quantity + newItem.quantity } : item
                );
            }
            return [...prev, newItem];
        });
    };

    const removeFromCart = (sku: string) => {
        setCart(prev => prev.filter(item => item.sku !== sku));
    };

    const updateQuantity = (sku: string, quantity: number) => {
        if (quantity <= 0) return removeFromCart(sku);
        setCart(prev => prev.map(item => (item.sku === sku ? { ...item, quantity } : item)));
    };

    const clearCart = () => setCart([]);

    const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

    return (
        <CartContext.Provider
            value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (context === undefined) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
