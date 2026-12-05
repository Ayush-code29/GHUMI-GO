import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Bike from "../models/Bike.js";
import User from "../models/User.js";
import OwnerProfile from "../models/OwnerProfile.js";

export const getBikeContact = asyncHandler(
  async (req, res) => {
    if (req.user.studentVerificationStatus !== "verified") {
      throw new ApiError(
        403,
        "Verified student account required",
        "STUDENT_VERIFICATION_REQUIRED"
      );
    }

    const bike = await Bike.findOne({
      _id: req.params.bikeId,
      status: "available",
      verificationStatus: "verified"
    })
      .select("brand model owner")
      .lean();

    if (!bike) {
      throw new ApiError(
        404,
        "Available bike not found",
        "BIKE_NOT_AVAILABLE"
      );
    }

    if (String(bike.owner) === String(req.user.id)) {
      throw new ApiError(
        400,
        "You cannot contact yourself",
        "SELF_CONTACT"
      );
    }

    const [owner, profile] = await Promise.all([
      User.findOne({
        _id: bike.owner,
        accountStatus: "active",
        ownerVerificationStatus: "verified"
      }).select("name phone"),

      OwnerProfile.findOne({
        user: bike.owner,
        status: "verified"
      }).select("phone")
    ]);

    let phone = (
      profile?.phone ||
      owner?.phone ||
      ""
    ).replace(/\D/g, "");

    if (phone.length === 10) {
      phone = `91${phone}`;
    }

    if (
      !owner ||
      phone.length < 12 ||
      phone.length > 15
    ) {
      throw new ApiError(
        404,
        "Owner contact is unavailable",
        "CONTACT_UNAVAILABLE"
      );
    }

    const message = `Hi, I am interested in renting your ${bike.brand} ${bike.model} listed on Ghumi-Go. Please let me know its availability and rental details.`;

    res.status(200).json(
      new ApiResponse(
        200,
        "Owner contact fetched",
        {
          phone,
          message,
          bike: {
            id: bike._id,
            brand: bike.brand,
            model: bike.model
          }
        }
      )
    );
  }
);