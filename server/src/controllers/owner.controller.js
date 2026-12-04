
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  submitOwnerApplication,
  getOwnerApplicationStatus
} from "../services/owner.service.js";

export const applyAsOwner = asyncHandler(async (req, res) => {
  const result = await submitOwnerApplication(
    req.user.id,
    req.validatedBody,
    req.file
  );

  res.status(201).json(
    new ApiResponse(
      201,
      "Owner application submitted successfully",
      result
    )
  );
});

export const getMyOwnerStatus = asyncHandler(async (req, res) => {
  const result = await getOwnerApplicationStatus(req.user.id);

  res.status(200).json(
    new ApiResponse(
      200,
      "Owner application status fetched successfully",
      result
    )
  );
});
