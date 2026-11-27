import express from "express";
import {
  getProducts,
  getProductById,
  addProductReview,
  getProductReviews,
} from "../controllers/productController.js";
import { protect } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";
import upload from "../middleware/upload.js";
import Product from "../models/Product.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.get("/:id/reviews", getProductReviews);
router.post("/:id/reviews", protect, addProductReview);

// Admin Routes
router.post("/", protect, adminOnly, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price, category, gender, color, sizes, stock, brand, fabric } = req.body;
    if (!req.file) return res.status(400).json({ message: "Image is required" });

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      gender,
      color,
      brand: brand || "Aura Studio",
      fabric: fabric || "Cotton",
      sizes: [].concat(sizes || []),
      stock: Number(stock) || 20,
      imageUrl: req.file.path,
      imagePublicId: req.file.filename,
    });

    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: "Failed to create product", error: err.message });
  }
});

router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const fields = ["name", "description", "price", "stock", "category", "brand", "fabric"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Failed to update product", error: err.message });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    await product.deleteOne();
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete product", error: err.message });
  }
});

export default router;