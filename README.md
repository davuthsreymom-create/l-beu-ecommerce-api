<a name="top"></a>
<h1 align="center">L-Beu</h1>
<p align="center"><strong>E-Commerce REST API</strong><br>
A catalog of Cambodian beauty products, organized by category and brand.</p>

<p align="center">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-306B48?style=flat-square&amp;logo=nodedotjs&amp;logoColor=white">
  <img alt="Express 5" src="https://img.shields.io/badge/Express-5-34313D?style=flat-square&amp;logo=express&amp;logoColor=white">
  <img alt="MySQL" src="https://img.shields.io/badge/MySQL-236584?style=flat-square&amp;logo=mysql&amp;logoColor=white">
  <img alt="Postman" src="https://img.shields.io/badge/Postman-C94922?style=flat-square&amp;logo=postman&amp;logoColor=white">
</p>

<p align="center">
  <a href="#3-project-architecture">Architecture</a> ·
  <a href="#4-quick-start">Quick start</a> ·
  <a href="#6-api-reference">API reference</a> ·
  <a href="#7-product-example">Product example</a> ·
  <a href="#8-database-design">Database design</a> ·
  <a href="postman/L-Beu.postman_collection.json">Postman collection</a>
</p>

---

## 1. Project overview

L-Beu lets you manage users, categories and products through a JSON API. You can update prices and stock, assign products to categories and mark items as trending.

The sample catalog includes facial care, serums, sun protection, body care and natural products. Once the server is running, open [trending products](http://localhost:3000/api/products/trending) to see which items are featured.

## 2. Technology

| Component | Role |
| --- | --- |
| Node.js and Express 5 | Handle HTTP requests and return JSON |
| MySQL and mysql2 | Store catalog data and reuse database connections |
| dotenv | Load local settings from `.env` |
| Nodemon | Restart the development server when files change |
| Postman | Send requests and check responses |

## 3. Project architecture

L-Beu runs as one Express application. Each resource has its own router that validates input, runs SQL through a shared MySQL connection pool and sends JSON back to the client.

### How a request moves through the API

```text
Postman or web client
        │  POST /api/products
        ▼
Express (server.js)
        │  Parse JSON and log the request
        ▼
Product router ─── invalid input ──▶ 400 Bad Request
        │
        ▼
mysql2 connection pool  ◀──▶  MySQL (mini_ecommerce)
        │
        ├── Insert succeeds ──▶ 201 Created with data.id
        └── SQL error ────────▶ next(err) ──▶ JSON error response
```

For example, when you add a serum, the product router checks the price, stock and category ID. It then looks up the category before inserting the product. The shared error handler formats database errors passed to `next(err)`.

### Project structure

```text
l-beu-ecommerce-api/
├── server.js                 Express setup, routes and diagnostics
├── config/
│   └── database.js           Shared MySQL connection pool
├── middleware/
│   ├── logger.middleware.js  Logs the HTTP method, URL and time
│   └── error.middleware.js   Converts errors to JSON responses
├── routes/
│   ├── user.routes.js        /api/users
│   ├── category.routes.js    /api/categories
│   └── product.routes.js     /api/products and trending products
├── postman/
│   └── L-Beu.postman_collection.json
├── database.sql              Schema and sample data
├── package.json              Dependencies and npm scripts
└── .env                      Local settings, excluded from Git
```

## 4. Quick start

Install a current Node.js LTS release, Git and MySQL. Start MySQL before launching the API.

### Get the project

```bash
git clone https://github.com/davuthsreymom-create/l-beu-ecommerce-api.git
cd l-beu-ecommerce-api
npm ci
```

If you already have the project open in WebStorm, run just `npm ci` in the built-in terminal.

### Set up MySQL

Open [database.sql](database.sql) in MySQL Workbench and execute the script once on a fresh local database server. It creates `mini_ecommerce`, its tables and sample records. Running the script again can duplicate sample data.

### Configure the connection

Create `.env` next to [server.js](server.js). Replace the example credentials with your local MySQL credentials and keep the file out of Git.

```dotenv
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mini_ecommerce
DB_PORT=3306
PORT=3000
```

## 5. Run the API

```bash
npm run dev
```

Use `npm start` to run without automatic restarts. Open [the database check](http://localhost:3000/api/db-test) and look for `"success": true`.

> **Local development only**<br>
> The routes accept writes and deletes without authentication. Use a test database and keep the server private.

## 6. API reference

The default base URL is `http://localhost:3000`. Replace `:id` with a positive integer. Send JSON with `Content-Type: application/json` for POST and PUT.

| Action | Method | Users | Categories | Products |
| --- | --- | --- | --- | --- |
| List | GET | `/api/users` | `/api/categories` | `/api/products` |
| Get one | GET | `/api/users/:id` | `/api/categories/:id` | `/api/products/:id` |
| Create | POST | `/api/users` | `/api/categories` | `/api/products` |
| Update | PUT | `/api/users/:id` | `/api/categories/:id` | `/api/products/:id` |
| Delete | DELETE | `/api/users/:id` | `/api/categories/:id` | `/api/products/:id` |

| Method | Path | Expected result |
| --- | --- | --- |
| GET | `/api/products/trending` | Products marked as trending |
| GET | `/` | Welcome message |
| GET | `/api/db-test` | Database connection result |
| GET | `/api/error-test` | Intentional HTTP 400 to test error handling |

> **Product filters**<br>
> [The product router](routes/product.routes.js) registers two handlers for the list route. The first returns all products, so `search`, `category_id` and `brand` currently have no effect.

## 7. Product example

Find a category with [GET /api/categories](http://localhost:3000/api/categories). On a fresh import, the Serums category has ID `2`. Use the ID from your own database if it differs.

Send **POST** `/api/products` with this JSON body in Postman.

```json
{
  "name": "Daily Hydrating Serum",
  "description": "Lightweight facial serum, 30 ml",
  "price": 12.50,
  "stock": 24,
  "category_id": 2,
  "brand_name": "L-Beu",
  "is_trending": true
}
```

A successful request returns **201 Created**. Use the returned `data.id` in `GET /api/products/:id`, or open the trending list to find the new serum.

## 8. Database design

The [MySQL schema](database.sql) defines three tables in `mini_ecommerce`. Each product belongs to exactly one category. A category can have zero or more products. The `users` table is independent.

```mermaid
erDiagram
    categories ||..o{ products : contains
    users {
        INT id PK
        VARCHAR(100) name
        VARCHAR(150) email UK
        TIMESTAMP created_at
    }
    categories {
        INT id PK
        VARCHAR(100) name
        TEXT description
        TIMESTAMP created_at
    }
    products {
        INT id PK
        VARCHAR(150) name
        TEXT description
        DECIMAL price "precision 10, scale 2"
        INT stock
        VARCHAR(255) image
        INT category_id FK
        VARCHAR(100) brand_name
        BOOLEAN is_trending
        TIMESTAMP created_at
    }
```

**PK** = primary key · **FK** = foreign key · **UK** = unique key

The foreign key `products.category_id` references `categories.id`. If a category ID changes, MySQL updates the matching products automatically (`ON UPDATE CASCADE`). To delete a category, first move or delete its products (`ON DELETE RESTRICT`).

## 9. Testing with Postman

1. Start the API and choose **Import** in Postman.
2. Select [L-Beu.postman_collection.json](postman/L-Beu.postman_collection.json) from the project's `postman` folder.
3. Check the collection's `baseUrl` variable. It defaults to `http://localhost:3000`.
4. Run **Diagnostics**, **Users**, **Categories** and **Products** in order. The create requests save IDs automatically for later requests.
5. Run **Cleanup** only if you want to delete the records identified by the saved IDs. Skip it to keep your test data.

[Back to top](#top)
