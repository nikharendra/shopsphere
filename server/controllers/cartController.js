
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Get logged-in user's cart
export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id })
            .populate("items.product");

        res.status(200).json({
            success: true,
            cart: cart || { items: [] }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch cart"
        });
    }
};

// Add product to cart
export const addToCart = async (req, res) => {
    try {
        const { productId, quantity = 1 } = req.body;

        if (!mongoose.isValidObjectId(productId) ||
            !Number.isInteger(Number(quantity)) ||
            Number(quantity) < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID or quantity"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (Number(quantity) > product.stock) {
            return res.status(400).json({
                success: false,
                message: "Insufficient stock"
            });
        }

        let cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            cart = new Cart({
                user: req.user._id,
                items: []
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (item) {
            if (item.quantity + Number(quantity) > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: "Insufficient stock"
                });
            }

            item.quantity += Number(quantity);
        } else {
            cart.items.push({
                product: productId,
                quantity: Number(quantity)
            });
        }

        await cart.save();

        await cart.populate("items.product");

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add product to cart"
        });
    }
};

// Update cart quantity
export const updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params;
        const quantity = Number(req.body.quantity);

        if (!mongoose.isValidObjectId(productId) ||
            !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID or quantity"
            });
        }

        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        const product = await Product.findById(productId);

        if (!product || quantity > product.stock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is unavailable"
            });
        }

        item.quantity = quantity;
        await cart.save();
        await cart.populate("items.product");

        res.status(200).json({
            success: true,
            message: "Cart updated",
            cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update cart"
        });
    }
};

// Remove product from cart
export const removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== req.params.productId
        );

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Product removed from cart",
            cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to remove cart item"
        });
    }
};
