import { Router } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype?.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new ApiError(400, "Only image files are allowed"));
    }
  },
});

function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
    process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    return false;
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
  return true;
}

router.post(
  "/image",
  verifyJwt,
  upload.single("image"),
  async (req, res, next) => {
    if (!req.file) {
      return next(new ApiError(400, "Image file is required (field name: image)"));
    }

    if (!configureCloudinary()) {
      return next(
        new ApiError(
          503,
          "Cloudinary is not configured. Set CLOUDINARY_* variables in server/.env"
        )
      );
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "cycleledger/waste-uploads",
          resource_type: "image",
        },
        (error, uploadResult) => {
          if (error) reject(error);
          else resolve(uploadResult);
        }
      );
      stream.end(req.file.buffer);
    });

    res.status(201).json({
      success: true,
      image: {
        url: result.secure_url,
        publicId: result.public_id,
      },
    });
  }
);

export default router;
