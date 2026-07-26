import fs from "fs";
import path from "path";
import { parse } from "csv-parse";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

dotenv.config();

// ⚠️ UPDATE THESE two paths to wherever you extracted the dataset
const DATASET_DIR = "C:/Users/mahii/Downloads/archive";
const CSV_PATH = path.join(DATASET_DIR, "styles.csv");
const IMAGES_DIR = path.join(DATASET_DIR, "images");

// How many products to seed — keep this small for a demo catalog.
// Increase later once you've confirmed everything works end to end.
const LIMIT = 120;

// Maps the dataset's subCategory field to our Product category enum
function mapCategory(subCategory) {
  const map = {
    Topwear: "top",
    Bottomwear: "bottom",
    "Innerwear": null,
    Shoes: "footwear",
    Sandal: "footwear",
    FlipFlops: "footwear",
    Jackets: "outerwear",
    Watches: "accessory",
    Belts: "accessory",
    Bags: "accessory",
    Wallets: "accessory",
  };
  return map[subCategory] || null; // null = skip this row, we don't want every category
}

function mapGender(gender) {
  const g = (gender || "").toLowerCase();
  if (g === "men" || g === "boys") return "men";
  if (g === "women" || g === "girls") return "women";
  return "unisex";
}

function randomPrice() {
  // Rough INR price bands per typical apparel pricing — fine for a demo
  return Math.floor(Math.random() * 2000) + 499;
}

function randomSizes() {
  const all = ["XS", "S", "M", "L", "XL", "XXL"];
  const start = Math.floor(Math.random() * 2); // XS or S
  return all.slice(start, start + 4); // 4 consecutive sizes
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");

  const rows = [];

  await new Promise((resolve, reject) => {
    fs.createReadStream(CSV_PATH)
      .pipe(
        parse({
          columns: true,
          relax_column_count: true,
          relax_quotes: true,
          skip_records_with_error: true,
        })
      )
      .on("data", (row) => rows.push(row))
      .on("end", resolve)
      .on("error", reject);
  });

  console.log(`Read ${rows.length} rows from CSV`);

  let seeded = 0;

  for (const row of rows) {
    if (seeded >= LIMIT) break;

    const category = mapCategory(row.subCategory);
    if (!category) continue; // skip categories we're not using

    const imagePath = path.join(IMAGES_DIR, `${row.id}.jpg`);
    if (!fs.existsSync(imagePath)) continue; // some ids in the CSV are missing image files

    try {
      const uploadResult = await cloudinary.uploader.upload(imagePath, {
        folder: "virtual-closet-catalog",
      });

      await Product.create({
        name: row.productDisplayName || `${row.baseColour} ${row.articleType}`,
        description: `${row.articleType} in ${row.baseColour}, ${row.usage || "casual"} wear.`,
        price: randomPrice(),
        category,
        gender: mapGender(row.gender),
        color: row.baseColour || "",
        sizes: randomSizes(),
        imageUrl: uploadResult.secure_url,
        imagePublicId: uploadResult.public_id,
        stock: Math.floor(Math.random() * 40) + 5,
        sourceDatasetId: row.id,
      });

      seeded++;
      if (seeded % 10 === 0) console.log(`Seeded ${seeded}/${LIMIT}...`);
    } catch (err) {
      console.error(`Failed on row ${row.id}:`, err.message);
    }
  }

  console.log(`Done. Seeded ${seeded} products.`);
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed script failed:", err);
  process.exit(1);
});