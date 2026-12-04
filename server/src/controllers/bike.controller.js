
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  createBikeListing,
  getMyBikeListings,
  getMyBikeById,
  updateMyBike,
  changeBikeAvailability,
  removeMyBike,
  listPublicBikes,
  getPublicBikeDetails
} from "../services/bike.service.js";

export const createBike = asyncHandler(async (req, res) => {
  const result = await createBikeListing(
    req.user.id,
    req.validatedBody,
    req.files
  );

  res.status(201).json(
    new ApiResponse(201, result.message, result.bike)
  );
});

export const getMyBikes = asyncHandler(async (req, res) => {
  const bikes = await getMyBikeListings(req.user.id);

  res.status(200).json(
    new ApiResponse(200, "Your bike listings fetched successfully", bikes)
  );
});

export const getMyBike = asyncHandler(async (req, res) => {
  const bike = await getMyBikeById(req.user.id, req.params.bikeId);

  res.status(200).json(
    new ApiResponse(200, "Bike fetched successfully", bike)
  );
});

export const updateBike = asyncHandler(async (req, res) => {
  const bike = await updateMyBike(
    req.user.id,
    req.params.bikeId,
    req.validatedBody
  );

  res.status(200).json(
    new ApiResponse(
      200,
      "Bike updated and submitted for admin re-approval",
      bike
    )
  );
});

export const updateBikeAvailability = asyncHandler(async (req, res) => {
  const bike = await changeBikeAvailability(
    req.user.id,
    req.params.bikeId,
    req.validatedBody.isAvailable
  );

  res.status(200).json(
    new ApiResponse(200, "Bike availability updated", bike)
  );
});

export const deleteBike = asyncHandler(async (req, res) => {
  await removeMyBike(req.user.id, req.params.bikeId);

  res.status(200).json(
    new ApiResponse(200, "Bike listing deleted successfully", null)
  );
});

export const getPublicBikes = asyncHandler(async (req, res) => {
  const result = await listPublicBikes(req.validatedQuery);

  res.status(200).json(
    new ApiResponse(
      200,
      "Available bikes fetched successfully",
      result.bikes,
      result.pagination
    )
  );
});

export const getPublicBike = asyncHandler(async (req, res) => {
  const bike = await getPublicBikeDetails(req.params.bikeId);

  res.status(200).json(
    new ApiResponse(200, "Bike details fetched successfully", bike)
  );
});
