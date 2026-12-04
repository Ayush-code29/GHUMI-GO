
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";

import User from "../models/User.js";
import OwnerProfile from "../models/OwnerProfile.js";
import Verification from "../models/Verification.js";

import cloudinary from "../config/cloudinary.js";
import ApiError from "../utils/ApiError.js";
import {
  VERIFICATION_STATUS,
  VERIFICATION_TYPES
} from "../utils/constants.js";

import {
  findOwnerStatus
} from "../repositories/owner.repository.js";

const allowedFormats = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp"
};

const uploadPrivateDocument = (file) => {
  return new Promise((resolve, reject) => {
    const publicId = `owner-${randomUUID()}`;

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "ghumi-go/private/owner-verifications",
        public_id: publicId,
        resource_type: "image",
        type: "authenticated",
        overwrite: false,
        unique_filename: false
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

const deletePrivateDocument = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: "authenticated",
      invalidate: true
    });
  } catch (error) {
    // Log this through your configured logger in production.
    // Do not expose Cloudinary details to the API response.
  }
};

const isDuplicateKeyError = (error) => error?.code === 11000;

export const submitOwnerApplication = async (
  userId,
  applicationData,
  file
) => {
  if (!file) {
    throw new ApiError(
      400,
      "Owner identity document is required",
      "DOCUMENT_REQUIRED"
    );
  }

  const user = await User.findById(userId).select(
    "name email accountStatus studentVerificationStatus ownerVerificationStatus"
  );

  if (!user) {
    throw new ApiError(404, "User not found", "USER_NOT_FOUND");
  }

  if (user.accountStatus !== "active") {
    throw new ApiError(
      403,
      "Your account is not active",
      "ACCOUNT_NOT_ACTIVE"
    );
  }

  if (user.studentVerificationStatus !== VERIFICATION_STATUS.VERIFIED) {
    throw new ApiError(
      403,
      "Complete student verification before applying as a bike owner",
      "STUDENT_VERIFICATION_REQUIRED"
    );
  }

  const existingProfile = await OwnerProfile.findOne({ user: userId });

  if (
    existingProfile &&
    [
      VERIFICATION_STATUS.PENDING,
      VERIFICATION_STATUS.UNDER_REVIEW,
      VERIFICATION_STATUS.VERIFIED
    ].includes(existingProfile.status)
  ) {
    throw new ApiError(
      409,
      "An active owner application already exists",
      "OWNER_APPLICATION_EXISTS"
    );
  }

  // Verify actual file contents, not only the MIME header.
  const detectedType = await fileTypeFromBuffer(file.buffer);

  if (!detectedType || allowedFormats[detectedType.ext] !== detectedType.mime) {
    throw new ApiError(
      400,
      "Invalid document. Upload a genuine JPEG, PNG or WEBP image",
      "INVALID_DOCUMENT_CONTENT"
    );
  }

  let uploadedDocument;
  let verification;

  try {
    uploadedDocument = await uploadPrivateDocument(file);

    verification = await Verification.create({
      user: userId,
      type: VERIFICATION_TYPES.OWNER,
      documentType: applicationData.documentType,

      document: {
        publicId: uploadedDocument.public_id,
        resourceType: "image",
        deliveryType: "authenticated",
        format: detectedType.ext,
        bytes: file.size
      },

      status: VERIFICATION_STATUS.PENDING
    });

    const ownerProfile = await OwnerProfile.findOneAndUpdate(
      { user: userId },
      {
        $set: {
          fullName: applicationData.fullName,
          phone: applicationData.phone,

          address: {
            line1: applicationData.addressLine1,
            line2: applicationData.addressLine2 || "",
            city: applicationData.city,
            state: applicationData.state,
            pincode: applicationData.pincode,
            country: "India"
          },

          documentType: applicationData.documentType,
          latestVerification: verification._id,
          status: VERIFICATION_STATUS.PENDING
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          ownerVerificationStatus: VERIFICATION_STATUS.PENDING
        }
      },
      { new: true }
    );

    if (!updatedUser) {
      throw new ApiError(
        404,
        "User not found while updating application status",
        "USER_NOT_FOUND"
      );
    }

    return {
      applicationId: ownerProfile._id,
      status: ownerProfile.status,
      message: "Owner application submitted successfully"
    };
  } catch (error) {
    // Compensating cleanup if a later database operation fails.
    if (verification?._id) {
      await Verification.findByIdAndDelete(verification._id);
    }

    if (uploadedDocument?.public_id) {
      await deletePrivateDocument(uploadedDocument.public_id);
    }

    if (isDuplicateKeyError(error)) {
      throw new ApiError(
        409,
        "An active owner application already exists",
        "OWNER_APPLICATION_EXISTS"
      );
    }

    throw error;
  }
};

export const getOwnerApplicationStatus = async (userId) => {
  const result = await findOwnerStatus(userId);

  if (!result) {
    return {
      hasApplied: false,
      status: null,
      application: null
    };
  }

  const { profile, verification } = result;

  return {
    hasApplied: true,
    status: profile.status,
    application: {
      id: profile._id,
      fullName: profile.fullName,
      phone: profile.phone,
      address: profile.address,
      documentType: profile.documentType,
      submittedAt: profile.createdAt,
      verification: verification
        ? {
            status: verification.status,
            rejectionReason: verification.rejectionReason || null,
            reviewedAt: verification.reviewedAt || null
          }
        : null
    }
  };
};
