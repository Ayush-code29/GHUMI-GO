
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import User from "../models/User.js";
import Bike from "../models/Bike.js";
import Booking from "../models/Booking.js";
import Verification from "../models/Verification.js";
import Dispute from "../models/Dispute.js";
import Report from "../models/Report.js";
import AuditLog from "../models/AuditLog.js";
import OwnerProfile from "../models/OwnerProfile.js";

import {
  getPagination,
  paginationMeta
} from "../utils/pagination.js";

const audit = (
  req,
  action,
  entityType,
  entityId,
  metadata = {}
) =>
  AuditLog.create({
    actor: req.user.id,
    action,
    entityType,
    entityId,
    metadata,
    ipAddress: req.ip,
    userAgent: req.get("user-agent")
  });

export const dashboard = asyncHandler(
  async (req, res) => {
    const [
      users,
      bikes,
      bookings,
      verifications,
      disputes,
      reports,
      paid
    ] = await Promise.all([
      User.countDocuments(),

      Bike.countDocuments(),

      Booking.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),

      Verification.countDocuments({
        status: "pending"
      }),

      Dispute.countDocuments({
        status: {
          $in: ["open", "under_review"]
        }
      }),

      Report.countDocuments({
        status: {
          $in: ["open", "under_review"]
        }
      }),

      Booking.aggregate([
        {
          $group: {
            _id: null,
            amount: {
              $sum: {
                $ifNull: [
                  "$payment.rentalAmountReceived",
                  0
                ]
              }
            }
          }
        }
      ])
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Admin dashboard fetched",
        {
          totalUsers: users,
          totalBikes: bikes,

          rentals: Object.fromEntries(
            bookings.map((item) => [
              item._id,
              item.count
            ])
          ),

          pendingVerifications: verifications,
          openDisputes: disputes,
          openReports: reports,

          ownerReportedCollected:
            paid[0]?.amount || 0
        }
      )
    );
  }
);

export const listUsers = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};

    if (req.query.status) {
      filter.accountStatus = req.query.status;
    }

    if (req.query.q) {
      filter.$or = [
        {
          name: {
            $regex: req.query.q,
            $options: "i"
          }
        },
        {
          email: {
            $regex: req.query.q,
            $options: "i"
          }
        }
      ];
    }

    const [items, total] = await Promise.all([
      User.find(filter)
        .select(
          "name email phone role accountStatus studentVerificationStatus ownerVerificationStatus createdAt"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Users fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const setUserStatus = asyncHandler(
  async (req, res) => {
    if (String(req.user.id) === req.params.userId) {
      throw new ApiError(
        400,
        "You cannot change your own account status here",
        "SELF_MODIFICATION_BLOCKED"
      );
    }

    const status =
      req.params.action === "suspend"
        ? "suspended"
        : "active";

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        $set: {
          accountStatus: status,

          suspendedAt:
            status === "suspended"
              ? new Date()
              : null,

          suspensionReason:
            status === "suspended"
              ? req.body.reason || "Admin action"
              : null
        }
      },
      { new: true }
    ).select("name email role accountStatus");

    if (!user) {
      throw new ApiError(
        404,
        "User not found",
        "USER_NOT_FOUND"
      );
    }

    await audit(
      req,
      `user_${status}`,
      "user",
      user._id,
      { reason: req.body.reason }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "User status updated",
        user
      )
    );
  }
);

// ==========================================
// BIKE LISTING MANAGEMENT
// ==========================================

export const listBikes = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [items, total] = await Promise.all([
      Bike.find(filter)
        .populate("owner", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Bike.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Bikes fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

// Approve a bike only after its RC verification
// has been completed successfully.
export const approveBike = asyncHandler(
  async (req, res) => {
    const bike = await Bike.findOneAndUpdate(
      {
        _id: req.params.bikeId,
        status: "pending_approval",
        verificationStatus: "verified"
      },
      {
        $set: {
          status: "available",
          approvedAt: new Date(),
          approvedBy: req.user.id,
          rejectionReason: null
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!bike) {
      throw new ApiError(
        409,
        "Bike must have verified RC documents and a pending listing before approval.",
        "BIKE_NOT_READY_FOR_APPROVAL"
      );
    }

    await audit(
      req,
      "bike_approved",
      "bike",
      bike._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Bike listing approved successfully",
        bike
      )
    );
  }
);

// Reject a bike listing without changing
// its already completed RC verification result.
export const rejectBike = asyncHandler(
  async (req, res) => {
    const reason = String(
      req.body?.reason || ""
    ).trim();

    if (!reason) {
      throw new ApiError(
        400,
        "Please provide a rejection reason",
        "REJECTION_REASON_REQUIRED"
      );
    }

    const bike = await Bike.findOneAndUpdate(
      {
        _id: req.params.bikeId,
        status: "pending_approval",
        verificationStatus: "verified"
      },
      {
        $set: {
          status: "rejected",
          rejectionReason: reason
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!bike) {
      throw new ApiError(
        409,
        "Pending verified bike listing not found or already reviewed",
        "BIKE_NOT_FOUND"
      );
    }

    await audit(
      req,
      "bike_rejected",
      "bike",
      bike._id,
      { reason }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Bike listing rejected",
        bike
      )
    );
  }
);

export const listRentals = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {};

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const [items, total] = await Promise.all([
      Booking.find(filter)
        .populate("bike", "brand model")
        .populate("renter", "name email")
        .populate("owner", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Booking.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Rentals fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const listVerifications = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {
      status: req.query.status || "pending"
    };

    if (req.query.type) {
      filter.type = req.query.type;
    }

    const [items, total] = await Promise.all([
      Verification.find(filter)
        .select("-document.publicId")
        .populate("user", "name email")
        .populate("bike", "brand model")
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Verification.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Verifications fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const reviewVerification = asyncHandler(
  async (req, res) => {
    const approved = req.params.action === "approve";

    const verification = await Verification.findOneAndUpdate(
      {
        _id: req.params.verificationId,
        status: {
          $in: ["pending", "under_review"]
        }
      },
      {
        $set: {
          status: approved ? "verified" : "rejected",

          rejectionReason: approved
            ? null
            : req.body.reason,

          reviewedBy: req.user.id,
          reviewedAt: new Date()
        }
      },
      { new: true }
    );

    if (!verification) {
      throw new ApiError(
        404,
        "Pending verification not found",
        "VERIFICATION_NOT_FOUND"
      );
    }

    if (verification.type === "owner") {
      await User.updateOne(
        { _id: verification.user },
        {
          $set: {
            ownerVerificationStatus: approved
              ? "verified"
              : "rejected",

            ...(approved ? { role: "owner" } : {})
          }
        }
      );

      await OwnerProfile.updateOne(
        { user: verification.user },
        {
          $set: {
            status: approved
              ? "verified"
              : "rejected"
          }
        }
      );
    } else if (
      [
        "student_id",
        "aadhaar",
        "government_id"
      ].includes(
        verification.documentType || verification.type
      )
    ) {
      await User.updateOne(
        { _id: verification.user },
        {
          $set: {
            studentVerificationStatus: approved
              ? "verified"
              : "rejected"
          }
        }
      );
    } else if (
      verification.type === "bike_rc" &&
      verification.bike
    ) {
      await Bike.updateOne(
        {
          _id: verification.bike,
          status: "pending_approval"
        },
        {
          $set: {
            verificationStatus: approved
              ? "verified"
              : "rejected",

            ...(approved
              ? {}
              : {
                  status: "rejected",
                  rejectionReason:
                    req.body.reason || "RC verification rejected"
                })
          }
        }
      );
    }

    await audit(
      req,
      `verification_${req.params.action}`,
      "verification",
      verification._id,
      { type: verification.type }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        `Verification ${req.params.action}d`,
        {
          id: verification._id,
          status: verification.status
        }
      )
    );
  }
);

export const analytics = asyncHandler(
  async (req, res) => {
    const [owners, rentals] = await Promise.all([
      Booking.aggregate([
        {
          $group: {
            _id: "$owner",

            rentalValue: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "completed"] },
                  "$pricing.rentalAmount",
                  0
                ]
              }
            },

            collected: {
              $sum: {
                $ifNull: [
                  "$payment.rentalAmountReceived",
                  0
                ]
              }
            },

            count: { $sum: 1 }
          }
        },

        {
          $lookup: {
            from: "users",
            localField: "_id",
            foreignField: "_id",
            as: "owner"
          }
        },

        {
          $unwind: {
            path: "$owner",
            preserveNullAndEmptyArrays: true
          }
        },

        {
          $project: {
            ownerId: "$_id",
            name: "$owner.name",
            email: "$owner.email",
            rentalValue: 1,
            collected: 1,
            count: 1
          }
        }
      ]),

      Booking.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Admin analytics fetched",
        {
          owners,

          rentals: Object.fromEntries(
            rentals.map((item) => [
              item._id,
              item.count
            ])
          )
        }
      )
    );
  }
);

export const listDisputes = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const [items, total] = await Promise.all([
      Dispute.find({})
        .populate("booking")
        .populate("raisedBy", "name email")
        .populate("againstUser", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Dispute.countDocuments()
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Disputes fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const resolveDispute = asyncHandler(
  async (req, res) => {
    const dispute = await Dispute.findOneAndUpdate(
      {
        _id: req.params.disputeId,
        status: {
          $in: ["open", "under_review"]
        }
      },
      {
        $set: {
          status: "resolved",
          resolution: req.body.resolution,
          adminDecision: req.body.resolution,
          resolvedAt: new Date(),
          assignedTo: req.user.id
        }
      },
      { new: true }
    );

    if (!dispute) {
      throw new ApiError(
        404,
        "Open dispute not found",
        "DISPUTE_NOT_FOUND"
      );
    }

    await Booking.updateOne(
      {
        _id: dispute.booking,
        status: "disputed"
      },
      {
        $set: {
          status: "return_requested"
        }
      }
    );

    await audit(
      req,
      "dispute_resolved",
      "dispute",
      dispute._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Dispute resolved",
        dispute
      )
    );
  }
);

export const auditLogs = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const [items, total] = await Promise.all([
      AuditLog.find()
        .populate("actor", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      AuditLog.countDocuments()
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Audit logs fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const listOwners = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = {
      role: "owner"
    };

    const [items, total] = await Promise.all([
      User.find(filter)
        .select(
          "name email phone accountStatus ownerVerificationStatus createdAt"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Owners fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const listReports = asyncHandler(
  async (req, res) => {
    const { page, limit, skip } = getPagination(req.query);

    const filter = req.query.status
      ? { status: req.query.status }
      : {};

    const [items, total] = await Promise.all([
      Report.find(filter)
        .populate("reportedBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Report.countDocuments(filter)
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Reports fetched",
        items,
        paginationMeta(page, limit, total)
      )
    );
  }
);

export const updateReport = asyncHandler(
  async (req, res) => {
    const status =
      req.params.action === "resolve"
        ? "resolved"
        : "dismissed";

    const report = await Report.findByIdAndUpdate(
      req.params.reportId,
      {
        $set: {
          status,
          reviewedBy: req.user.id,
          reviewedAt: new Date(),
          adminNotes: req.body.notes || ""
        }
      },
      { new: true }
    );

    if (!report) {
      throw new ApiError(
        404,
        "Report not found",
        "REPORT_NOT_FOUND"
      );
    }

    await audit(
      req,
      `report_${status}`,
      "report",
      report._id
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Report updated",
        report
      )
    );
  }
);

export const suspendBike = asyncHandler(
  async (req, res) => {
    const bike = await Bike.findOneAndUpdate(
      {
        _id: req.params.bikeId,
        status: {
          $nin: ["active_rental", "booked"]
        }
      },
      {
        $set: {
          status: "suspended"
        }
      },
      { new: true }
    );

    if (!bike) {
      throw new ApiError(
        409,
        "Bike not found or currently rented",
        "BIKE_STATE_CONFLICT"
      );
    }

    await audit(
      req,
      "bike_suspended",
      "bike",
      bike._id,
      { reason: req.body.reason }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "Bike suspended",
        bike
      )
    );
  }
);

export const deactivateUser = asyncHandler(
  async (req, res) => {
    if (String(req.user.id) === req.params.userId) {
      throw new ApiError(
        400,
        "You cannot deactivate your own account",
        "SELF_MODIFICATION_BLOCKED"
      );
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      {
        $set: {
          accountStatus: "deactivated",
          suspendedAt: new Date(),
          suspensionReason:
            req.body.reason || "Admin deactivation"
        }
      },
      { new: true }
    ).select("name email role accountStatus");

    if (!user) {
      throw new ApiError(
        404,
        "User not found",
        "USER_NOT_FOUND"
      );
    }

    await audit(
      req,
      "user_deactivated",
      "user",
      user._id,
      { reason: req.body.reason }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "User deactivated",
        user
      )
    );
  }
);
