import { RequestHandler } from "express";

type UserRole = "attendee" | "organizer";

export const authorizeRoles = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to perform this action",
      });
      return;
    }

    next();
  };
};