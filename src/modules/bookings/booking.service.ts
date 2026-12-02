import { pool } from "../../config/db";
import {
  CreateBookingInput,
  Booking,
  BookingWithEvent,
} from "./booking.interface";

export class BookingError extends Error {
  constructor(message: string, public statusCode: number) {
    super(message);
    this.name = "BookingError";
  }
}

// CREATE BOOKING
const createBooking = async (
  payload: CreateBookingInput,
  attendeeId: number
): Promise<Booking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [payload.event_id]
    );

    if (eventResult.rows.length === 0) {
      throw new BookingError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id === attendeeId) {
      throw new BookingError("Organizer cannot book their own event", 403);
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new BookingError("Cannot book an event that has already passed", 400);
    }

    if (event.available_seats < payload.tickets_booked) {
      throw new BookingError("Not enough available seats", 400);
    }

    const totalPrice =
      Number(event.price) * payload.tickets_booked;

    const bookingResult = await client.query(
      `INSERT INTO bookings (
        attendee_id,
        event_id,
        tickets_booked,
        total_price
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [
        attendeeId,
        payload.event_id,
        payload.tickets_booked,
        totalPrice,
      ]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id]
    );

    await client.query("COMMIT");

    return {
      ...bookingResult.rows[0],
      total_price: Number(bookingResult.rows[0].total_price),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// GET MY BOOKINGS
const getMyBookings = async (
  attendeeId: number
): Promise<BookingWithEvent[]> => {
  const result = await pool.query(
    `SELECT
       b.id,
       b.attendee_id,
       b.event_id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       b.updated_at,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event
     FROM bookings b
     JOIN events e ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows.map((booking) => ({
    ...booking,
    total_price: Number(booking.total_price),
  }));
};

// CANCEL BOOKING
const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<Booking | null> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingResult = await client.query(
      `SELECT * FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new BookingError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    if (booking.attendee_id !== attendeeId) {
      throw new BookingError("You are not the booking owner", 403);
    }

    if (booking.status === "cancelled") {
      throw new BookingError("Booking already cancelled", 409);
    }

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [booking.event_id]
    );

    if (
      eventResult.rows.length > 0 &&
      new Date(eventResult.rows[0].date).getTime() <= Date.now()
    ) {
      throw new BookingError(
        "Cannot cancel booking after the event has passed",
        400
      );
    }

    await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [bookingId]
    );

    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return {
      ...booking,
      status: "cancelled",
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};