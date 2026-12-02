
import express from "express";

import {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
} from "../controllers/productController.js";

import {
    protect,
    authorizeRoles
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public: Get all products with search and filters
router.get("/", getProducts);

// Admin and Sales Person: Create a product
router.post(
    "/",
    protect,
    authorizeRoles("Admin", "Sales Person"),
    upload.single("image"),
    createProduct
);

// Admin and Sales Person: Update a product
router.put(
    "/:id",
    protect,
    authorizeRoles("Admin", "Sales Person"),
    upload.single("image"),
    updateProduct
);

// Admin and Sales Person: Delete a product
router.delete(
    "/:id",
    protect,
    authorizeRoles("Admin", "Sales Person"),
    deleteProduct
);

export default router;
