'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/components/CartContext';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function ProductDetailPage() {
    const { sku } = useParams();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Fallback for visual testing if APIs fail
    const mockFallback = {
        sku: sku,
        name: 'NexusBook Pro 14"',
        price: 1499.00,
        stock: 12,
        category_name: 'Laptops',
        specs: { "Display": "14-inch Liquid Retina", "Processor": "M-Series Pro 12-core", "RAM": "16GB Unified", "Storage": "512GB SSD" },
        warranty_months: 24,
        recent_reviews: [{ user_id: 101, rating: 5, headline: "Exceptional machine", comment: "Perfect balance of power and efficiency." }]
    };

    useEffect(() => {
        async function fetchHybridProduct() {
            try {
                const res = await fetch(`/api/products/${sku}`);
                if (!res.ok) throw new Error('API failed');
                const data = await res.json();
                setProduct(data);
            } catch (err) {
                console.warn("Using fallback professional view");
                setProduct(mockFallback);
            } finally {
                setLoading(false);
            }
        }
        fetchHybridProduct();
    }, [sku]);

    if (loading) {
        return (
            <div className="h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-gray-900 animate-spin"></div>
            </div>
        );
    }

    // Map product categories to aesthetic images
    const imageUrl =
        product.category_name === 'Laptops' ? 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1000&q=80' :
            product.category_name === 'Smartphones' ? 'https://images.unsplash.com/photo-1598327105666-5b89351cb31b?w=1000&q=80' :
                product.category_name === 'Displays' ? 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1000&q=80' :
                    product.category_name === 'Wearables' ? 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=1000&q=80' :
                        'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=1000&q=80';


    return (
        <div className="pt-10 pb-24 animate-in fade-in duration-500">

            {/* Breadcrumbs */}
            <div className="flex items-center gap-3 text-sm font-medium text-gray-500 mb-12">
                <Link href="/" className="hover:text-gray-900 transition-colors">Catalog</Link>
                <span>/</span>
                <span className="text-gray-900">{product.name}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">

                {/* Gallery Column */}
                <div className="w-full aspect-square bg-gray-50 rounded-3xl overflow-hidden flex items-center justify-center p-8">
                    <div className="relative w-full h-full mix-blend-multiply transition-transform duration-700 hover:scale-105">
                        <Image
                            src={imageUrl}
                            alt={product.name}
                            fill
                            className="object-contain"
                        />
                    </div>
                </div>

                {/* Details Column */}
                <div className="flex flex-col justify-center">

                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-gray-900">
                        {product.name}
                    </h1>

                    <div className="text-2xl font-medium text-gray-900 mb-6">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)}
                    </div>

                    <p className="text-lg text-gray-600 mb-10 leading-relaxed font-medium">
                        Designed to push the boundaries of what is possible. Featuring industry-leading tech specifications tailored for the creative professional.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center gap-4 mb-12">
                        <button
                            onClick={() => addToCart({ sku: product.sku, name: product.name, price: product.price, quantity: 1, image: imageUrl })}
                            className="w-full sm:w-auto flex-1 bg-gray-900 hover:bg-gray-800 text-white font-medium py-4 px-8 rounded-full transition-all active:scale-[0.98]"
                        >
                            Add to Cart
                        </button>
                        <div className="w-full sm:w-auto px-6 py-4 rounded-full border border-gray-200 flex items-center justify-center">
                            <span className={`text-sm font-semibold tracking-wide ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                            </span>
                        </div>
                    </div>

                    <div className="h-px w-full bg-gray-200 mb-10" />

                    {/* Specifications */}
                    <div className="mb-10">
                        <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-gray-900">
                            Technical Specifications
                        </h3>
                        <div className="flex flex-col border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                            {Object.entries(product.specs || {}).map(([key, value], idx) => (
                                <div key={key} className={`flex flex-col sm:flex-row sm:items-center py-4 px-6 ${idx !== 0 ? 'border-t border-gray-200' : ''} bg-white`}>
                                    <span className="w-1/3 text-sm font-medium text-gray-600 mb-1 sm:mb-0">{key}</span>
                                    <span className="w-2/3 text-sm font-semibold text-gray-900">{value as React.ReactNode}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trust Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col">
                            <span className="text-gray-600 text-sm font-medium mb-1">Coverage</span>
                            <span className="font-semibold text-gray-900">{product.warranty_months} Months Warranty</span>
                        </div>
                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col">
                            <span className="text-gray-600 text-sm font-medium mb-1">Shipping</span>
                            <span className="font-semibold text-gray-900">Complimentary Global</span>
                        </div>
                    </div>

                    {/* Customer Reviews */}
                    {product.recent_reviews && product.recent_reviews.length > 0 && (
                        <div className="mt-12 pt-10 border-t border-gray-200">
                            <h3 className="text-xl font-bold mb-8 text-gray-900 tracking-tight">
                                Customer Reviews
                            </h3>
                            <div className="space-y-6">
                                {product.recent_reviews.map((review: any, idx: number) => (
                                    <div key={idx} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col gap-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="flex text-amber-400">
                                                    {[...Array(5)].map((_, i) => (
                                                        <svg key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-200'}`} viewBox="0 0 20 20">
                                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                        </svg>
                                                    ))}
                                                </div>
                                                {review.verified_purchase && (
                                                    <span className="text-xs font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-full flex items-center gap-1.5 border border-green-100/50">
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                                        Verified Buyer
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-xs text-gray-400 font-medium">
                                                {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                                            </span>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-gray-900 mb-1">{review.headline}</h4>
                                            <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
