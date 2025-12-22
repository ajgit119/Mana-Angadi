import multer from "multer";
import path from "path";
import * as fs from "fs";

// Reusable Upload Middleware
export const uploadTo = (folderName, prefix = "file") => {

  // Create uploads folder if it doesn't exist
  const uploadDir = `uploads/${folderName}`;
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueName = `${prefix}-${Date.now()}${ext}`;
      cb(null, uniqueName);
    },
  });

  // const fileFilter = (req, file, cb) => {
  //   if (file.mimetype.startsWith("image/")) {
  //     cb(null, true);
  //   } else {
  //     cb(new Error("Only image files are allowed!"), false);
  //   }
  // };

   const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image or video files are allowed!"), false);
  }
};


  return multer({
    storage,
    fileFilter,
    limits: { fileSize: 20 * 1024 * 1024 }, // up to 20MB for video
  });
};
