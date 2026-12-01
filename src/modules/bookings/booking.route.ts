import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/authorize";

const bookingRouter = Router();

// Only authenticated attendees can book tickets
bookingRouter.post(
  "/",
  authMiddleware,
  authorizeRoles("attendee"),
  bookingController.createBooking
);

// Only authenticated attendees can view their own bookings
bookingRouter.get(
  "/",
  authMiddleware,
  authorizeRoles("attendee"),
  bookingController.getMyBookings
);


// Only attendees can cancel their own bookings
bookingRouter.patch(
  "/:id/cancel",
  authMiddleware,
  authorizeRoles("attendee"),
  bookingController.cancelBooking
);

export default bookingRouter;