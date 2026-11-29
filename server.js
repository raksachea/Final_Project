import express from "express";
import productRoutes from "./routes/productroutes.routes.js";

const app = express();
app.use(express.json());
app.use("/api", productRoutes);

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
