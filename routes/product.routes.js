const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all products
router.get('/', (req, res, next) => {
    const sql = `
        SELECT
            products.*,
            categories.name AS category_name,
            categories.description AS category_description
        FROM products
        JOIN categories
            ON products.category_id = categories.id
    `;

    db.query(sql, (err, results) => {
        if (err) return next(err);

        res.status(200).json({
            success: true,
            message: 'Products retrieved successfully',
            data: results
        });
    });
});

// GET trending products
router.get('/trending', (req, res, next) => {
    const sql = `
        SELECT
            products.*,
            categories.name AS category_name
        FROM products
        JOIN categories
            ON products.category_id = categories.id
        WHERE products.is_trending = TRUE
    `;

    db.query(sql, (err, results) => {
        if (err) return next(err);

        res.status(200).json({
            success: true,
            message: 'Trending products retrieved successfully',
            data: results
        });
    });
});

// GET product by ID
router.get('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    const sql = `
        SELECT
            products.*,
            categories.name AS category_name,
            categories.description AS category_description
        FROM products
        JOIN categories
            ON products.category_id = categories.id
        WHERE products.id = ?
    `;

    db.query(sql, [id], (err, results) => {
        if (err) return next(err);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product retrieved successfully',
            data: results[0]
        });
    });
});

// POST create a product
router.post('/', (req, res, next) => {
    const {
        name,
        description,
        price,
        stock,
        image,
        category_id,
        brand_name,
        is_trending
    } = req.body;

    // Validate name
    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Product name is required'
        });
    }

    if (name.trim().length > 150) {
        return res.status(400).json({
            success: false,
            message: 'Product name cannot exceed 150 characters'
        });
    }

    // Validate price
    if (price === undefined || price === null || price === '') {
        return res.status(400).json({
            success: false,
            message: 'Price is required'
        });
    }

    const cleanPrice = Number(price);

    if (!Number.isFinite(cleanPrice) || cleanPrice < 0) {
        return res.status(400).json({
            success: false,
            message: 'Price must be a valid non-negative number'
        });
    }

    // Validate stock
    if (
        stock === undefined ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0
    ) {
        return res.status(400).json({
            success: false,
            message: 'Stock must be a non-negative integer'
        });
    }

    // Validate category ID
    const categoryId = Number(category_id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'A valid category ID is required'
        });
    }

    // Validate optional fields
    if (description !== undefined && description !== null &&
        typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Description must be text'
        });
    }

    if (image !== undefined && image !== null &&
        typeof image !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Image must be text'
        });
    }

    if (brand_name !== undefined && brand_name !== null &&
        typeof brand_name !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Brand name must be text'
        });
    }

    if (is_trending !== undefined &&
        typeof is_trending !== 'boolean' &&
        is_trending !== 0 && is_trending !== 1) {
        return res.status(400).json({
            success: false,
            message: 'is_trending must be true or false'
        });
    }

    const cleanName = name.trim();
    const cleanDescription = description ? description.trim() : null;
    const cleanImage = image ? image.trim() : null;
    const cleanBrand = brand_name ? brand_name.trim() : null;
    const trending = is_trending === true || is_trending === 1;

    // Check category exists
    const checkSql = 'SELECT id FROM categories WHERE id = ?';

    db.query(checkSql, [categoryId], (err, results) => {
        if (err) return next(err);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // Insert product
        const insertSql = `
            INSERT INTO products
            (name, description, price, stock, image,
             category_id, brand_name, is_trending)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            cleanName,
            cleanDescription,
            cleanPrice,
            Number(stock),
            cleanImage,
            categoryId,
            cleanBrand,
            trending
        ];

        db.query(insertSql, values, (err, result) => {
            if (err) return next(err);

            res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: {
                    id: result.insertId,
                    name: cleanName,
                    description: cleanDescription,
                    price: cleanPrice,
                    stock: Number(stock),
                    image: cleanImage,
                    category_id: categoryId,
                    brand_name: cleanBrand,
                    is_trending: trending
                }
            });
        });
    });
});

// PUT update a product
router.put('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    const {
        name,
        description,
        price,
        stock,
        image,
        category_id,
        brand_name,
        is_trending
    } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    if (typeof name !== 'string' || name.trim().length === 0 ||
        name.trim().length > 150) {
        return res.status(400).json({
            success: false,
            message: 'Product name must contain between 1 and 150 characters'
        });
    }

    const cleanPrice = Number(price);
    const cleanStock = Number(stock);
    const categoryId = Number(category_id);

    if (price === undefined || price === null || price === '' ||
        !Number.isFinite(cleanPrice) || cleanPrice < 0) {
        return res.status(400).json({
            success: false,
            message: 'Price must be a valid non-negative number'
        });
    }

    if (stock === undefined || stock === null || stock === '' ||
        !Number.isInteger(cleanStock) || cleanStock < 0) {
        return res.status(400).json({
            success: false,
            message: 'Stock must be a non-negative integer'
        });
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
            success: false,
            message: 'A valid category ID is required'
        });
    }

    if (description !== undefined && description !== null &&
        typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Description must be text'
        });
    }

    if (image !== undefined && image !== null &&
        typeof image !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Image must be text'
        });
    }

    if (brand_name !== undefined && brand_name !== null &&
        typeof brand_name !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Brand name must be text'
        });
    }

    if (is_trending !== undefined &&
        typeof is_trending !== 'boolean' &&
        is_trending !== 0 && is_trending !== 1) {
        return res.status(400).json({
            success: false,
            message: 'is_trending must be true or false'
        });
    }

    const cleanName = name.trim();
    const cleanDescription = description ? description.trim() : null;
    const cleanImage = image ? image.trim() : null;
    const cleanBrand = brand_name ? brand_name.trim() : null;
    const trending = is_trending === true || is_trending === 1;

    // Check product exists
    const checkProductSql = 'SELECT id FROM products WHERE id = ?';

    db.query(checkProductSql, [id], (err, productResults) => {
        if (err) return next(err);

        if (productResults.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check category exists
        const checkCategorySql = 'SELECT id FROM categories WHERE id = ?';

        db.query(checkCategorySql, [categoryId], (err, categoryResults) => {
            if (err) return next(err);

            if (categoryResults.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Category not found'
                });
            }

            // Update product
            const updateSql = `
                UPDATE products
                SET name = ?, description = ?, price = ?, stock = ?,
                    image = ?, category_id = ?, brand_name = ?,
                    is_trending = ?
                WHERE id = ?
            `;

            const values = [
                cleanName,
                cleanDescription,
                cleanPrice,
                cleanStock,
                cleanImage,
                categoryId,
                cleanBrand,
                trending,
                id
            ];

            db.query(updateSql, values, (err) => {
                if (err) return next(err);

                res.status(200).json({
                    success: true,
                    message: 'Product updated successfully',
                    data: {
                        id,
                        name: cleanName,
                        description: cleanDescription,
                        price: cleanPrice,
                        stock: cleanStock,
                        image: cleanImage,
                        category_id: categoryId,
                        brand_name: cleanBrand,
                        is_trending: trending
                    }
                });
            });
        });
    });
});

// DELETE a product
router.delete('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid product ID'
        });
    }

    const checkSql = 'SELECT id FROM products WHERE id = ?';

    db.query(checkSql, [id], (err, results) => {
        if (err) return next(err);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        const deleteSql = 'DELETE FROM products WHERE id = ?';

        db.query(deleteSql, [id], (err) => {
            if (err) return next(err);

            res.status(200).json({
                success: true,
                message: 'Product deleted successfully'
            });
        });
    });
});

// GET products with search and filters
router.get('/', (req, res, next) => {
    const { search, category_id, brand } = req.query;

    let sql = `
        SELECT
            products.*,
            categories.name AS category_name,
            categories.description AS category_description
        FROM products
        JOIN categories
            ON products.category_id = categories.id
        WHERE 1 = 1
    `;

    const values = [];

    // Search by product name
    if (search) {
        sql += ' AND products.name LIKE ?';
        values.push(`%${search}%`);
    }

    // Filter by category
    if (category_id !== undefined) {
        const categoryId = Number(category_id);

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid category ID'
            });
        }

        sql += ' AND products.category_id = ?';
        values.push(categoryId);
    }

    // Filter by brand
    if (brand) {
        sql += ' AND products.brand_name LIKE ?';
        values.push(`%${brand}%`);
    }

    db.query(sql, values, (err, results) => {
        if (err) return next(err);

        res.status(200).json({
            success: true,
            message: 'Products retrieved successfully',
            data: results
        });
    });
});

module.exports = router;