import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import { Pool } from '@neondatabase/serverless';

const IMAGE_MAP: Record<string, string> = {
  'LAP-14-PRO': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
  'LAP-16-MAX': 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80',
  'PHONE-Z-FOLD': 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80',
  'PHONE-X-LITE': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80',
  'AUDIO-PODS-ANC': 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80',
  'AUDIO-STUDIO-OVEREAR': 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80',
  'WATCH-X-ULTRA': 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80',
  'DISPLAY-32-4K': 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80',
};

// Fallback products purely for build/UI testing if database connection fails
const FALLBACK_PRODUCTS = [
  { sku: 'LAP-14-PRO', name: 'NexusBook Pro 14"', price: 1499.00, category_name: 'Laptops', stock: 15, imageUrl: IMAGE_MAP['LAP-14-PRO'] },
  { sku: 'LAP-16-MAX', name: 'NexusBook Studio 16"', price: 2499.00, category_name: 'Laptops', stock: 8, imageUrl: IMAGE_MAP['LAP-16-MAX'] },
  { sku: 'PHONE-Z-FOLD', name: 'Horizon Z-Fold 5G', price: 1899.99, category_name: 'Smartphones', stock: 12, imageUrl: IMAGE_MAP['PHONE-Z-FOLD'] },
  { sku: 'AUDIO-STUDIO-OVEREAR', name: 'Acoustic Studio Over-Ear', price: 549.00, category_name: 'Audio', stock: 25, imageUrl: IMAGE_MAP['AUDIO-STUDIO-OVEREAR'] },
];

export default async function HomePage() {
  let products = FALLBACK_PRODUCTS;

  try {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    const res = await pool.query(
      `SELECT p.sku, p.name, p.price, p.stock, p.image_url, c.name as category_name
       FROM Products_Base p
       JOIN Categories c ON p.category_id = c.category_id
       ORDER BY p.price DESC
       LIMIT 8`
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
    console.warn("Using fallback products for hero page, database might not be seeded.");
  }

  return (
    <div className="flex flex-col gap-16 pb-24">

      {/* Refined Minimalist Hero Section */}
      <section className="pt-20 pb-16 flex flex-col items-center text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight text-gray-900 max-w-4xl mx-auto">
          Tools for <span className="text-gray-500">creators.</span> <br />
          Built for <span className="text-gray-500">professionals.</span>
        </h1>

        <p className="text-xl text-gray-600 max-w-2xl mb-12 font-medium">
          Discover our curated collection of industry-leading hardware. Engineered to elevate your workflow and redefine your workspace.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <a href="#collection" className="px-8 py-4 rounded-full bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors">
            Shop Collection
          </a>
        </div>
      </section>

      <div className="h-px w-full bg-gray-200" />

      {/* Featured Collection Matrix */}
      <section id="collection" className="scroll-mt-32">
        <div className="mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Latest Arrivals
          </h2>
          <p className="text-gray-600 mt-2 font-medium">Exceptional technology, immediately available.</p>
        </div>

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
