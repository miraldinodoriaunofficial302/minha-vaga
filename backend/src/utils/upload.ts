import fs from "fs";
import path from "path";

export class UploadFiles {
  resolveUploadPath() {
    const uploadPath = path.resolve(__dirname, "../uploads");
    console.log(uploadPath);
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
  }
}

/*
import multer from "multer";
import path from "path";
import fs from "fs";
import type { Response, NextFunction, Request } from "express";

//Upload Offline
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

export const resolveUploadPath = () => {
  const uploadPath = path.resolve(__dirname, "../uploads");
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
};

export const createPath = (folder: string) => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
  }
};

const storageLocalWithUser = multer.diskStorage({
  destination: (req, file, cb) => {
    const userId = (req as any).userId;
    const folder = file.fieldname.includes("proof") ? "proofs" : "documents";
    const dir = path.join(__dirname, "..", "uploads", folder, userId);
    createPath(dir);
    cb(null, dir);
  },
  filename: (_, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const storageLocal = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (_, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const upload = multer({
  storage: storageLocal,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (_, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      cb(new Error("INVALID_FILE_TYPE") as any, false);
    } else {
      cb(null, true);
    }
  },
});

export const multerErrorHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log({ req });
};

//Upload Online
const storage = multer.memoryStorage();

export default {
  storage,
  upload,
  multerErrorHandler,
};

*/
