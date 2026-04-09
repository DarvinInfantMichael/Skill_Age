/**
 * 07-seed-placements.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  6 PlacementDrives (Google, Microsoft, Amazon, Infosys, TCS, Flipkart)
 *         + 70+ Applications with full round history + Legacy Placement records
 *
 * Covers Weeks:
 *   16/02/26 – Placement drive listing, filtering, student application flow
 *   17/02/26 – Drive details, company reviews scaffolding
 *   18/02/26 – Recruiter portal / applicant management
 *   11/02/26 – Placement module
 *
 * Requires: institution + students + recruiters in DB
 * Run standalone:  node scripts/07-seed-placements.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB, rand, daysFromNow } = require("./shared");

const User = require("../models/User");
const Institution = require("../models/Institution");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const Placement = require("../models/Placement");
const StudentProfile = require("../models/StudentProfile");

// ── Drive definitions ─────────────────────────────────────────────────────────
const DRIVE_DEFS = [
  {
    key: "google",
    company: "Google",
    title: "Software Engineer – University Grad",
    desc: "Join Google's SWE university hiring program. Work on products used by billions worldwide.",
    type: "Full-time",
    cgpa: 8.5,
    maxBacklogs: 0,
    salary: { min: 2500000, max: 4500000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Hyderabad"],
    mode: "Hybrid",
    status: "Active",
    deadline: daysFromNow(90),
    drive: daysFromNow(100),
    rounds: [
      {
        name: "Online Assessment",
        description: "DSA + Aptitude, 90 min",
        duration: "90 mins",
      },
      {
        name: "Technical Round 1",
        description: "Data Structures & Problem Solving",
        duration: "60 mins",
      },
      {
        name: "Technical Round 2",
        description: "System Design (HLD + LLD)",
        duration: "60 mins",
      },
      {
        name: "HR Round",
        description: "Culture fit & offer discussion",
        duration: "30 mins",
      },
    ],
    skills: ["DSA", "System Design", "Problem Solving"],
    benefits: [
      "Health Insurance",
      "RSUs",
      "Relocation Allowance",
      "Free Meals",
      "Learning Budget",
    ],
    totalApps: 14,
    shortlisted: 6,
    selected: 2,
  },
  {
    key: "microsoft",
    company: "Microsoft",
    title: "SDE Intern – 6 Months",
    desc: "Internship at Microsoft India across Azure, Office 365, and Xbox divisions.",
    type: "Internship",
    cgpa: 7.5,
    maxBacklogs: 0,
    salary: null,
    stipend: 60000,
    locations: ["Hyderabad", "Noida"],
    mode: "Hybrid",
    status: "Completed",
    deadline: daysFromNow(-25),
    drive: daysFromNow(-15),
    rounds: [
      {
        name: "Coding Test",
        description: "HackerRank – 3 coding problems",
        duration: "90 mins",
      },
      {
        name: "Technical Interview",
        description: "DSA + CS Fundamentals",
        duration: "60 mins",
      },
      {
        name: "Behavioural Interview",
        description: "STAR-based questions",
        duration: "45 mins",
      },
    ],
    skills: ["C++", "Java", "DSA", "OOP"],
    benefits: [
      "Internship Certificate",
      "PPO Eligible",
      "Free Housing Allowance",
    ],
    totalApps: 12,
    shortlisted: 5,
    selected: 3,
  },
  {
    key: "amazon",
    company: "Amazon",
    title: "SDE I – AWS Core Team",
    desc: "Build next-generation cloud infrastructure at AWS. Own services end-to-end.",
    type: "Full-time",
    cgpa: 8.0,
    maxBacklogs: 0,
    salary: { min: 1800000, max: 3000000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Chennai"],
    mode: "On-site",
    status: "Active",
    deadline: daysFromNow(75),
    drive: daysFromNow(85),
    rounds: [
      {
        name: "Online Assessment",
        description: "Two coding + Work Style Assessment",
        duration: "105 mins",
      },
      {
        name: "Tech Screening",
        description: "DSA + Leadership Principles",
        duration: "60 mins",
      },
      {
        name: "On-Site Loop",
        description: "4 rounds: Coding + Design + LP",
        duration: "4 hours",
      },
    ],
    skills: ["Java", "Python", "System Design", "Leadership Principles"],
    benefits: ["Sign-on Bonus", "401k Match", "RSUs", "Health Insurance"],
    totalApps: 10,
    shortlisted: 4,
    selected: 2,
  },
  {
    key: "infosys",
    company: "Infosys",
    title: "Systems Engineer",
    desc: "Work with global enterprise clients across verticals on cutting-edge tech.",
    type: "Full-time",
    cgpa: 6.5,
    maxBacklogs: 1,
    salary: { min: 450000, max: 700000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Pune", "Chennai", "Hyderabad"],
    mode: "On-site",
    status: "Active",
    deadline: daysFromNow(105),
    drive: daysFromNow(115),
    rounds: [
      {
        name: "InfyTQ Assessment",
        description: "Aptitude + Verbal + Coding",
        duration: "3 hours",
      },
      {
        name: "Technical Interview",
        description: "Core CS + Problem Solving",
        duration: "45 mins",
      },
      {
        name: "HR Interview",
        description: "Communication & background",
        duration: "30 mins",
      },
    ],
    skills: ["Java", "SQL", "Problem Solving"],
    benefits: [
      "Health Insurance",
      "Transport",
      "Performance Bonus",
      "Global Exposure",
    ],
    totalApps: 18,
    shortlisted: 12,
    selected: 8,
  },
  {
    key: "tcs",
    company: "TCS",
    title: "Ninja – Fresher Engineer",
    desc: "TCS Ninja program for top engineering graduates. 6-month training at Mysore campus.",
    type: "Full-time",
    cgpa: 6.0,
    maxBacklogs: 1,
    salary: { min: 380000, max: 420000, currency: "INR" },
    stipend: null,
    locations: ["Pan India"],
    mode: "Hybrid",
    status: "Completed",
    deadline: daysFromNow(-40),
    drive: daysFromNow(-30),
    rounds: [
      {
        name: "TCS NQT",
        description: "National Qualifier Test – Aptitude + Coding",
        duration: "180 mins",
      },
      {
        name: "Technical + HR",
        description: "Combined final interview",
        duration: "45 mins",
      },
    ],
    skills: ["Aptitude", "Communication", "Any Programming Language"],
    benefits: ["Medical Insurance", "PF", "iEvolve Learning Platform"],
    totalApps: 20,
    shortlisted: 15,
    selected: 10,
  },
  {
    key: "flipkart",
    company: "Flipkart",
    title: "Product Engineer – Growth Team",
    desc: "Build Flipkart's next-gen commerce features handling millions of transactions daily.",
    type: "Full-time",
    cgpa: 8.0,
    maxBacklogs: 0,
    salary: { min: 1500000, max: 2200000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore"],
    mode: "On-site",
    status: "Active",
    deadline: daysFromNow(60),
    drive: daysFromNow(70),
    rounds: [
      {
        name: "Coding Round",
        description: "2 Medium + 1 Hard",
        duration: "90 mins",
      },
      {
        name: "Technical Interview 1",
        description: "DSA + Backend design",
        duration: "60 mins",
      },
      {
        name: "Technical Interview 2",
        description: "System Design + HLD",
        duration: "60 mins",
      },
      { name: "HR Round", description: "Culture & offer", duration: "30 mins" },
    ],
    skills: ["Java", "Go", "Distributed Systems", "DSA"],
    benefits: ["ESOP", "Health + Dental", "Relocation", "Internet Allowance"],
    totalApps: 9,
    shortlisted: 4,
    selected: 2,
  },
];

// ── Application factory ───────────────────────────────────────────────────────
const buildProfileSnapshot = (student, profile) => ({
  personalInfo: {
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    phone: profile?.phoneNumber || student.phone,
    linkedinUrl: profile?.linkedinUrl,
    githubUrl: profile?.githubUrl,
    portfolioUrl: profile?.portfolioUrl,
  },
  academic: {
    cgpa: profile?.overallCGPA || 0,
    attendance:
      profile?.semesters?.length > 0
        ? Math.round(
            profile.semesters.reduce(
              (sum, sem) => sum + (sem.attendance || 0),
              0,
            ) / profile.semesters.length,
          )
        : 0,
    backlogs: profile?.totalBacklogs || 0,
    semesters: (profile?.semesters || []).map((sem) => ({
      semester: sem.semester,
      sgpa: sem.sgpa,
      attendance: sem.attendance,
      backlogs: sem.backlogs,
    })),
  },
  skills: (profile?.skills || []).map((skill) => ({
    name: skill.name,
    category: skill.category,
    proficiency: skill.proficiency,
  })),
  projects: (profile?.projects || []).map((project) => ({
    title: project.title,
    techStack: project.techStack,
    role: project.role,
  })),
  internships: (profile?.internships || []).map((internship) => ({
    company: internship.company,
    role: internship.role,
    duration: internship.duration,
  })),
  certifications: (profile?.certifications || []).map((certification) => ({
    name: certification.name,
    issuingOrganization: certification.issuingOrganization,
  })),
  placementReadiness: {
    overallScore: profile?.placementReadiness?.overallScore || 0,
    breakdown: profile?.placementReadiness?.breakdown || {},
  },
});

const syncStudentPlacementState = async (
  student,
  drive,
  status,
  rounds = [],
  offerDetails = {},
) => {
  const profile = await StudentProfile.findOne({ student: student._id });
  if (!profile) return null;

  profile.placementOpted = true;
  profile.jobApplications = profile.jobApplications || [];

  const existingIndex = profile.jobApplications.findIndex(
    (application) =>
      application.companyName === drive.companyName &&
      application.jobTitle === drive.jobTitle,
  );

  const jobApplication = {
    companyName: drive.companyName,
    jobTitle: drive.jobTitle,
    jobType: drive.jobType,
    appliedDate: new Date(),
    applicationStatus:
      status === "Selected"
        ? "Offer Received"
        : status === "Shortlisted"
          ? "Shortlisted"
          : status === "Under Review"
            ? "Under Review"
            : status === "Rejected"
              ? "Rejected"
              : "Applied",
    salary: offerDetails?.salary
      ? `${drive.salary?.currency || "INR"} ${offerDetails.salary}`
      : undefined,
    location: drive.locations?.join(", "),
    interviewRounds: rounds.map((round) => ({
      roundName: round.roundName,
      roundDate: round.scheduledDate,
      status:
        round.status === "Cleared"
          ? "Passed"
          : round.status === "Rejected"
            ? "Failed"
            : round.status === "Scheduled"
              ? "Scheduled"
              : "Completed",
      feedback: round.feedback,
    })),
    offerDetails: {
      offered: !!offerDetails?.offered,
      offerDate: offerDetails?.offered ? new Date() : undefined,
      ctc: offerDetails?.salary ? `${offerDetails.salary}` : undefined,
      joiningDate: offerDetails?.joiningDate,
      acceptanceStatus: offerDetails?.accepted ? "Accepted" : "Pending",
    },
    notes: `Seeded from placement drive ${drive.companyName} – ${drive.jobTitle}`,
  };

  if (existingIndex >= 0) {
    profile.jobApplications[existingIndex] = jobApplication;
  } else {
    profile.jobApplications.push(jobApplication);
  }

  if (offerDetails?.offered && offerDetails?.accepted) {
    profile.currentPlacement = {
      isPlaced: true,
      companyName: drive.companyName,
      designation: drive.jobTitle,
      ctc: offerDetails.salary ? `${offerDetails.salary}` : undefined,
      joiningDate: offerDetails.joiningDate,
      jobType: drive.jobType,
      location: drive.locations?.[0],
      employmentMode: drive.workMode,
    };
  }

  await profile.save();
  return profile;
};

const mkApp = async (
  drive,
  student,
  status,
  rounds = [],
  offerDetails = {},
  acceptedStudentIds = new Set(),
) => {
  try {
    const normalizedOfferDetails = { ...offerDetails };

    if (
      normalizedOfferDetails.offered &&
      normalizedOfferDetails.accepted &&
      acceptedStudentIds.has(student._id.toString())
    ) {
      normalizedOfferDetails.accepted = false;
    }

    const profile = await syncStudentPlacementState(
      student,
      drive,
      status,
      rounds,
      normalizedOfferDetails,
    );

    await Application.create({
      placementDrive: drive._id,
      student: student._id,
      profileSnapshot: buildProfileSnapshot(student, profile),
      coverLetter: `I am excited to apply for the ${drive.jobTitle} role at ${drive.companyName}. My strong academic record and project experience make me a great fit.`,
      resumeUrl: profile?.resume?.url,
      status,
      rounds,
      offerDetails: normalizedOfferDetails,
      appliedAt: new Date(Date.now() - rand(5, 25) * 86_400_000),
    });

    if (normalizedOfferDetails.offered && normalizedOfferDetails.accepted) {
      acceptedStudentIds.add(student._id.toString());
    }
  } catch {
    /* ignore duplicate index violation */
  }
};

const seedPlacements = async ({
  inst1Arg,
  studentsArg,
  recruitersArg,
  placementOfficerArg,
} = {}) => {
  const inst1 = inst1Arg || (await Institution.findOne({ code: "ABCU" }));
  const students = studentsArg || (await User.find({ role: "student" }));
  const recruiterUsers =
    recruitersArg || (await User.find({ role: "recruiter" }));
  const placementOfficer =
    placementOfficerArg ||
    (await User.findOne({ email: "placement@abcu.edu" }));

  if (!inst1 || !students.length || !recruiterUsers.length) {
    throw new Error("Missing prerequisites – run earlier seeds first.");
  }

  // Clean up existing placement data before re-seeding
  console.log("\n🧹  Clearing existing placement drives and applications...");
  const existingDrives = await PlacementDrive.find({
    institution: inst1._id,
  }).select("_id");
  const existingDriveIds = existingDrives.map((d) => d._id);
  await Application.deleteMany({ placementDrive: { $in: existingDriveIds } });
  await PlacementDrive.deleteMany({ institution: inst1._id });

  await StudentProfile.updateMany(
    { student: { $in: students.map((student) => student._id) } },
    {
      $set: { placementOpted: true, jobApplications: [] },
      $unset: { currentPlacement: 1 },
    },
  );

  console.log("\n🚀  Creating placement drives...");

  const driveDocs = {};
  for (let idx = 0; idx < DRIVE_DEFS.length; idx++) {
    const dd = DRIVE_DEFS[idx];
    const rec = recruiterUsers[idx] || recruiterUsers[0];

    const drive = await PlacementDrive.create({
      institution: inst1._id,
      recruiter: rec._id,
      type: "Campus",
      companyName: dd.company,
      companyWebsite: `https://${dd.company.toLowerCase().replace(/\s/g, "")}.com`,
      companySize: "10000+",
      industry: "Technology",
      jobTitle: dd.title,
      jobDescription: dd.desc,
      jobType: dd.type,
      eligibilityCriteria: {
        minCGPA: dd.cgpa,
        maxBacklogs: dd.maxBacklogs,
        allowedBranches: ["Computer Science", "Electronics & Communication"],
        skills: dd.skills,
      },
      salary: dd.salary || undefined,
      stipend: dd.stipend || undefined,
      locations: dd.locations,
      workMode: dd.mode,
      applicationDeadline: dd.deadline,
      driveDate: dd.drive,
      selectionRounds: dd.rounds,
      requiredDocuments: ["Resume", "Consolidated Grade Sheet", "Aadhar Card"],
      benefits: dd.benefits,
      status: dd.status,
      stats: {
        totalApplications: dd.totalApps,
        shortlisted: dd.shortlisted,
        selected: dd.selected,
      },
      contactPerson: {
        name: `${rec.firstName} ${rec.lastName}`,
        email: rec.email,
      },
      createdBy: placementOfficer?._id,
    });

    driveDocs[dd.key] = drive;
    console.log(`   ✔  ${dd.company} – ${dd.title} [${dd.status}]`);
  }

  // ── Applications ────────────────────────────────────────────────────────────
  console.log("\n📋  Creating applications with round history...");

  const { google, microsoft, amazon, infosys, tcs, flipkart } = driveDocs;
  const S = students; // shorthand
  const acceptedStudentIds = new Set();

  // Google – 14 apps, 6 shortlisted, 2 selected
  const googleApps = [
    [
      S[0],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 92 }],
    ],
    [S[1], "Applied", []],
    [
      S[3],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 88 }],
    ],
    [
      S[6],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 95 }],
    ],
    [S[9], "Applied", []],
    [
      S[10],
      "Selected",
      [
        { roundName: "Online Assessment", status: "Cleared", score: 91 },
        { roundName: "Technical Round 1", status: "Cleared", score: 88 },
        { roundName: "Technical Round 2", status: "Cleared", score: 85 },
        { roundName: "HR Round", status: "Cleared", score: 92 },
      ],
    ],
    [S[13], "Under Review", []],
    [
      S[16],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 86 }],
    ],
    [
      S[17],
      "Selected",
      [
        { roundName: "Online Assessment", status: "Cleared", score: 97 },
        { roundName: "Technical Round 1", status: "Cleared", score: 94 },
        { roundName: "Technical Round 2", status: "Cleared", score: 90 },
        { roundName: "HR Round", status: "Cleared", score: 96 },
      ],
    ],
    [
      S[4],
      "Rejected",
      [{ roundName: "Online Assessment", status: "Rejected", score: 45 }],
    ],
    [S[7], "Applied", []],
    [
      S[11],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 82 }],
    ],
    [S[14], "Applied", []],
    [
      S[18],
      "Rejected",
      [{ roundName: "Online Assessment", status: "Rejected", score: 38 }],
    ],
  ];
  for (const [stu, st, rounds] of googleApps) {
    await mkApp(
      google,
      stu,
      st,
      rounds,
      st === "Selected"
        ? {
            offered: true,
            salary: rand(2800000, 3500000),
            accepted: true,
            joiningDate: new Date("2025-07-01"),
          }
        : {},
      acceptedStudentIds,
    );
  }

  // Microsoft – 12 apps, 5 shortlisted, 3 selected (completed drive)
  const msftStatuses = [
    "Selected",
    "Selected",
    "Selected",
    "Rejected",
    "Shortlisted",
    "Shortlisted",
    "Rejected",
    "Applied",
    "Applied",
    "Rejected",
    "Applied",
    "Under Review",
  ];
  for (let i = 0; i < Math.min(12, S.length); i++) {
    const st = msftStatuses[i];
    await mkApp(
      microsoft,
      S[i],
      st,
      st === "Selected"
        ? [
            {
              roundName: "Coding Test",
              status: "Cleared",
              score: rand(80, 99),
            },
            {
              roundName: "Technical Interview",
              status: "Cleared",
              score: rand(75, 95),
            },
            {
              roundName: "Behavioural Interview",
              status: "Cleared",
              score: rand(80, 98),
            },
          ]
        : st === "Rejected"
          ? [
              {
                roundName: "Coding Test",
                status: "Rejected",
                score: rand(30, 55),
              },
            ]
          : [],
      st === "Selected"
        ? {
            offered: true,
            salary: 60000,
            accepted: true,
            joiningDate: new Date("2025-05-01"),
          }
        : {},
      acceptedStudentIds,
    );
  }

  // Amazon – 10 apps, 4 shortlisted, 2 selected
  const amznPool = [
    S[0],
    S[3],
    S[6],
    S[9],
    S[10],
    S[13],
    S[16],
    S[17],
    S[4],
    S[7],
  ];
  for (let i = 0; i < amznPool.length; i++) {
    const st =
      i < 2
        ? "Selected"
        : i < 4
          ? "Shortlisted"
          : i < 6
            ? "Rejected"
            : "Applied";
    await mkApp(
      amazon,
      amznPool[i],
      st,
      st === "Selected"
        ? [
            {
              roundName: "Online Assessment",
              status: "Cleared",
              score: rand(85, 98),
            },
            {
              roundName: "Tech Screening",
              status: "Cleared",
              score: rand(80, 95),
            },
            {
              roundName: "On-Site Loop",
              status: "Cleared",
              score: rand(82, 96),
            },
          ]
        : [],
      st === "Selected"
        ? {
            offered: true,
            salary: rand(1900000, 2200000),
            accepted: true,
            joiningDate: new Date("2025-08-01"),
          }
        : {},
      acceptedStudentIds,
    );
  }

  // Infosys – 18 apps, 12 shortlisted, 8 selected
  for (let i = 0; i < Math.min(18, S.length); i++) {
    const st = i < 8 ? "Selected" : i < 12 ? "Shortlisted" : "Applied";
    await mkApp(
      infosys,
      S[i],
      st,
      st === "Selected"
        ? [
            {
              roundName: "InfyTQ Assessment",
              status: "Cleared",
              score: rand(65, 89),
            },
            {
              roundName: "Technical Interview",
              status: "Cleared",
              score: rand(70, 90),
            },
            {
              roundName: "HR Interview",
              status: "Cleared",
              score: rand(75, 95),
            },
          ]
        : [],
      st === "Selected"
        ? {
            offered: true,
            salary: rand(500000, 700000),
            accepted: i < 6,
            joiningDate: new Date("2025-06-01"),
          }
        : {},
      acceptedStudentIds,
    );
  }

  // TCS – 20 apps, 15 shortlisted, 10 selected (completed drive)
  for (let i = 0; i < Math.min(20, S.length); i++) {
    const st = i < 10 ? "Selected" : i < 15 ? "Shortlisted" : "Rejected";
    await mkApp(
      tcs,
      S[i],
      st,
      st === "Selected"
        ? [
            { roundName: "TCS NQT", status: "Cleared", score: rand(60, 90) },
            {
              roundName: "Technical + HR",
              status: "Cleared",
              score: rand(65, 88),
            },
          ]
        : [],
      st === "Selected"
        ? {
            offered: true,
            salary: 400000,
            accepted: i < 7,
            joiningDate: new Date("2025-04-01"),
          }
        : {},
      acceptedStudentIds,
    );
  }

  // Flipkart – 9 apps, 4 shortlisted, 2 selected
  const fkPool = [S[0], S[3], S[6], S[9], S[10], S[13], S[16], S[17], S[1]];
  for (let i = 0; i < fkPool.length; i++) {
    const st = i < 2 ? "Selected" : i < 4 ? "Shortlisted" : "Rejected";
    await mkApp(
      flipkart,
      fkPool[i],
      st,
      st === "Selected"
        ? [
            {
              roundName: "Coding Round",
              status: "Cleared",
              score: rand(82, 98),
            },
            {
              roundName: "Technical Interview 1",
              status: "Cleared",
              score: rand(80, 95),
            },
            {
              roundName: "Technical Interview 2",
              status: "Cleared",
              score: rand(78, 93),
            },
            { roundName: "HR Round", status: "Cleared", score: rand(85, 97) },
          ]
        : [],
      st === "Selected"
        ? {
            offered: true,
            salary: rand(1600000, 2000000),
            accepted: true,
            joiningDate: new Date("2025-07-15"),
          }
        : {},
      acceptedStudentIds,
    );
  }

  for (const drive of Object.values(driveDocs)) {
    const applications = await Application.find({ placementDrive: drive._id })
      .select("status offerDetails")
      .lean();

    const totalApplications = applications.length;
    const shortlisted = applications.filter(
      (application) =>
        application.status === "Shortlisted" ||
        application.status === "Selected",
    ).length;
    const selected = applications.filter(
      (application) =>
        application.offerDetails?.offered === true &&
        application.offerDetails?.accepted === true,
    ).length;

    drive.stats = {
      ...drive.stats,
      totalApplications,
      shortlisted,
      selected,
    };
    await drive.save();
  }

  // ── Legacy Placement Records ────────────────────────────────────────────────
  console.log("\n📌  Creating legacy placement records...");
  await Placement.create({
    institution: inst1._id,
    company: "Wipro",
    role: "Project Engineer",
    location: "Bangalore",
    salary: "6 LPA",
    type: "full-time",
    status: "open",
    applicationDeadline: daysFromNow(20),
    driveDate: daysFromNow(30),
    description: "Wipro Elite NLTH Program for top engineering graduates.",
    requirements: ["Java", "SQL", "Communication Skills"],
  });
  await Placement.create({
    institution: inst1._id,
    company: "Cognizant",
    role: "Programmer Analyst",
    location: "Chennai",
    salary: "5 LPA",
    type: "full-time",
    status: "upcoming",
    applicationDeadline: daysFromNow(45),
    driveDate: daysFromNow(55),
    description: "Cognizant GenC track for B.Tech 2025 graduates.",
    requirements: ["C", "Java", "DBMS"],
  });
  await Placement.create({
    institution: inst1._id,
    company: "Hexaware",
    role: "Software Engineer",
    location: "Chennai / Pune",
    salary: "4.5 LPA",
    type: "full-time",
    status: "open",
    applicationDeadline: daysFromNow(10),
    driveDate: daysFromNow(18),
    description: "Hexaware campus drive – 2025 batch.",
    requirements: ["OOP", "SQL", "Problem Solving"],
  });

  console.log("✅  Placements seed done.\n");
  return { drives: driveDocs };
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await PlacementDrive.deleteMany({});
    await Application.deleteMany({});
    await Placement.deleteMany({});
    await seedPlacements();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedPlacements };
