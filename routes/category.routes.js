import express from "express";

import pool from "../config/database.js";
import authenticate from "../middleware/auth.middleware.js";
const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT * FROM categories"
        );

        res.json(rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const [rows] = await pool.query(
            "SELECT * FROM categories WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.post("/", authenticate, async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const [result] = await pool.query(
            "INSERT INTO categories (name, description) VALUES (?, ?)",
            [name, description || null]
        );

        res.status(201).json({
            id: result.insertId,
            name: name,
            description: description || null
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.put("/:id", authenticate, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Category name is required"
            });
        }

        const [result] = await pool.query(
            "UPDATE categories SET name = ?, description = ? WHERE id = ?",
            [name, description || null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category updated",
            id: id,
            name: name,
            description: description || null
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.delete("/:id", authenticate, async (req, res) => {
    try {
        const id = Number(req.params.id);

        const [products] = await pool.query(
            "SELECT id FROM products WHERE category_id = ?",
            [id]
        );

        if (products.length > 0) {
            return res.status(400).json({
                message: "Cannot delete category that still has products"
            });
        }

        const [result] = await pool.query(
            "DELETE FROM categories WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Category not found"
            });
        }

        res.json({
            message: "Category deleted"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

export default router;
