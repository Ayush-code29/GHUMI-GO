# Ghumi-Go Module 5 implementation overlay

This is an overlay for the backend source tree in the uploaded `ghumigozip.zip`. It is **not a replacement for Modules 1–4**. Copy the contents of `server/src/` in this archive into your project's `server/src/`, allowing the included `app.js`, `models/Booking.js`, `utils/constants.js` and `middlewares/role.middleware.js` to replace the matching files.

## Included areas

- Booking/rental request, owner acceptance/rejection, start, return request, completion and offline payment records.
- Bike contact authorization for authenticated, student-verified users.
- User and owner dashboard aggregates.
- Inspections (record creation and participant history).
- Reviews, disputes, reports, REST messages and notifications.
- Admin dashboard, user status, bike approval/rejection/suspension, verification review, disputes, reports, analytics and audit log endpoints.
- API route registration and endpoint reference.

## Before running

1. Back up your existing `server/src` folder and commit your current work.
2. Copy this archive's `server/src` contents into the corresponding existing folder.
3. Compare the new `app.js` with your local file if you have made additional changes after the uploaded snapshot.
4. Ensure your MongoDB Atlas deployment supports transactions (replica set / Atlas cluster). Booking acceptance and rental start use MongoDB transactions. A standalone local MongoDB server will reject these transactions.
5. Existing `.env` is not included and must remain untouched.
6. Ensure your existing package has `express`, `mongoose`, `zod`, `jsonwebtoken`, `cookie-parser`, `cors`, `helmet`, `express-rate-limit`, and `pino` installed. This overlay intentionally does not alter package.json or lockfiles.
7. Run `node --check` on source files, then start the server and exercise the API flow in a test database.

## Important product semantics

- `Booking` is the single rental record; no duplicate `Rental` model is introduced.
- Renter creates a request; owner confirms it.
- A confirmed booking conservatively locks the bike until cancellation/completion. This MVP does not implement multiple future date reservations for one bike.
- Offline payment values are owner-reported, not payment-provider verified.
- WhatsApp messaging is external; API only releases authorized owner contact data and message text for the frontend `wa.me` URL.
- Admin deactivation/suspension is soft; records are not physically deleted so rental and audit history remain intact.

## Known integration work to verify

The supplied ZIP did not include package.json, the local `.env`, live database state or a runnable test database. Therefore this overlay has only been syntax-checked in isolation. It has not been integration-tested against your local dependency versions, MongoDB indexes or actual user records.

Before production, add automated integration tests for authorization, concurrent booking acceptance, inspection confirmation, payment correction/refund workflows, private verification-document access, dispute resolution, and all admin actions. Review existing Module 1–4 route contracts and preserve any local changes not present in the uploaded snapshot.