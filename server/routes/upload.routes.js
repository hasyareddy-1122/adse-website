import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { requireRole } from "../auth.js";

const router = express.Router();
const requireAdmin = requireRole("ADMIN", "SUPER_ADMIN");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

function uploadBufferToCloudinary(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `christ-adse/${folder || "general"}`,
        resource_type: "image",
        transformation: [{ width: 1600, crop: "limit" }, { quality: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
    stream.end(buffer);
  });
}

router.post("/", requireAdmin, upload.single("image"), async (req, res) => {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      return res.status(503).json({
        error: "Cloudinary is not configured on the server yet.",
      });
    }
    if (!req.file) {
      return res.status(400).json({ error: "No image file provided." });
    }

    const folder = String(req.body.folder || "general").replace(/[^a-z0-9-_]/gi, "");
    const result = await uploadBufferToCloudinary(req.file.buffer, folder);

    const avifUrl = cloudinary.url(result.public_id, {
      fetch_format: "avif",
      quality: "auto",
      secure: true,
    });
    const webpUrl = cloudinary.url(result.public_id, {
      fetch_format: "webp",
      quality: "auto",
      secure: true,
    });

    res.json({
      url: result.secure_url,
      avifUrl,
      webpUrl,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    });
  } catch (err) {
    console.error("Cloudinary upload failed:", err);
    res.status(500).json({ error: err.message || "Image upload failed." });
  }
});

router.delete("/", requireAdmin, async (req, res) => {
  try {
    const { publicId } = req.body || {};
    if (!publicId) {
      return res.status(400).json({ error: "publicId is required." });
    }
    await cloudinary.uploader.destroy(publicId);
    res.json({ deleted: true, publicId });
  } catch (err) {
    console.error("Cloudinary delete failed:", err);
    res.status(500).json({ error: err.message || "Image deletion failed." });
  }
});

export default router;