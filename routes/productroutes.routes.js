import express from "express";
import pool from "../config/database.js";
const router = express.Router();

router.get("/products", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM product");
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

router.get("/product", async (req, res) => {
    const { id, name } = req.query;

    try {
        let sql = "SELECT * FROM product WHERE 1=1";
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

router.post("/create-product", async (req, res) => {
    const { name, cost, price } = req.body ?? {};
    if (name == null || cost == null || price == null) {
        return res.status(400).json({ message: "name, cost, and price are required" });
    }

    try {
        const [result] = await pool.query(
            "INSERT INTO product (name, cost, price) VALUES (?, ?, ?)",
            [name, cost, price]
        );
        res.status(201).json({ id: result.insertId, name, cost, price });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

router.put("/update-product", async (req, res) => {
    const { id, name, cost, price } = req.body ?? {};
    if (id == null || name == null || cost == null || price == null) {
        return res.status(400).json({ message: "id, name, cost, and price are required" });
    }

    try {
        const [result] = await pool.query(
            "UPDATE product SET name = ?, cost = ?, price = ? WHERE id = ?",
            [name, cost, price, id]
        );
        res.status(200).json({
            status: result.affectedRows > 0
                ? `product has been updated (${result.affectedRows} row)`
                : "product not found!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

router.delete("/delete-product", async (req, res) => {
    const { id } = req.body ?? {};
    if (id == null) {
        return res.status(400).json({ message: "id is required" });
    }

    try {
        const [result] = await pool.query("DELETE FROM product WHERE id = ?", [id]);
        res.status(200).json({
            status: result.affectedRows > 0
                ? `product has been deleted (${result.affectedRows} row)`
                : "product not found!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Database error" });
    }
});

export default router;
