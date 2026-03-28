const Placement = require("../models/Placement");

// Get placements
exports.getPlacements = async (req, res) => {
  try {
    let query = {};

    if (req.query.status) query.status = req.query.status;
    if (req.query.student) query.student = req.query.student;

    if (req.user.role === "student") {
      // Students see open placements + their own
      query.$or = [
        { status: "open", institution: req.user.institution },
        { student: req.user._id },
      ];
      delete query.status;
      delete query.student;
    } else if (req.user.role !== "superadmin") {
      query.institution = req.user.institution;
    }

    const placements = await Placement.find(query)
      .populate("student", "firstName lastName email studentId")
      .populate("institution", "name code")
      .sort("-createdAt");

    res.json({ count: placements.length, data: placements });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single placement
exports.getPlacement = async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id)
      .populate("student", "firstName lastName email")
      .populate("institution", "name code");
    if (!placement)
      return res.status(404).json({ message: "Placement not found" });
    res.json(placement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create placement
exports.createPlacement = async (req, res) => {
  try {
    if (req.user.role !== "superadmin") {
      req.body.institution = req.user.institution;
    }
    const placement = await Placement.create(req.body);
    res.status(201).json(placement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update placement
exports.updatePlacement = async (req, res) => {
  try {
    const placement = await Placement.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );
    if (!placement)
      return res.status(404).json({ message: "Placement not found" });
    res.json(placement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete placement
exports.deletePlacement = async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement)
      return res.status(404).json({ message: "Placement not found" });
    await placement.deleteOne();
    res.json({ message: "Placement removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Apply for placement (student)
exports.applyPlacement = async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement)
      return res.status(404).json({ message: "Placement not found" });

    placement.student = req.user._id;
    placement.status = "applied";
    await placement.save();

    res.json({ message: "Applied successfully", placement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
