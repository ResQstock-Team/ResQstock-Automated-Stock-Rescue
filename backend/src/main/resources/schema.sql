CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL,
    organization_name VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    product_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    base_price DECIMAL(10, 2) NOT NULL,
    min_price_floor DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_batches (
    batch_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    batch_code VARCHAR(100) NOT NULL UNIQUE,
    initial_quantity INT NOT NULL,
    available_quantity INT NOT NULL,
    cost_price DECIMAL(10, 2) NOT NULL,
    current_price DECIMAL(10, 2) NOT NULL,
    current_discount_pct DECIMAL(5, 2) DEFAULT 0.00,
    manufacture_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    status VARCHAR(30) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);

CREATE TABLE IF NOT EXISTS reservations (
    reservation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    batch_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    claim_code VARCHAR(12) NOT NULL UNIQUE,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES product_batches(batch_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS donation_dispatches (
    donation_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    batch_id BIGINT NOT NULL,
    ngo_user_id BIGINT NOT NULL,
    quantity INT NOT NULL,
    handover_otp VARCHAR(6) NOT NULL,
    status VARCHAR(30) DEFAULT 'ALLOCATED',
    collected_at TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES product_batches(batch_id),
    FOREIGN KEY (ngo_user_id) REFERENCES users(user_id)
);

-- Seed Minimal Demo Data
INSERT INTO users (user_id, full_name, email, password, role, organization_name) VALUES
(1, 'Store Manager John', 'manager@store.com', 'admin123', 'ROLE_STORE_MANAGER', 'Metro Supermarket'),
(2, 'Shopper Sarah', 'sarah@gmail.com', 'pass123', 'ROLE_CUSTOMER', NULL),
(3, 'City Food Bank', 'contact@cityfoodrescue.org', 'ngo123', 'ROLE_NGO', 'City Food Bank Initiative')
ON DUPLICATE KEY UPDATE user_id=user_id;

INSERT INTO products (product_id, sku, name, category, base_price, min_price_floor) VALUES
(1, 'DAIRY-001', 'Organic Whole Milk 1L', 'Dairy', 4.50, 1.00),
(2, 'BAKE-002', 'Artisan Sourdough Loaf', 'Bakery', 5.00, 1.20),
(3, 'PROD-003', 'Fresh Strawberries 500g', 'Produce', 3.80, 0.80)
ON DUPLICATE KEY UPDATE product_id=product_id;
