
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verify JWT and identify the logged-in user
export const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Check whether Bearer token exists
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please log in."
            });
        }

        const token = authHeader.split(" ")[1];

        // Verify token signature and expiry
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch current user from database
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists"
            });
        }

        // Make logged-in user available to the next middleware/controller
        req.user = user;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// Check whether the logged-in user has an allowed role
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action"
            });
        }

        next();
    };
};
