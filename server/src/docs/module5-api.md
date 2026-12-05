# Ghumi-Go Module 5 API reference

All protected endpoints require `Authorization: Bearer <access-token>`.

## Bookings

- `POST /api/v1/bookings` — verified student creates a request; body: `bikeId`, `startDate`, `endDate`, `pickupLocation`, optional `notes`.
- `GET /api/v1/bookings/my-bookings` — current user's renter history.
- `GET /api/v1/bookings/owner` — owner's pending requests.
- `GET /api/v1/bookings/:bookingId` — participant details.
- `PATCH /api/v1/bookings/:bookingId/accept` — owner accepts; optional `pricePerDay`, `securityDeposit`.
- `PATCH /api/v1/bookings/:bookingId/reject` — owner rejects; `reason` required.
- `PATCH /api/v1/bookings/:bookingId/cancel` — participant cancels eligible request.
- `PATCH /api/v1/bookings/:bookingId/start` — owner starts accepted rental.
- `PATCH /api/v1/bookings/:bookingId/return-request` — renter requests return.
- `PATCH /api/v1/bookings/:bookingId/complete` — owner confirms return.
- `PATCH /api/v1/bookings/:bookingId/payment` — owner records offline cash/UPI/other payment.
- `POST /api/v1/bookings/:bookingId/inspections/handover` and `/return` — participant creates condition inspection.
- `GET /api/v1/bookings/:bookingId/inspections` — participant inspection history.

## Dashboards

- `GET /api/v1/dashboard/user`
- `GET /api/v1/dashboard/owner` (owner role)

## Contact and communication

- `GET /api/v1/bikes/:bikeId/contact` — logged-in, student-verified user; frontend builds `wa.me` link.
- `GET /api/v1/notifications`
- `GET /api/v1/notifications/unread-count`
- `PATCH /api/v1/notifications/read-all`
- `PATCH /api/v1/notifications/:notificationId/read`
- `GET /api/v1/messages/bookings/:bookingId`
- `POST /api/v1/messages/bookings/:bookingId`
- `PATCH /api/v1/messages/:messageId/read`

## Reviews, disputes and reports

- `POST /api/v1/reviews`
- `GET /api/v1/reviews/bikes/:bikeId`
- `GET /api/v1/reviews/users/:userId`
- `POST /api/v1/disputes`
- `GET /api/v1/disputes/my-disputes`
- `GET /api/v1/disputes/:disputeId`
- `POST /api/v1/reports`
- `GET /api/v1/reports/my-reports`

## Admin (admin role)

- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/users`
- `PATCH /api/v1/admin/users/:userId/suspend`
- `PATCH /api/v1/admin/users/:userId/reactivate`
- `GET /api/v1/admin/bikes`
- `PATCH /api/v1/admin/bikes/:bikeId/approve`
- `PATCH /api/v1/admin/bikes/:bikeId/reject`
- `GET /api/v1/admin/rentals`
- `GET /api/v1/admin/verifications`
- `PATCH /api/v1/admin/verifications/:verificationId/approve`
- `PATCH /api/v1/admin/verifications/:verificationId/reject`
- `GET /api/v1/admin/analytics/earnings`
- `GET /api/v1/admin/analytics/owners`
- `GET /api/v1/admin/disputes`
- `PATCH /api/v1/admin/disputes/:disputeId/resolve`
- `GET /api/v1/admin/audit-logs`

Offline payment records are owner-reported and are not gateway-verified. `pricing` is the request-time snapshot; `agreedPricing` is the owner-confirmed amount.