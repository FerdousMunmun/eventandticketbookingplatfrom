import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middlewares/auth";

const bookingRouter = Router();

// Any authenticated user can book tickets
bookingRouter.post(
  "/",
  authMiddleware,
  bookingController.createBooking
);

// Any authenticated user can view their own bookings
bookingRouter.get(
  "/",
  authMiddleware,
  bookingController.getMyBookings
);

// Any authenticated booking owner can cancel
bookingRouter.patch(
  "/:id/cancel",
  authMiddleware,
  bookingController.cancelBooking
);

export default bookingRouter;