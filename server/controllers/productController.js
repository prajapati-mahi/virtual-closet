import Product from "../models/Product.js";
import Review from "../models/Review.js";

const CURATED_SAMPLE_PRODUCTS = [
  {
    name: "Obsidian Structured Wool Blazer",
    description: "Tailored Italian wool blend silhouette with structured lapels and minimalist horn buttons.",
    price: 3499,
    originalPrice: 4999,
    category: "outerwear",
    gender: "unisex",
    color: "Black",
    colorHex: "#111111",
    fabric: "Wool",
    brand: "Aura Studio",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop",
    rating: 4.9,
    numReviews: 42,
    stock: 25,
    isFeatured: true,
  },
  {
    name: "Classic Beige Linen Overshirt",
    description: "Breathable European flax linen featuring relaxed French collar and mother-of-pearl accents.",
    price: 1899,
    originalPrice: 2499,
    category: "top",
    gender: "men",
    color: "Beige",
    colorHex: "#D8C7B5",
    fabric: "Linen",
    brand: "Maison Linen",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop",
    rating: 4.8,
    numReviews: 28,
    stock: 30,
    isFeatured: true,
  },
  {
    name: "Emerald Silk Satin Slip Dress",
    description: "Flowing bias-cut mulberry silk with subtle cowl neckline and adjustable delicate cross-back straps.",
    price: 3299,
    originalPrice: 4200,
    category: "dress",
    gender: "women",
    color: "Emerald",
    colorHex: "#059669",
    fabric: "Silk",
    brand: "Verde Atelier",
    sizes: ["XS", "S", "M", "L"],
    imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&auto=format&fit=crop",
    rating: 4.9,
    numReviews: 35,
    stock: 18,
    isFeatured: true,
  },
  {
    name: "Tailored Wide-Leg Charcoal Trousers",
    description: "High-waisted double-pleated relaxed fit crafted from premium wrinkle-resistant drape crepe.",
    price: 2499,
    originalPrice: 3199,
    category: "bottom",
    gender: "unisex",
    color: "Charcoal",
    colorHex: "#374151",
    fabric: "Cotton",
    brand: "Aura Studio",
    sizes: ["28", "30", "32", "34", "36"],
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop",
    rating: 4.7,
    numReviews: 19,
    stock: 22,
    isFeatured: true,
  },
  {
    name: "Handcrafted Chelsea Leather Boots",
    description: "Full-grain calfskin leather boots with Goodyear welted construction and durable Vibram soles.",
    price: 4999,
    originalPrice: 6500,
    category: "footwear",
    gender: "unisex",
    color: "Brown",
    colorHex: "#8B5A2B",
    fabric: "Leather",
    brand: "Artisan Craft",
    sizes: ["7", "8", "9", "10", "11"],
    imageUrl: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&auto=format&fit=crop",
    rating: 5.0,
    numReviews: 54,
    stock: 15,
    isFeatured: true,
  },
  {
    name: "Minimalist Heavyweight White Tee",
    description: "260 GSM organic combed cotton boxy tee with reinforced ribbed crewneck.",
    price: 999,
    originalPrice: 1499,
    category: "top",
    gender: "unisex",
    color: "White",
    colorHex: "#FAFAFA",
    fabric: "Cotton",
    brand: "Aura Studio",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop",
    rating: 4.8,
    numReviews: 61,
    stock: 50,
    isFeatured: true,
  },
  {
    name: "Vintage Washed Indigo Denim Jeans",
    description: "13.5oz selvedge denim in straight leg cut with authentic vintage whiskers and copper rivets.",
    price: 2799,
    originalPrice: 3499,
    category: "bottom",
    gender: "men",
    color: "Blue",
    colorHex: "#2563EB",
    fabric: "Denim",
    brand: "Heritage Indigo",
    sizes: ["30", "32", "34", "36"],
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop",
    rating: 4.6,
    numReviews: 24,
    stock: 20,
    isFeatured: false,
  },
  {
    name: "Cashmere Knit Cream Cardigan",
    description: "Grade-A Mongolian cashmere button-down cardigan with ribbed cuffs and horn button placket.",
    price: 4499,
    originalPrice: 5999,
    category: "outerwear",
    gender: "women",
    color: "Cream",
    colorHex: "#FFFDD0",
    fabric: "Wool",
    brand: "Verde Atelier",
    sizes: ["S", "M", "L"],
    imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&auto=format&fit=crop",
    rating: 4.9,
    numReviews: 31,
    stock: 12,
    isFeatured: true,
  },
];

export async function getProducts(req, res) {
  try {
    const {
      category,
      gender,
      color,
      fabric,
      brand,
      minPrice,
      maxPrice,
      search,
      sort,
      page = 1,
      limit = 24,
    } = req.query;

    const totalCount = await Product.countDocuments();
    if (totalCount === 0) {
      // Auto-seed sample catalog if database is fresh
      await Product.insertMany(CURATED_SAMPLE_PRODUCTS);
    }

    const filter = {};
    if (category && category !== "all") filter.category = category;
    if (gender && gender !== "all") filter.gender = { $in: [gender, "unisex"] };
    if (color && color !== "all") filter.color = new RegExp(color, "i");
    if (fabric && fabric !== "all") filter.fabric = new RegExp(fabric, "i");
    if (brand && brand !== "all") filter.brand = new RegExp(brand, "i");

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { color: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "rating") sortOption = { rating: -1 };
    if (sort === "popular") sortOption = { numReviews: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(filter).skip(skip).limit(Number(limit)).sort(sortOption),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products", error: err.message });
  }
}

export async function getProductById(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Fetch related products in same or complementary category
    const related = await Product.find({
      _id: { $ne: product._id },
      category: { $in: [product.category, "top", "bottom", "outerwear"] },
    })
      .limit(4)
      .select("name price imageUrl rating category brand");

    res.json({ product, related });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch product", error: err.message });
  }
}

export async function addProductReview(req, res) {
  try {
    const { rating, comment, fitFeedback = "true_to_size", title = "" } = req.body;
    const productId = req.params.id;

    if (!rating || !comment) {
      return res.status(400).json({ message: "Rating and review comment are required" });
    }

    const review = await Review.create({
      user: req.user._id,
      product: productId,
      rating: Number(rating),
      title,
      comment,
      fitFeedback,
    });

    // Update Product average rating
    const allReviews = await Review.find({ product: productId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Product.findByIdAndUpdate(productId, {
      rating: Math.round(avgRating * 10) / 10,
      numReviews: allReviews.length,
    });

    const populated = await Review.findById(review._id).populate("user", "name avatarUrl");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: "Failed to post review", error: err.message });
  }
}

export async function getProductReviews(req, res) {
  try {
    const reviews = await Review.find({ product: req.params.id })
      .populate("user", "name avatarUrl")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch reviews", error: err.message });
  }
}
