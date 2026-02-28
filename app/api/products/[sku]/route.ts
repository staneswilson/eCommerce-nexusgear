import { NextRequest, NextResponse } from 'next/server';
import { Pool } from '@neondatabase/serverless';
import { MongoClient } from 'mongodb';

// PostgreSQL (Neon) setup
// We initialize the Pool outside the handler for connection reuse across serverless invocations
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// MongoDB setup
if (!process.env.MONGODB_URI) {
  throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}
const mongoClient = new MongoClient(process.env.MONGODB_URI);
let mongoConnected = false;

async function connectMongo() {
  if (!mongoConnected) {
    await mongoClient.connect();
    mongoConnected = true;
  }
  return mongoClient.db(process.env.MONGODB_DB_NAME || 'ecommerce_nosql');
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sku: string }> | { sku: string } }
) {
  // In Next.js 15, params is a Promise that needs to be awaited
  const resolvedParams = await params;
  const sku = resolvedParams.sku;

  if (!sku) {
    return NextResponse.json({ error: 'SKU is required' }, { status: 400 });
  }

  try {
    // Connect to MongoDB
    const mongoDb = await connectMongo();

    // Query both databases concurrently using Promise.all
    const [pgResult, mongoSpecsResult, mongoReviewsResult] = await Promise.all([
      // Postgres Query: Get base product data & category
      pool.query(
        `SELECT p.sku, p.name, p.price, p.stock, c.name as category_name
         FROM Products_Base p
         JOIN Categories c ON p.category_id = c.category_id
         WHERE p.sku = $1`,
        [sku]
      ),
      // MongoDB Query: Get dynamic specifications
      mongoDb.collection('Product_Specs').findOne({ sku }),
      // MongoDB Query: Get latest reviews (limit to 5)
      mongoDb.collection('Reviews').find({ sku }).sort({ created_at: -1 }).limit(5).toArray()
    ]);

    const productBase = pgResult.rows[0];

    if (!productBase) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Merge relational & NoSQL data (Hybrid approach)
    const unifiedProduct = {
      ...productBase,
      price: parseFloat(productBase.price), // PG numeric types return as strings in JS
      // Enrich with MongoDB dynamic attributes
      specs: mongoSpecsResult?.attributes || {},
      warranty_months: mongoSpecsResult?.warranty_months || null,
      whats_in_the_box: mongoSpecsResult?.in_box || [],
      recent_reviews: mongoReviewsResult || []
    };

    return NextResponse.json(unifiedProduct, { status: 200 });

  } catch (error) {
    console.error(`Error fetching product ${sku}:`, error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
