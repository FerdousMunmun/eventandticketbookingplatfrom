import { RequestHandler } from "express";
import { bookingService, BookingError } from "./booking.service";


const createBooking: RequestHandler = async (req, res, next) => {
  try {
    const { event_id, quantity } = req.body;

    // Input validation
    if (
      !Number.isInteger(event_id) ||
      event_id <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Valid event ID and quantity are required",
      });
      return;
    }

    const result = await bookingService.createBooking(
      { event_id, quantity },
      req.user!.id
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  }  catch (error) {
  if (error instanceof BookingError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}
};

//==================
const getMyBookings: RequestHandler = async (req, res, next) => {
  try {
    const result = await bookingService.getMyBookings(
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
//=========================

const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
      return;
    }

    const result = await bookingService.cancelBooking(
      bookingId,
      req.user!.id
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof BookingError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  }
};

export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking
};