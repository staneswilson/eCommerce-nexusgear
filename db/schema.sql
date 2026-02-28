-- 1. Relational Schema (PostgreSQL via Neon)

-- Categories Table
CREATE TABLE IF NOT EXISTS Categories (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

-- Users Table
CREATE TABLE IF NOT EXISTS Users (
    user_id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products_Base Table
CREATE TABLE IF NOT EXISTS Products_Base (
    sku VARCHAR(50) PRIMARY KEY,
    category_id INT NOT NULL REFERENCES Categories(category_id),
    name VARCHAR(200) NOT NULL,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    stock INT NOT NULL CHECK (stock >= 0),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Ensure image_url column exists for existing databases
ALTER TABLE Products_Base ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Orders Table
CREATE TABLE IF NOT EXISTS Orders (
    order_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES Users(user_id),
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order_Details Table
CREATE TABLE IF NOT EXISTS Order_Details (
    order_detail_id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES Orders(order_id) ON DELETE CASCADE,
    sku VARCHAR(50) NOT NULL REFERENCES Products_Base(sku),
    quantity INT NOT NULL CHECK (quantity > 0),
    price_at_purchase DECIMAL(10, 2) NOT NULL
);

-- 2. PL/pgSQL Advanced Database Logic

-- Trigger function to deduct stock
CREATE OR REPLACE FUNCTION deduct_stock_after_order()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE Products_Base
    SET stock = stock - NEW.quantity
    WHERE sku = NEW.sku;
    
    -- Check if stock goes below zero (though table CHECK constraint also prevents this)
    IF (SELECT stock FROM Products_Base WHERE sku = NEW.sku) < 0 THEN
        RAISE EXCEPTION 'Insufficient stock for SKU %', NEW.sku;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on Order_Details
DROP TRIGGER IF EXISTS after_order_detail_insert ON Order_Details;
CREATE TRIGGER after_order_detail_insert
AFTER INSERT ON Order_Details
FOR EACH ROW
EXECUTE FUNCTION deduct_stock_after_order();

-- Stored Procedure to handle checkout transaction
CREATE OR REPLACE PROCEDURE process_checkout(
    p_user_id INT,
    p_items JSONB -- Expected format: '[{"sku": "LAP123", "quantity": 1, "price": 999.99}]'
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_order_id INT;
    v_total_amount DECIMAL(10, 2) := 0;
    v_item JSONB;
    v_sku VARCHAR(50);
    v_quantity INT;
    v_price DECIMAL(10, 2);
    v_available_stock INT;
BEGIN
    -- 1. Create the Order first
    INSERT INTO Orders (user_id, total_amount, status)
    VALUES (p_user_id, 0, 'Processing')
    RETURNING order_id INTO v_order_id;

    -- 2. Loop through each item in the JSON array
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_sku := v_item->>'sku';
        v_quantity := (v_item->>'quantity')::INT;
        v_price := (v_item->>'price')::DECIMAL;
        
        -- Lock the product row to prevent concurrent overselling (Pessimistic Locking)
        SELECT stock INTO v_available_stock
        FROM Products_Base
        WHERE sku = v_sku
        FOR UPDATE;
        
        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product with SKU % does not exist.', v_sku;
        END IF;

        IF v_available_stock < v_quantity THEN
            RAISE EXCEPTION 'Not enough stock for SKU %. Available: %, Requested: %', v_sku, v_available_stock, v_quantity;
        END IF;

        -- Insert into Order_Details (This will fire the deduct_stock_after_order trigger)
        INSERT INTO Order_Details (order_id, sku, quantity, price_at_purchase)
        VALUES (v_order_id, v_sku, v_quantity, v_price);
        
        -- Accumulate total amount
        v_total_amount := v_total_amount + (v_price * v_quantity);
    END LOOP;

    -- 3. Update the total amount in the Orders table
    UPDATE Orders
    SET total_amount = v_total_amount, status = 'Completed'
    WHERE order_id = v_order_id;
    
    -- Transaction semantics are implicitly handled in PostgreSQL procedures
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Checkout failed: %', SQLERRM;
        ROLLBACK;
        RAISE;
END;
$$;
