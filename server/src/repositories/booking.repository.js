import Booking from "../models/Booking.js";

export const createBooking = (data, session) =>
  Booking.create([data], session ? { session } : {}).then(
    (x) => x[0]
  );

export const findBooking = (filter, session) =>
  Booking.findOne(filter).session(session || null);

export const updateBooking = (filter, update, session) =>
  Booking.findOneAndUpdate(filter, update, {
    new: true,
    runValidators: true,
    session
  });

export const listBookings = (
  filter,
  { skip = 0, limit = 10 } = {}
) =>
  Booking.find(filter)
    .populate("bike", "brand model images location")
    .populate("renter", "name email phone")
    .populate("owner", "name email phone")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

export const countBookings = (filter) =>
  Booking.countDocuments(filter);

export const overlappingBookings = (
  bikeId,
  startDate,
  endDate,
  session
) =>
  Booking.findOne({
    bike: bikeId,
    status: {
      $in: ["accepted", "handover", "active", "return_requested"]
    },
    startDate: { $lt: endDate },
    endDate: { $gt: startDate }
  }).session(session || null);