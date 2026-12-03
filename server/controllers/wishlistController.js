
import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Product from "../models/Product.js";

// Get user's wishlist
export const getWishlist = async (req, res) => {
    try {
        const wishlist = await Wishlist.findOne({ user: req.user._id })
            .populate("products");

        res.status(200).json({
            success: true,
            wishlist: wishlist || { products: [] }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch wishlist"
        });
    }
};

// Add product to wishlist
export const addToWishlist = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const wishlist = await Wishlist.findOneAndUpdate(
            { user: req.user._id },
            { $addToSet: { products: productId } },
            { new: true, upsert: true }
        ).populate("products");

        res.status(200).json({
            success: true,
            message: "Product added to wishlist",
            wishlist
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add product to wishlist"
        });
    }
};

// Remove product from wishlist
export const removeFromWishlist = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const wishlist = await Wishlist.findOneAndUpdate(
            { user: req.user._id },
            { $pull: { products: productId } },
            { new: true }
        ).populate("products");

        res.status(200).json({
            success: true,
            message: "Product removed from wishlist",
            wishlist: wishlist || { products: [] }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to remove product from wishlist"
        });
    }
};
