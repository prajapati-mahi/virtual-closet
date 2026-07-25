import multer from "multer";

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB — remove.bg needs the original quality
});

export default memoryUpload;