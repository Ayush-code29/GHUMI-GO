
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { fileTypeFromBuffer } from "file-type";

import Bike from "../models/Bike.js";
import User from "../models/User.js";
import Verification from "../models/Verification.js";

import cloudinary from "../config/cloudinary.js";
import ApiError from "../utils/ApiError.js";

import {
  BIKE_STATUS,
  VERIFICATION_STATUS,
  VERIFICATION_TYPES
} from "../utils/constants.js";

import {
  createBike,
  findBikeByIdForOwner,
  findOwnerBikes,
  updateBike,
  deleteBike,
  updateBikeAvailability,
  findPublicBikes,
  findPublicBikeById
} from "../repositories/bike.repository.js";

const photoFormats = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp"
};

const rcFormats = {
  ...photoFormats,
  pdf: "application/pdf"
};

const uploadToCloudinary = (file, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

const deleteCloudinaryAsset = async (publicId, resourceType = "image", type = "upload") => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type,
      invalidate: true
    });
  } catch {
    // Log cleanup failures in production.
    // Do not expose storage errors to API clients.
  }
};

const validateImageFile = async (file) => {
  if (file.size > 5 * 1024 * 1024) {
    throw new ApiError(
      413,
      "Each bike photo must be 5 MB or smaller",
      "PHOTO_TOO_LARGE"
    );
  }

  const detected = await fileTypeFromBuffer(file.buffer);

  if (!detected || photoFormats[detected.ext] !== detected.mime) {
    throw new ApiError(
      400,
      "A bike photo contains an invalid image file",
      "INVALID_PHOTO_CONTENT"
    );
  }

  return detected;
};

const validateRcFile = async (file) => {
  const detected = await fileTypeFromBuffer(file.buffer);

  if (!detected || rcFormats[detected.ext] !== detected.mime) {
    throw new ApiError(
      400,
      "RC document must be a genuine PDF, JPEG, PNG or WEBP file",
      "INVALID_RC_CONTENT"
    );
  }

  return detected;
};

const uploadBikePhotos = async (files) => {
  const uploaded = [];

  try {
    for (const file of files) {
      await validateImageFile(file);

      const result = await uploadToCloudinary(file, {
        folder: "ghumi-go/bikes",
        public_id: `bike-${randomUUID()}`,
        resource_type: "image",
        overwrite: false,
        unique_filename: false
      });

      uploaded.push({
        url: result.secure_url,
        publicId: result.public_id
      });
    }

    return uploaded;
  } catch (error) {
    await Promise.all(
      uploaded.map((image) =>
        deleteCloudinaryAsset(image.publicId)
      )
    );

    throw error;
  }
};

const uploadPrivateRc = async (file) => {
  const detected = await validateRcFile(file);

  const resourceType = detected.ext === "pdf" ? "raw" : "image";
  const publicId = `bike-rc-${randomUUID()}`;

  const result = await uploadToCloudinary(file, {
    folder: "ghumi-go/private/bike-rc",
    public_id: publicId,
    resource_type: resourceType,
    type: "authenticated",
    overwrite: false,
    unique_filename: false
  });

  return {
    publicId: result.public_id,
    resourceType,
    deliveryType: "authenticated",
    format: detected.ext,
    bytes: file.size
  };
};

const cleanupUploadedAssets = async (images, rc) => {
  const tasks = (images || []).map((image) =>
    deleteCloudinaryAsset(image.publicId)
  );

  if (rc) {
    tasks.push(
      deleteCloudinaryAsset(
        rc.publicId,
        rc.resourceType,
        "authenticated"
      )
    );
  }

  await Promise.all(tasks);
};

const safeBike = (bike) => {
  if (!bike) return null;

  const item = bike.toObject ? bike.toObject() : { ...bike };

  delete item.registrationNumber;
  delete item.__v;

  if (item.images) {
    item.images = item.images.map(({ url }) => ({ url }));
  }

  delete item.rcVerification;

  return item;
};

export const createBikeListing = async (ownerId, data, files) => {
  const photos = files?.photos || [];
  const rcFile = files?.rcDocument?.[0];

  if (photos.length < 1 || photos.length > 10) {
    throw new ApiError(
      400,
      "Upload between 1 and 10 bike photos",
      "BIKE_PHOTOS_REQUIRED"
    );
  }

  if (!rcFile) {
    throw new ApiError(
      400,
      "Bike RC document is required",
      "BIKE_RC_REQUIRED"
    );
  }

  const owner = await User.findById(ownerId).select(
    "role accountStatus ownerVerificationStatus"
  );

  if (
    !owner ||
    owner.accountStatus !== "active" ||
    owner.role !== "owner" ||
    owner.ownerVerificationStatus !== VERIFICATION_STATUS.VERIFIED
  ) {
    throw new ApiError(
      403,
      "Only verified owners can list bikes",
      "VERIFIED_OWNER_REQUIRED"
    );
  }

  const registrationExists = await Bike.exists({
    registrationNumber: data.registrationNumber
  });

  if (registrationExists) {
    throw new ApiError(
      409,
      "A bike with this registration number is already registered",
      "REGISTRATION_NUMBER_EXISTS"
    );
  }

  let uploadedPhotos = [];
  let uploadedRc = null;
  let bike = null;
  let rcVerification = null;

  try {
    uploadedPhotos = await uploadBikePhotos(photos);
    uploadedRc = await uploadPrivateRc(rcFile);

    bike = await createBike({
      owner: ownerId,
      brand: data.brand,
      model: data.model,
      registrationNumber: data.registrationNumber,
      modelYear: data.modelYear,
      bikeType: data.bikeType,
      fuelType: data.fuelType,
      transmission: data.transmission,
      pricePerDay: data.pricePerDay,
      securityDeposit: data.securityDeposit,
      description: data.description,

      location: {
        campus: data.campus,
        area: data.area || "",
        pickupInstructions: data.pickupInstructions || ""
      },

      features: data.features || [],
      images: uploadedPhotos,

      status: BIKE_STATUS.PENDING_APPROVAL,
      verificationStatus: VERIFICATION_STATUS.PENDING
    });

    rcVerification = await Verification.create({
      user: ownerId,
      bike: bike._id,
      type: VERIFICATION_TYPES.BIKE_RC,
      documentType: "bike_rc",
      document: uploadedRc,
      status: VERIFICATION_STATUS.PENDING
    });

    bike.rcVerification = rcVerification._id;
    await bike.save();

    return {
      bike: safeBike(bike),
      message: "Bike submitted for admin approval"
    };
  } catch (error) {
    if (rcVerification?._id) {
      await Verification.findByIdAndDelete(rcVerification._id);
    }

    if (bike?._id) {
      await Bike.findByIdAndDelete(bike._id);
    }

    await cleanupUploadedAssets(uploadedPhotos, uploadedRc);

    if (error?.code === 11000) {
      throw new ApiError(
        409,
        "This registration number is already registered",
        "REGISTRATION_NUMBER_EXISTS"
      );
    }

    throw error;
  }
};

export const getMyBikeListings = async (ownerId) => {
  const bikes = await findOwnerBikes(ownerId);
  return bikes.map(safeBike);
};

export const getMyBikeById = async (ownerId, bikeId) => {
  if (!mongoose.isValidObjectId(bikeId)) {
    throw new ApiError(400, "Invalid bike ID", "INVALID_BIKE_ID");
  }

  const bike = await findBikeByIdForOwner(bikeId, ownerId);

  if (!bike) {
    throw new ApiError(404, "Bike not found", "BIKE_NOT_FOUND");
  }

  return safeBike(bike);
};

export const updateMyBike = async (ownerId, bikeId, data) => {
  if (!mongoose.isValidObjectId(bikeId)) {
    throw new ApiError(400, "Invalid bike ID", "INVALID_BIKE_ID");
  }

  const bike = await findBikeByIdForOwner(bikeId, ownerId);

  if (!bike) {
    throw new ApiError(404, "Bike not found", "BIKE_NOT_FOUND");
  }

  if (
    ![
      BIKE_STATUS.PENDING_APPROVAL,
      BIKE_STATUS.REJECTED
    ].includes(bike.status)
  ) {
    throw new ApiError(
      409,
      "Only pending or rejected listings can be edited. Make an approved bike unavailable before requesting changes.",
      "BIKE_NOT_EDITABLE"
    );
  }

  const updateData = {};

  const allowedFields = [
    "brand",
    "model",
    "modelYear",
    "bikeType",
    "fuelType",
    "transmission",
    "pricePerDay",
    "securityDeposit",
    "description",
    "features"
  ];

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updateData[field] = data[field];
    }
  }

  if (
    data.campus !== undefined ||
    data.area !== undefined ||
    data.pickupInstructions !== undefined
  ) {
    updateData.location = {
      campus: data.campus ?? bike.location.campus,
      area: data.area ?? bike.location.area,
      pickupInstructions:
        data.pickupInstructions ?? bike.location.pickupInstructions
    };
  }

  updateData.status = BIKE_STATUS.PENDING_APPROVAL;
  updateData.verificationStatus = VERIFICATION_STATUS.PENDING;
  updateData.rejectionReason = null;
  updateData.approvedAt = null;
  updateData.approvedBy = null;

  const updated = await updateBike(bikeId, ownerId, updateData);

  return safeBike(updated);
};

export const changeBikeAvailability = async (
  ownerId,
  bikeId,
  isAvailable
) => {
  if (!mongoose.isValidObjectId(bikeId)) {
    throw new ApiError(400, "Invalid bike ID", "INVALID_BIKE_ID");
  }

  const bike = await findBikeByIdForOwner(bikeId, ownerId);

  if (!bike) {
    throw new ApiError(404, "Bike not found", "BIKE_NOT_FOUND");
  }

  if (bike.verificationStatus !== VERIFICATION_STATUS.VERIFIED) {
    throw new ApiError(
      403,
      "Only admin-approved bikes can change availability",
      "BIKE_NOT_APPROVED"
    );
  }

  if (
    ![
      BIKE_STATUS.AVAILABLE,
      BIKE_STATUS.UNAVAILABLE
    ].includes(bike.status)
  ) {
    throw new ApiError(
      409,
      "Bike availability cannot be changed in its current state",
      "INVALID_BIKE_STATE"
    );
  }

  const status = isAvailable
    ? BIKE_STATUS.AVAILABLE
    : BIKE_STATUS.UNAVAILABLE;

  const updated = await updateBikeAvailability(
    bikeId,
    ownerId,
    status
  );

  if (!updated) {
    throw new ApiError(
      409,
      "Bike availability could not be updated",
      "BIKE_AVAILABILITY_UPDATE_FAILED"
    );
  }

  return safeBike(updated);
};

export const removeMyBike = async (ownerId, bikeId) => {
  if (!mongoose.isValidObjectId(bikeId)) {
    throw new ApiError(400, "Invalid bike ID", "INVALID_BIKE_ID");
  }

  const bike = await findBikeByIdForOwner(bikeId, ownerId);

  if (!bike) {
    throw new ApiError(404, "Bike not found", "BIKE_NOT_FOUND");
  }

  if (
    ![
      BIKE_STATUS.PENDING_APPROVAL,
      BIKE_STATUS.REJECTED
    ].includes(bike.status) ||
    bike.totalRentals > 0
  ) {
    throw new ApiError(
      409,
      "Only pending or rejected bikes with no rental history can be deleted",
      "BIKE_NOT_DELETABLE"
    );
  }

  const verificationId = bike.rcVerification;

  const deleted = await deleteBike(bikeId, ownerId);

  if (verificationId) {
    await Verification.findByIdAndDelete(verificationId);
  }

  await cleanupUploadedAssets(
    deleted.images || [],
    null
  );

  // Fetch the private RC ID separately because it is never selected by default.
  if (verificationId) {
    // Verification.document.publicId is select:false.
    const verification = await Verification.findById(verificationId)
      .select("+document.publicId document.resourceType");

    if (verification?.document?.publicId) {
      await deleteCloudinaryAsset(
        verification.document.publicId,
        verification.document.resourceType || "image",
        "authenticated"
      );
    }
  }

  return { deleted: true };
};

export const listPublicBikes = async (query) => {
  const {
    page,
    limit,
    search,
    campus,
    bikeType,
    fuelType,
    transmission,
    minPrice,
    maxPrice,
    sort
  } = query;

  const filter = {
    status: BIKE_STATUS.AVAILABLE,
    verificationStatus: VERIFICATION_STATUS.VERIFIED
  };

  if (campus) filter["location.campus"] = campus;
  if (bikeType) filter.bikeType = bikeType;
  if (fuelType) filter.fuelType = fuelType;
  if (transmission) filter.transmission = transmission;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.pricePerDay = {};

    if (minPrice !== undefined) filter.pricePerDay.$gte = minPrice;
    if (maxPrice !== undefined) filter.pricePerDay.$lte = maxPrice;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    filter.$or = [
      { brand: regex },
      { model: regex },
      { "location.campus": regex }
    ];
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    price_asc: { pricePerDay: 1 },
    price_desc: { pricePerDay: -1 },
    rating: { averageRating: -1, totalReviews: -1 }
  };

  const skip = (page - 1) * limit;

  const { bikes, total } = await findPublicBikes({
    filter,
    sort: sortOptions[sort],
    skip,
    limit
  });

  return {
    bikes: bikes.map(safeBike),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1
    }
  };
};

export const getPublicBikeDetails = async (bikeId) => {
  if (!mongoose.isValidObjectId(bikeId)) {
    throw new ApiError(400, "Invalid bike ID", "INVALID_BIKE_ID");
  }

  const bike = await findPublicBikeById(bikeId);

  if (!bike) {
    throw new ApiError(
      404,
      "Bike not found or not available",
      "BIKE_NOT_FOUND"
    );
  }

  return safeBike(bike);
};
