
import crypto from "node:crypto";
import mongoose from "mongoose";
import Razorpay from "razorpay";

import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Create Razorpay lazily so dotenv has loaded the credentials.
const getRazorpay = () => {
    if (
        !process.env.RAZORPAY_KEY_ID ||
        !process.env.RAZORPAY_KEY_SECRET
    ) {
        throw new Error("Razorpay credentials are not configured");
    }

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

// Create a Razorpay order from the logged-in user's database cart.
export const createCheckoutOrder = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id })
            .populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Your cart is empty"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = item.product;

            if (!product) {
                return res.status(400).json({
                    success: false,
                    message: "A product in your cart is unavailable"
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `${product.name} has insufficient stock`
                });
            }

            totalAmount += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                productName: product.name,
                price: product.price,
                quantity: item.quantity,
                seller: product.owner
            });
        }

        totalAmount = Number(totalAmount.toFixed(2));

        if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid checkout amount"
            });
        }

        const amountInPaise = Math.round(totalAmount * 100);

        const razorpay = getRazorpay();

        const razorpayOrder = await razorpay.orders.create({
            amount: amountInPaise,
            currency: "INR",
            receipt: `shop_${Date.now()}`
        });

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            totalAmount,
            razorpayOrderId: razorpayOrder.id,
            paymentStatus: "Pending"
        });

        return res.status(201).json({
            success: true,
            message: "Checkout order created",
            keyId: process.env.RAZORPAY_KEY_ID,
            orderId: order._id,
            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency
        });
    } catch (error) {
        console.error("Create checkout order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create checkout order"
        });
    }
};

// Verify Razorpay signature and finalize the order.
export const verifyPayment = async (req, res) => {
    const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body;

    if (
        !razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature
    ) {
        return res.status(400).json({
            success: false,
            message: "Payment verification details are missing"
        });
    }

    let session;

    try {
        const order = await Order.findOne({
            razorpayOrderId: razorpay_order_id,
            user: req.user._id
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        // Idempotency: don't deduct stock or clear cart twice.
        if (order.paymentStatus === "Paid") {
            return res.status(200).json({
                success: true,
                message: "Payment already verified",
                order
            });
        }

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const expectedBuffer = Buffer.from(expectedSignature);
        const receivedBuffer = Buffer.from(razorpay_signature);

        if (
            expectedBuffer.length !== receivedBuffer.length ||
            !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature"
            });
        }

        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            const currentOrder = await Order.findById(order._id)
                .session(session);

            if (currentOrder.paymentStatus === "Paid") {
                return;
            }

            if (currentOrder.paymentStatus !== "Pending") {
                throw new Error("Order is not awaiting payment");
            }

            // Deduct stock only after successful signature verification.
            for (const item of currentOrder.items) {
                const result = await Product.updateOne(
                    {
                        _id: item.product,
                        stock: { $gte: item.quantity }
                    },
                    {
                        $inc: { stock: -item.quantity }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    throw new Error(
                        `Insufficient stock for ${item.productName}`
                    );
                }
            }

            currentOrder.razorpayPaymentId = razorpay_payment_id;
            currentOrder.paymentStatus = "Paid";

            await currentOrder.save({ session });

            await Cart.updateOne(
                { user: req.user._id },
                { $set: { items: [] } },
                { session }
            );
        });

        await session.endSession();
        session = null;

        const paidOrder = await Order.findById(order._id);

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            order: paidOrder
        });
    } catch (error) {
        console.error("Payment verification error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Payment verification failed"
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};
