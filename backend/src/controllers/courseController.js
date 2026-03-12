const Course = require("../models/Course");

// Get all courses (filtered by institution or faculty)
exports.getCourses = async (req, res) => {
  try {
    let query = {};

    if (req.query.institution) query.institution = req.query.institution;
    if (req.query.faculty) query.faculty = req.query.faculty;
    if (req.query.status) query.status = req.query.status;

    // Auto-filter by user context
    if (req.user.role === "faculty") {
      query.faculty = req.user._id;
    } else if (req.user.role === "student") {
      query.students = req.user._id;
    } else if (req.user.role === "institutionadmin") {
      query.institution = req.user.institution;
    }

    const courses = await Course.find(query)
      .populate("faculty", "firstName lastName email department")
      .populate("institution", "name code")
      .sort("-createdAt");

    res.json({ count: courses.length, data: courses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single course
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("faculty", "firstName lastName email department")
      .populate("institution", "name code")
      .populate("students", "firstName lastName email studentId");

    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create course
exports.createCourse = async (req, res) => {
  try {
    if (req.user.role === "institutionadmin") {
      req.body.institution = req.user.institution;
    }
    if (req.user.role === "faculty") {
      req.body.institution = req.user.institution;
      req.body.faculty = req.user._id;
    }

    const course = await Course.create(req.body);
    const populated = await Course.findById(course._id)
      .populate("faculty", "firstName lastName email department")
      .populate("institution", "name code");

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update course
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("faculty", "firstName lastName email department")
      .populate("institution", "name code");

    if (!course) return res.status(404).json({ message: "Course not found" });
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete course
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    await course.deleteOne();
    res.json({ message: "Course removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Enroll student in course
exports.enrollStudent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const studentId = req.body.studentId || req.user._id;

    if (!course.students.includes(studentId)) {
      course.students.push(studentId);
      await course.save();
    }

    res.json({ message: "Student enrolled", course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
