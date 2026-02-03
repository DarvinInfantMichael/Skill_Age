const Institution = require('../models/Institution');

// @desc    Get all institutions
// @route   GET /api/institutions
// @access  Private (Super Admin)
exports.getInstitutions = async (req, res) => {
  try {
    const institutions = await Institution.find().sort('-createdAt');
    res.json({
      count: institutions.length,
      data: institutions
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single institution
// @route   GET /api/institutions/:id
// @access  Private
exports.getInstitution = async (req, res) => {
  try {
    const institution = await Institution.findById(req.params.id);
    
    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    res.json(institution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create institution
// @route   POST /api/institutions
// @access  Private (Super Admin)
exports.createInstitution = async (req, res) => {
  try {
    const { name, code, email } = req.body;

    // Check if institution code or email already exists
    const existingInstitution = await Institution.findOne({
      $or: [{ code }, { email }]
    });

    if (existingInstitution) {
      return res.status(400).json({ 
        message: 'Institution with this code or email already exists' 
      });
    }

    const institution = await Institution.create(req.body);
    res.status(201).json(institution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update institution
// @route   PUT /api/institutions/:id
// @access  Private (Super Admin)
exports.updateInstitution = async (req, res) => {
  try {
    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    const updatedInstitution = await Institution.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedInstitution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete institution
// @route   DELETE /api/institutions/:id
// @access  Private (Super Admin)
exports.deleteInstitution = async (req, res) => {
  try {
    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({ message: 'Institution not found' });
    }

    await institution.deleteOne();
    res.json({ message: 'Institution removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
