import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/authorize";

const eventRouter = Router();

// Only authenticated organizers can create events
eventRouter.post(
  "/",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.createEvent
);


// Anyone can view all events
eventRouter.get(
  "/",
  eventController.getAllEvents
);


// Get a single event by ID
eventRouter.get(
  "/:id",
  eventController.getSingleEvent
);


// Only the event owner (organizer) can update an event
eventRouter.patch(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.updateEvent
);

// Only the event owner (organizer) can delete an event
eventRouter.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("organizer"),
  eventController.deleteEvent
);
export default eventRouter;