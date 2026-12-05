export const USER_ROLES = Object.freeze({
  RENTER: "renter",
  OWNER: "owner",
  ADMIN: "admin"
});

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: "active",
  SUSPENDED: "suspended",
  DEACTIVATED: "deactivated"
});

export const VERIFICATION_STATUS = Object.freeze({
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  VERIFIED: "verified",
  REJECTED: "rejected",
  EXPIRED: "expired"
});

export const BIKE_STATUS = Object.freeze({
  PENDING_APPROVAL: "pending_approval",
  AVAILABLE: "available",
  BOOKED: "booked",
  ACTIVE_RENTAL: "active_rental",
  MAINTENANCE: "maintenance",
  UNAVAILABLE: "unavailable",
  REJECTED: "rejected",
  SUSPENDED: "suspended"
});

export const BOOKING_STATUS = Object.freeze({
  REQUESTED: "requested",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  HANDOVER: "handover",
  ACTIVE: "active",
  RETURN_REQUESTED: "return_requested",
  COMPLETED: "completed",
  CANCELLED_BY_RENTER: "cancelled_by_renter",
  CANCELLED_BY_OWNER: "cancelled_by_owner",
  CANCELLED_BY_ADMIN: "cancelled_by_admin",
  DISPUTED: "disputed"
});

export const DISPUTE_STATUS = Object.freeze({
  OPEN: "open",
  UNDER_REVIEW: "under_review",
  RESOLVED: "resolved",
  REJECTED: "rejected",
  CLOSED: "closed"
});

export const DISPUTE_TYPES = Object.freeze({
  DAMAGE: "damage",
  LATE_RETURN: "late_return",
  PAYMENT: "payment",
  MISCONDUCT: "misconduct",
  OTHER: "other"
});

export const BIKE_TYPES = Object.freeze({
  SCOOTER: "scooter",
  MOTORCYCLE: "motorcycle",
  ELECTRIC: "electric"
});

export const FUEL_TYPES = Object.freeze({
  PETROL: "petrol",
  DIESEL: "diesel",
  ELECTRIC: "electric",
  HYBRID: "hybrid"
});

export const TRANSMISSION_TYPES = Object.freeze({
  MANUAL: "manual",
  AUTOMATIC: "automatic"
});

export const VERIFICATION_TYPES = Object.freeze({
  STUDENT_ID: "student_id",
  AADHAAR: "aadhaar",
  GOVERNMENT_ID: "government_id",
  DRIVING_LICENSE: "driving_license",
  BIKE_RC: "bike_rc",
  OWNER: "owner"
});