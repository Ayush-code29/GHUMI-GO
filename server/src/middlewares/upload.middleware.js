
import multer from "multer";
import ApiError from "../utils/ApiError.js";

const storage = multer.memoryStorage();

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },

  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(
        new ApiError(
          400,
          "Only JPEG, PNG and WEBP images are allowed",
          "INVALID_FILE_TYPE"
        )
      );
    }

    cb(null, true);
  }
});

const handleUpload = (req, res, next) => {
  upload.single("document")(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(
            413,
            "Document size cannot exceed 5 MB",
            "FILE_TOO_LARGE"
          )
        );
      }

      return next(
        new ApiError(400, error.message, "FILE_UPLOAD_ERROR")
      );
    }

    next(error);
  });
};

export const uploadStudentDocument = handleUpload;
export const uploadOwnerDocument = handleUpload;
