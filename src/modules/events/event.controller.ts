
import { RequestHandler } from "express";
import { eventService, EventError } from "./event.service";


const createEvent: RequestHandler = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    } = req.body ?? {};

    const errors: { field: string; message: string }[] = [];

    if (typeof title !== "string" || !title.trim()) {
      errors.push({ field: "title", message: "Title is required" });
    }

    if (typeof description !== "string" || !description.trim()) {
      errors.push({ field: "description", message: "Description is required" });
    }

    if (typeof category !== "string" || !category.trim()) {
      errors.push({ field: "category", message: "Category is required" });
    }

    if (
      typeof date !== "string" ||
      !date.trim() ||
      Number.isNaN(Date.parse(date))
    ) {
      errors.push({ field: "date", message: "A valid date is required" });
    }

    if (typeof location !== "string" || !location.trim()) {
      errors.push({ field: "location", message: "Location is required" });
    }

    if (!Number.isInteger(total_seats) || total_seats <= 0) {
      errors.push({
        field: "total_seats",
        message: "Total seats must be greater than 0",
      });
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      errors.push({
        field: "price",
        message: "Price must be 0 or greater",
      });
    }

    if (errors.length > 0) {
      res.status(400).json({
        success: false,
        message: "Validation Error",
        errors,
      });
      return;
    }

    const result = await eventService.createEvent(
      req.body,
      req.user!.id
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


//================

const getAllEvents: RequestHandler = async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const result = await eventService.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
//===========================================

const getSingleEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    const result = await eventService.getSingleEvent(id);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Event not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


//=================update funtion


const updateEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: "At least one field is required to update",
      });
      return;
    }

    if (
  req.body.total_seats !== undefined &&
  (!Number.isInteger(req.body.total_seats) ||
    req.body.total_seats <= 0)
) {
  res.status(400).json({
    success: false,
    message: "Total seats must be greater than 0",
  });
  return;
}

    const result = await eventService.updateEvent(
      id,
      req.user!.id,
      req.body
    );

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Event not found or you are not the owner",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "statusCode" in error &&
      typeof error.statusCode === "number"
    ) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }
    next(error);
  }
};


//===================


const deleteEvent: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid event ID",
      });
      return;
    }

    await eventService.deleteEvent(id, req.user!.id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    if (error instanceof EventError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  }
};
export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent
};
