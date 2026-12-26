
CREATE DATABASE IF NOT EXISTS mini_ecommerce;

USE mini_ecommerce;

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
                                     id INT PRIMARY KEY AUTO_INCREMENT,
                                     name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- 2. Categories table
CREATE TABLE IF NOT EXISTS categories (
                                          id INT PRIMARY KEY AUTO_INCREMENT,
                                          name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- 3. Products table
CREATE TABLE IF NOT EXISTS products (
                                        id INT PRIMARY KEY AUTO_INCREMENT,
                                        name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    image VARCHAR(255),
    category_id INT NOT NULL,
    brand_name VARCHAR(100),
    is_trending BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_product_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
    );

-- Sample categories
INSERT INTO categories (name, description)
VALUES
    ('Facial Care', 'Products for facial skincare'),
    ('Serums', 'Skincare serums and treatments'),
    ('Sun Protection', 'Products that protect skin from sunlight'),
    ('Body Care', 'Products for body skincare'),
    ('Natural Products', 'Natural and handmade beauty products');

-- Sample users
INSERT INTO users (name, email)
VALUES
    ('Dara', 'dara@example.com'),
    ('Sreymom', 'sreymom@example.com');

-- Sample products
INSERT INTO products
(name, description, price, stock, image, category_id, brand_name, is_trending)
VALUES
    (
        'We Young',
        'Facial Cleanser for daily using',
        18.00,
        35,
        'WeYoung.jpg',
        2,
        'WeYoung',
        TRUE
    ),
    (
        'Purera Serum',
        'skincare serum',
        18.00,
        15,
        NULL,
        2,
        'Purera & era',
        TRUE
    ),
    (
        'Miss Sunscreen',
        'A sample sun protection product',
        10.00,
        30,
        NULL,
        3,
        'Miss Sunflower',
        FALSE
    );