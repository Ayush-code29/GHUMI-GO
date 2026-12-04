
import Bike from "../models/Bike.js";
import Verification from "../models/Verification.js";

export const createBike = (data) => Bike.create(data);

export const findBikeById = (bikeId) => Bike.findById(bikeId);

export const findBikeByIdForOwner = (bikeId, ownerId) => {
  return Bike.findOne({
    _id: bikeId,
    owner: ownerId
  });
};

export const findOwnerBikes = (ownerId) => {
  return Bike.find({ owner: ownerId })
    .sort({ createdAt: -1 });
};

export const updateBike = (bikeId, ownerId, updateData) => {
  return Bike.findOneAndUpdate(
    {
      _id: bikeId,
      owner: ownerId
    },
    {
      $set: updateData
    },
    {
      new: true,
      runValidators: true
    }
  );
};

export const deleteBike = (bikeId, ownerId) => {
  return Bike.findOneAndDelete({
    _id: bikeId,
    owner: ownerId
  });
};

export const updateBikeAvailability = (bikeId, ownerId, status) => {
  return Bike.findOneAndUpdate(
    {
      _id: bikeId,
      owner: ownerId,
      verificationStatus: "verified",
      status: { $in: ["available", "unavailable"] }
    },
    {
      $set: { status }
    },
    {
      new: true
    }
  );
};

export const findPublicBikes = async ({
  filter,
  sort,
  skip,
  limit
}) => {
  const [bikes, total] = await Promise.all([
    Bike.find(filter)
      .select(
        "brand model modelYear bikeType fuelType transmission pricePerDay securityDeposit description location features images averageRating totalReviews totalRentals createdAt owner"
      )
      .populate("owner", "name profileImage")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Bike.countDocuments(filter)
  ]);

  return { bikes, total };
};

export const findPublicBikeById = (bikeId) => {
  return Bike.findOne({
    _id: bikeId,
    status: "available",
    verificationStatus: "verified"
  })
    .select(
      "brand model modelYear bikeType fuelType transmission pricePerDay securityDeposit description location features images averageRating totalReviews totalRentals createdAt owner"
    )
    .populate("owner", "name profileImage")
    .lean();
};

export const deleteBikeVerification = (verificationId) => {
  return Verification.findByIdAndDelete(verificationId);
};
