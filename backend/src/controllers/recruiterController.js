const User = require("../models/User");
const RecruiterProfile = require("../models/RecruiterProfile");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");

// @desc    Get current recruiter profile
// @route   GET /api/recruiter/profile
// @access  Private (Recruiter)
exports.getRecruiterProfile = async (req, res) => {
  try {
    const profile = await RecruiterProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: "Profile not found" });
    }
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create or update recruiter profile
// @route   POST /api/recruiter/profile
// @access  Private (Recruiter)
exports.updateRecruiterProfile = async (req, res) => {
  try {
    const {
      companyName,
      website,
      industry,
      description,
      location,
      size,
      contactEmail,
      contactPhone,
      linkedinUrl,
      twitterUrl,
    } = req.body;

    // Check if profile exists
    let profile = await RecruiterProfile.findOne({ user: req.user.id });

    if (profile) {
      // Update
      profile = await RecruiterProfile.findOneAndUpdate(
        { user: req.user.id },
        { $set: req.body },
        { new: true },
      );
    } else {
      // Create
      profile = await RecruiterProfile.create({
        user: req.user.id,
        companyName,
        website,
        industry,
        description,
        location,
        size,
        contactEmail,
        contactPhone,
        linkedinUrl,
        twitterUrl,
      });
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Post a new job (Recruiter Drive)
// @route   POST /api/recruiter/jobs
// @access  Private (Recruiter)
exports.postJob = async (req, res) => {
  try {
    // Basic validation
    if (
      !req.body.jobTitle ||
      !req.body.jobDescription ||
      !req.body.applicationDeadline
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Please provide required fields" });
    }

    // Get company details from recruiter profile to auto-fill if not provided
    const profile = await RecruiterProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Please complete your recruiter profile first",
        });
    }

    const isCampus = req.body.visibility === "campus";

    // Campus drives require a target institution
    if (isCampus && !req.body.targetInstitution) {
      return res.status(400).json({
        success: false,
        message: "Campus drives require a target institution",
      });
    }

    const driveData = {
      ...req.body,
      companyName: req.body.companyName || profile.companyName,
      companyDescription: req.body.companyDescription || profile.description,
      companyWebsite: req.body.companyWebsite || profile.website,
      industry: req.body.industry || profile.industry,
      recruiter: req.user.id,
      type: "External",
      visibility: isCampus ? "campus" : "public",
      category: req.body.jobType === "Internship" ? "Internship" : "Job",
      status: "Active",
      // Campus drives start as pending approval; public drives are auto-approved
      approvalStatus: isCampus ? "pending" : "not_required",
      institution: isCampus ? req.body.targetInstitution : undefined,
      targetDepartments: isCampus ? (req.body.targetDepartments || []) : [],
    };

    const drive = await PlacementDrive.create(driveData);
    res.status(201).json({ success: true, data: drive });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get jobs posted by recruiter
// @route   GET /api/recruiter/jobs
// @access  Private (Recruiter)
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await PlacementDrive.find({ recruiter: req.user.id }).sort({
      createdAt: -1,
    });
    // Add applicant counts
    const jobsWithStats = await Promise.all(
      jobs.map(async (job) => {
        const count = await Application.countDocuments({
          placementDrive: job._id,
        });
        return { ...job.toObject(), applicantCount: count };
      }),
    );

    res.status(200).json({ success: true, data: jobsWithStats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get applicants for a specific job
// @route   GET /api/recruiter/jobs/:id/applicants
// @access  Private (Recruiter)
exports.getJobApplicants = async (req, res) => {
  try {
    const job = await PlacementDrive.findOne({
      _id: req.params.id,
      recruiter: req.user.id,
    });
    if (!job) {
      return res
        .status(404)
        .json({ success: false, message: "Job not found or access denied" });
    }

    const applicants = await Application.find({ placementDrive: job._id })
      .populate("student", "firstName lastName email phone")
      .select("-__v");

    res
      .status(200)
      .json({ success: true, count: applicants.length, data: applicants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Search Talent Pool (Public Profiles)
// @route   GET /api/recruiter/talent
// @access  Private (Recruiter)
exports.searchTalent = async (req, res) => {
  try {
    const { skills, minCGPA, department } = req.query;

    let query = { isPublic: true };

    // Filter by CGPA (using dot notation for nested fields)
    if (minCGPA) {
      query["overallCGPA"] = { $gte: parseFloat(minCGPA) };
    }

    // Since Department is on User model, we'd need aggregation or populate filtering.
    // For simplicity, let's filter after populate or use an aggregation pipeline.
    // Let's stick to StudentProfile fields for now.

    // Filter by Skills
    if (skills) {
      const skillsArray = skills.split(",").map((s) => s.trim());
      // Match if ANY skill is present (OR logic) or ALL (AND logic). Let's use ANY for broad search.
      // Or filter in application logic.
      // 'skills.name' is inside an array of objects in StudentProfile.
      query["skills.name"] = {
        $in: skillsArray.map((s) => new RegExp(s, "i")),
      };
    }

    const students = await StudentProfile.find(query)
      .populate("student", "firstName lastName email department")
      .select("student overallCGPA skills placementReadiness");

    // Additional filtering if user data is needed (like department)
    let filteredStudents = students;
    if (department) {
      filteredStudents = students.filter(
        (s) => s.student.department === department,
      );
    }

    res
      .status(200)
      .json({
        success: true,
        count: filteredStudents.length,
        data: filteredStudents,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    View specific talent profile details
// @route   GET /api/recruiter/talent/:id
// @access  Private (Recruiter)
exports.viewTalentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({
      student: req.params.id,
      isPublic: true,
    }).populate("student", "firstName lastName email phone department");

    if (!profile) {
      return res
        .status(404)
        .json({ success: false, message: "Profile not found or not public" });
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update applicant status
// @route   PUT /api/recruiter/applications/:id/status
// @access  Private (Recruiter)
exports.updateApplicantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const applicationId = req.params.id;

    // Use findById and populate placementDrive to check ownership
    const application =
      await Application.findById(applicationId).populate("placementDrive");

    if (!application) {
      return res
        .status(404)
        .json({ success: false, message: "Application not found" });
    }

    // Check if drive belongs to recruiter (if it's an external drive with recruiter field)
    if (
      !application.placementDrive.recruiter ||
      application.placementDrive.recruiter.toString() !== req.user.id
    ) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to update this application",
        });
    }

    application.status = status;
    await application.save();

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
