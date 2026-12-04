
import multer from "multer";
import ApiError from "../utils/ApiError.js";

const storage = multer.memoryStorage();

const photoMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

const rcMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp"
];

const upload = multer({
  storage,

  // RC can be up to 10 MB. Photo size is checked separately below.
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 11
  },

  fileFilter: (req, file, cb) => {
    if (file.fieldname === "photos") {
      if (!photoMimeTypes.includes(file.mimetype)) {
        return cb(
          new ApiError(
            400,
            "Bike photos must be JPEG, PNG or WEBP",
            "INVALID_PHOTO_TYPE"
          )
        );
      }

      return cb(null, true);
    }

    if (file.fieldname === "rcDocument") {
      if (!rcMimeTypes.includes(file.mimetype)) {
        return cb(
          new ApiError(
            400,
            "RC must be a PDF, JPEG, PNG or WEBP file",
            "INVALID_RC_TYPE"
          )
        );
      }

      return cb(null, true);
    }

    cb(
      new ApiError(
        400,
        "Unexpected upload field",
        "INVALID_UPLOAD_FIELD"
      )
    );
  }
});

export const uploadBikeFiles = (req, res, next) => {
  upload.fields([
    { name: "photos", maxCount: 10 },
    { name: "rcDocument", maxCount: 1 }
  ])(req, res, (error) => {
    if (!error) return next();

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(
            413,
            "Uploaded file exceeds the allowed size",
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
