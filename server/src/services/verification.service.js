
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";

import cloudinary from "../config/cloudinary.js";

import verificationRepository from "../repositories/verification.repository.js";
import userRepository from "../repositories/user.repository.js";

import ApiError from "../utils/ApiError.js";

import {
  VERIFICATION_STATUS,
  VERIFICATION_TYPES
} from "../utils/constants.js";

const DOCUMENT_TYPE_MAP = {
  student_id: VERIFICATION_TYPES.STUDENT_ID,
  masked_aadhaar: VERIFICATION_TYPES.AADHAAR,
  government_id: VERIFICATION_TYPES.GOVERNMENT_ID
};

const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);

  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference =
    today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getDate() < birthDate.getDate()
    )
  ) {
    age--;
  }

  return age;
};

const uploadPrivateDocument = (buffer, format) => {
  return new Promise((resolve, reject) => {
    const publicId = `student-${randomUUID()}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "ghumi-go/private/student-verifications",

        public_id: publicId,

        resource_type: "image",

        type: "authenticated",

        overwrite: false,

        unique_filename: false,

        format,

        invalidate: true
      },

      (error, result) => {
        if (error) {
          return reject(
            new ApiError(
              502,
              "Unable to upload verification document",
              "DOCUMENT_UPLOAD_FAILED"
            )
          );
        }

        resolve(result);
      }
    );

    uploadStream.end(buffer);
  });
};

const deletePrivateDocument = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: "authenticated",
      invalidate: true
    });
  } catch {
    // Cleanup failures should be logged by the caller in production.
  }
};

const submitStudentVerification = async (
  userId,
  data,
  file
) => {
  if (!file) {
    throw new ApiError(
      400,
      "Student identity document is required",
      "DOCUMENT_REQUIRED"
    );
  }

  const user = await userRepository.findUserById(userId);

  if (!user || user.accountStatus !== "active") {
    throw new ApiError(
      404,
      "Active user account not found",
      "USER_NOT_FOUND"
    );
  }

  const dateOfBirth = new Date(
    `${data.dateOfBirth}T00:00:00.000Z`
  );

  const age = calculateAge(dateOfBirth);

  if (age < 18 || age > 100) {
    throw new ApiError(
      400,
      "You must be between 18 and 100 years old",
      "INVALID_AGE"
    );
  }

  const latestVerification =
    await verificationRepository.findLatestByUserAndType(
      userId,
      DOCUMENT_TYPE_MAP[data.documentType]
    );

  if (
    latestVerification &&
    [
      VERIFICATION_STATUS.PENDING,
      VERIFICATION_STATUS.UNDER_REVIEW,
      VERIFICATION_STATUS.VERIFIED
    ].includes(latestVerification.status)
  ) {
    throw new ApiError(
      409,
      "An active or approved student verification already exists",
      "VERIFICATION_ALREADY_EXISTS"
    );
  }

  // Verify the actual file signature.
  const detectedType = await fileTypeFromBuffer(file.buffer);

  const allowedFormats = {
    "image/jpeg": ["jpg", "jpeg"],
    "image/png": ["png"],
    "image/webp": ["webp"]
  };

  const acceptedFormats =
    allowedFormats[detectedType?.mime];

  if (!acceptedFormats) {
    throw new ApiError(
      400,
      "Uploaded file is not a supported image",
      "INVALID_IMAGE_CONTENT"
    );
  }

  // The detected format, not the client-supplied extension, is trusted.
  const format = detectedType.ext;

  const uploadedDocument = await uploadPrivateDocument(
    file.buffer,
    format
  );

  try {
    const verification =
      await verificationRepository.createVerification({
        user: userId,

        type: DOCUMENT_TYPE_MAP[data.documentType],

        applicantName: data.fullName,

        dateOfBirth,

        ageAtSubmission: age,

        document: {
          publicId: uploadedDocument.public_id,
          resourceType: "image",
          deliveryType: "authenticated",
          format,
          bytes: uploadedDocument.bytes
        },

        status: VERIFICATION_STATUS.PENDING
      });

    await userRepository.updateStudentVerificationStatus(
      userId,
      VERIFICATION_STATUS.PENDING
    );

    return {
      id: verification._id,
      applicantName: verification.applicantName,
      ageAtSubmission: verification.ageAtSubmission,
      type: verification.type,
      status: verification.status,
      createdAt: verification.createdAt
    };
  } catch (error) {
    await deletePrivateDocument(uploadedDocument.public_id);

    throw error;
  }
};

const getStudentVerificationStatus = async (userId) => {
  const verification =
    await verificationRepository.findVerificationStatus(userId);

  if (!verification) {
    return {
      hasSubmitted: false,
      status: null,
      verification: null
    };
  }

  return {
    hasSubmitted: true,
    status: verification.status,

    verification: {
      id: verification._id,
      applicantName: verification.applicantName,
      dateOfBirth: verification.dateOfBirth,
      ageAtSubmission: verification.ageAtSubmission,
      documentType: verification.type,
      status: verification.status,
      rejectionReason: verification.rejectionReason,
      reviewedAt: verification.reviewedAt,
      submittedAt: verification.createdAt
    }
  };
};

const verificationService = {
  submitStudentVerification,
  getStudentVerificationStatus
};

export default verificationService;
