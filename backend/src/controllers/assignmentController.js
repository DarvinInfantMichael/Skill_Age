const Assignment = require('../models/Assignment');

// Get all assignments
exports.getAssignments = async (req, res) => {
  try {
    let query = {};

    if (req.query.course) query.course = req.query.course;
    if (req.query.status) query.status = req.query.status;

    if (req.user.role === 'faculty') {
      query.faculty = req.user._id;
    } else if (req.user.role !== 'superadmin') {
      query.institution = req.user.institution;
    }

    const assignments = await Assignment.find(query)
      .populate('course', 'name code')
      .populate('faculty', 'firstName lastName')
      .sort('-createdAt');

    res.json({ count: assignments.length, data: assignments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single assignment
exports.getAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('course', 'name code')
      .populate('faculty', 'firstName lastName')
      .populate('submissions.student', 'firstName lastName email studentId');

    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create assignment
exports.createAssignment = async (req, res) => {
  try {
    req.body.faculty = req.user._id;
    req.body.institution = req.user.institution;

    const assignment = await Assignment.create(req.body);
    const populated = await Assignment.findById(assignment._id)
      .populate('course', 'name code')
      .populate('faculty', 'firstName lastName');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update assignment
exports.updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    })
      .populate('course', 'name code')
      .populate('faculty', 'firstName lastName');

    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
    res.json(assignment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete assignment
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    await assignment.deleteOne();
    res.json({ message: 'Assignment removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit assignment (student)
exports.submitAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    // Check if already submitted
    const existing = assignment.submissions.find(
      s => s.student.toString() === req.user._id.toString()
    );
    if (existing) return res.status(400).json({ message: 'Already submitted' });

    assignment.submissions.push({
      student: req.user._id,
      submittedAt: new Date(),
      status: 'submitted'
    });

    await assignment.save();
    res.json({ message: 'Assignment submitted', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Grade submission (faculty)
exports.gradeSubmission = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const submission = assignment.submissions.id(req.params.submissionId);
    if (!submission) return res.status(404).json({ message: 'Submission not found' });

    submission.score = req.body.score;
    submission.status = 'graded';

    await assignment.save();
    res.json({ message: 'Submission graded', assignment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
