const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Institution = require("../models/Institution");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (or restricted based on role)
exports.register = async (req, res) => {
  try {
    const { email, role, institution } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Validate institution for institution-bound roles only
    if (["institutionadmin", "faculty", "placement_officer"].includes(role)) {
      if (!institution) {
        return res.status(400).json({ message: "Institution is required" });
      }
      const institutionExists = await Institution.findById(institution);
      if (!institutionExists) {
        return res.status(400).json({ message: "Institution not found" });
      }
    }

    // Create user
    const user = await User.create(req.body);

    res.status(201).json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      institution: user.institution,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).populate(
      "institution",
      "name code",
    );

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Check if user is active
    if (user.status !== "active") {
      return res.status(403).json({ message: "Account is not active" });
    }

    res.json({
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      institution: user.institution,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("institution", "name code");

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
