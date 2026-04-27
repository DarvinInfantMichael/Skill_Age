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

// Mark attendance for a course session
exports.markAttendance = async (req, res) => {
  try {
    const { courseId, date, records } = req.body;
    if (!courseId || !date || !Array.isArray(records)) {
      return res.status(400).json({ message: "courseId, date, and records are required" });
    }

    const results = [];
    for (const rec of records) {
      const { studentId, status } = rec;
      // Find or create academic record for this student
      let academicRecord = await AcademicRecord.findOne({
        student: studentId,
        institution: req.user.institution,
      }).sort({ semester: -1 });

      if (!academicRecord) {
        academicRecord = await AcademicRecord.create({
          student: studentId,
          institution: req.user.institution,
          semester: 1,
          status: "current",
        });
      }

      // Update attendance field (simple percentage tracking)
      if (!academicRecord.attendanceLog) academicRecord.attendanceLog = [];
      const existing = (academicRecord.attendanceLog || []).findIndex(
        (a) => a.date?.toISOString().split("T")[0] === date && a.courseId?.toString() === courseId
      );
      if (existing >= 0) {
        academicRecord.attendanceLog[existing].status = status;
      } else {
        if (!academicRecord.attendanceLog) academicRecord.attendanceLog = [];
        academicRecord.attendanceLog.push({ date: new Date(date), courseId, status });
      }

      // Recalculate attendance percentage
      const log = academicRecord.attendanceLog || [];
      const present = log.filter((a) => a.status === "present" || a.status === "late").length;
      academicRecord.attendance = log.length > 0 ? Math.round((present / log.length) * 100) : 0;
      academicRecord.markModified("attendanceLog");
      await academicRecord.save();
      results.push({ studentId, status });
    }

    res.json({ success: true, message: `Attendance marked for ${results.length} students`, data: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
