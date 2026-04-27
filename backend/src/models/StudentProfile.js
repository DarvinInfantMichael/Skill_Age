const mongoose = require("mongoose");

// ── githubRepos – persisted synced repos ─────────────────────────────────────
const githubRepoSchema = new mongoose.Schema({
  repoId:      { type: Number },
  name:        { type: String },
  fullName:    { type: String },
  description: { type: String, default: "" },
  htmlUrl:     { type: String },
  stars:       { type: Number, default: 0 },
  forks:       { type: Number, default: 0 },
  language:    { type: String, default: "" },
  topics:      [String],
  updatedAt:   { type: Date },
  isFork:      { type: Boolean, default: false },
  isArchived:  { type: Boolean, default: false },
  homepage:    { type: String, default: "" },
}, { _id: false });

// Semester-wise academic records
const semesterSchema = new mongoose.Schema({
  semester: { type: Number, required: true, min: 1, max: 8 },
  subjects: [
    {
      name: { type: String, required: true },
      code: String,
      credits: Number,
      grade: { type: String, required: true }, // O, A+, A, B+, B, C, F etc
      marks: Number,
    },
  ],
  sgpa: Number,
  attendance: { type: Number, min: 0, max: 100 }, // percentage
  backlogs: { type: Number, default: 0 },
});

// Project schema
const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  techStack: [String],
  role: String,
  duration: String,
  githubLink: String,
  liveLink: String,
  achievements: String,
  startDate: Date,
  endDate: Date,
  isOngoing: { type: Boolean, default: false },
});

// Internship schema
const internshipSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  description: String,
  techStack: [String],
  duration: String,
  stipend: Number,
  location: String,
  mode: { type: String, enum: ["On-site", "Remote", "Hybrid"] },
  certificateLink: String,
  startDate: Date,
  endDate: Date,
  achievements: String,
});

// Extra-curricular activities
const activitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: {
    type: String,
    enum: [
      "Sports",
      "Cultural",
      "Technical",
      "Social Service",
      "Leadership",
      "Other",
    ],
  },
  role: String,
  description: String,
  achievement: String,
  date: Date,
  duration: String,
  certificateLink: String,
});

// Hackathon participation
const hackathonSchema = new mongoose.Schema({
  name: { type: String, required: true },
  organizer: String,
  description: String,
  techStack: [String],
  teamSize: Number,
  achievement: String, // Winner, Runner-up, Participant, etc
  prize: String,
  projectLink: String,
  certificateLink: String,
  date: Date,
});

// Paper publications
const publicationSchema = new mongoose.Schema({
  title: { type: String, required: true },
  authors: [String],
  journal: String,
  conference: String,
  publicationType: {
    type: String,
    enum: ["Journal", "Conference", "Workshop", "Other"],
  },
  doi: String,
  publicationLink: String,
  abstract: String,
  publishedDate: Date,
  status: { type: String, enum: ["Published", "Under Review", "Accepted"] },
});

// Certifications
const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuingOrganization: String,
  issuedDate: Date,
  expiryDate: Date,
  credentialId: String,
  credentialUrl: String,
  skills: [String],
});

// Job Application / Placement Details
const jobApplicationSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  jobTitle: { type: String, required: true },
  jobType: {
    type: String,
    enum: ["Full-time", "Internship", "Part-time", "Contract"],
    required: true,
  },
  appliedDate: { type: Date, default: Date.now },
  applicationStatus: {
    type: String,
    enum: [
      "Applied",
      "Under Review",
      "Shortlisted",
      "Interview Scheduled",
      "Technical Round",
      "HR Round",
      "Final Round",
      "Offer Received",
      "Offer Accepted",
      "Offer Rejected",
      "Rejected",
      "Withdrawn",
    ],
    default: "Applied",
  },
  salary: String,
  location: String,
  interviewRounds: [
    {
      roundName: String,
      roundDate: Date,
      status: {
        type: String,
        enum: ["Scheduled", "Completed", "Passed", "Failed"],
      },
      feedback: String,
    },
  ],
  offerDetails: {
    offered: { type: Boolean, default: false },
    offerDate: Date,
    ctc: String,
    joiningDate: Date,
    acceptanceStatus: {
      type: String,
      enum: ["Pending", "Accepted", "Declined"],
    },
  },
  notes: String,
});

// Current Employment / Placement Status
const placementStatusSchema = new mongoose.Schema({
  isPlaced: { type: Boolean, default: false },
  companyName: String,
  designation: String,
  ctc: String,
  joiningDate: Date,
  jobType: {
    type: String,
    enum: ["Full-time", "Internship", "Part-time", "Contract"],
  },
  location: String,
  employmentMode: { type: String, enum: ["On-site", "Remote", "Hybrid"] },
});

// Main Student Profile Schema
const studentProfileSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    isPublic: {
      type: Boolean,
      default: false,
    },

    // Basic Details
    profilePicture: String,
    bio: String,
    linkedinUrl: String,
    githubUrl: String,
    portfolioUrl: String,
    phoneNumber: String,
    alternateEmail: String,

    // Integration usernames
    githubUsername: { type: String, trim: true },
    leetcodeUsername: { type: String, trim: true },

    // Persisted GitHub repos (synced via integration)
    githubRepos: [githubRepoSchema],
    githubSyncedAt: { type: Date, default: null },
    githubProfile: {
      login:       { type: String },
      name:        { type: String },
      avatar:      { type: String },
      bio:         { type: String },
      publicRepos: { type: Number },
      followers:   { type: Number },
      following:   { type: Number },
      profileUrl:  { type: String },
    },

    // LeetCode sync timestamp
    leetcodeSyncedAt: { type: Date, default: null },

    // Online / coding-practice profile links  { leetcode: "https://...", github: "..." }
    onlineProfiles: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Course platform links
    coursePlatformLinks: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Coding practice stats (manual & auto-fetched)
    codingStats: {
      easy: { type: Number, default: 0 },
      medium: { type: Number, default: 0 },
      hard: { type: Number, default: 0 },
      totalSolved: { type: Number, default: 0 },
      streak: { type: Number, default: 0 },
      ranking: { type: Number, default: 0 },
      links: { type: mongoose.Schema.Types.Mixed, default: {} },
    },

    // Academic Performance
    semesters: [semesterSchema],
    overallCGPA: Number,
    totalBacklogs: { type: Number, default: 0 },

    // Technical Skills
    skills: [
      {
        name: { type: String, required: true },
        category: {
          type: String,
          enum: ["Programming", "Framework", "Database", "Tool", "Other"],
        },
        proficiency: { type: Number, min: 1, max: 5 }, // 1-5 scale
      },
    ],

    // Experience
    projects: [projectSchema],
    internships: [internshipSchema],

    // Extra-curricular & Achievements
    activities: [activitySchema],
    hackathons: [hackathonSchema],
    publications: [publicationSchema],
    certifications: [certificationSchema],

    // Placement & Job Applications
    placementOpted: {
      type: Boolean,
      default: false,
    },
    resume: {
      url: String,
      fileName: String,
      uploadedAt: Date,
    },
    jobApplications: [jobApplicationSchema],
    currentPlacement: placementStatusSchema,

    // Placement Readiness Metrics (auto-calculated)
    placementReadiness: {
      overallScore: { type: Number, min: 0, max: 100, default: 0 },
      academicScore: { type: Number, min: 0, max: 100, default: 0 },
      technicalScore: { type: Number, min: 0, max: 100, default: 0 },
      experienceScore: { type: Number, min: 0, max: 100, default: 0 },
      extracurricularScore: { type: Number, min: 0, max: 100, default: 0 },
      lastUpdated: Date,
      breakdown: {
        cgpa: Number,
        attendance: Number,
        projects: Number,
        internships: Number,
        hackathons: Number,
        certifications: Number,
        publications: Number,
        skills: Number,
        activities: Number,
      },
    },

    // Career Preferences
    careerPreferences: {
      targetRoles: [String],
      preferredLocations: [String],
      expectedSalary: String,
      willingToRelocate: Boolean,
      noticePeriod: String,
    },

    roadmapProgress: {
      selectedTrack: {
        type: String,
        enum: ["fullstack", "datascientist", "aiengineer", null],
        default: null,
      },
      completedTopics: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
      lastUpdatedAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  },
);

// Calculate placement readiness score before saving
studentProfileSchema.pre("save", function (next) {
  this.calculatePlacementReadiness();
  next();
});

// Method to calculate placement readiness
studentProfileSchema.methods.calculatePlacementReadiness = function () {
  const scores = {
    academic: 0,
    technical: 0,
    experience: 0,
    extracurricular: 0,
  };

  // 1. Academic Score (30% weight)
  let academicPoints = 0;
  if (this.overallCGPA >= 9.0) academicPoints += 30;
  else if (this.overallCGPA >= 8.5) academicPoints += 25;
  else if (this.overallCGPA >= 8.0) academicPoints += 20;
  else if (this.overallCGPA >= 7.5) academicPoints += 15;
  else if (this.overallCGPA >= 7.0) academicPoints += 10;
  else academicPoints += 5;

  // Average attendance
  const avgAttendance =
    this.semesters.length > 0
      ? this.semesters.reduce((sum, sem) => sum + (sem.attendance || 0), 0) /
        this.semesters.length
      : 0;
  if (avgAttendance >= 90) academicPoints += 10;
  else if (avgAttendance >= 85) academicPoints += 8;
  else if (avgAttendance >= 75) academicPoints += 5;

  // Backlogs penalty
  if (this.totalBacklogs === 0) academicPoints += 10;
  else if (this.totalBacklogs <= 2) academicPoints += 5;
  else academicPoints += 0;

  scores.academic = Math.min(academicPoints, 30);

  // 2. Technical Score (35% weight)
  let technicalPoints = 0;

  // Skills count and proficiency
  const skillCount = (this.skills || []).length;
  const avgSkillProficiency =
    skillCount > 0
      ? this.skills.reduce((sum, s) => sum + s.proficiency, 0) / skillCount
      : 0;

  if (skillCount >= 15) technicalPoints += 10;
  else if (skillCount >= 10) technicalPoints += 7;
  else if (skillCount >= 5) technicalPoints += 4;

  if (avgSkillProficiency >= 4) technicalPoints += 5;
  else if (avgSkillProficiency >= 3) technicalPoints += 3;

  // Projects
  const projectCount = (this.projects || []).length;
  if (projectCount >= 5) technicalPoints += 10;
  else if (projectCount >= 3) technicalPoints += 7;
  else if (projectCount >= 1) technicalPoints += 4;

  // Certifications
  const certCount = (this.certifications || []).length;
  if (certCount >= 5) technicalPoints += 10;
  else if (certCount >= 3) technicalPoints += 6;
  else if (certCount >= 1) technicalPoints += 3;

  scores.technical = Math.min(technicalPoints, 35);

  // 3. Experience Score (25% weight)
  let experiencePoints = 0;

  // Internships
  const internshipCount = (this.internships || []).length;
  if (internshipCount >= 3) experiencePoints += 15;
  else if (internshipCount >= 2) experiencePoints += 12;
  else if (internshipCount >= 1) experiencePoints += 8;

  // Hackathons
  const hackathonCount = (this.hackathons || []).length;
  const hackathonWins = this.hackathons.filter(
    (h) =>
      h.achievement &&
      (h.achievement.toLowerCase().includes("winner") ||
        h.achievement.toLowerCase().includes("prize")),
  ).length;

  if (hackathonWins >= 2) experiencePoints += 10;
  else if (hackathonWins >= 1) experiencePoints += 7;
  else if (hackathonCount >= 3) experiencePoints += 5;
  else if (hackathonCount >= 1) experiencePoints += 3;

  scores.experience = Math.min(experiencePoints, 25);

  // 4. Extra-curricular Score (10% weight)
  let extraPoints = 0;

  // Publications
  const pubCount = (this.publications || []).length;
  if (pubCount >= 3) extraPoints += 5;
  else if (pubCount >= 1) extraPoints += 3;

  // Activities
  const activityCount = (this.activities || []).length;
  if (activityCount >= 5) extraPoints += 5;
  else if (activityCount >= 3) extraPoints += 3;
  else if (activityCount >= 1) extraPoints += 2;

  scores.extracurricular = Math.min(extraPoints, 10);

  // Overall score
  const overallScore =
    scores.academic +
    scores.technical +
    scores.experience +
    scores.extracurricular;

  // Update placement readiness
  this.placementReadiness = {
    overallScore: Math.round(overallScore),
    academicScore: Math.round(scores.academic),
    technicalScore: Math.round(scores.technical),
    experienceScore: Math.round(scores.experience),
    extracurricularScore: Math.round(scores.extracurricular),
    lastUpdated: new Date(),
    breakdown: {
      cgpa: this.overallCGPA || 0,
      attendance: avgAttendance,
      projects: projectCount,
      internships: internshipCount,
      hackathons: hackathonCount,
      certifications: certCount,
      publications: pubCount,
      skills: skillCount,
      activities: activityCount,
    },
  };
};

module.exports = mongoose.model("StudentProfile", studentProfileSchema);
