# L-Beu – E-Commerce REST API

## 1. Project Overview

L-Beu is a mini e-commerce management system for Cambodian local beauty products. It provides REST APIs to manage users, product categories, and beauty products.

## 2. Technologies Used

- Node.js
- Express.js
- MySQL
- MySQL2
- dotenv
- Postman

## 3. Main Features

- User Management (CRUD)
- Category Management (CRUD)
- Product Management (CRUD)
- Product Search
- Filter products by category and brand
- View trending products
- Input validation and error handling
- MySQL database connection using connection pooling

## 4. Database

Database name: `mini_ecommerce`

Tables:
- users
- categories
- products

The products table includes additional fields for brand name and trending status.

## 5. Installation

Install project dependencies:

```bash
npm install
```

Create a `.env` file in the project root and configure your own database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mini_ecommerce
DB_PORT=3306
PORT=3000
```

Import `database.sql` into MySQL Workbench when setting up a fresh database.

## 6. Run the Project

Start the development server:

```bash
npm run dev
```

The API runs at:

`http://localhost:3000`

## 7. API Endpoints

### Users
- GET `/api/users`
- GET `/api/users/:id`
- POST `/api/users`
- PUT `/api/users/:id`
- DELETE `/api/users/:id`

### Categories
- GET `/api/categories`
- GET `/api/categories/:id`
- POST `/api/categories`
- PUT `/api/categories/:id`
- DELETE `/api/categories/:id`

### Products
- GET `/api/products`
- GET `/api/products/:id`
- POST `/api/products`
- PUT `/api/products/:id`
- DELETE `/api/products/:id`
- GET `/api/products/trending`
- GET `/api/products?search=serum`
- GET `/api/products?category_id=2`
- GET `/api/products?brand=WeYoung`

## 8. Testing

All API endpoints are tested using Postman.