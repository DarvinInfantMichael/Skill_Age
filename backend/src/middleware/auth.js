const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({ message: "User not found" });
    }

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Session expired, please log in again", code: "TOKEN_EXPIRED" });
    }
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

// Role-based authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role ${req.user.role} is not authorized to access this route`,
      });
    }
    next();
  };
};

// Check if user belongs to institution (for multi-tenancy)
exports.checkInstitution = async (req, res, next) => {
  try {
    // Super admin can access all institutions
    if (req.user.role === "superadmin") {
      return next();
    }

    // For other roles, check institution match
    const institutionId = req.params.institutionId || req.body.institution;

    if (institutionId && req.user.institution.toString() !== institutionId) {
      return res.status(403).json({
        message: "Not authorized to access this institution",
      });
    }

    next();
  } catch {
    res.status(500).json({ message: "Server error in institution check" });
  }
};
