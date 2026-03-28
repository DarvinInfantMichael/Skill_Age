const Department = require("../models/Department");

// Get all departments
exports.getDepartments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role !== "superadmin") {
      query.institution = req.user.institution;
    }
    if (req.query.institution) query.institution = req.query.institution;

    const departments = await Department.find(query)
      .populate("institution", "name code")
      .populate("head", "firstName lastName")
      .sort("name");

    res.json({ count: departments.length, data: departments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single department
exports.getDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id)
      .populate("institution", "name code")
      .populate("head", "firstName lastName");
    if (!department)
      return res.status(404).json({ message: "Department not found" });
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create department
exports.createDepartment = async (req, res) => {
  try {
    if (req.user.role === "institutionadmin") {
      req.body.institution = req.user.institution;
    }
    const department = await Department.create(req.body);
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update department
exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );
    if (!department)
      return res.status(404).json({ message: "Department not found" });
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete department
exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department)
      return res.status(404).json({ message: "Department not found" });
    await department.deleteOne();
    res.json({ message: "Department removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
