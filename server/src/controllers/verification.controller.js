
import verificationService from "../services/verification.service.js";

import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const submitStudentVerification = asyncHandler(
  async (req, res) => {
    const result =
      await verificationService.submitStudentVerification(
        req.user.id,
        req.validated.body,
        req.file
      );

    return res.status(201).json(
      new ApiResponse(
        201,
        "Student verification submitted successfully",
        {
          verification: result
        }
      )
    );
  }
);

const getStudentVerificationStatus = asyncHandler(
  async (req, res) => {
    const result =
      await verificationService.getStudentVerificationStatus(
        req.user.id
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        "Student verification status fetched successfully",
        result
      )
    );
  }
);

const verificationController = {
  submitStudentVerification,
  getStudentVerificationStatus
};

export default verificationController;
