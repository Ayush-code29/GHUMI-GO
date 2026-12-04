
import multer from "multer";
import ApiError from "../utils/ApiError.js";

const storage = multer.memoryStorage();

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const multerUpload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },

  fileFilter: (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        new ApiError(
          400,
          "Only JPG, PNG and WEBP images are accepted",
          "INVALID_FILE_TYPE"
        )
      );
    }

    callback(null, true);
  }
});

export const uploadStudentDocument = (req, res, next) => {
  multerUpload.single("document")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(
            413,
            "Document image must not exceed 5 MB",
            "FILE_TOO_LARGE"
          )
        );
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        return next(
          new ApiError(
            400,
            "Only one document image is allowed",
            "TOO_MANY_FILES"
          )
        );
      }

      return next(
        new ApiError(
          400,
          error.message,
          "FILE_UPLOAD_ERROR"
        )
      );
    }

    next(error);
  });
};
