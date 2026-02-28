'use client';

import { useCart } from '@/components/CartContext';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

export default function CheckoutPage() {
    const { cart, cartTotal, removeFromCart, updateQuantity, clearCart } = useCart();
    const [isProcessing, setIsProcessing] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsProcessing(true);

        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cart })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Checkout failed');
            }

            setOrderComplete(true);
            clearCart();
        } catch (error: any) {
            console.error('Checkout error:', error);
            alert(`Checkout Error: ${error.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    if (orderComplete) {
        return (
            <div className="pt-20 pb-32 flex flex-col items-center justify-center min-h-[60vh] text-center animate-in zoom-in duration-500">
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-8 border border-green-100">
                    <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h1 className="text-4xl font-bold mb-4 tracking-tight text-gray-900">Order Confirmed.</h1>
                <p className="text-lg text-gray-600 max-w-lg mb-10 font-medium">
                    Thank you for your purchase. We've securely processed your payment and sent a confirmation email with your order details.
                </p>
                <Link href="/" className="px-8 py-4 bg-gray-900 text-white font-medium rounded-full hover:bg-gray-800 transition-colors">
                    Return to Catalog
                </Link>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="pt-20 pb-32 flex flex-col items-center justify-center min-h-[50vh] text-center">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-8 border border-gray-100">
                    <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                </div>
                <h1 className="text-3xl font-bold mb-4 text-gray-900 tracking-tight">Your bag is empty.</h1>
                <p className="text-gray-600 mb-10 font-medium text-lg">Sign in to see if you have any saved items.</p>
                <Link href="/" className="px-8 py-4 border-2 border-gray-200 text-gray-900 font-medium rounded-full hover:border-gray-900 transition-colors">
                    Continue Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="pt-16 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-bold mb-12 tracking-tight text-gray-900">Review your bag.</h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

                {/* Cart Items (Left side - Width: 7) */}
                <div className="lg:col-span-7 space-y-8">
                    {cart.map((item, idx) => (
                        <div key={item.sku} className={`flex flex-col sm:flex-row gap-8 ${idx !== 0 ? 'pt-8 border-t border-gray-200' : ''}`}>
                            <div className="w-32 h-32 bg-gray-50 rounded-2xl relative overflow-hidden flex-shrink-0 flex items-center justify-center">
                                <Image
                                    src={item.image || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=200&q=80'}
                                    alt={item.name}
                                    fill
                                    className="object-contain p-4 mix-blend-multiply"
                                />
                            </div>

                            <div className="flex-grow flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-1">
                                        <Link href={`/products/${item.sku}`} className="font-semibold text-xl text-gray-900 hover:underline">
                                            {item.name}
                                        </Link>
                                        <span className="text-xl font-medium text-gray-900">
                                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price * item.quantity)}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 font-medium">SKU: {item.sku}</p>
                                </div>

                                <div className="flex items-center gap-6 mt-6">
                                    <div className="flex items-center bg-gray-50 rounded-full border border-gray-200">
                                        <button
                                            onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                                            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors font-medium text-lg"
                                        >
                                            −
                                        </button>
                                        <span className="w-6 text-center font-semibold text-gray-900 text-sm">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                                            className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 transition-colors font-medium text-lg"
                                        >
                                            +
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.sku)}
                                        className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Payment & Action (Right side - Width: 5) */}
                <div className="lg:col-span-5 relative">
                    <form onSubmit={handleCheckout} className="bg-gray-50 p-8 rounded-3xl border border-gray-200 lg:sticky lg:top-28">
                        <h3 className="text-2xl font-bold mb-8 text-gray-900 tracking-tight">Order Summary</h3>

                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between text-gray-600 font-medium">
                                <span>Subtotal</span>
                                <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cartTotal)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600 font-medium">
                                <span>Shipping</span>
                                <span>Free</span>
                            </div>
                            <div className="flex justify-between text-gray-600 font-medium">
                                <span>Estimated Tax</span>
                                <span>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cartTotal * 0.08)}</span>
                            </div>
                        </div>

                        <div className="h-px w-full bg-gray-200 mb-6" />

                        <div className="flex justify-between items-end mb-8">
                            <span className="text-xl font-bold text-gray-900">Total</span>
                            <span className="text-3xl font-bold text-gray-900 tracking-tight">
                                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cartTotal * 1.08)}
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={isProcessing}
                            className={`w-full py-4 rounded-full font-medium text-lg transition-all ${isProcessing ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-gray-900 text-white hover:bg-gray-800 active:scale-[0.98]'
                                }`}
                        >
                            {isProcessing ? 'Processing secure checkout...' : 'Check Out'}
                        </button>

                        <div className="mt-6 flex flex-col items-center gap-3">
                            <p className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"></path></svg>
                                Transactions are encrypted and secured.
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
