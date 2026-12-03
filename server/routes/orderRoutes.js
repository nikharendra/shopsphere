
import express from "express";

import {
    createCheckoutOrder,
    verifyPayment,
    getOrders,
    getOrderById,
    getDashboardStats
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/create-checkout", createCheckoutOrder);
router.post("/verify-payment", verifyPayment);

router.get("/", getOrders);
router.get("/dashboard-stats", getDashboardStats);
router.get("/:id", getOrderById);

export default router;
