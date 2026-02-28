import { NextRequest, NextResponse } from 'next/server';
import { Pool } from '@neondatabase/serverless';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST(request: NextRequest) {
    try {
        const { cart } = await request.json();

        if (!cart || !Array.isArray(cart) || cart.length === 0) {
            return NextResponse.json({ error: 'Cart is empty or invalid' }, { status: 400 });
        }

        // Format items for the stored procedure
        // process_checkout(p_user_id INT, p_items JSONB)
        // p_items format: '[{"sku": "LAP123", "quantity": 1, "price": 999.99}]'
        const items = cart.map((item: any) => ({
            sku: item.sku,
            quantity: item.quantity,
            price: item.price
        }));

        // Hardcode user_id = 1 (Guest User seeded by scripts/seed.ts)
        const userId = 1;

        await pool.query('CALL process_checkout($1, $2)', [userId, JSON.stringify(items)]);

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (error: any) {
        console.error('Checkout error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to process checkout due to insufficient stock or database error.' },
            { status: 500 }
        );
    }
}
