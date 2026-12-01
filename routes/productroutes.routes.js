import express from "express";
import pool from "../config/database.js";
const router = express.Router();
import authenticate from "../middleware/auth.middleware.js";

router.get("/products", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM products");
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

router.get("/product", async (req, res) => {
    const { id, name } = req.query;

    try {
        let sql = "SELECT * FROM products WHERE 1=1";
        const params = [];

        if (id) {
            sql += " AND id = ?";
            params.push(id);
        }

        if (name) {
            sql += " AND `name` LIKE ?";
            params.push(`%${name}%`);
        }

        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

router.post("/create-product", authenticate, async (req, res) => {
    const { name, description, price, stock, image, category_id } = req.body ?? {};
    if (name == null || description == null || price == null || stock == null || image == null || category_id == null) {
        return res.status(400).json({ message: "name, description, and price are required" });
    }

    try {
        const [result] = await pool.query(
            "INSERT INTO products (name, description, price, stock, image, category_id) VALUES (?, ?, ?, ?, ?, ?)",
            [name, description, price, stock, image, category_id]
        );
        res.status(201).json({ id: result.insertId, name, description, price, stock, image, category_id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

router.put("/update-product/:id", authenticate, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, description, price, stock, image, category_id } = req.body;

        const [result] = await pool.query(
            `UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image = ?, category_id = ? WHERE id = ?`,
            [name, description, price, stock, image, category_id, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated",
            id: id,
            name: name,
            description: description,
            price: price,
            stock: stock,
            image: image,
            category_id: category_id
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.delete("/delete-product/:id", authenticate, async (req, res) => {
     try {
        const id = Number(req.params.id);

        const [result] = await pool.query(
            "DELETE FROM products WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

export default router;
