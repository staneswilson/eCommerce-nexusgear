import ProductCard from '@/components/ProductCard';
import { Pool } from '@neondatabase/serverless';

// Fallback products purely for build/UI testing if database connection fails
const FALLBACK_PRODUCTS = [
    { sku: 'LAP-14-PRO', name: 'NexusBook Pro 14"', price: 1499.00, category_name: 'Laptops', stock: 15, imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80' },
    { sku: 'LAP-16-MAX', name: 'NexusBook Studio 16"', price: 2499.00, category_name: 'Laptops', stock: 8, imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80' },
    { sku: 'PHONE-Z-FOLD', name: 'Horizon Z-Fold 5G', price: 1899.99, category_name: 'Smartphones', stock: 12, imageUrl: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80' },
    { sku: 'AUDIO-STUDIO-OVEREAR', name: 'Acoustic Studio Over-Ear', price: 549.00, category_name: 'Audio', stock: 25, imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80' },
    // Additional fallbacks for catalog
    { sku: 'PHONE-Z-LITE', name: 'Horizon Z-Lite', price: 899.99, category_name: 'Smartphones', stock: 40, imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80' },
    { sku: 'AUDIO-PODS-PRO', name: 'Acoustic Pods Pro', price: 249.00, category_name: 'Audio', stock: 100, imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80' },
    { sku: 'DISP-27-4K', name: 'VisionX 27" 4K', price: 699.00, category_name: 'Displays', stock: 20, imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80' },
    { sku: 'WEAR-PRO-WATCH', name: 'Chrono Pro Watch', price: 399.00, category_name: 'Wearables', stock: 50, imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80' },
];

export default async function CatalogPage() {
    let products = FALLBACK_PRODUCTS;

    try {
        const pool = new Pool({ connectionString: process.env.DATABASE_URL });
        const res = await pool.query(
            `SELECT p.sku, p.name, p.price, p.stock, p.image_url, c.name as category_name
       FROM Products_Base p
       JOIN Categories c ON p.category_id = c.category_id
       ORDER BY p.name ASC`
        );
        if (res.rows.length > 0) {
            products = res.rows.map(row => ({
                ...row,
                price: parseFloat(row.price),
                imageUrl: row.image_url || 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80',
            }));
        }
        await pool.end();
    } catch (error) {
        console.warn("Using fallback products for catalog page, database might not be seeded.");
    }

    return (
        <div className="flex flex-col gap-12 pb-24 pt-12">
            {/* Header */}
            <div className="flex flex-col gap-4 text-center">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
                    The Full Catalog
                </h1>
                <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                    Explore our complete collection of meticulously engineered hardware.
                </p>
            </div>

            {/* Product Grid */}
            <section>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {products.map((prod) => (
                        <ProductCard
                            key={prod.sku}
                            sku={prod.sku}
                            name={prod.name}
                            price={prod.price}
                            category_name={prod.category_name}
                            stock={prod.stock}
                            imageUrl={prod.imageUrl}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
}
