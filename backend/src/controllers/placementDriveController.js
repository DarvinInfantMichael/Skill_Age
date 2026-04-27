const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const CompanyReview = require("../models/CompanyReview");
const InterviewExperience = require("../models/InterviewExperience");
const StudentProfile = require("../models/StudentProfile");
const CompanyMail = require("../models/CompanyMail");
const { EmailClient } = require("@azure/communication-email");

const sendCompanyEmail = async ({ toEmail, subject, body, companyName }) => {
  const connectionString = process.env.AZURE_COMMUNICATION_CONNECTION_STRING;
  const senderAddress = process.env.AZURE_COMMUNICATION_SENDER_EMAIL;

  if (!connectionString || !senderAddress) {
    throw new Error(
      "Email service not configured. Set AZURE_COMMUNICATION_CONNECTION_STRING and AZURE_COMMUNICATION_SENDER_EMAIL.",
    );
  }

  const client = new EmailClient(connectionString);
  const message = {
    senderAddress,
    content: {
      subject,
      plainText: body,
      html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><p>${body.replace(/\n/g, "<br/>")}</p><hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0"/><p style="font-size:12px;color:#6b7280">Sent via SkillSage Placement Cell${companyName ? ` · ${companyName}` : ""}</p></div>`,
    },
    recipients: { to: [{ address: toEmail }] },
  };

  const poller = await client.beginSend(message);
  const result = await poller.pollUntilDone();

  if (result.status !== "Succeeded") {
    throw new Error(
      result.error?.message || `Email send failed with status ${result.status}`,
    );
  }

  return result.id || null;
};

/**
 * @desc    Get all active placement drives for student
 * @route   GET /api/placements/drives
 * @access  Private (Student)
 */
exports.getActiveDrives = async (req, res) => {
  try {
    // approvalStatus may be missing on older seeded docs — treat missing as "not_required"
    const approvedStatuses = { $in: ["not_required", "approved", null, undefined] };
    const approvalMatch = {
      $or: [
        { approvalStatus: { $in: ["not_required", "approved"] } },
        { approvalStatus: { $exists: false } },
      ],
    };

    // Build visibility/institution clauses
    const visibilityClauses = [
      // Public drives (no institution needed)
      { $and: [{ $or: [{ visibility: "public" }, { visibility: { $exists: false } }, { type: "External" }] }, approvalMatch] },
    ];
    if (req.user.institution) {
      visibilityClauses.push({
        $and: [
          { institution: req.user.institution },
          approvalMatch,
        ],
      });
    }

    // Fetch all drives the student is allowed to see (Active + Completed for history)
    const drives = await PlacementDrive.find({
      status: { $in: ["Active", "Completed"] },
      $or: visibilityClauses,
    }).sort({ applicationDeadline: 1 });

    // Filter by student's department if drive has targetDepartments set
    const studentDept = req.user.department || "";
    const visibleDrives = drives.filter((drive) => {
      if (!drive.targetDepartments || drive.targetDepartments.length === 0) return true;
      return drive.targetDepartments.some(
        (d) => d.toLowerCase() === studentDept.toLowerCase()
      );
    });

    // Get student's applications to mark which drives they've applied to
    const studentApplications = await Application.find({
      student: req.user.id,
    }).select("placementDrive status");

    const applicationMap = {};
    studentApplications.forEach((app) => {
      applicationMap[app.placementDrive.toString()] = app.status;
    });

    const drivesWithStatus = visibleDrives.map((drive) => ({
      ...drive.toObject(),
      hasApplied: !!applicationMap[drive._id.toString()],
      applicationStatus: applicationMap[drive._id.toString()] || null,
    }));

    res.json({ success: true, data: drivesWithStatus });
  } catch (error) {
    console.error("Get drives error:", error);
    res.status(500).json({ message: "Failed to fetch placement drives" });
  }
};

/**
 * @desc    Get single placement drive details
 * @route   GET /api/placements/drives/:id
 * @access  Private
 */
exports.getDriveDetails = async (req, res) => {
  try {
    const drive = await PlacementDrive.findById(req.params.id);

    if (!drive) {
      return res.status(404).json({ message: "Placement drive not found" });
    }

    // Get reviews and interview experiences
    const reviews = await CompanyReview.find({
      placementDrive: drive._id,
      visible: true,
    })
      .populate("student", "firstName lastName")
      .sort({ createdAt: -1 });

    const experiences = await InterviewExperience.find({
      placementDrive: drive._id,
      visible: true,
    })
      .populate("student", "firstName lastName")
      .sort({ createdAt: -1 });

    // Check if current user has applied
    let userApplication = null;
    if (req.user) {
      userApplication = await Application.findOne({
        placementDrive: drive._id,
        student: req.user.id,
      });
    }

    res.json({
      success: true,
      data: {
        drive,
        reviews,
        experiences,
        userApplication,
      },
    });
  } catch (error) {
    console.error("Get drive details error:", error);
    res.status(500).json({ message: "Failed to fetch drive details" });
  }
};

/**
 * @desc    Apply to placement drive
 * @route   POST /api/placements/drives/:id/apply
 * @access  Private (Student)
 */
exports.applyToDrive = async (req, res) => {
  try {
    const { coverLetter, resumeUrl } = req.body;
    const driveId = req.params.id;

    // Check if drive exists and is active
    const drive = await PlacementDrive.findById(driveId);

    if (!drive) {
      return res.status(404).json({ message: "Placement drive not found" });
    }

    if (drive.status !== "Active") {
      return res
        .status(400)
        .json({ message: "This placement drive is not active" });
    }

    if (new Date() > drive.applicationDeadline) {
      return res
        .status(400)
        .json({ message: "Application deadline has passed" });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      placementDrive: driveId,
      student: req.user.id,
    });

    if (existingApplication) {
      return res
        .status(400)
        .json({ message: "You have already applied to this drive" });
    }

    // Get student profile
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res
        .status(400)
        .json({ message: "Please complete your profile before applying" });
    }

    // Check eligibility
    if (
      drive.eligibilityCriteria.minCGPA &&
      profile.overallCGPA < drive.eligibilityCriteria.minCGPA
    ) {
      return res.status(400).json({
        message: `Minimum CGPA required: ${drive.eligibilityCriteria.minCGPA}`,
      });
    }

    if (
      drive.eligibilityCriteria.maxBacklogs !== undefined &&
      profile.totalBacklogs > drive.eligibilityCriteria.maxBacklogs
    ) {
      return res.status(400).json({
        message: `Maximum ${drive.eligibilityCriteria.maxBacklogs} backlogs allowed`,
      });
    }

    // Create profile snapshot
    const profileSnapshot = {
      personalInfo: {
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        email: req.user.email,
        phone: profile.phoneNumber,
        linkedinUrl: profile.linkedinUrl,
        githubUrl: profile.githubUrl,
        portfolioUrl: profile.portfolioUrl,
      },
      academic: {
        cgpa: profile.overallCGPA,
        attendance:
          profile.semesters.length > 0
            ? profile.semesters.reduce(
                (sum, sem) => sum + (sem.attendance || 0),
                0,
              ) / profile.semesters.length
            : 0,
        backlogs: profile.totalBacklogs,
        semesters: profile.semesters,
      },
      skills: profile.skills,
      projects: profile.projects,
      internships: profile.internships,
      certifications: profile.certifications,
      placementReadiness: profile.placementReadiness,
    };

    // Create application
    const application = await Application.create({
      placementDrive: driveId,
      student: req.user.id,
      profileSnapshot,
      coverLetter,
      resumeUrl,
      status: "Applied",
    });

    // Update drive stats
    await PlacementDrive.findByIdAndUpdate(driveId, {
      $inc: { "stats.totalApplications": 1 },
    });

    res.status(201).json({
      success: true,
      data: application,
      message: "Application submitted successfully",
    });
  } catch (error) {
    console.error("Apply error:", error);
    res.status(500).json({ message: "Failed to submit application" });
  }
};

/**
 * @desc    Get student's applications
 * @route   GET /api/placements/my-applications
 * @access  Private (Student)
 */
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate("placementDrive")
      .sort({ appliedAt: -1 });

    res.json({ success: true, data: applications });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({ message: "Failed to fetch applications" });
  }
};

/**
 * @desc    Withdraw application
 * @route   PUT /api/placements/applications/:id/withdraw
 * @access  Private (Student)
 */
exports.withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      student: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (["Selected", "Rejected"].includes(application.status)) {
      return res
        .status(400)
        .json({ message: "Cannot withdraw completed application" });
    }

    application.status = "Withdrawn";
    await application.save();

    res.json({ success: true, data: application });
  } catch (error) {
    console.error("Withdraw error:", error);
    res.status(500).json({ message: "Failed to withdraw application" });
  }
};

/**
 * @desc    Submit company review
 * @route   POST /api/placements/drives/:id/review
 * @access  Private (Student - must have applied)
 */
exports.submitReview = async (req, res) => {
  try {
    const driveId = req.params.id;

    // Check if student applied to this drive
    const application = await Application.findOne({
      placementDrive: driveId,
      student: req.user.id,
    });

    if (!application) {
      return res
        .status(403)
        .json({ message: "You can only review companies you have applied to" });
    }

    // Check if already reviewed
    const existingReview = await CompanyReview.findOne({
      placementDrive: driveId,
      student: req.user.id,
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "You have already reviewed this company" });
    }

    const drive = await PlacementDrive.findById(driveId);

    const review = await CompanyReview.create({
      placementDrive: driveId,
      application: application._id,
      student: req.user.id,
      companyName: drive.companyName,
      ...req.body,
    });

    // Update drive stats
    const allReviews = await CompanyReview.find({
      placementDrive: driveId,
      visible: true,
    });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.ratings.overall, 0) /
      allReviews.length;

    await PlacementDrive.findByIdAndUpdate(driveId, {
      "stats.averageRating": avgRating,
      "stats.totalReviews": allReviews.length,
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    console.error("Submit review error:", error);
    res.status(500).json({ message: "Failed to submit review" });
  }
};

/**
 * @desc    Submit interview experience
 * @route   POST /api/placements/drives/:id/experience
 * @access  Private (Student - must have applied)
 */
exports.submitExperience = async (req, res) => {
  try {
    const driveId = req.params.id;

    // Check if student applied
    const application = await Application.findOne({
      placementDrive: driveId,
      student: req.user.id,
    });

    if (!application) {
      return res.status(403).json({
        message:
          "You can only share experiences for companies you interviewed with",
      });
    }

    const drive = await PlacementDrive.findById(driveId);

    const experience = await InterviewExperience.create({
      placementDrive: driveId,
      application: application._id,
      student: req.user.id,
      companyName: drive.companyName,
      ...req.body,
    });

    res.status(201).json({ success: true, data: experience });
  } catch (error) {
    console.error("Submit experience error:", error);
    res.status(500).json({ message: "Failed to submit experience" });
  }
};

/**
 * @desc    Mark review as helpful
 * @route   PUT /api/placements/reviews/:id/helpful
 * @access  Private
 */
exports.markReviewHelpful = async (req, res) => {
  try {
    const { helpful } = req.body; // true or false

    const review = await CompanyReview.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    if (helpful) {
      review.helpfulCount += 1;
    } else {
      review.notHelpfulCount += 1;
    }

    await review.save();

    res.json({ success: true, data: review });
  } catch (error) {
    console.error("Mark helpful error:", error);
    res.status(500).json({ message: "Failed to update review" });
  }
};

/**
 * @desc    Mark experience as helpful
 * @route   PUT /api/placements/experiences/:id/helpful
 * @access  Private
 */
exports.markExperienceHelpful = async (req, res) => {
  try {
    const { helpful } = req.body;

    const experience = await InterviewExperience.findById(req.params.id);

    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }

    if (helpful) {
      experience.helpfulCount += 1;
    } else {
      experience.notHelpfulCount += 1;
    }

    await experience.save();

    res.json({ success: true, data: experience });
  } catch (error) {
    console.error("Mark helpful error:", error);
    res.status(500).json({ message: "Failed to update experience" });
  }
};

// ==================== INSTITUTION/PLACEMENT CELL ENDPOINTS ====================

/**
 * @desc    Create placement drive
 * @route   POST /api/placements/drives
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.createDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.create({
      ...req.body,
      institution: req.user.institution,
      createdBy: req.user.id,
      type: "Campus",
      visibility: "campus",
      category: "Campus Drive",
    });

    res.status(201).json({ success: true, data: drive });
  } catch (error) {
    console.error("Create drive error:", error);
    res.status(500).json({ message: "Failed to create placement drive" });
  }
};

/**
 * @desc    Update placement drive
 * @route   PUT /api/placements/drives/:id
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.updateDrive = async (req, res) => {
  try {
    const drive = await PlacementDrive.findOneAndUpdate(
      { _id: req.params.id, institution: req.user.institution },
      req.body,
      { new: true, runValidators: true },
    );

    if (!drive) {
      return res.status(404).json({ message: "Drive not found" });
    }

    res.json({ success: true, data: drive });
  } catch (error) {
    console.error("Update drive error:", error);
    res.status(500).json({ message: "Failed to update drive" });
  }
};

/**
 * @desc    Get all applications for a drive (with filtering)
 * @route   GET /api/placements/drives/:id/applications
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.getDriveApplications = async (req, res) => {
  try {
    const { status, minCGPA, maxBacklogs, skills } = req.query;

    let query = { placementDrive: req.params.id };

    // Apply filters
    if (status) query.status = status;
    if (minCGPA)
      query["profileSnapshot.academic.cgpa"] = { $gte: parseFloat(minCGPA) };
    if (maxBacklogs)
      query["profileSnapshot.academic.backlogs"] = {
        $lte: parseInt(maxBacklogs),
      };

    const applications = await Application.find(query)
      .populate("student", "firstName lastName email")
      .sort({ appliedAt: -1 });

    // Filter by skills if provided
    let filteredApps = applications;
    if (skills) {
      const skillsArray = skills.split(",");
      filteredApps = applications.filter((app) =>
        app.profileSnapshot.skills.some((s) =>
          skillsArray.some((skill) =>
            s.name.toLowerCase().includes(skill.toLowerCase()),
          ),
        ),
      );
    }

    res.json({ success: true, data: filteredApps });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({ message: "Failed to fetch applications" });
  }
};

/**
 * @desc    Update application status
 * @route   PUT /api/placements/applications/:id/status
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, internalNotes, rating, offerDetails } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (status) application.status = status;
    if (internalNotes !== undefined) application.internalNotes = internalNotes;
    if (rating !== undefined) application.rating = rating;
    if (offerDetails !== undefined) application.offerDetails = { ...application.offerDetails, ...offerDetails };

    await application.save();

    // Update drive stats
    if (status === "Shortlisted" || status === "Selected") {
      const field = status === "Shortlisted" ? "shortlisted" : "selected";
      await PlacementDrive.findByIdAndUpdate(application.placementDrive, {
        $inc: { [`stats.${field}`]: 1 },
      });
    }

    res.json({ success: true, data: application });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ message: "Failed to update application status" });
  }
};

/**
 * @desc    Update interview rounds for an application
 * @route   PUT /api/placements/applications/:id/rounds
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.updateApplicationRounds = async (req, res) => {
  try {
    const { rounds } = req.body;

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.rounds = rounds;
    await application.save();

    res.json({ success: true, data: application });
  } catch (error) {
    console.error("Update rounds error:", error);
    res.status(500).json({ message: "Failed to update interview rounds" });
  }
};

/**
 * @desc    Get institution's placement drives
 * @route   GET /api/placements/institution/drives
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.getInstitutionDrives = async (req, res) => {
  try {
    const drives = await PlacementDrive.find({
      institution: req.user.institution,
    }).sort({ createdAt: -1 });

    res.json({ success: true, data: drives });
  } catch (error) {
    console.error("Get institution drives error:", error);
    res.status(500).json({ message: "Failed to fetch drives" });
  }
};

/**
 * @desc    Get pending campus drive requests from recruiters (for placement officer)
 * @route   GET /api/placement-drives/campus-requests
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.getCampusDriveRequests = async (req, res) => {
  try {
    const drives = await PlacementDrive.find({
      institution: req.user.institution,
      type: "External",
      visibility: "campus",
    })
      .populate("recruiter", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: drives });
  } catch (error) {
    console.error("Get campus requests error:", error);
    res.status(500).json({ message: "Failed to fetch campus drive requests" });
  }
};

/**
 * @desc    Approve or reject a recruiter campus drive request
 * @route   PUT /api/placement-drives/campus-requests/:id/review
 * @access  Private (Institution Admin / Placement Officer)
 */
exports.reviewCampusDriveRequest = async (req, res) => {
  try {
    const { action, note, targetDepartments } = req.body; // action: "approve" | "reject"

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({ message: "action must be approve or reject" });
    }

    const drive = await PlacementDrive.findOne({
      _id: req.params.id,
      institution: req.user.institution,
      type: "External",
      visibility: "campus",
    });

    if (!drive) {
      return res.status(404).json({ message: "Campus drive request not found" });
    }

    drive.approvalStatus = action === "approve" ? "approved" : "rejected";
    drive.approvalNote = note || "";
    if (action === "approve" && targetDepartments) {
      drive.targetDepartments = targetDepartments;
    }
    await drive.save();

    res.json({ success: true, data: drive });
  } catch (error) {
    console.error("Review campus drive error:", error);
    res.status(500).json({ message: "Failed to review campus drive request" });
  }
};

/**
 * @desc    Send mail to company and store history
 * @route   POST /api/placement-drives/companies/:companyName/mails/send
 * @access  Private (Institution Admin / Faculty / Placement Officer)
 */
exports.sendCompanyMail = async (req, res) => {
  try {
    const companyName = decodeURIComponent(req.params.companyName || "").trim();
    const { toEmail, subject, body } = req.body;

    if (!companyName) {
      return res.status(400).json({ message: "Company name is required" });
    }
    if (!toEmail || !subject || !body) {
      return res
        .status(400)
        .json({ message: "toEmail, subject and body are required" });
    }

    const hasDrive = await PlacementDrive.exists({
      institution: req.user.institution,
      companyName,
    });
    if (!hasDrive) {
      return res
        .status(404)
        .json({ message: "Company not found in your institution drives" });
    }

    let status = "sent";
    let providerMessageId = null;
    let errorMessage = null;

    try {
      providerMessageId = await sendCompanyEmail({
        toEmail,
        subject,
        body,
        companyName,
      });
    } catch (emailError) {
      status = "failed";
      errorMessage = emailError.message;
    }

    const mail = await CompanyMail.create({
      institution: req.user.institution,
      companyName,
      toEmail,
      subject,
      body,
      status,
      sentBy: req.user.id,
      providerMessageId,
      errorMessage,
    });

    if (status === "failed") {
      return res.status(500).json({
        message: "Mail could not be sent",
        success: false,
        data: mail,
      });
    }

    res.status(201).json({ success: true, data: mail });
  } catch (error) {
    console.error("Send company mail error:", error);
    res.status(500).json({ message: "Failed to send mail" });
  }
};

/**
 * @desc    Get sent mail history by company
 * @route   GET /api/placement-drives/companies/:companyName/mails
 * @access  Private (Institution Admin / Faculty / Placement Officer)
 */
exports.getCompanyMailHistory = async (req, res) => {
  try {
    const companyName = decodeURIComponent(req.params.companyName || "").trim();

    const mails = await CompanyMail.find({
      institution: req.user.institution,
      companyName,
    })
      .populate("sentBy", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json({ success: true, data: mails });
  } catch (error) {
    console.error("Get company mail history error:", error);
    res.status(500).json({ message: "Failed to fetch company mails" });
  }
};

module.exports = exports;
