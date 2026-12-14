
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import requireAdminGate from "../middlewares/adminGate.middleware.js";

import * as c from "../controllers/admin.controller.js";
import * as documentController from "../controllers/adminDocument.controller.js";

const router = Router();

// Every admin API requires:
// 1. Admin password gate cookie
// 2. Valid Google-authenticated JWT
// 3. Database role = admin

router.use(
  requireAdminGate,
  authenticate,
  requireRole("admin")
);

router.get("/dashboard", c.dashboard);

router.get("/users", c.listUsers);
router.get("/owners", c.listOwners);

router.patch(
  "/users/:userId/suspend",
  (req, res, next) => {
    req.params.action = "suspend";
    next();
  },
  c.setUserStatus
);

router.patch(
  "/users/:userId/reactivate",
  (req, res, next) => {
    req.params.action = "reactivate";
    next();
  },
  c.setUserStatus
);

router.patch(
  "/users/:userId/deactivate",
  c.deactivateUser
);

router.get("/bikes", c.listBikes);

router.patch(
  "/bikes/:bikeId/approve",
  c.approveBike
);

router.patch(
  "/bikes/:bikeId/reject",
  c.rejectBike
);

router.patch(
  "/bikes/:bikeId/suspend",
  c.suspendBike
);

router.get("/rentals", c.listRentals);

// Secure verification document routes
router.get(
  "/verifications/queue",
  documentController.listVerificationQueue
);

router.get(
  "/verifications/:verificationId/document-preview",
  documentController.getVerificationDocumentPreview
);

// Existing verification routes
router.get("/verifications", c.listVerifications);

router.patch(
  "/verifications/:verificationId/approve",
  (req, res, next) => {
    req.params.action = "approve";
    next();
  },
  c.reviewVerification
);

router.patch(
  "/verifications/:verificationId/reject",
  (req, res, next) => {
    req.params.action = "reject";
    next();
  },
  c.reviewVerification
);

router.get("/analytics/earnings", c.analytics);
router.get("/analytics/owners", c.analytics);

router.get("/disputes", c.listDisputes);
router.get("/reports", c.listReports);

router.patch(
  "/reports/:reportId/resolve",
  (req, res, next) => {
    req.params.action = "resolve";
    next();
  },
  c.updateReport
);

router.patch(
  "/reports/:reportId/dismiss",
  (req, res, next) => {
    req.params.action = "dismiss";
    next();
  },
  c.updateReport
);

router.patch(
  "/disputes/:disputeId/resolve",
  c.resolveDispute
);

router.get("/audit-logs", c.auditLogs);

export default router;
