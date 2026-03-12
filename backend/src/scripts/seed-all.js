/**
 * seed-all.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Master seed runner – clears ALL collections then runs every feature seed
 * in the correct dependency order, passing shared IDs between them.
 *
 * Usage:
 *   node scripts/seed-all.js          ← full wipe + re-seed
 *   node scripts/01-seed-base.js      ← run a single seed standalone
 *
 * Seed order (matches feature timeline):
 *   01  Base          – Institution, Departments, Super Admin
 *   02  Staff         – Inst Admin, Placement Officer, Faculty
 *   03  Recruiters    – 6 companies with profiles
 *   04  Students      – 20 students + StudentProfiles + AcademicRecords
 *   05  Skills/Proj   – Skills & Projects per student  [Week 8 – 23/02/26]
 *   06  Courses/Asgn  – Courses + Assignments + Submissions  [Week 8 – 25/02/26]
 *   07  Placements    – Drives + Applications + Legacy records  [Weeks 7 & 6]
 *   08  Reviews       – InterviewExperiences + CompanyReviews  [Week 7 – 17/02/26]
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB } = require("./shared");

// Models (for clearing)
const User = require("../models/User");
const Institution = require("../models/Institution");
const Department = require("../models/Department");
const Course = require("../models/Course");
const Assignment = require("../models/Assignment");
const AcademicRecord = require("../models/AcademicRecord");
const { Skill, Project } = require("../models/SkillProject");
const Placement = require("../models/Placement");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");
const RecruiterProfile = require("../models/RecruiterProfile");
const InterviewExperience = require("../models/InterviewExperience");
const CompanyReview = require("../models/CompanyReview");

// Seed modules
const { seedBase } = require("./01-seed-base");
const { seedStaff } = require("./02-seed-staff");
const { seedRecruiters } = require("./03-seed-recruiters");
const { seedStudents } = require("./04-seed-students");
const { seedSkillsProjects } = require("./05-seed-skills-projects");
const { seedCoursesAssignments } = require("./06-seed-courses-assignments");
const { seedPlacements } = require("./07-seed-placements");
const { seedReviews } = require("./08-seed-reviews");

const clearAll = async () => {
  console.log("🧹  Clearing ALL collections...");
  await Promise.all([
    User.deleteMany({}),
    Institution.deleteMany({}),
    Department.deleteMany({}),
    Course.deleteMany({}),
    Assignment.deleteMany({}),
    AcademicRecord.deleteMany({}),
    Skill.deleteMany({}),
    Project.deleteMany({}),
    Placement.deleteMany({}),
    PlacementDrive.deleteMany({}),
    Application.deleteMany({}),
    StudentProfile.deleteMany({}),
    RecruiterProfile.deleteMany({}),
    InterviewExperience.deleteMany({}),
    CompanyReview.deleteMany({}),
  ]);
  console.log("✅  Collections cleared.\n");
};

const run = async () => {
  const start = Date.now();
  await connectDB();
  await clearAll();

  // ── 01 Base ────────────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("01  Base – Institution · Departments · Super Admin");
  console.log("━".repeat(55));
  const { inst1 } = await seedBase();

  // ── 02 Staff ───────────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("02  Staff – Admin · Placement Officer · Faculty");
  console.log("━".repeat(55));
  const { placementOfficer, faculty1, faculty2, faculty3 } =
    await seedStaff(inst1);

  // ── 03 Recruiters ──────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("03  Recruiters – 6 companies with profiles");
  console.log("━".repeat(55));
  const { recruiters } = await seedRecruiters();

  // ── 04 Students ────────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("04  Students – 20 students · Profiles · Academic Records");
  console.log("━".repeat(55));
  const { students } = await seedStudents(inst1);

  // ── 05 Skills & Projects ───────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("05  Skills & Projects  [Week 8 – 23/02/26]");
  console.log("━".repeat(55));
  await seedSkillsProjects(students);

  // ── 06 Courses & Assignments ───────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("06  Courses & Assignments  [Week 8 – 25/02/26]");
  console.log("━".repeat(55));
  await seedCoursesAssignments({
    inst1Arg: inst1,
    faculty1Arg: faculty1,
    faculty2Arg: faculty2,
    faculty3Arg: faculty3,
    studentsArg: students,
  });

  // ── 07 Placements ──────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("07  Placement Drives + Applications  [Weeks 6 & 7]");
  console.log("━".repeat(55));
  const { drives } = await seedPlacements({
    inst1Arg: inst1,
    studentsArg: students,
    recruitersArg: recruiters,
    placementOfficerArg: placementOfficer,
  });

  // ── 08 Reviews ─────────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log(
    "08  Interview Experiences + Company Reviews  [Week 7 – 17/02/26]",
  );
  console.log("━".repeat(55));
  await seedReviews({
    studentsArg: students,
    drivesArg: Object.values(drives),
  });

  // ── Summary ────────────────────────────────────────────────────────────────
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log("\n" + "═".repeat(55));
  console.log("🎉  ALL SEEDS COMPLETE  (" + elapsed + "s)");
  console.log("═".repeat(55));

  console.log(`
📊  What was seeded
  👤  Users            1 superadmin · 1 inst-admin · 1 placement-officer
                       3 faculty · 6 recruiters · 20 students
  🧾  Profiles         Public student profiles with resumes, roadmap progress,
                       certifications, internships, hackathons, and activities
  🏢  Drives           6 placement drives  (Google, Microsoft, Amazon,
                       Infosys, TCS, Flipkart)
  📋  Applications     70+ with round history, readiness snapshots,
                       and synced job-application state in student profiles
  🎯  Skills           8-15 standalone skills + synced profile skills
  🛠️   Projects         2-3 standalone projects + synced profile projects
  📚  Courses          8 (5 CS + 3 ECE) · 24 assignments + submissions
  💬  Experiences      6 detailed interview experiences
  ⭐  Reviews          6 Glassdoor-style company reviews
  📌  Legacy drives    3 (Wipro, Cognizant, Hexaware)

🔑  Login Credentials
  SUPERADMIN           admin@skillsage.com       ·  admin123
  INSTITUTION ADMIN    admin@abcu.edu            ·  admin123
  PLACEMENT OFFICER    placement@abcu.edu        ·  admin123
  FACULTY 1            sarah.connor@abcu.edu     ·  faculty123
  FACULTY 2            ramesh.babu@abcu.edu      ·  faculty123
  FACULTY 3            lakshmi.priya@abcu.edu    ·  faculty123
  RECRUITER (Google)   david.chen@google.com     ·  recruiter123
  STUDENT 1            student1@abcu.edu         ·  student123
  STUDENT 2-20         student[N]@abcu.edu       ·  student123
${"═".repeat(55)}
`);

  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
