import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-gray-100 py-12 mt-auto">
            <div className="max-w-7xl mx-auto px-6 lg:px-12 grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Brand & Description */}
                <div className="col-span-1 md:col-span-2">
                    <Link href="/" className="inline-block mb-4">
                        <span className="text-xl font-medium tracking-tight text-gray-900">
                            NexusGear.
                        </span>
                    </Link>
                    <p className="text-gray-500 text-sm max-w-sm mb-6">
                        Curated selection of premium consumer electronics. Engineered to elevate your workflow and redefine your workspace.
                    </p>
                </div>

                {/* Quick Links */}
                <div>
                    <h3 className="text-gray-900 font-medium text-sm mb-4">Shop</h3>
                    <ul className="space-y-3">
                        <li>
                            <Link href="/products" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                Catalog
                            </Link>
                        </li>
                        <li>
                            <Link href="/checkout" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                Cart
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Support/Company (Placeholders) */}
                <div>
                    <h3 className="text-gray-900 font-medium text-sm mb-4">Company</h3>
                    <ul className="space-y-3">
                        <li>
                            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                About Us
                            </Link>
                        </li>
                        <li>
                            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                Support
                            </Link>
                        </li>
                        <li>
                            <Link href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                                Terms & Conditions
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between">
                <p className="text-gray-400 text-sm">
                    &copy; {new Date().getFullYear()} NexusGear. All rights reserved.
                </p>
            </div>
        </footer>
    );
}
