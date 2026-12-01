import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth";
import { authorizeRoles } from "../../middlewares/authorize";

const router = Router();

router.get(
  "/profile",
  authMiddleware,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Profile accessed successfully",
      data: req.user,
    });
  }
);

router.get(
  "/organizer",
  authMiddleware,
  authorizeRoles("organizer"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Organizer access granted",
      data: req.user,
    });
  }
);

export default router;