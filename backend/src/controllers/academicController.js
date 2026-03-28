const AcademicRecord = require("../models/AcademicRecord");

// Get academic records (filtered by student)
exports.getRecords = async (req, res) => {
  try {
    let query = {};

    if (req.query.student) query.student = req.query.student;
    if (req.user.role === "student") query.student = req.user._id;
    if (req.user.role !== "superadmin")
      query.institution = req.user.institution;

    const records = await AcademicRecord.find(query)
      .populate("student", "firstName lastName email studentId")
      .sort("semester");

    res.json({ count: records.length, data: records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single record
exports.getRecord = async (req, res) => {
  try {
    const record = await AcademicRecord.findById(req.params.id).populate(
      "student",
      "firstName lastName email studentId",
    );
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create academic record
exports.createRecord = async (req, res) => {
  try {
    if (req.user.role !== "superadmin") {
      req.body.institution = req.user.institution;
    }
    const record = await AcademicRecord.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update academic record
exports.updateRecord = async (req, res) => {
  try {
    const record = await AcademicRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );
    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete academic record
exports.deleteRecord = async (req, res) => {
  try {
    const record = await AcademicRecord.findById(req.params.id);
    if (!record) return res.status(404).json({ message: "Record not found" });
    await record.deleteOne();
    res.json({ message: "Record removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
