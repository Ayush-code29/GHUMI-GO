
import OwnerProfile from "../models/OwnerProfile.js";
import Verification from "../models/Verification.js";
import User from "../models/User.js";

export const findOwnerProfileByUser = (userId) => {
  return OwnerProfile.findOne({ user: userId });
};

export const createOwnerVerification = (data) => {
  return Verification.create(data);
};

export const deleteOwnerVerification = (verificationId) => {
  return Verification.findByIdAndDelete(verificationId);
};

export const saveOwnerProfile = (userId, data) => {
  return OwnerProfile.findOneAndUpdate(
    { user: userId },
    { $set: data },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );
};

export const updateOwnerVerificationStatus = (userId, status) => {
  return User.findByIdAndUpdate(
    userId,
    { $set: { ownerVerificationStatus: status } },
    { new: true }
  );
};

export const findOwnerStatus = async (userId) => {
  const profile = await OwnerProfile.findOne({ user: userId })
    .select("-__v")
    .lean();

  if (!profile) return null;

  const verification = await Verification.findById(
    profile.latestVerification
  )
    .select("type documentType status rejectionReason reviewedAt createdAt")
    .lean();

  return {
    profile,
    verification
  };
};
