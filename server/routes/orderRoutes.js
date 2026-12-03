
import express from "express";

import {
    createCheckoutOrder,
    verifyPayment
} from "../controllers/orderController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/create-checkout", createCheckoutOrder);
router.post("/verify-payment", verifyPayment);

export default router;
