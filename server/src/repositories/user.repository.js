
import User from "../models/User.js";

const findUserById = async (userId) => {
  return User.findById(userId);
};

const updateStudentVerificationStatus = async (
  userId,
  status
) => {
  return User.findByIdAndUpdate(
    userId,
    {
      $set: {
        studentVerificationStatus: status
      }
    },
    {
      new: true,
      runValidators: true
    }
  );
};

const userRepository = {
  findUserById,
  updateStudentVerificationStatus
};

export default userRepository;
