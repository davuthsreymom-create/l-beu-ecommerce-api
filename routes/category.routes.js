
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET all categories
router.get('/', (req, res, next) => {
    const sql = 'SELECT * FROM categories';

    db.query(sql, (err, results) => {
        if (err) return next(err);

        res.status(200).json({
            success: true,
            message: 'Categories retrieved successfully',
            data: results
        });
    });
});

// GET category by ID
router.get('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    const sql = 'SELECT * FROM categories WHERE id = ?';

    db.query(sql, [id], (err, results) => {
        if (err) return next(err);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Category retrieved successfully',
            data: results[0]
        });
    });
});

// POST create category
router.post('/', (req, res, next) => {
    if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({
            success: false,
            message: 'Request body is required'
        });
    }

    const { name, description } = req.body;

    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Category name is required'
        });
    }

    const cleanName = name.trim();

    if (cleanName.length > 100) {
        return res.status(400).json({
            success: false,
            message: 'Category name cannot exceed 100 characters'
        });
    }

    if (description !== undefined &&
        description !== null &&
        typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Description must be text'
        });
    }

    const cleanDescription = description
        ? description.trim()
        : null;

    const sql = `
        INSERT INTO categories (name, description)
        VALUES (?, ?)
    `;

    db.query(sql, [cleanName, cleanDescription], (err, result) => {
        if (err) return next(err);

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: {
                id: result.insertId,
                name: cleanName,
                description: cleanDescription
            }
        });
    });
});

// PUT update category
router.put('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({
            success: false,
            message: 'Request body is required'
        });
    }

    const { name, description } = req.body;

    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: 'Category name is required'
        });
    }

    const cleanName = name.trim();

    if (cleanName.length > 100) {
        return res.status(400).json({
            success: false,
            message: 'Category name cannot exceed 100 characters'
        });
    }

    if (description !== undefined &&
        description !== null &&
        typeof description !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Description must be text'
        });
    }

    const cleanDescription = description
        ? description.trim()
        : null;

    const checkSql = 'SELECT id FROM categories WHERE id = ?';

    db.query(checkSql, [id], (err, results) => {
        if (err) return next(err);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        const updateSql = `
            UPDATE categories
            SET name = ?, description = ?
            WHERE id = ?
        `;

        db.query(updateSql, [cleanName, cleanDescription, id], (err) => {
            if (err) return next(err);

            res.status(200).json({
                success: true,
                message: 'Category updated successfully',
                data: {
                    id,
                    name: cleanName,
                    description: cleanDescription
                }
            });
        });
    });
});

// DELETE category
router.delete('/:id', (req, res, next) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid category ID'
        });
    }

    const checkSql = 'SELECT id FROM categories WHERE id = ?';

    db.query(checkSql, [id], (err, results) => {
        if (err) return next(err);

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        const countSql = `
            SELECT COUNT(*) AS productCount
            FROM products
            WHERE category_id = ?
        `;

        db.query(countSql, [id], (err, countResults) => {
            if (err) return next(err);

            if (countResults[0].productCount > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'Cannot delete category because products are still associated with it'
                });
            }

            const deleteSql = 'DELETE FROM categories WHERE id = ?';

            db.query(deleteSql, [id], (err) => {
                if (err) return next(err);

                res.status(200).json({
                    success: true,
                    message: 'Category deleted successfully'
                });
            });
        });
    });
});

// Export router
module.exports = router;
