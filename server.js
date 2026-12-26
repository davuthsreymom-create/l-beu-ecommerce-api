const logger = require('./middleware/logger.middleware');
const errorHandler = require('./middleware/error.middleware');
const userRoutes = require('./routes/user.routes');
const express = require('express');
const productRoutes = require('./routes/product.routes');
const categoryRoutes = require('./routes/category.routes');
require('dotenv').config();

// Import database connection
const db = require('./config/database');

// Create Express application
const app = express();

// Set server port
const PORT = process.env.PORT || 3000;

// Middleware to read JSON data
app.use(express.json());
app.use(logger);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

// Test API route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to L-Beu E-Commerce API!'
    });
});

// Test database connection through API
app.get('/api/db-test', (req, res) => {
    db.query('SELECT 1 AS result', (err, rows) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Database connection failed',
                error: err.message
            });
        }

        res.status(200).json({
            success: true,
            message: 'Database connected successfully!',
            data: rows
        });
    });
});
app.get('/api/error-test', (req, res, next) => {
    const error = new Error('This is a test error');
    error.statusCode = 400;

    next(error);
});
app.use(errorHandler);
// Start Express server
app.listen(PORT, () => {
    console.log(`L-Beu API server running at http://localhost:${PORT}`);
});
