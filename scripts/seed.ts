import { Pool } from '@neondatabase/serverless';
import { MongoClient, ServerApiVersion } from 'mongodb';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function seed() {
    console.log('🌱 Starting database seeding...');

    if (!process.env.DATABASE_URL) throw new Error('No DATABASE_URL found');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });

    try {
        console.log('Applying PostgreSQL schema...');
        const schemaSql = fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sql'), 'utf-8');
        await pool.query(schemaSql);
        console.log('✅ PostgreSQL schema successfully applied.');

        console.log('Inserting dummy PostgreSQL data...');
        await pool.query(`
      INSERT INTO Categories (category_id, name, description) VALUES
      (1, 'Laptops', 'High performance computing devices'),
      (2, 'Smartphones', 'Mobile communication and internet devices'),
      (3, 'Audio', 'Headphones, speakers, and audio accessories'),
      (4, 'Wearables', 'Smartwatches and fitness trackers'),
      (5, 'Displays', 'Professional monitors and displays')
      ON CONFLICT (name) DO NOTHING;
    `);

        console.log('Inserting Guest User...');
        const userSQL = `
      INSERT INTO Users (user_id, email, password_hash, full_name) VALUES
      (1, 'guest@example.com', 'dummy_hash_for_guest', 'Guest User')
      ON CONFLICT (email) DO NOTHING;
    `;
        await pool.query(userSQL);

        // Added 8 professional products
        const productsSQL = `
      INSERT INTO Products_Base (sku, category_id, name, price, stock, image_url) VALUES
      ('LAP-14-PRO', 1, 'NexusBook Pro 14"', 1499.00, 15, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80'),
      ('LAP-16-MAX', 1, 'NexusBook Studio 16"', 2499.00, 8, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80'),
      ('PHONE-Z-FOLD', 2, 'Horizon Z-Fold 5G', 1899.99, 12, 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&q=80'),
      ('PHONE-X-LITE', 2, 'Horizon X', 899.00, 40, 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80'),
      ('AUDIO-PODS-ANC', 3, 'Acoustic Pods Pro', 249.00, 100, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80'),
      ('AUDIO-STUDIO-OVEREAR', 3, 'Acoustic Studio Over-Ear', 549.00, 25, 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80'),
      ('WATCH-X-ULTRA', 4, 'Titanium Watch Ultra', 799.00, 30, 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80'),
      ('DISPLAY-32-4K', 5, 'Creator Display 32" 4K', 1299.00, 10, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80')
      ON CONFLICT (sku) DO UPDATE SET image_url = EXCLUDED.image_url;
    `;
        await pool.query(productsSQL);
        console.log('✅ PostgreSQL data inserted.');
    } catch (error) {
        console.error('❌ Error executing PostgreSQL schema:', error);
    } finally {
        await pool.end();
    }

    // 2. MongoDB Document Stores
    if (!process.env.MONGODB_URI) throw new Error('No MONGODB_URI found');
    const mongoClient = new MongoClient(process.env.MONGODB_URI, {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        }
    });

    try {
        console.log('Connecting to MongoDB...');
        await mongoClient.connect();
        const db = mongoClient.db(process.env.MONGODB_DB_NAME || 'ecommerce_nosql');

        console.log('Inserting MongoDB Product_Specs...');
        const specsCollection = db.collection('Product_Specs');

        const skus = ['LAP-14-PRO', 'LAP-16-MAX', 'PHONE-Z-FOLD', 'PHONE-X-LITE', 'AUDIO-PODS-ANC', 'AUDIO-STUDIO-OVEREAR', 'WATCH-X-ULTRA', 'DISPLAY-32-4K'];
        await specsCollection.deleteMany({ sku: { $in: skus } });

        await specsCollection.insertMany([
            {
                sku: "LAP-14-PRO",
                attributes: { "Display": "14-inch Liquid Retina", "Processor": "M-Series Pro 12-core", "RAM": "16GB Unified", "Storage": "512GB SSD" },
                warranty_months: 12,
                in_box: ["Laptop", "Power Adapter", "USB-C Cable"],
            },
            {
                sku: "LAP-16-MAX",
                attributes: { "Display": "16-inch Liquid Retina XDR", "Processor": "M-Series Max 16-core", "RAM": "64GB Unified", "Storage": "2TB SSD" },
                warranty_months: 24,
                in_box: ["Laptop", "140W Power Adapter", "MagSafe Cable"],
            },
            {
                sku: "PHONE-Z-FOLD",
                attributes: { "Screen Type": "Foldable OLED 120Hz", "Camera": "50MP Main + 12MP Ultra Wide", "Battery": "4400 mAh Dual Cell", "Material": "Armor Aluminum" },
                warranty_months: 12,
                in_box: ["Smartphone", "Charging Cable", "SIM Ejector"],
            },
            {
                sku: "PHONE-X-LITE",
                attributes: { "Screen Type": "6.1-inch Super Retina XDR", "Camera": "Advanced Dual-camera system", "Chip": "A-Series Bionic", "Material": "Aerospace-grade aluminum" },
                warranty_months: 12,
                in_box: ["Smartphone", "Charging Cable"],
            },
            {
                sku: "AUDIO-PODS-ANC",
                attributes: { "Noise Cancelling": "Active Noise Cancellation", "Battery Life": "Up to 6 hours", "Water Resistance": "IPX4 Sweat/Water Resistant", "Connectivity": "Bluetooth 5.3" },
                warranty_months: 12,
                in_box: ["Earbuds", "Charging Case", "Silicone Ear Tips", "Lightning Cable"],
            },
            {
                sku: "AUDIO-STUDIO-OVEREAR",
                attributes: { "Driver": "40mm custom planar magnetic", "Battery Life": "Up to 30 hours", "Material": "Memory foam & brushed aluminum", "Audio": "High-Fidelity Lossless" },
                warranty_months: 24,
                in_box: ["Headphones", "Carrying Case", "Aux Cable", "USB-C Cable"],
            },
            {
                sku: "WATCH-X-ULTRA",
                attributes: { "Case": "Aerospace-grade titanium", "Display": "Always-On Retina display 2000 nits", "Water Resistance": "100m", "Sensors": "Blood Oxygen, ECG, Temperature" },
                warranty_months: 12,
                in_box: ["Watch", "Titanium Band", "Magnetic Fast Charger"],
            },
            {
                sku: "DISPLAY-32-4K",
                attributes: { "Resolution": "3840 x 2160 (4K UHD)", "Panel": "IPS Nano Color", "Refresh Rate": "144Hz", "Color Gamut": "98% DCI-P3" },
                warranty_months: 36,
                in_box: ["Monitor", "Stand", "DisplayPort Cable", "Power Cable"],
            }
        ]);

        console.log('Inserting MongoDB Reviews...');
        const reviewsCollection = db.collection('Reviews');
        await reviewsCollection.deleteMany({ sku: { $in: skus } });
        await reviewsCollection.insertMany([
            {
                sku: "LAP-14-PRO", user_id: 101, rating: 5, headline: "Perfect balance of power", comment: "The build quality is exceptional. Compile times cut in half.", verified_purchase: true, created_at: new Date()
            },
            {
                sku: "AUDIO-STUDIO-OVEREAR", user_id: 102, rating: 5, headline: "Audiophile Grade", comment: "The soundstage on these is remarkably wide for closed-back headphones.", verified_purchase: true, created_at: new Date()
            },
            {
                sku: "PHONE-Z-FOLD", user_id: 103, rating: 4, headline: "Innovative but heavy", comment: "Productivity is amazing on the large inner screen, but it is noticeably thick in the pocket.", verified_purchase: true, created_at: new Date()
            }
        ]);

        console.log('✅ MongoDB schemas and flexible data inserted.');
    } catch (error) {
        console.error('❌ Error executing MongoDB schema:', error);
    } finally {
        await mongoClient.close();
    }

    console.log('🎉 Professional Seeding complete!');
    process.exit(0);
}

seed().catch(console.dir);
