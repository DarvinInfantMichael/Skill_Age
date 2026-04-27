/**
 * patch-demo-flow.js
 * Seeds realistic applicants to campus drives + a pending campus drive request
 * Run: node src/scripts/patch-demo-flow.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");

const User = require("../models/User");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected\n");

  const students = await User.find({ role: "student", email: { $ne: "student1@abcu.edu" } }).limit(15);
  const joe       = await User.findOne({ email: "student1@abcu.edu" });
  const recGoogle = await User.findOne({ email: "david.chen@google.com" });
  const recAmazon = await User.findOne({ email: "campus@amazon.com" });
  const recInfosys= await User.findOne({ email: "talent@infosys.com" });
  const instId    = joe.institution;

  const googleCampus  = await PlacementDrive.findOne({ recruiter: recGoogle._id,  type: "Campus" });
  const amazonCampus  = await PlacementDrive.findOne({ recruiter: recAmazon._id,  type: "Campus" });
  const infosysCampus = await PlacementDrive.findOne({ recruiter: recInfosys._id, type: "Campus" });

  console.log("Campus drives found:", googleCampus?.companyName, amazonCampus?.companyName, infosysCampus?.companyName);

  const campusApps = [
    {
      drive: googleCampus,
      statuses: ["Shortlisted","Applied","Shortlisted","Rejected","Applied","Selected","Applied","Shortlisted","Rejected","Applied","Applied","Shortlisted","Applied","Rejected"],
    },
    {
      drive: amazonCampus,
      statuses: ["Selected","Shortlisted","Applied","Rejected","Applied","Shortlisted","Applied","Applied","Rejected","Shortlisted","Applied","Applied"],
    },
    {
      drive: infosysCampus,
      statuses: ["Selected","Selected","Shortlisted","Applied","Applied","Shortlisted","Selected","Applied","Applied","Shortlisted","Applied","Applied","Applied","Applied","Applied"],
    },
  ];

  let totalCreated = 0;
  for (const { drive, statuses } of campusApps) {
    if (!drive) continue;
    for (let i = 0; i < Math.min(students.length, statuses.length); i++) {
      const stu    = students[i];
      const status = statuses[i];
      const profile = await StudentProfile.findOne({ student: stu._id });

      const exists = await Application.findOne({ placementDrive: drive._id, student: stu._id });
      if (exists) continue;

      const isSelected   = status === "Selected";
      const isShortlisted = status === "Shortlisted";
      const rounds = isSelected
        ? (drive.selectionRounds || []).map(r => ({ roundName: r.name, status: "Cleared", score: rand(75, 97) }))
        : isShortlisted
          ? [{ roundName: drive.selectionRounds?.[0]?.name || "Round 1", status: "Cleared", score: rand(80, 95) }]
          : [];

      await Application.create({
        placementDrive: drive._id,
        student: stu._id,
        profileSnapshot: {
          personalInfo: { firstName: stu.firstName, lastName: stu.lastName, email: stu.email, phone: stu.phone },
          academic: { cgpa: profile?.overallCGPA || 7.5, attendance: rand(80, 95), backlogs: profile?.totalBacklogs || 0, semesters: [] },
          skills: (profile?.skills || []).slice(0, 5).map(s => ({ name: s.name, category: s.category, proficiency: s.proficiency })),
          projects: (profile?.projects || []).slice(0, 2).map(p => ({ title: p.title, techStack: p.techStack, role: p.role })),
          internships: [],
          certifications: [],
          placementReadiness: { overallScore: rand(40, 85), breakdown: {} },
        },
        coverLetter: `I am excited to apply for the ${drive.jobTitle} role at ${drive.companyName}.`,
        resumeUrl: `https://example.com/resumes/${stu._id}.pdf`,
        status,
        rounds,
        offerDetails: isSelected
          ? { offered: true, salary: rand(400000, 2000000), accepted: Math.random() > 0.3, joiningDate: new Date("2025-08-01") }
          : {},
        appliedAt: new Date(Date.now() - rand(5, 30) * 86400000),
      });
      totalCreated++;
    }

    // Refresh stats
    const apps = await Application.find({ placementDrive: drive._id }).select("status offerDetails").lean();
    await PlacementDrive.findByIdAndUpdate(drive._id, {
      "stats.totalApplications": apps.length,
      "stats.shortlisted": apps.filter(a => a.status === "Shortlisted" || a.status === "Selected").length,
      "stats.selected": apps.filter(a => a.offerDetails?.offered && a.offerDetails?.accepted).length,
    });
    console.log(`Updated ${drive.companyName} – total apps: ${apps.length}`);
  }
  console.log(`\nCreated ${totalCreated} new student applications to campus drives`);

  // ── Pending campus drive request from Google recruiter → PO to approve ──────
  const existingPending = await PlacementDrive.findOne({ recruiter: recGoogle._id, approvalStatus: "pending" });
  if (!existingPending) {
    await PlacementDrive.create({
      institution: instId,
      recruiter: recGoogle._id,
      type: "External",
      visibility: "campus",
      approvalStatus: "pending",
      category: "Campus Drive",
      companyName: "Google",
      companyWebsite: "https://careers.google.com",
      companySize: "10000+",
      industry: "Technology",
      jobTitle: "Software Engineer – Campus Hiring 2026",
      jobDescription: "Google is visiting ABCU campus for 2026 batch hiring. Direct campus recruitment for final year students. Work on Search, Maps, YouTube, or Cloud products.",
      jobType: "Full-time",
      eligibilityCriteria: {
        minCGPA: 8.0,
        maxBacklogs: 0,
        allowedBranches: ["Computer Science", "Information Technology"],
        skills: ["DSA", "System Design", "Problem Solving"],
      },
      salary: { min: 2500000, max: 4500000, currency: "INR" },
      locations: ["Bangalore", "Hyderabad"],
      workMode: "Hybrid",
      applicationDeadline: new Date(Date.now() + 45 * 86400000),
      driveDate: new Date(Date.now() + 60 * 86400000),
      selectionRounds: [
        { name: "Online Assessment", description: "DSA + Aptitude, 90 min", duration: "90 mins" },
        { name: "Technical Round 1", description: "Data Structures & Problem Solving", duration: "60 mins" },
        { name: "Technical Round 2", description: "System Design", duration: "60 mins" },
        { name: "HR Round", description: "Culture fit & offer", duration: "30 mins" },
      ],
      requiredDocuments: ["Resume", "Grade Sheet", "Aadhar Card"],
      benefits: ["Health Insurance", "RSUs", "Relocation Allowance", "Free Meals"],
      status: "Active",
      stats: { totalApplications: 0, shortlisted: 0, selected: 0 },
      contactPerson: { name: "David Chen", email: "david.chen@google.com" },
      createdBy: recGoogle._id,
    });
    console.log("\nCreated pending campus drive request (Google → PO approval)");
  } else {
    console.log("\nPending request already exists – skipping");
  }

  await mongoose.disconnect();
  console.log("\nDone.");
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
