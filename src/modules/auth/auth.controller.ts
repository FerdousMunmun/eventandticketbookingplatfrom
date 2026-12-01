

import { RequestHandler } from "express";
import { passwordHelpers } from "../../utils/passwordHelpers";
import { pool } from "../../config/db";
import jwt from "jsonwebtoken";
import config from "../../config";

const register: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // 1. Input validation
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
      return;
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Hash password
    const hashPassword = await passwordHelpers.hashPassword(password);

    // 4. Insert user into database
    // Public signup cannot assign admin privileges.
 
const result = await pool.query(
  `INSERT INTO users (name, email, password)
   VALUES ($1, $2, $3)
   RETURNING id, name, email, role`,
  [name.trim(), normalizedEmail, hashPassword]
);

    // 5. Success response
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result.rows[0],
    });

  } catch (error: unknown) {
    // Handle duplicate email
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        success: false,
        message: "Email already exists",
      });
      return;
    }

    next(error);
  }
};


//login----------------------




const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const result = await pool.query(
      "SELECT id, name, email, password, role FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const user = result.rows[0];

    const isPasswordMatched = await passwordHelpers.compareHash(
      password,
      user.password
    );

    if (!isPasswordMatched) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      config.jwtSecret!,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const authController = {
  register,
  login,
};




