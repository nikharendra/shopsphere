import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
const app = express();
// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL
}));
app.use(express.json());
// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ShopSphere API is running"
    });
});
// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`ShopSphere server running on port ${PORT}`);
});
