import mongoose from "mongoose";
import Product from "../models/Product.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../config/cloudinary.js";

// Get all products with optional search and filters
export const getProducts = async (req, res) => {
  try {
    const { keyword, category, minPrice, maxPrice } = req.query;

    const filter = {};

    // Search product name and description
    if (keyword) {
      const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: safeKeyword, $options: "i" } },
        { description: { $regex: safeKeyword, $options: "i" } },
      ];
    }

    // Filter by category
    if (category) {
      filter.category = {
        $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    // Filter by price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined) {
        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
          return res.status(400).json({
            success: false,
            message: "Minimum price must be a valid non-negative number",
          });
        }

        filter.price.$gte = minimum;
      }

      if (maxPrice !== undefined) {
        const maximum = Number(maxPrice);

        if (!Number.isFinite(maximum) || maximum < 0) {
          return res.status(400).json({
            success: false,
            message: "Maximum price must be a valid non-negative number",
          });
        }

        filter.price.$lte = maximum;
      }

      if (
        filter.price.$gte !== undefined &&
        filter.price.$lte !== undefined &&
        filter.price.$gte > filter.price.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum price cannot exceed maximum price",
        });
      }
    }

    const products = await Product.find(filter)
      .populate("owner", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
      error: error.message,
    });
  }
};

// Create a new product
export const createProduct = async (req, res) => {
  let uploadedImage = null;

  try {
    const { name, description, price, category, stock } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, description, price and category are required",
      });
    }

    const productPrice = Number(price);
    const productStock = stock === undefined ? 0 : Number(stock);

    if (!Number.isFinite(productPrice) || productPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    if (!Number.isInteger(productStock) || productStock < 0) {
      return res.status(400).json({
        success: false,
        message: "Stock must be a non-negative whole number",
      });
    }

    // Upload image directly to Cloudinary, if provided
    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file.buffer);
    }

    // Assign owner from authenticated user, never from request body
    const product = await Product.create({
      name,
      description,
      price: productPrice,
      category,
      stock: productStock,
      imageUrl: uploadedImage?.url || "",
      imagePublicId: uploadedImage?.publicId || "",
      owner: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Product creation error:", {
    message: error.message,
    http_code: error.http_code,
    responseData: error.response?.data,
    responseHeaders: {
        cloudinaryError: error.response?.headers?.["x-cld-error"]
    },
    errorName: error.name
});
    // Remove uploaded image if database creation fails
    if (uploadedImage?.publicId) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.publicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError.message);
      }
    }

    res.status(500).json({
      success: false,
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// Update an existing product
export const updateProduct = async (req, res) => {
  let uploadedImage = null;

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Admin can update any product.
    // Sales Person can update only their own products.
    if (
      req.user.role !== "Admin" &&
      product.owner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own products",
      });
    }

    const { name, description, price, category, stock } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }
      product.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product description cannot be empty",
        });
      }
      product.description = description.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product category cannot be empty",
        });
      }
      product.category = category.trim();
    }

    if (price !== undefined) {
      const updatedPrice = Number(price);

      if (!Number.isFinite(updatedPrice) || updatedPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be a valid non-negative number",
        });
      }

      product.price = updatedPrice;
    }

    if (stock !== undefined) {
      const updatedStock = Number(stock);

      if (!Number.isInteger(updatedStock) || updatedStock < 0) {
        return res.status(400).json({
          success: false,
          message: "Stock must be a non-negative whole number",
        });
      }

      product.stock = updatedStock;
    }

    // Upload replacement image if provided
    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file.buffer);

      const oldImagePublicId = product.imagePublicId;

      product.imageUrl = uploadedImage.url;
      product.imagePublicId = uploadedImage.publicId;

      await product.save();

      // Delete old image only after the new image is saved
      if (oldImagePublicId) {
        try {
          await cloudinary.uploader.destroy(oldImagePublicId);
        } catch (cleanupError) {
          console.error("Old image cleanup failed:", cleanupError.message);
        }
      }
    } else {
      await product.save();
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    // Clean up newly uploaded image if update fails
    if (uploadedImage?.publicId) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.publicId);
      } catch (cleanupError) {
        console.error("New image cleanup failed:", cleanupError.message);
      }
    }

    res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message,
    });
  }
};

// Delete an existing product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Admin can delete any product.
    // Sales Person can delete only their own products.
    if (
      req.user.role !== "Admin" &&
      product.owner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own products",
      });
    }

    const imagePublicId = product.imagePublicId;

    await product.deleteOne();

    // Remove the Cloudinary image after deleting the product
    if (imagePublicId) {
      try {
        await cloudinary.uploader.destroy(imagePublicId);
      } catch (cleanupError) {
        console.error(
          "Cloudinary image deletion failed:",
          cleanupError.message,
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message,
    });
  }
};
