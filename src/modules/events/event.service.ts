
import { pool } from "../../config/db";
import {
  CreateEventInput,
  Event,
  UpdateEventInput,
  EventWithOrganizer,
} from "./event.interface";

export class EventError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "EventError";
  }
}
const createEvent = async (
  payload: CreateEventInput,
  organizerId: number
): Promise<Event> => {

  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ]
  );


return {
    ...result.rows[0],
    price: Number(result.rows[0].price),
  };
};

//get============

const getAllEvents = async (search: string = ""): Promise<Event[]> => {
  const result = await pool.query(
    `SELECT * FROM events
     WHERE (
       $1 = ''
       OR title ILIKE $2
       OR description ILIKE $2
     )
     ORDER BY created_at DESC`,
    [search, `%${search}%`]
  );

  return result.rows.map((event) => ({
    ...event,
    price: Number(event.price),
  }));
};
//==================

const getSingleEvent = async (
  id: number
): Promise<EventWithOrganizer | null> => {
  const result = await pool.query(
    `SELECT
       e.*,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return {
    ...result.rows[0],
    price: Number(result.rows[0].price),
  };
};

//==================

const updateEvent = async (
  id: number,
  organizerId: number,
  payload: UpdateEventInput
): Promise<Event | null> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check event and lock the row
    const eventResult = await client.query(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const existingEvent = eventResult.rows[0];

    if (existingEvent.organizer_id !== organizerId) {
      const error = new Error("You are not the owner of this event") as Error & {
        statusCode: number;
      };
      error.statusCode = 403;
      throw error;
    }

    // Calculate confirmed tickets sold
    let availableSeats = existingEvent.available_seats;

    if (payload.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [id]
      );

      const soldTickets = Number(bookingResult.rows[0].sold);

      if (payload.total_seats < soldTickets) {
        const error = new Error(
          "Total seats cannot be less than confirmed bookings"
        ) as Error & { statusCode: number };

        error.statusCode = 400;
        throw error;
      }

      availableSeats = payload.total_seats - soldTickets;
    }

    // Update only supplied fields
    const fields = Object.keys(payload) as (keyof UpdateEventInput)[];

    const allowedFields: (keyof UpdateEventInput)[] = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    const updates = fields.filter((field) =>
      allowedFields.includes(field)
    );

    const values = updates.map((field) => payload[field]);

    const setClause = updates
      .map((field, index) => `${field} = $${index + 1}`)
      .join(", ");

    if (payload.total_seats !== undefined) {
      values.push(availableSeats as never);
    }

    const availableSeatsClause =
      payload.total_seats !== undefined
        ? `, available_seats = $${values.length}`
        : "";

    const result = await client.query(
      `UPDATE events
       SET ${setClause}${availableSeatsClause},
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $${values.length + 1}
       RETURNING *`,
      [...values, id]
    );

    await client.query("COMMIT");

    return {
      ...result.rows[0],
      price: Number(result.rows[0].price),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
//===============

const deleteEvent = async (
  id: number,
  organizerId: number
): Promise<boolean | null> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check event existence and lock it
    const eventResult = await client.query(
      `SELECT * FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new EventError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    // Check ownership
    if (event.organizer_id !== organizerId) {
      throw new EventError(
        "You are not authorized to delete this event",
        403
      );
    }

    // Check confirmed bookings
    const bookingResult = await client.query(
      `SELECT COUNT(*) AS total
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'`,
      [id]
    );

    const confirmedBookings = Number(bookingResult.rows[0].total);

    if (confirmedBookings > 0) {
      throw new EventError(
        "Cannot delete event with confirmed bookings",
        400
      );
    }

    // Delete cancelled bookings first
    await client.query(
      `DELETE FROM bookings
       WHERE event_id = $1
       AND status = 'cancelled'`,
      [id]
    );

    // Delete event
    await client.query(
      `DELETE FROM events WHERE id = $1`,
      [id]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
