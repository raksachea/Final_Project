import "dotenv/config";

import express from "express";
import mysql from "mysql2/promise";
import path from "path";

import productRoutes from "./routes/productroutes.routes.js";
import userRoutes from "./routes/user.routes.js";
import authRoutes from "./routes/authroutes.routes.js";
import categoryRoutes from "./routes/category.routes.js";

const app = express();
app.use(express.json());

app.use("/api/v1", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/cat", categoryRoutes)

// 404 - Not Found
app.use((req, res) => {
    res.status(404).json({
        status: "Error",
        statusCode: 404,
        message: `Cannot find ${req.originalUrl} on this server!`
    });
});

// 500 - Global Error Handler
app.use((err, req, res, next) => {
    res.status(500).json({
        status: "Error",
        statusCode: 500,
        message: "Internal Server Error"
    });
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
