const Assignment = require("../models/Assignment");
const Course = require("../models/Course");

const canManageAssignment = (user) =>
  ["superadmin", "faculty"].includes(user.role);

// Get all assignments
exports.getAssignments = async (req, res) => {
  try {
    let query = {};

    if (req.query.course) query.course = req.query.course;
    if (req.query.status) query.status = req.query.status;

    if (req.user.role === "faculty") {
      query.faculty = req.user._id;
    } else if (req.user.role === "student") {
      const enrolledCourses = await Course.find({
        institution: req.user.institution,
        students: req.user._id,
      }).select("_id");

      const enrolledCourseIds = enrolledCourses.map((course) => course._id);
      if (enrolledCourseIds.length === 0) {
        return res.json({ count: 0, data: [] });
      }

      if (req.query.course) {
        const hasCourse = enrolledCourseIds.some(
          (id) => id.toString() === req.query.course,
        );
        if (!hasCourse) {
          return res.json({ count: 0, data: [] });
        }
        query.course = req.query.course;
      } else {
        query.course = { $in: enrolledCourseIds };
      }

      query.institution = req.user.institution;
    } else if (req.user.role !== "superadmin") {
      query.institution = req.user.institution;
    }

    const assignments = await Assignment.find(query)
      .populate("course", "name code")
      .populate("faculty", "firstName lastName")
      .sort("-createdAt");

    res.json({ count: assignments.length, data: assignments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single assignment
exports.getAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate("course", "name code")
      .populate("faculty", "firstName lastName")
      .populate("submissions.student", "firstName lastName email studentId");

    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    if (
      req.user.role === "faculty" &&
      assignment.faculty.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to access this assignment" });
    }

    if (req.user.role === "student") {
      const isEnrolled = await Course.exists({
        _id: assignment.course,
        students: req.user._id,
      });
      if (!isEnrolled) {
        return res
          .status(403)
          .json({ message: "Not authorized to access this assignment" });
      }
    }

    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create assignment
exports.createAssignment = async (req, res) => {
  try {
    if (!canManageAssignment(req.user)) {
      return res
        .status(403)
        .json({ message: "Not authorized to create assignments" });
    }

    req.body.faculty = req.user._id;
    req.body.institution = req.user.institution;

    const course = await Course.findById(req.body.course);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    if (course.institution.toString() !== req.user.institution.toString()) {
      return res
        .status(403)
        .json({ message: "Course does not belong to your institution" });
    }

    if (
      req.user.role === "faculty" &&
      course.faculty &&
      course.faculty.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You can only create assignments for your own courses",
      });
    }

    const assignment = await Assignment.create(req.body);
    const populated = await Assignment.findById(assignment._id)
      .populate("course", "name code")
      .populate("faculty", "firstName lastName");

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update assignment
exports.updateAssignment = async (req, res) => {
  try {
    const existingAssignment = await Assignment.findById(req.params.id);
    if (!existingAssignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    if (
      req.user.role === "faculty" &&
      existingAssignment.faculty.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this assignment" });
    }

    if (!canManageAssignment(req.user)) {
      return res
        .status(403)
        .json({ message: "Not authorized to update assignments" });
    }

    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    )
      .populate("course", "name code")
      .populate("faculty", "firstName lastName");

    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete assignment
exports.deleteAssignment = async (req, res) => {
  try {
    if (!canManageAssignment(req.user)) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete assignments" });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    if (
      req.user.role === "faculty" &&
      assignment.faculty.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this assignment" });
    }

    await assignment.deleteOne();
    res.json({ message: "Assignment removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit assignment (student)
exports.submitAssignment = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ message: "Only students can submit assignments" });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    const isEnrolled = await Course.exists({
      _id: assignment.course,
      students: req.user._id,
    });
    if (!isEnrolled) {
      return res
        .status(403)
        .json({ message: "You are not enrolled in this class" });
    }

    // Check if already submitted
    const existing = assignment.submissions.find(
      (s) => s.student.toString() === req.user._id.toString(),
    );
    if (existing) return res.status(400).json({ message: "Already submitted" });

    assignment.submissions.push({
      student: req.user._id,
      submittedAt: new Date(),
      status: "submitted",
    });

    await assignment.save();
    res.json({ message: "Assignment submitted", assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Grade submission (faculty)
exports.gradeSubmission = async (req, res) => {
  try {
    if (req.user.role !== "faculty" && req.user.role !== "superadmin") {
      return res
        .status(403)
        .json({ message: "Not authorized to grade submissions" });
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    if (
      req.user.role === "faculty" &&
      assignment.faculty.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to grade this assignment" });
    }

    const submission = assignment.submissions.id(req.params.submissionId);
    if (!submission)
      return res.status(404).json({ message: "Submission not found" });

    submission.score = req.body.score;
    submission.status = "graded";

    await assignment.save();
    res.json({ message: "Submission graded", assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
