'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from './CartContext';

export type ProductCardProps = {
    sku: string;
    name: string;
    price: number;
    category_name: string;
    stock: number;
    imageUrl?: string;
};

export default function ProductCard({ sku, name, price, category_name, stock, imageUrl }: ProductCardProps) {
    const { addToCart } = useCart();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault();
        addToCart({ sku, name, price, quantity: 1, image: imageUrl });
    };

    const isOutOfStock = stock <= 0;

    return (
        <Link href={`/products/${sku}`} className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 rounded-2xl h-full">
            <div className="subtle-card flex flex-col h-full rounded-2xl overflow-hidden relative">

                {/* Category Label */}
                <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm shadow-sm rounded-full text-xs font-medium text-gray-600 border border-gray-100">
                        {category_name}
                    </span>
                </div>

                {/* Minimal Image Container */}
                <div className="relative w-full aspect-[4/3] bg-gray-50 overflow-hidden flex items-center justify-center p-8 transition-colors group-hover:bg-gray-100">
                    <div className="relative w-full h-full transition-transform duration-500 ease-out group-hover:scale-105">
                        <Image
                            src={imageUrl || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500&q=80'}
                            alt={name}
                            fill
                            className="object-contain mix-blend-multiply"
                        />
                    </div>
                </div>

                {/* Product Details */}
                <div className="p-6 flex flex-col flex-grow bg-white">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1 tracking-tight">
                        {name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 min-h-[40px]">
                        Engineered for professionals. Uncompromised performance and design.
                    </p>

                    <div className="flex items-center justify-between mt-auto">
                        <span className="text-xl font-medium text-gray-900">
                            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(price)}
                        </span>
                        <button
                            onClick={handleAddToCart}
                            disabled={isOutOfStock}
                            className={`p-2.5 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${isOutOfStock
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : 'bg-gray-900 text-white hover:bg-gray-800 hover:scale-105 focus:ring-gray-900 cursor-pointer'
                                }`}
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    </div>

                    {stock > 0 && stock < 5 && (
                        <p className="text-xs font-medium text-amber-600 mt-3 border-t border-gray-100 pt-3">
                            Only {stock} remaining in stock
                        </p>
                    )}
                </div>
            </div>
        </Link>
    );
}
