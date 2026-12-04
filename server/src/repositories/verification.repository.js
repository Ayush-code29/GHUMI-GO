
import Verification from "../models/Verification.js";

const createVerification = async (data) => {
  return Verification.create(data);
};

const findLatestByUserAndType = async (userId, type) => {
  return Verification.findOne({
    user: userId,
    type
  }).sort({
    createdAt: -1
  });
};

const findVerificationStatus = async (userId) => {
  return Verification.findOne({
    user: userId,
    type: {
      $in: ["student_id", "aadhaar", "government_id"]
    }
  })
    .select(
      "applicantName dateOfBirth ageAtSubmission type status rejectionReason reviewedAt createdAt"
    )
    .sort({ createdAt: -1 });
};

const verificationRepository = {
  createVerification,
  findLatestByUserAndType,
  findVerificationStatus
};

export default verificationRepository;
