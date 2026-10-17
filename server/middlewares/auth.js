
const jwt = require("jsonwebtoken")
require("dotenv").config()
const User = require("../models/User")

// Authentication middleware
exports.auth = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization")

    const token =
      req.cookies?.token ||
      req.body?.token ||
      authHeader?.replace(/^Bearer\s+/i, "").trim()

    console.log("AUTH DEBUG:", {
      path: req.originalUrl,
      authorizationHeaderPresent: Boolean(authHeader),
      tokenPresent: Boolean(token),
      jwtSecretConfigured: Boolean(process.env.JWT_SECRET),
    })

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing",
      })
    }

    if (!process.env.JWT_SECRET) {
      console.error("AUTH ERROR: JWT_SECRET is not configured")

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error",
      })
    }

    let decoded

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
      console.error("JWT VERIFICATION ERROR:", error.name, error.message)

      return res.status(401).json({
        success: false,
        message: "Token is invalid or expired",
      })
    }

    req.user = decoded

    console.log("AUTHENTICATED USER:", {
      userId: decoded.id || decoded._id,
      accountType: decoded.accountType,
    })

    return next()
  } catch (error) {
    console.error("AUTH MIDDLEWARE ERROR:", error.message)

    return res.status(500).json({
      success: false,
      message: "Something went wrong while validating the token",
    })
  }
}

// Student authorization
exports.isStudent = (req, res, next) => {
  if (req.user?.accountType !== "Student") {
    return res.status(403).json({
      success: false,
      message: "This route is restricted to students",
    })
  }

  next()
}

// Instructor authorization
exports.isInstructor = (req, res, next) => {
  if (req.user?.accountType !== "Instructor") {
    return res.status(403).json({
      success: false,
      message: "This route is restricted to instructors",
    })
  }

  next()
}

// Admin authorization
exports.isAdmin = (req, res, next) => {
  if (req.user?.accountType !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "This route is restricted to administrators",
    })
  }

  next()
}
