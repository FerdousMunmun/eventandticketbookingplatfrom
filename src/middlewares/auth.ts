
import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload as JsonWebTokenPayload } from "jsonwebtoken";
import config from "../config";

interface AuthTokenPayload extends JsonWebTokenPayload {
  id: number;
  email: string;
  role: "attendee" | "organizer";
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Token missing",
      });
      return;
    }

    const secret = config.jwtSecret;

    if (!secret) {
      res.status(500).json({
        success: false,
        message: "JWT secret is missing",
      });
      return;
    }

    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
      return;
    }

    if (
      typeof decoded.id !== "number" ||
      typeof decoded.email !== "string" ||
      !["attendee", "organizer"].includes(decoded.role as string)
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
      return;
    }

    req.user = decoded as AuthTokenPayload;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
