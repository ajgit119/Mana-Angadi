import jwt from "jsonwebtoken";
import User from "../models/User.js";

// ✅ MAIN JWT AUTH MIDDLEWARE
export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized, token missing",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id)
      .populate("roleId")
      .select("-password");

    if (!req.user || req.user.isBlocked) {
      return res.status(401).json({
        success: false,
        message: "Blocked or invalid user",
      });
    }

    next();
  } catch (error) {
    console.error("JWT Error:", error.message);
    return res.status(401).json({
      success: false,
      message: "Not authorized, invalid token",
    });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    if (!req.user || !req.user.roleId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User role not found",
      });
    }

    const userRole = req.user.roleId.name; // ✅ FIX

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied for role: ${userRole}`,
      });
    }

    next();
  };
};
export const allowOnlySuperAdmin = (req, res, next) => {
  if (!req.user || !req.user.roleId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: User role not found",
    });
  }

  const userRole = req.user.roleId.name;

  if (userRole !== "super-admin") {
    return res.status(403).json({
      success: false,
      message: "Only Super Admin can perform this action",
    });
  }

  next();
};