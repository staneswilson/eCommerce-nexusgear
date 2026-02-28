'use client';

import Link from 'next/link';
import { useCart } from './CartContext';
import { useState, useEffect } from 'react';

export default function Navbar() {
    const { cartCount } = useCart();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav
            className={`fixed top-0 w-full z-50 transition-all duration-200 ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-gray-100 py-4' : 'bg-white py-6'
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
                <Link href="/" className="group flex items-center gap-2">
                    <span className="text-xl font-medium tracking-tight text-gray-900">
                        NexusGear.
                    </span>
                </Link>

                <div className="flex items-center gap-8">
                    <Link href="/products" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
                        Catalog
                    </Link>
                    <Link href="/checkout" className="flex items-center gap-2 text-gray-900 hover:text-gray-600 transition-colors">
                        <span className="text-sm font-medium">Cart</span>
                        {cartCount > 0 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[11px] font-medium text-white">
                                {cartCount}
                            </span>
                        )}
                    </Link>
                </div>
            </div>
        </nav>
    );
}
