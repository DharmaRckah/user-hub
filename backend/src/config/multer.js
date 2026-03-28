import { randomUUID } from "crypto";
import fs from "fs";
import multer from "multer";
import path from "path";

const IMAGE_MAX_SIZE_BYTES = 2 * 1024 * 1024;
const UPLOADS_DIR = path.join(process.cwd(), "uploads");

function ensureUploadsDirectory() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    try {
      ensureUploadsDirectory();
      cb(null, UPLOADS_DIR);
    } catch (error) {
      cb(error);
    }
  },
  filename(req, file, cb) {
    cb(null, `${randomUUID()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
    return;
  }

  cb(new Error("Only image files are allowed"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: IMAGE_MAX_SIZE_BYTES },
});
