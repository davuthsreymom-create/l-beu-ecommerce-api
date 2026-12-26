const express = require('express');
const router = express.Router();

// Import MySQL database connection
const db = require('../config/database');

// GET all users
router.get('/', (req, res, next) => {

    const sql = 'SELECT * FROM users';

    db.query(sql, (err, results) => {
        if (err) {
            return next(err);
        }

        res.status(200).json({
            success: true,
            message: 'Users retrieved successfully',
            data: results
        });
    });

});

// GET user by ID
router.get('/:id', (req, res, next) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID'
        });
    }

    const sql = 'SELECT * FROM users WHERE id = ?';

    db.query(sql, [id], (err, results) => {
        if (err) {
            return next(err);
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User retrieved successfully',
            data: results[0]
        });
    });

});

// POST create a new user
router.post('/', (req, res, next) => {

    const { name, email } = req.body;

    // Validate required fields
    if (!name || !email) {
        return res.status(400).json({
            success: false,
            message: 'Name and email are required'
        });
    }

    // Validate data types
    if (typeof name !== 'string' || typeof email !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Name and email must be text'
        });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    // Validate name
    if (cleanName.length === 0 || cleanName.length > 100) {
        return res.status(400).json({
            success: false,
            message: 'Name must contain between 1 and 100 characters'
        });
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (cleanEmail.length > 150 || !emailPattern.test(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address'
        });
    }

    const sql = 'INSERT INTO users (name, email) VALUES (?, ?)';

    db.query(sql, [cleanName, cleanEmail], (err, result) => {
        if (err) {
            return next(err);
        }

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                id: result.insertId,
                name: cleanName,
                email: cleanEmail
            }
        });
    });

});

// PUT update user
router.put('/:id', (req, res, next) => {

    const id = Number(req.params.id);
    const { name, email } = req.body;

    // Validate ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID'
        });
    }

    // Validate required fields
    if (!name || !email) {
        return res.status(400).json({
            success: false,
            message: 'Name and email are required'
        });
    }

    if (typeof name !== 'string' || typeof email !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Name and email must be text'
        });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length === 0 || cleanName.length > 100) {
        return res.status(400).json({
            success: false,
            message: 'Name must contain between 1 and 100 characters'
        });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (cleanEmail.length > 150 || !emailPattern.test(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address'
        });
    }

    // Check whether user exists
    const checkSql = 'SELECT id FROM users WHERE id = ?';

    db.query(checkSql, [id], (err, results) => {
        if (err) {
            return next(err);
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update user information
        const updateSql =
            'UPDATE users SET name = ?, email = ? WHERE id = ?';

        db.query(updateSql, [cleanName, cleanEmail, id], (err, result) => {
            if (err) {
                return next(err);
            }

            res.status(200).json({
                success: true,
                message: 'User updated successfully',
                data: {
                    id,
                    name: cleanName,
                    email: cleanEmail
                }
            });
        });
    });

});

// DELETE user
router.delete('/:id', (req, res, next) => {

    const id = Number(req.params.id);

    // Validate ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Invalid user ID'
        });
    }

    // Check whether user exists
    const checkSql = 'SELECT id FROM users WHERE id = ?';

    db.query(checkSql, [id], (err, results) => {
        if (err) {
            return next(err);
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Delete user
        const deleteSql = 'DELETE FROM users WHERE id = ?';

        db.query(deleteSql, [id], (err, result) => {
            if (err) {
                return next(err);
            }

            res.status(200).json({
                success: true,
                message: 'User deleted successfully'
            });
        });
    });

});

module.exports = router;