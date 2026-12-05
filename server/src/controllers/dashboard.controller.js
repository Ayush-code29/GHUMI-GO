import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import Booking from "../models/Booking.js";
import Bike from "../models/Bike.js";
import OwnerProfile from "../models/OwnerProfile.js";

const money = async (match, field) => {
  const result = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        total: { $sum: field }
      }
    }
  ]);

  return result[0]?.total || 0;
};

export const userDashboard = asyncHandler(
  async (req, res) => {
    const uid = req.user.id;

    const base = {
      renter: new (await import("mongoose")).default.Types.ObjectId(
        uid
      )
    };

    const [
      counts,
      spend,
      received,
      active,
      recent
    ] = await Promise.all([
      Booking.aggregate([
        { $match: base },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            days: { $sum: "$pricing.numberOfDays" }
          }
        }
      ]),

      money(
        { ...base, status: "completed" },
        "$pricing.rentalAmount"
      ),

      money(
        base,
        "$payment.rentalAmountReceived"
      ),

      Booking.find({
        ...base,
        status: {
          $in: [
            "accepted",
            "handover",
            "active",
            "return_requested"
          ]
        }
      })
        .populate("bike", "brand model images")
        .sort({ createdAt: -1 }),

      Booking.find(base)
        .populate("bike", "brand model images")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    const summary = Object.fromEntries(
      counts.map((item) => [
        item._id,
        {
          count: item.count,
          days: item.days
        }
      ])
    );

    res.status(200).json(
      new ApiResponse(
        200,
        "User dashboard fetched",
        {
          summary,
          totalRentalSpending: spend,
          totalOwnerReportedPaid: received,
          activeRentals: active,
          recentRentals: recent
        }
      )
    );
  }
);

export const ownerDashboard = asyncHandler(
  async (req, res) => {
    const uid = req.user.id;

    const mongoose = (await import("mongoose")).default;
    const oid = new mongoose.Types.ObjectId(uid);

    const [
      profile,
      bikes,
      groups,
      agreed,
      collected,
      pending,
      recent
    ] = await Promise.all([
      OwnerProfile.findOne({
        user: uid
      }).lean(),

      Bike.aggregate([
        { $match: { owner: oid } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),

      Booking.aggregate([
        { $match: { owner: oid } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        }
      ]),

      money(
        { owner: oid, status: "completed" },
        "$pricing.rentalAmount"
      ),

      money(
        { owner: oid },
        "$payment.rentalAmountReceived"
      ),

      Booking.aggregate([
        { $match: { owner: oid } },
        {
          $group: {
            _id: null,
            total: {
              $sum: {
                $max: [
                  0,
                  {
                    $subtract: [
                      "$pricing.rentalAmount",
                      {
                        $ifNull: [
                          "$payment.rentalAmountReceived",
                          0
                        ]
                      }
                    ]
                  }
                ]
              }
            }
          }
        }
      ]),

      Booking.find({
        owner: uid
      })
        .populate("bike", "brand model")
        .populate("renter", "name email")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    ]);

    res.status(200).json(
      new ApiResponse(
        200,
        "Owner dashboard fetched",
        {
          profile,

          bikes: Object.fromEntries(
            bikes.map((item) => [
              item._id,
              item.count
            ])
          ),

          rentals: Object.fromEntries(
            groups.map((item) => [
              item._id,
              item.count
            ])
          ),

          totalAgreedRentalValue: agreed,
          ownerReportedCollected: collected,
          pendingRentalBalance: pending[0]?.total || 0,
          recentRentals: recent
        }
      )
    );
  }
);