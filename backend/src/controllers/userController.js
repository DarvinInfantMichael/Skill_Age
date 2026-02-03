const User = require('../models/User');

// @desc    Get all users (Super Admin: all users, Institution Admin: institution users)
// @route   GET /api/users
// @access  Private
exports.getUsers = async (req, res) => {
  try {
    let query = {};

    // If not super admin, filter by institution
    if (req.user.role !== 'superadmin') {
      query.institution = req.user.institution;
    }

    // Filter by role if provided
    if (req.query.role) {
      query.role = req.query.role;
    }

    const users = await User.find(query)
      .select('-password')
      .populate('institution', 'name code')
      .sort('-createdAt');

    res.json({
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('institution', 'name code');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check authorization (super admin or same institution)
    if (req.user.role !== 'superadmin' && 
        user.institution._id.toString() !== req.user.institution.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create user
// @route   POST /api/users
// @access  Private (Super Admin or Institution Admin)
exports.createUser = async (req, res) => {
  try {
    const { email, role, institution } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Institution admin can only create users for their institution
    if (req.user.role === 'institutionadmin') {
      req.body.institution = req.user.institution;
      
      // Institution admin cannot create super admin or institution admin
      if (role === 'superadmin' || role === 'institutionadmin') {
        return res.status(403).json({ 
          message: 'Not authorized to create this role' 
        });
      }
    }

    const user = await User.create(req.body);
    
    const userResponse = await User.findById(user._id)
      .select('-password')
      .populate('institution', 'name code');

    res.status(201).json(userResponse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check authorization
    if (req.user.role !== 'superadmin' && 
        user.institution.toString() !== req.user.institution.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Don't allow password update through this route
    delete req.body.password;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password').populate('institution', 'name code');

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check authorization
    if (req.user.role !== 'superadmin' && 
        user.institution.toString() !== req.user.institution.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await user.deleteOne();
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get students (for Institution Admin/Faculty)
// @route   GET /api/users/students
// @access  Private
exports.getStudents = async (req, res) => {
  try {
    const query = { 
      role: 'student',
      institution: req.user.institution 
    };

    const students = await User.find(query)
      .select('-password')
      .populate('institution', 'name code')
      .sort('-createdAt');

    res.json({
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get faculty (for Institution Admin)
// @route   GET /api/users/faculty
// @access  Private
exports.getFaculty = async (req, res) => {
  try {
    const query = { 
      role: 'faculty',
      institution: req.user.institution 
    };

    const faculty = await User.find(query)
      .select('-password')
      .populate('institution', 'name code')
      .sort('-createdAt');

    res.json({
      count: faculty.length,
      data: faculty
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
