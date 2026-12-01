import express from "express";
import bcrypt from "bcrypt";
import pool from "../config/database.js";
import authenticate from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/all", authenticate, async (req, res) => {
    try {
        const [rows] = await pool.query(
            "SELECT id, name, email, role, created_at FROM users"
        );

        res.json(rows);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.get("/:id", authenticate, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (req.user.role !== "admin" && req.user.id !== id) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        const [rows] = await pool.query(
            "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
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

router.put("/update-user/:id", authenticate, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (req.user.role !== "admin" && req.user.id !== id) {
            return res.status(403).json({
                message: "Forbidden"
            });
        }

        const [rows] = await pool.query(
            "SELECT * FROM users WHERE id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const user = rows[0];
        const name = req.body.name || user.name;
        const email = req.body.email || user.email;
        const role = (req.user.role === "admin" && req.body.role) ? req.body.role : user.role;

        let password = user.password;
        if (req.body.password) {
            password = await bcrypt.hash(req.body.password, 10);
        }

        if (email !== user.email) {
            const [existing] = await pool.query(
                "SELECT id FROM users WHERE email = ? AND id != ?",
                [email, id]
            );

            if (existing.length > 0) {
                return res.status(409).json({
                    message: "Email already registered"
                });
            }
        }

        await pool.query(
            "UPDATE users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?",
            [name, email, password, role, id]
        );

        res.json({
            message: "User updated",
            id: id,
            name: name,
            email: email,
            role: role
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

router.delete("/delete-user/:id", authenticate, async (req, res) => {
    try {
        const id = Number(req.params.id);

        const [result] = await pool.query(
            "DELETE FROM users WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            message: "User deleted"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database error"
        });
    }
});

export default router;