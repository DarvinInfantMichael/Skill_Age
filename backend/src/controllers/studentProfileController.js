const StudentProfile = require("../models/StudentProfile");
const cloudinary = require("cloudinary").v2;
const axios = require("axios");

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const serializeCompletedTopics = (completedTopics) => {
  if (!completedTopics || typeof completedTopics !== "object") return {};
  // Strip Mongoose internal fields if present
  const plain = {};
  for (const [k, v] of Object.entries(completedTopics)) {
    if (k !== "$__" && k !== "_doc") plain[k] = v;
  }
  return plain;
};

/**
 * @desc    Get student profile
 * @route   GET /api/student-profile/me
 * @access  Private (Student)
 */
exports.getMyProfile = async (req, res) => {
  try {
    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      // Create empty profile if doesn't exist
      profile = await StudentProfile.create({
        student: req.user.id,
        semesters: [],
        skills: [],
        projects: [],
        internships: [],
        activities: [],
        hackathons: [],
        publications: [],
        certifications: [],
      });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

/**
 * @desc    Upload profile picture to Cloudinary
 * @route   POST /api/profile/upload-avatar
 * @access  Private (Student)
 */
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Upload buffer to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "skillsage/avatars",
          transformation: [
            { width: 400, height: 400, crop: "fill", gravity: "face" },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );
      stream.end(req.file.buffer);
    });

    // Save URL to profile
    let profile = await StudentProfile.findOne({ student: req.user.id });
    if (!profile) profile = new StudentProfile({ student: req.user.id });
    profile.profilePicture = result.secure_url;
    await profile.save();

    res.json({ success: true, url: result.secure_url });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({ message: "Failed to upload image" });
  }
};

/**
 * @desc    Upload resume to Cloudinary
 * @route   POST /api/profile/upload-resume
 * @access  Private (Student)
 */
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res
        .status(400)
        .json({ message: "Only PDF and DOC/DOCX resumes are allowed" });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "skillsage/resumes",
          resource_type: "raw",
          public_id: `resume_${req.user.id}_${Date.now()}`,
        },
        (error, uploadResult) => {
          if (error) reject(error);
          else resolve(uploadResult);
        },
      );
      stream.end(req.file.buffer);
    });

    let profile = await StudentProfile.findOne({ student: req.user.id });
    if (!profile) profile = new StudentProfile({ student: req.user.id });

    profile.resume = {
      url: result.secure_url,
      fileName: req.file.originalname,
      uploadedAt: new Date(),
    };
    await profile.save();

    res.json({ success: true, data: profile.resume });
  } catch (error) {
    console.error("Upload resume error:", error);
    res.status(500).json({ message: "Failed to upload resume" });
  }
};

/**
 * @desc    Update basic profile info
 * @route   PUT /api/student-profile/basic
 * @access  Private (Student)
 */
exports.updateBasicInfo = async (req, res) => {
  try {
    const {
      bio,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      phoneNumber,
      alternateEmail,
      profilePicture,
      isPublic,
    } = req.body;
    const {
      githubUsername,
      leetcodeUsername,
      codingStats,
      coursePlatformLinks,
    } = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    // Update fields
    if (bio !== undefined) profile.bio = bio;
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;
    if (phoneNumber !== undefined) profile.phoneNumber = phoneNumber;
    if (alternateEmail !== undefined) profile.alternateEmail = alternateEmail;
    if (profilePicture !== undefined) profile.profilePicture = profilePicture;
    if (isPublic !== undefined) profile.isPublic = isPublic;
    if (githubUsername !== undefined) profile.githubUsername = githubUsername;
    if (leetcodeUsername !== undefined)
      profile.leetcodeUsername = leetcodeUsername;
    if (codingStats !== undefined) {
      profile.codingStats = { ...(profile.codingStats || {}), ...codingStats };
      profile.markModified("codingStats");
      
      // Ingest into AI service as embeddings
      const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000";
      try {
        const textToEmbed = `Student Coding Practice Stats for user ${profile.leetcodeUsername || profile.githubUsername || 'student'}. 
LeetCode/Coding Platforms Total Solved: ${profile.codingStats.totalSolved || 0}. 
Breakdown: Easy (${profile.codingStats.easy || 0}), Medium (${profile.codingStats.medium || 0}), Hard (${profile.codingStats.hard || 0}). 
Streak: ${profile.codingStats.streak || 0}. Ranking: ${profile.codingStats.ranking || 'N/A'}.`;
        
        axios.post(`${aiServiceUrl}/ingest-document`, {
          text: textToEmbed,
          metadata: {
            source: "coding_stats",
            title: "Coding Practice Stats",
            tags: ["leetcode", "github", "coding", "stats"],
            student_id: profile.student.toString()
          },
          doc_id: `coding_stats_${profile.student.toString()}`
        }).catch(err => console.error("Failed to ingest coding stats to AI service:", err.message));
      } catch (err) {
        console.error("AI service ingestion error:", err.message);
      }
    }
    if (coursePlatformLinks !== undefined) {
      profile.coursePlatformLinks = {
        ...(profile.coursePlatformLinks || {}),
        ...coursePlatformLinks,
      };
      profile.markModified("coursePlatformLinks");
    }

    await profile.save();
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Update basic info error:", error);
    res.status(500).json({ message: "Failed to update profile" });
  }
};

/**
 * @desc    Add or update semester
 * @route   POST /api/student-profile/semester
 * @access  Private (Student)
 */
exports.addOrUpdateSemester = async (req, res) => {
  try {
    const { semester, subjects, sgpa, attendance, backlogs } = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    const existingSemIndex = profile.semesters.findIndex(
      (s) => s.semester === semester,
    );

    if (existingSemIndex !== -1) {
      // Update existing semester
      profile.semesters[existingSemIndex] = {
        semester,
        subjects,
        sgpa,
        attendance,
        backlogs: backlogs || 0,
      };
    } else {
      // Add new semester
      profile.semesters.push({
        semester,
        subjects,
        sgpa,
        attendance,
        backlogs: backlogs || 0,
      });
    }

    // Sort semesters
    profile.semesters.sort((a, b) => a.semester - b.semester);

    // Calculate CGPA
    if (profile.semesters.length > 0) {
      const totalSGPA = profile.semesters.reduce(
        (sum, sem) => sum + (sem.sgpa || 0),
        0,
      );
      profile.overallCGPA = totalSGPA / profile.semesters.length;
    }

    // Calculate total backlogs
    profile.totalBacklogs = profile.semesters.reduce(
      (sum, sem) => sum + (sem.backlogs || 0),
      0,
    );

    await profile.save();
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add semester error:", error);
    res.status(500).json({ message: "Failed to add semester data" });
  }
};

/**
 * @desc    Add skill
 * @route   POST /api/student-profile/skill
 * @access  Private (Student)
 */
exports.addSkill = async (req, res) => {
  try {
    const { name, category, proficiency } = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.skills.push({ name, category, proficiency });
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add skill error:", error);
    res.status(500).json({ message: "Failed to add skill" });
  }
};

/**
 * @desc    Delete skill
 * @route   DELETE /api/student-profile/skill/:id
 * @access  Private (Student)
 */
exports.deleteSkill = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.skills = profile.skills.filter(
      (s) => s._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete skill error:", error);
    res.status(500).json({ message: "Failed to delete skill" });
  }
};

/**
 * @desc    Add project
 * @route   POST /api/student-profile/project
 * @access  Private (Student)
 */
exports.addProject = async (req, res) => {
  try {
    const projectData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.projects.push(projectData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add project error:", error);
    res.status(500).json({ message: "Failed to add project" });
  }
};

/**
 * @desc    Delete project
 * @route   DELETE /api/student-profile/project/:id
 * @access  Private (Student)
 */
exports.deleteProject = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.projects = profile.projects.filter(
      (p) => p._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({ message: "Failed to delete project" });
  }
};

/**
 * @desc    Add internship
 * @route   POST /api/student-profile/internship
 * @access  Private (Student)
 */
exports.addInternship = async (req, res) => {
  try {
    const internshipData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.internships.push(internshipData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add internship error:", error);
    res.status(500).json({ message: "Failed to add internship" });
  }
};

/**
 * @desc    Delete internship
 * @route   DELETE /api/student-profile/internship/:id
 * @access  Private (Student)
 */
exports.deleteInternship = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.internships = profile.internships.filter(
      (i) => i._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete internship error:", error);
    res.status(500).json({ message: "Failed to delete internship" });
  }
};

/**
 * @desc    Add activity
 * @route   POST /api/student-profile/activity
 * @access  Private (Student)
 */
exports.addActivity = async (req, res) => {
  try {
    const activityData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.activities.push(activityData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add activity error:", error);
    res.status(500).json({ message: "Failed to add activity" });
  }
};

/**
 * @desc    Delete activity
 * @route   DELETE /api/student-profile/activity/:id
 * @access  Private (Student)
 */
exports.deleteActivity = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.activities = profile.activities.filter(
      (a) => a._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete activity error:", error);
    res.status(500).json({ message: "Failed to delete activity" });
  }
};

/**
 * @desc    Add hackathon
 * @route   POST /api/student-profile/hackathon
 * @access  Private (Student)
 */
exports.addHackathon = async (req, res) => {
  try {
    const hackathonData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.hackathons.push(hackathonData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add hackathon error:", error);
    res.status(500).json({ message: "Failed to add hackathon" });
  }
};

/**
 * @desc    Delete hackathon
 * @route   DELETE /api/student-profile/hackathon/:id
 * @access  Private (Student)
 */
exports.deleteHackathon = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.hackathons = profile.hackathons.filter(
      (h) => h._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete hackathon error:", error);
    res.status(500).json({ message: "Failed to delete hackathon" });
  }
};

/**
 * @desc    Add publication
 * @route   POST /api/student-profile/publication
 * @access  Private (Student)
 */
exports.addPublication = async (req, res) => {
  try {
    const publicationData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.publications.push(publicationData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add publication error:", error);
    res.status(500).json({ message: "Failed to add publication" });
  }
};

/**
 * @desc    Delete publication
 * @route   DELETE /api/student-profile/publication/:id
 * @access  Private (Student)
 */
exports.deletePublication = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.publications = profile.publications.filter(
      (p) => p._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete publication error:", error);
    res.status(500).json({ message: "Failed to delete publication" });
  }
};

/**
 * @desc    Add certification
 * @route   POST /api/student-profile/certification
 * @access  Private (Student)
 */
exports.addCertification = async (req, res) => {
  try {
    const certificationData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.certifications.push(certificationData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add certification error:", error);
    res.status(500).json({ message: "Failed to add certification" });
  }
};

/**
 * @desc    Delete certification
 * @route   DELETE /api/student-profile/certification/:id
 * @access  Private (Student)
 */
exports.deleteCertification = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.certifications = profile.certifications.filter(
      (c) => c._id.toString() !== req.params.id,
    );
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete certification error:", error);
    res.status(500).json({ message: "Failed to delete certification" });
  }
};

/**
 * @desc    Update career preferences
 * @route   PUT /api/student-profile/career-preferences
 * @access  Private (Student)
 */
exports.updateCareerPreferences = async (req, res) => {
  try {
    const { placementOpted, ...preferences } = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.careerPreferences = preferences;
    if (typeof placementOpted === "boolean") {
      profile.placementOpted = placementOpted;
    }
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Update career preferences error:", error);
    res.status(500).json({ message: "Failed to update career preferences" });
  }
};

/**
 * @desc    Get placement readiness score
 * @route   GET /api/student-profile/readiness-score
 * @access  Private (Student)
 */
exports.getReadinessScore = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json({ success: true, data: profile.placementReadiness });
  } catch (error) {
    console.error("Get readiness score error:", error);
    res.status(500).json({ message: "Failed to get readiness score" });
  }
};

exports.getRoadmapProgress = async (req, res) => {
  try {
    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = await StudentProfile.create({
        student: req.user.id,
        semesters: [],
        skills: [],
        projects: [],
        internships: [],
        activities: [],
        hackathons: [],
        publications: [],
        certifications: [],
      });
    }

    res.json({
      success: true,
      data: {
        selectedTrack: profile.roadmapProgress?.selectedTrack || null,
        completedTopics: serializeCompletedTopics(
          profile.roadmapProgress?.completedTopics,
        ),
        lastUpdatedAt: profile.roadmapProgress?.lastUpdatedAt || null,
      },
    });
  } catch (error) {
    console.error("Get roadmap progress error:", error);
    res.status(500).json({ message: "Failed to fetch roadmap progress" });
  }
};

exports.updateRoadmapProgress = async (req, res) => {
  try {
    const { selectedTrack, completedTopics } = req.body;

    if (selectedTrack !== undefined) {
      const allowedTracks = ["fullstack", "datascientist", "aiengineer", null];
      if (!allowedTracks.includes(selectedTrack)) {
        return res
          .status(400)
          .json({ message: "Invalid roadmap track selected" });
      }
    }

    if (
      completedTopics !== undefined &&
      (typeof completedTopics !== "object" ||
        Array.isArray(completedTopics) ||
        completedTopics === null)
    ) {
      return res
        .status(400)
        .json({ message: "completedTopics must be an object map" });
    }

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    if (!profile.roadmapProgress) {
      profile.roadmapProgress = {
        selectedTrack: null,
        completedTopics: {},
        lastUpdatedAt: null,
      };
    }

    if (selectedTrack !== undefined) {
      profile.roadmapProgress.selectedTrack = selectedTrack;
    }

    if (completedTopics !== undefined) {
      // For Mixed type, assign plain object directly and mark modified
      const normalized = {};
      Object.entries(completedTopics).forEach(([key, value]) => {
        normalized[key] = Boolean(value);
      });
      profile.roadmapProgress.completedTopics = normalized;
      profile.markModified("roadmapProgress.completedTopics");
    }

    profile.roadmapProgress.lastUpdatedAt = new Date();
    profile.markModified("roadmapProgress");

    await profile.save();

    res.json({
      success: true,
      data: {
        selectedTrack: profile.roadmapProgress.selectedTrack || null,
        completedTopics: serializeCompletedTopics(
          profile.roadmapProgress.completedTopics,
        ),
        lastUpdatedAt: profile.roadmapProgress.lastUpdatedAt,
      },
    });
  } catch (error) {
    console.error("Update roadmap progress error:", error);
    res.status(500).json({ message: "Failed to update roadmap progress" });
  }
};

/**
 * @desc    Add job application
 * @route   POST /api/profile/job-application
 * @access  Private (Student)
 */
exports.addJobApplication = async (req, res) => {
  try {
    const applicationData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.jobApplications.push(applicationData);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Add job application error:", error);
    res.status(500).json({ message: "Failed to add job application" });
  }
};

/**
 * @desc    Update job application
 * @route   PUT /api/profile/job-application/:id
 * @access  Private (Student)
 */
exports.updateJobApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    const application = profile.jobApplications.id(id);
    if (!application) {
      return res.status(404).json({ message: "Job application not found" });
    }

    Object.keys(updates).forEach((key) => {
      application[key] = updates[key];
    });

    await profile.save();
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Update job application error:", error);
    res.status(500).json({ message: "Failed to update job application" });
  }
};

/**
 * @desc    Delete job application
 * @route   DELETE /api/profile/job-application/:id
 * @access  Private (Student)
 */
exports.deleteJobApplication = async (req, res) => {
  try {
    const { id } = req.params;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    profile.jobApplications.pull(id);
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Delete job application error:", error);
    res.status(500).json({ message: "Failed to delete job application" });
  }
};

/**
 * @desc    Update current placement status
 * @route   PUT /api/profile/placement-status
 * @access  Private (Student)
 */
exports.updatePlacementStatus = async (req, res) => {
  try {
    const placementData = req.body;

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    profile.currentPlacement = placementData;
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Update placement status error:", error);
    res.status(500).json({ message: "Failed to update placement status" });
  }
};

/**
 * @desc    Add or update a single online / coding-practice profile link
 * @route   PUT /api/profile/online-profiles
 * @access  Private (Student)
 */
exports.updateOnlineProfiles = async (req, res) => {
  try {
    const { platform, url } = req.body;

    if (!platform || typeof platform !== "string") {
      return res.status(400).json({ message: "Platform key is required" });
    }

    let profile = await StudentProfile.findOne({ student: req.user.id });

    if (!profile) {
      profile = new StudentProfile({ student: req.user.id });
    }

    if (!profile.onlineProfiles || typeof profile.onlineProfiles !== "object") {
      profile.onlineProfiles = {};
    }

    if (url && url.trim()) {
      profile.onlineProfiles[platform] = url.trim();
    } else {
      delete profile.onlineProfiles[platform];
    }

    profile.markModified("onlineProfiles");
    await profile.save();

    res.json({ success: true, data: profile });
  } catch (error) {
    console.error("Update online profiles error:", error);
    res.status(500).json({ message: "Failed to update online profiles" });
  }
};
