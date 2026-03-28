const { Skill, Project } = require("../models/SkillProject");

// === SKILLS ===

// Get skills for a student
exports.getSkills = async (req, res) => {
  try {
    const studentId = req.query.student || req.user._id;
    const skills = await Skill.find({ student: studentId }).sort("category");
    res.json({ count: skills.length, data: skills });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create skill
exports.createSkill = async (req, res) => {
  try {
    req.body.student = req.body.student || req.user._id;
    const skill = await Skill.create(req.body);
    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update skill
exports.updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    res.json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete skill
exports.deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findById(req.params.id);
    if (!skill) return res.status(404).json({ message: "Skill not found" });
    await skill.deleteOne();
    res.json({ message: "Skill removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// === PROJECTS ===

// Get projects for a student
exports.getProjects = async (req, res) => {
  try {
    const studentId = req.query.student || req.user._id;
    const projects = await Project.find({ student: studentId }).sort(
      "-createdAt",
    );
    res.json({ count: projects.length, data: projects });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create project
exports.createProject = async (req, res) => {
  try {
    req.body.student = req.body.student || req.user._id;
    const project = await Project.create(req.body);
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update project
exports.updateProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    await project.deleteOne();
    res.json({ message: "Project removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
