
import { pool } from "../../config/db";
import { CreateEventInput, Event, UpdateEventInput, } from "./event.interface";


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

const getSingleEvent = async (id: number): Promise<Event | null> => {
  const result = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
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
  const fields = Object.keys(payload) as (keyof UpdateEventInput)[];

  if (fields.length === 0) {
    return null;
  }

  const allowedFields = [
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

  const result = await pool.query(
    `UPDATE events
     SET ${setClause}, updated_at = CURRENT_TIMESTAMP
     WHERE id = $${values.length + 1}
     AND organizer_id = $${values.length + 2}
     RETURNING *`,
    [...values, id, organizerId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return {
    ...result.rows[0],
    price: Number(result.rows[0].price),
  };
};

//===============

const deleteEvent = async (
  id: number,
  organizerId: number
): Promise<Event | null> => {
  const result = await pool.query(
    `DELETE FROM events
     WHERE id = $1 AND organizer_id = $2
     RETURNING *`,
    [id, organizerId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return {
    ...result.rows[0],
    price: Number(result.rows[0].price),
  };
};
export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
