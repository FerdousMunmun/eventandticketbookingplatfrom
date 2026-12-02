import { RequestHandler } from "express";
import { bookingService, BookingError } from "./booking.service";
// create booking function
const createBooking: RequestHandler = async (req, res, next) => {
  try {
    const { event_id, tickets_booked } = req.body ?? {};

    if (
      !Number.isInteger(event_id) ||
      event_id <= 0 ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Valid event_id and tickets_booked are required",
      });
      return;
    }

    const result = await bookingService.createBooking(
      { event_id, tickets_booked },
      req.user!.id
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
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

//get my booking function
const getMyBookings: RequestHandler = async (req, res, next) => {
  try {
    const result = await bookingService.getMyBookings(req.user!.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

//cancel booking fuction created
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
  cancelBooking,
};