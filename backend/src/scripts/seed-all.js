/**
 * seed-all.js  –  v2 (April 2026)
 * ──────────────────────────────────────────────────────────────────────────────
 * Full wipe + re-seed with:
 *   • 2 institutions  (ABCU + NITU)
 *   • Staff for each  (admin, placement officer, 3 faculty)
 *   • 5 recruiters    (Google, Amazon, Infosys, Zoho, HCL)
 *   • 120 students    (60 ABCU + 60 NITU)
 *   • 3 individual subscribers (no institution)
 *   • 5 placement drives (3 ABCU, 2 NITU) – all Active, future deadlines
 *   • Applications with round history
 *   • Skills/Projects, Courses/Assignments, Reviews
 *
 * Usage:  node scripts/seed-all.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const {
  connectDB,
  disconnectDB,
  rand,
  pick,
  daysFromNow,
} = require("./shared");

// ── Models ────────────────────────────────────────────────────────────────────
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

// ── Re-used seed modules ──────────────────────────────────────────────────────
const { seedSkillsProjects } = require("./05-seed-skills-projects");
const { seedCoursesAssignments } = require("./06-seed-courses-assignments");
const { seedReviews } = require("./08-seed-reviews");
const { seedMoreDrives } = require("./09-seed-more-drives");

// ── Helpers ───────────────────────────────────────────────────────────────────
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

// ── Joe Anidas SGPA plan (demo student, student1@abcu.edu) ───────────────────
// SGPAs: 8.0, 8.2, 8.4, 8.5, 8.6, 8.8, 9.0  → cumulative avg = 8.50
const JOE_SGPAS = [8.0, 8.2, 8.4, 8.5, 8.6, 8.8, 9.0];
const joeCumulativeCGPA = (semIndex) =>
  parseFloat(
    JOE_SGPAS.slice(0, semIndex + 1).reduce((a, b) => a + b, 0) /
      (semIndex + 1),
  ).toFixed(2) * 1;

const JOE_PROJECTS_SEED = [
  {
    title: "AcademIQ – Student Information System",
    description:
      "Full-stack MERN website with role-based access for admin, faculty, and students to manage reports, courses, and student/faculty information. Integrated authentication, REST APIs, and MongoDB for real-time data management.",
    techStack: ["MongoDB", "Express.js", "React.js", "Node.js", "JWT", "Vite"],
    role: "Full Stack Developer",
    duration: "2 months",
    githubLink: "https://github.com/joeanidas/academiq",
    liveLink: "https://academiq-demo.vercel.app",
    achievements: "Implemented role-based access control for three user types and real-time data management with REST APIs.",
    startDate: new Date("2025-01-01"),
    endDate: new Date("2025-03-01"),
  },
  {
    title: "Clarity-Docs – AI-Powered Document Simplifier",
    description:
      "Web app to simplify complex legal documents using Google Gemini API, Genkit flows, and Document AI for summaries, risk scores, timelines, and scenario analysis.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Google Gemini API", "Genkit", "Document AI"],
    role: "Full Stack Developer",
    duration: "2 months",
    githubLink: "https://github.com/joeanidas/clarity-docs",
    liveLink: "https://clarity-docs.vercel.app",
    achievements: "Empowered users with AI-driven legal document analysis including risk scoring and multilingual support.",
    startDate: new Date("2025-07-01"),
    endDate: new Date("2025-09-01"),
  },
  {
    title: "Anti-Fake – Certificate Verification DApp",
    description:
      "Blockchain-based credential verification platform using LUKSO Universal Profiles, Solidity, and Hardhat to issue NFT-based academic certificates. Leverages IPFS for decentralized storage.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Solidity", "Hardhat", "IPFS", "LUKSO"],
    role: "Blockchain Developer",
    duration: "2 months",
    githubLink: "https://github.com/joeanidas/anti-fake",
    liveLink: "https://anti-fake.vercel.app",
    achievements: "Designed NFT-based academic certificate issuance with on-chain verification to eliminate credential fraud.",
    startDate: new Date("2025-03-01"),
    endDate: new Date("2025-05-01"),
  },
];

const JOE_CERTS_SEED = [
  { name: "Data Structure and Algorithms using Java", issuingOrganization: "NPTEL", issuedDate: new Date("2025-11-01"), credentialId: "NPTEL-DSA-JAVA-2025", credentialUrl: "https://nptel.ac.in/certificates/", skills: ["Java", "Data Structures", "Algorithms"] },
  { name: "Full Stack Web Development", issuingOrganization: "Amazon / Coursera", issuedDate: new Date("2025-04-01"), credentialId: "COURSERA-AMZN-FSWD-2025", credentialUrl: "https://coursera.org/verify/", skills: ["React", "Node.js", "REST APIs", "AWS"] },
  { name: "Advanced MERN Development", issuingOrganization: "Infosys Springboard", issuedDate: new Date("2024-11-01"), credentialId: "INFOSYS-MERN-ADV-2024", credentialUrl: "https://infosysspringboard.com/certificates/", skills: ["MongoDB", "Express.js", "React.js", "Node.js"] },
  { name: "Master Course in Full Stack Development", issuingOrganization: "Great Learning", issuedDate: new Date("2024-09-01"), credentialId: "GL-FSDEV-2024", credentialUrl: "https://greatlearning.in/certificates/", skills: ["HTML", "CSS", "JavaScript", "React", "Node.js"] },
];

// IT subjects per semester for Joe
const JOE_IT_SUBJECTS = [
  ["Problem Solving & Python", "Web Technologies", "Database Management Systems", "Data Structures"],
  ["Object Oriented Programming", "Computer Networks", "Operating Systems", "Software Engineering"],
  ["Full Stack Web Development", "Cloud Computing", "Algorithms", "Mobile Application Development"],
  ["Advanced Databases", "Microservices Architecture", "Artificial Intelligence", "DevOps Fundamentals"],
  ["React & Node.js Development", "System Design", "Blockchain Technology", "Machine Learning"],
  ["Project Management", "API Design & REST", "Security Engineering", "Distributed Systems"],
  ["Capstone Project", "Entrepreneurship & Innovation", "Professional Ethics", "Elective – AI/ML"],
];

// ── Name pools for programmatic student generation ────────────────────────────
const FIRST_NAMES = [
  "Arjun",
  "Priya",
  "Rohit",
  "Sneha",
  "Vikram",
  "Ananya",
  "Karthik",
  "Meera",
  "Rahul",
  "Divya",
  "Aditya",
  "Lakshmi",
  "Sanjay",
  "Pooja",
  "Nikhil",
  "Kavya",
  "Harish",
  "Tanya",
  "Suresh",
  "Ritu",
  "Deepak",
  "Sunita",
  "Vijay",
  "Nisha",
  "Mohan",
  "Preeti",
  "Rajesh",
  "Uma",
  "Sunil",
  "Ankita",
  "Girish",
  "Swathi",
  "Pranav",
  "Ishita",
  "Varun",
  "Shruti",
  "Akash",
  "Pallavi",
  "Nitin",
  "Revathi",
  "Chetan",
  "Gayatri",
  "Manish",
  "Bhavana",
  "Sathish",
  "Keerthi",
  "Amit",
  "Lavanya",
  "Pavan",
  "Madhuri",
  "Sagar",
  "Chandrika",
  "Ravi",
  "Nandini",
  "Vinay",
  "Aparna",
  "Suman",
  "Janaki",
  "Ramesh",
  "Usha",
];
const LAST_NAMES = [
  "Sharma",
  "Patel",
  "Kumar",
  "Iyer",
  "Singh",
  "Reddy",
  "Nair",
  "Krishnan",
  "Gupta",
  "Menon",
  "Joshi",
  "Pillai",
  "Bose",
  "Shah",
  "Verma",
  "Nambiar",
  "Rao",
  "Malhotra",
  "Pandit",
  "Agarwal",
  "Mehta",
  "Desai",
  "Kulkarni",
  "Naidu",
  "Choudhary",
  "Saxena",
  "Mishra",
  "Tripathi",
  "Bhatt",
  "Chandra",
  "Sinha",
  "Dubey",
  "Prasad",
  "Murthy",
  "Venkatesh",
  "Rajan",
  "Balaji",
  "Sundaram",
  "Natarajan",
  "Gowda",
  "Hegde",
  "Kamath",
  "Bhat",
  "Shetty",
  "Pai",
  "Nayak",
  "Prabhu",
  "Shenoy",
  "Dixit",
  "Tiwari",
  "Pandey",
  "Bajpai",
  "Kapoor",
  "Banerjee",
  "Ghosh",
  "Sen",
  "Das",
  "Datta",
  "Roy",
  "Basu",
];
const PROJECT_SAMPLES = [
  {
    title: "E-Commerce Platform",
    tech: ["React", "Node.js", "MongoDB", "Stripe"],
  },
  {
    title: "AI Resume Analyzer",
    tech: ["Python", "FastAPI", "Azure OpenAI", "React"],
  },
  {
    title: "Real-time Chat App",
    tech: ["React", "Socket.io", "Node.js", "Redis"],
  },
  {
    title: "Student Management System",
    tech: ["React", "Express", "PostgreSQL", "JWT"],
  },
  {
    title: "IoT Smart Home Dashboard",
    tech: ["React", "MQTT", "Node.js", "InfluxDB"],
  },
  {
    title: "ML Stock Predictor",
    tech: ["Python", "TensorFlow", "Pandas", "Flask"],
  },
  {
    title: "Inventory Tracker",
    tech: ["Vue.js", "Django", "PostgreSQL", "Celery"],
  },
  {
    title: "Healthcare Portal",
    tech: ["React", "Spring Boot", "MySQL", "Docker"],
  },
];
const ROADMAP_TRACKS = ["fullstack", "datascientist", "aiengineer"];

// Build one student user + profile + academic records
const createStudent = async (
  idx,
  inst,
  domain,
  deptName,
  cgpa,
  emailPrefix,
) => {
  // ── Demo student override: Joe Anidas (student1@abcu.edu) ─────────────────
  const isJoe = idx === 0 && domain === "abcu.edu";

  const firstName = isJoe ? "Joe" : FIRST_NAMES[idx % FIRST_NAMES.length];
  const lastName  = isJoe ? "Anidas" : LAST_NAMES[idx % LAST_NAMES.length];
  const email     = `${emailPrefix}${idx + 1}@${domain}`;
  const dept      = isJoe ? "Information Technology" : deptName;
  const finalCgpa = isJoe ? 8.5 : cgpa;
  const prefix    = isJoe ? "IT" : deptName.includes("Computer") ? "CS" : deptName.includes("Mech") ? "ME" : "EC";

  const gradeFor = (marks) => {
    if (marks >= 91) return "O";
    if (marks >= 81) return "A+";
    if (marks >= 71) return "A";
    if (marks >= 61) return "B+";
    return "B";
  };

  const student = await User.create({
    firstName,
    lastName,
    email,
    password: "student123",
    role: "student",
    institution: inst._id,
    department: dept,
    studentId: isJoe ? "STU2024001" : `${emailPrefix.toUpperCase()}2024${String(idx + 1).padStart(3, "0")}`,
    course: "B.Tech",
    semester: 7,
    phone: isJoe ? "9344626239" : `9${String(800000000 + inst._id.toString().charCodeAt(0) * 1000 + idx).slice(-9)}`,
    joiningDate: new Date("2022-08-01"),
    status: "active",
  });

  await StudentProfile.create({
    student: student._id,
    isPublic: true,
    bio: isJoe
      ? "Aspiring Full-Stack Developer with expertise in building web-based systems and decentralized platforms. Proficient in React.js, Express.js, and blockchain integration, with hands-on experience developing a Shopify store, an AI-powered document simplifier, a student information system, and blockchain applications."
      : `${firstName} is a ${dept} student focused on building industry-ready skills.`,
    linkedinUrl: isJoe ? "https://linkedin.com/in/joe-anidas" : `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${idx + 1}`,
    githubUrl: isJoe ? "https://github.com/joeanidas" : `https://github.com/${firstName.toLowerCase()}${idx + 1}`,
    portfolioUrl: isJoe ? "https://joe-anidas.portfolio.dev" : `https://${firstName.toLowerCase()}${idx + 1}.dev`,
    phoneNumber: isJoe ? "9344626239" : student.phone,
    alternateEmail: isJoe ? "joeanidas.26it@licet.ac.in" : undefined,
    githubUsername: isJoe ? "joeanidas" : undefined,
    leetcodeUsername: isJoe ? "joeanidas" : undefined,
    onlineProfiles: isJoe
      ? { leetcode: "https://leetcode.com/joeanidas", github: "https://github.com/joeanidas", linkedin: "https://linkedin.com/in/joe-anidas", portfolio: "https://joe-anidas.portfolio.dev" }
      : {},
    codingStats: isJoe
      ? { easy: 45, medium: 28, hard: 7, totalSolved: 80, streak: 12, ranking: 185000, links: { leetcode: "https://leetcode.com/joeanidas" } }
      : { easy: 0, medium: 0, hard: 0, totalSolved: 0 },
    overallCGPA: isJoe ? joeCumulativeCGPA(6) : finalCgpa,
    totalBacklogs: !isJoe && idx === 18 ? 1 : 0,
    semesters: isJoe
      ? JOE_SGPAS.slice(0, 6).map((sgpa, semIdx) => ({
          semester: semIdx + 1,
          sgpa,
          attendance: rand(88, 97),
          backlogs: 0,
          subjects: JOE_IT_SUBJECTS[semIdx].map((name, si) => {
            const marks = rand(sgpa >= 8.8 ? 85 : sgpa >= 8.5 ? 80 : 75, 96);
            return { name, code: `IT${semIdx + 1}${String(si + 1).padStart(2, "0")}`, credits: si === 0 ? 4 : 3, grade: gradeFor(marks), marks };
          }),
        }))
      : [1, 2, 3, 4, 5, 6].map((sem) => ({
          semester: sem,
          sgpa: parseFloat((finalCgpa - 0.3 + sem * 0.05).toFixed(2)),
          attendance: rand(82, 97),
          backlogs: 0,
          subjects: [
            { name: `Core ${prefix} ${sem}A`, code: `${prefix}${sem}01`, credits: 4, grade: finalCgpa >= 9 ? "O" : "A+", marks: rand(74, 96) },
            { name: `Core ${prefix} ${sem}B`, code: `${prefix}${sem}02`, credits: 3, grade: finalCgpa >= 8 ? "A+" : "A", marks: rand(70, 94) },
          ],
        })),
    skills: isJoe
      ? [
          { name: "JavaScript", category: "Programming", proficiency: 5 },
          { name: "Java", category: "Programming", proficiency: 4 },
          { name: "TypeScript", category: "Programming", proficiency: 4 },
          { name: "React.js", category: "Framework", proficiency: 5 },
          { name: "Next.js", category: "Framework", proficiency: 4 },
          { name: "Express.js", category: "Framework", proficiency: 5 },
          { name: "Node.js", category: "Framework", proficiency: 5 },
          { name: "Tailwind CSS", category: "Framework", proficiency: 4 },
          { name: "MongoDB", category: "Database", proficiency: 5 },
          { name: "MySQL", category: "Database", proficiency: 4 },
          { name: "Git", category: "Tool", proficiency: 5 },
          { name: "GitHub", category: "Tool", proficiency: 5 },
          { name: "Postman", category: "Tool", proficiency: 4 },
          { name: "VS Code", category: "Tool", proficiency: 5 },
          { name: "Vercel", category: "Tool", proficiency: 4 },
          { name: "Render", category: "Tool", proficiency: 4 },
          { name: "AWS EC2", category: "Tool", proficiency: 3 },
          { name: "AWS S3", category: "Tool", proficiency: 3 },
          { name: "AWS Lambda", category: "Tool", proficiency: 3 },
          { name: "REST APIs", category: "Other", proficiency: 5 },
          { name: "JWT Authentication", category: "Other", proficiency: 4 },
          { name: "Solidity", category: "Other", proficiency: 3 },
          { name: "IPFS", category: "Other", proficiency: 3 },
        ]
      : [
          { name: "JavaScript", category: "Programming", proficiency: 4 },
          { name: "Python", category: "Programming", proficiency: 4 },
          { name: "React", category: "Framework", proficiency: 3 },
          { name: "SQL", category: "Database", proficiency: 4 },
        ],
    projects: isJoe
      ? JOE_PROJECTS_SEED
      : [
          {
            title: PROJECT_SAMPLES[idx % PROJECT_SAMPLES.length].title,
            description: "Academic project with real-world use-cases.",
            techStack: PROJECT_SAMPLES[idx % PROJECT_SAMPLES.length].tech,
            role: "Full Stack Developer",
            duration: `${rand(2, 5)} months`,
            githubLink: `https://github.com/${firstName.toLowerCase()}${idx + 1}/project`,
            startDate: new Date("2024-01-01"),
            endDate: new Date("2024-04-30"),
          },
        ],
    internships: isJoe
      ? [
          {
            company: "Banana Threads",
            role: "Front End Developer Intern",
            description: "Redesigned the company's Shopify storefront using HTML, CSS, JavaScript, and Liquid, significantly improving the UI/UX with responsive layouts and interactive animations.",
            techStack: ["HTML", "CSS", "JavaScript", "Liquid", "Shopify"],
            duration: "2 months",
            location: "Chennai",
            mode: "On-site",
            stipend: 8000,
            startDate: new Date("2025-05-01"),
            endDate: new Date("2025-06-30"),
            certificateLink: "https://example.com/certificates/banana-threads.pdf",
            achievements: "Improved UI/UX with responsive layouts, interactive animations, and Shopify CMS integration.",
          },
          {
            company: "Data Corp",
            role: "Software Developer Intern",
            description: "Improved a web-based real estate registration management system using CodeIgniter 3, PHP, MySQL, and jQuery. Implemented key modules for plot registration, customer information, payment tracking, and document uploads.",
            techStack: ["PHP", "CodeIgniter 3", "MySQL", "jQuery", "HTML", "CSS"],
            duration: "4 months",
            location: "Chennai",
            mode: "On-site",
            stipend: 12000,
            startDate: new Date("2025-01-01"),
            endDate: new Date("2025-04-30"),
            certificateLink: "https://example.com/certificates/data-corp.pdf",
            achievements: "Improved process efficiency and data security through key module implementations.",
          },
        ]
      : idx < 40
        ? [
            {
              company: pick(["Google", "Microsoft", "Infosys", "Zoho", "HCL"]),
              role: pick(["SDE Intern", "Backend Intern", "Full Stack Intern"]),
              description: "Contributed to production systems during internship.",
              techStack: pick([["React", "Node.js"], ["Python", "FastAPI"], ["Java", "Spring Boot"]]),
              duration: `${pick([1, 2, 3])} months`,
              location: pick(["Remote", "Bangalore", "Hyderabad", "Chennai"]),
              mode: pick(["Remote", "On-site", "Hybrid"]),
              stipend: rand(12000, 65000),
              startDate: new Date("2024-05-01"),
              endDate: new Date("2024-07-31"),
            },
          ]
        : [],
    hackathons: isJoe
      ? [
          {
            name: "Smart India Hackathon 2024",
            organizer: "Government of India",
            description: "Built a decentralized credential verification system using blockchain to prevent academic fraud.",
            techStack: ["Next.js", "Solidity", "Hardhat", "IPFS", "LUKSO"],
            teamSize: 4,
            achievement: "Finalist",
            projectLink: "https://github.com/joeanidas/anti-fake",
            certificateLink: "https://example.com/certificates/sih2024.pdf",
            date: new Date("2024-09-10"),
          },
          {
            name: "LICET Hackathon 2024",
            organizer: "LICET Tech Club",
            description: "Developed an AI-powered document simplifier for legal documents using Google Gemini API.",
            techStack: ["Next.js", "TypeScript", "Google Gemini API", "Tailwind CSS"],
            teamSize: 3,
            achievement: "Winner",
            prize: "INR 15000",
            projectLink: "https://github.com/joeanidas/clarity-docs",
            certificateLink: "https://example.com/certificates/licet-hack.pdf",
            date: new Date("2024-03-15"),
          },
        ]
      : [],
    activities: isJoe
      ? [
          { name: "Developer Community", category: "Technical", role: "Member", description: "Participated in MERN stack and blockchain development workshops.", achievement: "Contributed to open-source projects.", date: new Date("2024-08-01"), duration: "Ongoing" },
          { name: "Coding Club", category: "Technical", role: "Coordinator", description: "Coordinated competitive programming sessions and project showcases.", achievement: "Organized 3 inter-department hackathons.", date: new Date("2023-09-01"), duration: "1 year" },
        ]
      : [],
    certifications: isJoe
      ? JOE_CERTS_SEED
      : [{ name: "AWS Cloud Practitioner", issuingOrganization: "Amazon Web Services", issuedDate: new Date(2024, 0, 15), credentialId: `CERT-${idx + 1}` }],
    placementOpted: true,
    resume: {
      url: `https://example.com/resumes/${student._id}.pdf`,
      fileName: isJoe ? "Joe_Anidas_Resume.pdf" : `${firstName}_${lastName}_Resume.pdf`,
      uploadedAt: new Date("2025-01-10"),
    },
    careerPreferences: isJoe
      ? {
          targetRoles: ["Full Stack Developer", "MERN Stack Developer", "Software Engineer", "Frontend Developer"],
          preferredLocations: ["Chennai", "Bangalore", "Remote"],
          expectedSalary: "8 LPA+",
          willingToRelocate: true,
          noticePeriod: "Immediate",
        }
      : {
          targetRoles: ["Software Engineer", "Full Stack Developer"],
          preferredLocations: ["Bangalore", "Hyderabad", "Remote"],
          expectedSalary: finalCgpa >= 9 ? "20 LPA+" : "10 LPA+",
          willingToRelocate: true,
          noticePeriod: "Immediate",
        },
    roadmapProgress: {
      selectedTrack: isJoe ? "fullstack" : ROADMAP_TRACKS[idx % ROADMAP_TRACKS.length],
      completedTopics: isJoe
        ? { basics: true, dsa: true, sql: true, projects: true, systemDesign: false, aptitude: true }
        : { basics: true, dsa: idx < 45, sql: idx < 50, projects: idx < 40 },
      lastUpdatedAt: new Date("2025-02-20"),
    },
  });

  // ── AcademicRecords ────────────────────────────────────────────────────────
  for (const sem of [1, 2, 3, 4, 5, 6, 7]) {
    const semIdx = sem - 1;
    const sgpa = isJoe
      ? JOE_SGPAS[semIdx]
      : parseFloat((finalCgpa - 0.4 + sem * 0.06).toFixed(2));
    const cgpaAtSem = isJoe ? joeCumulativeCGPA(semIdx) : finalCgpa;

    const subjectNames = isJoe
      ? JOE_IT_SUBJECTS[semIdx]
      : [`Core ${prefix} ${sem}A`, `Core ${prefix} ${sem}B`, `Elective ${sem}`, "Communication Skills"];

    await AcademicRecord.create({
      student: student._id,
      institution: inst._id,
      semester: sem,
      year: sem <= 2 ? "2022-23" : sem <= 4 ? "2023-24" : "2024-25",
      subjects: subjectNames.map((name, si) => {
        const marks = isJoe
          ? rand(sgpa >= 8.8 ? 85 : sgpa >= 8.5 ? 80 : 75, 96)
          : rand(si === 0 ? 75 : 68, si === 0 ? 98 : 96);
        return { name, code: `${prefix}${sem}${String(si + 1).padStart(2, "0")}`, grade: gradeFor(marks), credits: si === 0 ? 4 : 3, score: marks };
      }),
      sgpa,
      cgpa: cgpaAtSem,
      attendance: isJoe ? rand(88, 97) : rand(80, 98),
      status: sem <= 6 ? "completed" : "current",
    });
  }
  return student;
};

// ── Application helpers (re-used from 07-seed-placements logic) ───────────────
const buildSnapshot = (student, profile) => ({
  personalInfo: {
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    phone: student.phone,
  },
  academic: {
    cgpa: profile?.overallCGPA || 0,
    attendance: 85,
    backlogs: profile?.totalBacklogs || 0,
    semesters: [],
  },
  skills: (profile?.skills || []).map((s) => ({
    name: s.name,
    category: s.category,
    proficiency: s.proficiency,
  })),
  projects: (profile?.projects || []).map((p) => ({
    title: p.title,
    techStack: p.techStack,
    role: p.role,
  })),
  internships: [],
  certifications: [],
  placementReadiness: {
    overallScore: profile?.placementReadiness?.overallScore || 0,
    breakdown: {},
  },
});

const mkApp = async (
  drive,
  student,
  status,
  rounds = [],
  offerDetails = {},
  acceptedSet = new Set(),
) => {
  try {
    const profile = await StudentProfile.findOne({ student: student._id });
    const norm = { ...offerDetails };
    if (
      norm.offered &&
      norm.accepted &&
      acceptedSet.has(student._id.toString())
    )
      norm.accepted = false;

    if (norm.offered && norm.accepted) {
      profile.currentPlacement = {
        isPlaced: true,
        companyName: drive.companyName,
        designation: drive.jobTitle,
        ctc: norm.salary ? `${norm.salary}` : undefined,
        joiningDate: norm.joiningDate,
        jobType: drive.jobType,
        location: drive.locations?.[0],
        employmentMode: drive.workMode,
      };
    }
    profile.placementOpted = true;
    if (!profile.jobApplications) profile.jobApplications = [];
    const existIdx = profile.jobApplications.findIndex(
      (a) =>
        a.companyName === drive.companyName && a.jobTitle === drive.jobTitle,
    );
    const appEntry = {
      companyName: drive.companyName,
      jobTitle: drive.jobTitle,
      jobType: drive.jobType,
      appliedDate: new Date(),
      applicationStatus:
        status === "Selected"
          ? "Offer Received"
          : status === "Shortlisted"
            ? "Shortlisted"
            : status === "Rejected"
              ? "Rejected"
              : "Applied",
    };
    if (existIdx >= 0) profile.jobApplications[existIdx] = appEntry;
    else profile.jobApplications.push(appEntry);
    await profile.save();

    await Application.create({
      placementDrive: drive._id,
      student: student._id,
      profileSnapshot: buildSnapshot(student, profile),
      coverLetter: `Excited to apply for ${drive.jobTitle} at ${drive.companyName}.`,
      status,
      rounds,
      offerDetails: norm,
      appliedAt: new Date(Date.now() - rand(3, 20) * 86_400_000),
    });
    if (norm.offered && norm.accepted) acceptedSet.add(student._id.toString());
  } catch {
    /* ignore duplicate */
  }
};

// ── Main ──────────────────────────────────────────────────────────────────────
const run = async () => {
  const start = Date.now();
  await connectDB();
  await clearAll();
  // Let MongoDB finish internal cleanup after bulk deleteMany calls
  await new Promise((r) => setTimeout(r, 1500));

  // ── Super Admin ────────────────────────────────────────────────────────────
  console.log("━".repeat(55));
  console.log("00  Super Admin");
  console.log("━".repeat(55));
  await User.create({
    firstName: "Super",
    lastName: "Admin",
    email: "admin@skillsage.com",
    password: "admin123",
    role: "superadmin",
    status: "active",
  });
  console.log("   ✔  admin@skillsage.com");

  // ── 3 Individual Subscribers (no institution) ──────────────────────────────
  console.log("\n━".repeat(2) + "━".repeat(53));
  console.log("00b Individual Subscribers");
  console.log("━".repeat(55));
  const SUBSCRIBER_DATA = [
    { first: "Aryan", last: "Mehta", email: "aryan.mehta@gmail.com" },
    { first: "Diya", last: "Kapoor", email: "diya.kapoor@gmail.com" },
    { first: "Sameer", last: "Bhatia", email: "sameer.bhatia@gmail.com" },
  ];
  for (const s of SUBSCRIBER_DATA) {
    await User.create({
      firstName: s.first,
      lastName: s.last,
      email: s.email,
      password: "subscriber123",
      role: "student",
      status: "active",
    });
    console.log(`   ✔  ${s.email}  (individual subscriber)`);
  }

  // ── Institution 1: ABCU ────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(55));
  console.log("01  Institutions");
  console.log("━".repeat(55));
  const abcu = await Institution.create({
    name: "ABC University",
    code: "ABCU",
    email: "info@abcu.edu",
    phone: "044-1234567",
    address: {
      street: "12 University Road",
      city: "Chennai",
      state: "Tamil Nadu",
      country: "India",
      zipCode: "600001",
    },
    status: "active",
    subscriptionPlan: "premium",
    maxUsers: 5000,
  });
  // ── Institution 2: NITU ────────────────────────────────────────────────────
  const nitu = await Institution.create({
    name: "National Institute of Technology Unified",
    code: "NITU",
    email: "info@nitu.edu",
    phone: "080-9876543",
    address: {
      street: "1 Tech Campus Road",
      city: "Bangalore",
      state: "Karnataka",
      country: "India",
      zipCode: "560001",
    },
    status: "active",
    subscriptionPlan: "enterprise",
    maxUsers: 8000,
  });
  console.log("   ✔  ABCU – ABC University (Chennai)");
  console.log(
    "   ✔  NITU – National Institute of Technology Unified (Bangalore)",
  );

  // ── Departments ────────────────────────────────────────────────────────────
  await Department.create({
    name: "Computer Science",
    code: "CS",
    institution: abcu._id,
    description: "Dept of CS & Engineering",
    status: "active",
  });
  await Department.create({
    name: "Electronics & Communication",
    code: "ECE",
    institution: abcu._id,
    description: "Dept of ECE",
    status: "active",
  });
  await Department.create({
    name: "Computer Science",
    code: "CS",
    institution: nitu._id,
    description: "Dept of CS & Engineering",
    status: "active",
  });
  await Department.create({
    name: "Mechanical Engineering",
    code: "MECH",
    institution: nitu._id,
    description: "Dept of Mechanical Engineering",
    status: "active",
  });

  // ── Staff: ABCU ────────────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(55));
  console.log("02  Staff");
  console.log("━".repeat(55));
  await User.create({
    firstName: "John",
    lastName: "Dean",
    email: "admin@abcu.edu",
    password: "admin123",
    role: "institutionadmin",
    institution: abcu._id,
    status: "active",
  });
  const abcuPO = await User.create({
    firstName: "Robert",
    lastName: "Wilson",
    email: "placement@abcu.edu",
    password: "admin123",
    role: "placement_officer",
    institution: abcu._id,
    status: "active",
  });
  const abcuF1 = await User.create({
    firstName: "Dr. Sarah",
    lastName: "Connor",
    email: "sarah.connor@abcu.edu",
    password: "faculty123",
    role: "faculty",
    institution: abcu._id,
    department: "Computer Science",
    employeeId: "FAC001",
    status: "active",
  });
  const abcuF2 = await User.create({
    firstName: "Prof. Ramesh",
    lastName: "Babu",
    email: "ramesh.babu@abcu.edu",
    password: "faculty123",
    role: "faculty",
    institution: abcu._id,
    department: "Computer Science",
    employeeId: "FAC002",
    status: "active",
  });
  const abcuF3 = await User.create({
    firstName: "Dr. Lakshmi",
    lastName: "Priya",
    email: "lakshmi.priya@abcu.edu",
    password: "faculty123",
    role: "faculty",
    institution: abcu._id,
    department: "Electronics & Communication",
    employeeId: "FAC003",
    status: "active",
  });
  // Staff: NITU
  await User.create({
    firstName: "Pradeep",
    lastName: "Nair",
    email: "admin@nitu.edu",
    password: "admin123",
    role: "institutionadmin",
    institution: nitu._id,
    status: "active",
  });
  const nituPO = await User.create({
    firstName: "Meenakshi",
    lastName: "Rao",
    email: "placement@nitu.edu",
    password: "admin123",
    role: "placement_officer",
    institution: nitu._id,
    status: "active",
  });
  const nituF1 = await User.create({
    firstName: "Prof. Anand",
    lastName: "Sharma",
    email: "anand.sharma@nitu.edu",
    password: "faculty123",
    role: "faculty",
    institution: nitu._id,
    department: "Computer Science",
    employeeId: "NFAC001",
    status: "active",
  });
  const nituF2 = await User.create({
    firstName: "Dr. Veena",
    lastName: "Krishnan",
    email: "veena.krishnan@nitu.edu",
    password: "faculty123",
    role: "faculty",
    institution: nitu._id,
    department: "Computer Science",
    employeeId: "NFAC002",
    status: "active",
  });
  const nituF3 = await User.create({
    firstName: "Prof. Suhas",
    lastName: "Patil",
    email: "suhas.patil@nitu.edu",
    password: "faculty123",
    role: "faculty",
    institution: nitu._id,
    department: "Mechanical Engineering",
    employeeId: "NFAC003",
    status: "active",
  });
  console.log("   ✔  ABCU: admin, placement officer, 3 faculty");
  console.log("   ✔  NITU: admin, placement officer, 3 faculty");

  // ── 5 Recruiters ──────────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(55));
  console.log("03  Recruiters – 5 companies");
  console.log("━".repeat(55));
  const RECRUITER_DATA = [
    {
      first: "David",
      last: "Chen",
      email: "david.chen@google.com",
      company: "Google",
      industry: "Technology",
      loc: "Mountain View, CA",
      size: "10000+",
      desc: "Organizing the world's information.",
      website: "https://careers.google.com",
      contact: "campus@google.com",
    },
    {
      first: "Ankit",
      last: "Jain",
      email: "campus@amazon.com",
      company: "Amazon",
      industry: "E-Commerce / Cloud",
      loc: "Seattle / Bangalore",
      size: "10000+",
      desc: "Earth's most customer-centric company.",
      website: "https://amazon.jobs",
      contact: "campus@amazon.com",
    },
    {
      first: "Preethi",
      last: "Nair",
      email: "talent@infosys.com",
      company: "Infosys",
      industry: "IT Services",
      loc: "Bangalore, India",
      size: "10000+",
      desc: "Navigate your next.",
      website: "https://infosys.com/careers",
      contact: "careers@infosys.com",
    },
    {
      first: "Vishal",
      last: "Kumar",
      email: "hr@zoho.com",
      company: "Zoho",
      industry: "SaaS / Technology",
      loc: "Chennai, India",
      size: "5001-10000",
      desc: "One of the world's leading enterprise software companies.",
      website: "https://zoho.com/careers",
      contact: "campus@zoho.com",
    },
    {
      first: "Naveen",
      last: "Tiwari",
      email: "campus@hcltech.com",
      company: "HCL Technologies",
      industry: "IT Services",
      loc: "Noida, India",
      size: "10000+",
      desc: "India's premier IT services & products company.",
      website: "https://hcltech.com/careers",
      contact: "campus@hcltech.com",
    },
  ];
  const recruiters = [];
  for (const rd of RECRUITER_DATA) {
    const u = await User.create({
      firstName: rd.first,
      lastName: rd.last,
      email: rd.email,
      password: "recruiter123",
      role: "recruiter",
      status: "active",
    });
    await RecruiterProfile.create({
      user: u._id,
      companyName: rd.company,
      industry: rd.industry,
      location: rd.loc,
      size: rd.size,
      description: rd.desc,
      website: rd.website,
      contactEmail: rd.contact,
      isVerified: true,
    });
    recruiters.push(u);
    console.log(`   ✔  ${rd.company}  (${rd.email})`);
  }

  // ── 120 Students ──────────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(55));
  console.log("04  Students – 120 total (60 ABCU + 60 NITU)");
  console.log("━".repeat(55));

  // ABCU: 45 CS + 15 ECE = 60
  const abcuStudents = [];
  for (let i = 0; i < 60; i++) {
    const dept = i < 45 ? "Computer Science" : "Electronics & Communication";
    const cgpa = parseFloat((6.0 + (i % 39) * 0.08).toFixed(1));
    const s = await createStudent(i, abcu, "abcu.edu", dept, cgpa, "student");
    abcuStudents.push(s);
    process.stdout.write(`  ABCU ${i + 1}/60\r`);
  }
  console.log("\n   ✔  60 ABCU students created");

  // NITU: 45 CS + 15 Mechanical = 60
  const nituStudents = [];
  for (let i = 0; i < 60; i++) {
    const dept = i < 45 ? "Computer Science" : "Mechanical Engineering";
    const cgpa = parseFloat((6.0 + (i % 39) * 0.08).toFixed(1));
    const s = await createStudent(i, nitu, "nitu.edu", dept, cgpa, "stud");
    nituStudents.push(s);
    process.stdout.write(`  NITU ${i + 1}/60\r`);
  }
  console.log("\n   ✔  60 NITU students created");

  // ── Skills & Projects (first 30 of each institution for speed) ─────────────
  console.log("\n" + "━".repeat(55));
  console.log("05  Skills & Projects");
  console.log("━".repeat(55));
  await seedSkillsProjects([
    ...abcuStudents.slice(0, 30),
    ...nituStudents.slice(0, 30),
  ]);

  // ── Courses & Assignments (ABCU only, using existing module) ──────────────
  console.log("\n" + "━".repeat(55));
  console.log("06  Courses & Assignments (ABCU)");
  console.log("━".repeat(55));
  await seedCoursesAssignments({
    inst1Arg: abcu,
    faculty1Arg: abcuF1,
    faculty2Arg: abcuF2,
    faculty3Arg: abcuF3,
    studentsArg: abcuStudents,
  });

  // ── 5 Placement Drives ────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(55));
  console.log("07  Placement Drives – 5 total (3 ABCU + 2 NITU)");
  console.log("━".repeat(55));

  const [recGoogle, recAmazon, recInfosys, recZoho, recHCL] = recruiters;

  const makeDrive = async (inst, rec, po, dd) => {
    const drive = await PlacementDrive.create({
      institution: inst._id,
      recruiter: rec._id,
      type: "Campus",
      visibility: "campus",
      approvalStatus: "not_required",
      companyName: dd.company,
      companyWebsite: `https://${dd.company.toLowerCase().replace(/\s+/g, "")}.com`,
      companySize: "10000+",
      industry: "Technology",
      jobTitle: dd.title,
      jobDescription: dd.desc,
      jobType: dd.type,
      eligibilityCriteria: {
        minCGPA: dd.cgpa,
        maxBacklogs: dd.maxBacklogs,
        allowedBranches: dd.branches,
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
      status: "Active",
      stats: { totalApplications: 0, shortlisted: 0, selected: 0 },
      contactPerson: {
        name: `${rec.firstName} ${rec.lastName}`,
        email: rec.email,
      },
      createdBy: po._id,
    });
    console.log(`   ✔  [${inst.code}] ${dd.company} – ${dd.title}`);
    return drive;
  };

  const driveGoogle = await makeDrive(abcu, recGoogle, abcuPO, {
    company: "Google",
    title: "Software Engineer – University Grad",
    desc: "Join Google's SWE university hiring program.",
    type: "Full-time",
    cgpa: 8.5,
    maxBacklogs: 0,
    salary: { min: 2500000, max: 4500000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Hyderabad"],
    mode: "Hybrid",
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
        description: "Data Structures & Algorithms",
        duration: "60 mins",
      },
      {
        name: "Technical Round 2",
        description: "System Design (HLD + LLD)",
        duration: "60 mins",
      },
      {
        name: "HR Round",
        description: "Culture fit & offer",
        duration: "30 mins",
      },
    ],
    skills: ["DSA", "System Design", "Problem Solving"],
    branches: ["Computer Science", "Electronics & Communication"],
    benefits: [
      "Health Insurance",
      "RSUs",
      "Relocation Allowance",
      "Free Meals",
    ],
  });

  const driveAmazon = await makeDrive(abcu, recAmazon, abcuPO, {
    company: "Amazon",
    title: "SDE I – AWS Core Team",
    desc: "Build next-generation cloud infrastructure at AWS.",
    type: "Full-time",
    cgpa: 8.0,
    maxBacklogs: 0,
    salary: { min: 1800000, max: 3000000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Chennai"],
    mode: "On-site",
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
    branches: ["Computer Science", "Electronics & Communication"],
    benefits: ["Sign-on Bonus", "RSUs", "Health Insurance"],
  });

  const driveInfosys = await makeDrive(abcu, recInfosys, abcuPO, {
    company: "Infosys",
    title: "Systems Engineer",
    desc: "Work with global enterprise clients on cutting-edge tech.",
    type: "Full-time",
    cgpa: 6.5,
    maxBacklogs: 1,
    salary: { min: 450000, max: 700000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Pune", "Chennai", "Hyderabad"],
    mode: "On-site",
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
    branches: ["Computer Science", "Electronics & Communication"],
    benefits: ["Health Insurance", "Transport", "Performance Bonus"],
  });

  const driveZoho = await makeDrive(nitu, recZoho, nituPO, {
    company: "Zoho",
    title: "Member Technical Staff",
    desc: "Build Zoho's suite of enterprise products from the ground up.",
    type: "Full-time",
    cgpa: 7.0,
    maxBacklogs: 1,
    salary: { min: 600000, max: 1200000, currency: "INR" },
    stipend: null,
    locations: ["Chennai", "Bangalore"],
    mode: "Hybrid",
    deadline: daysFromNow(80),
    drive: daysFromNow(90),
    rounds: [
      {
        name: "Written Test",
        description: "Aptitude + Coding + Reasoning",
        duration: "3 hours",
      },
      {
        name: "Technical Interview",
        description: "Programming + Problem Solving",
        duration: "60 mins",
      },
      { name: "HR Interview", description: "Culture fit", duration: "30 mins" },
    ],
    skills: ["C", "Java", "Problem Solving", "OOP"],
    branches: ["Computer Science", "Mechanical Engineering"],
    benefits: ["Transport", "Meals", "Learning Budget", "Health Insurance"],
  });

  const driveHCL = await makeDrive(nitu, recHCL, nituPO, {
    company: "HCL Technologies",
    title: "Graduate Engineer Trainee",
    desc: "HCL GET program – build enterprise solutions for global clients.",
    type: "Full-time",
    cgpa: 6.0,
    maxBacklogs: 1,
    salary: { min: 350000, max: 550000, currency: "INR" },
    stipend: null,
    locations: ["Noida", "Chennai", "Hyderabad", "Bangalore"],
    mode: "On-site",
    deadline: daysFromNow(95),
    drive: daysFromNow(108),
    rounds: [
      {
        name: "Aptitude Test",
        description: "Quantitative + Verbal + Reasoning",
        duration: "90 mins",
      },
      {
        name: "Technical Interview",
        description: "CS fundamentals + project review",
        duration: "45 mins",
      },
      {
        name: "HR Round",
        description: "Background + offer",
        duration: "30 mins",
      },
    ],
    skills: ["Java", "SQL", "Communication", "OOP"],
    branches: ["Computer Science", "Mechanical Engineering"],
    benefits: ["Provident Fund", "Medical Insurance", "Annual Bonus"],
  });

  // ── Applications ──────────────────────────────────────────────────────────
  console.log("\n" + "━".repeat(55));
  console.log("08  Applications");
  console.log("━".repeat(55));

  const A = abcuStudents;
  const N = nituStudents;
  const accSet = new Set();

  // Google (ABCU): 14 apps
  const googleApps = [
    [
      A[0],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 92 }],
    ],
    [A[1], "Applied", []],
    [
      A[3],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 88 }],
    ],
    [
      A[6],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 95 }],
    ],
    [A[9], "Applied", []],
    [
      A[10],
      "Selected",
      [
        { roundName: "Online Assessment", status: "Cleared", score: 91 },
        { roundName: "Technical Round 1", status: "Cleared", score: 88 },
        { roundName: "Technical Round 2", status: "Cleared", score: 85 },
        { roundName: "HR Round", status: "Cleared", score: 92 },
      ],
    ],
    [A[13], "Under Review", []],
    [
      A[16],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 86 }],
    ],
    [
      A[17],
      "Selected",
      [
        { roundName: "Online Assessment", status: "Cleared", score: 97 },
        { roundName: "Technical Round 1", status: "Cleared", score: 94 },
        { roundName: "Technical Round 2", status: "Cleared", score: 90 },
        { roundName: "HR Round", status: "Cleared", score: 96 },
      ],
    ],
    [
      A[4],
      "Rejected",
      [{ roundName: "Online Assessment", status: "Rejected", score: 45 }],
    ],
    [A[7], "Applied", []],
    [
      A[11],
      "Shortlisted",
      [{ roundName: "Online Assessment", status: "Cleared", score: 82 }],
    ],
    [A[14], "Applied", []],
    [
      A[18],
      "Rejected",
      [{ roundName: "Online Assessment", status: "Rejected", score: 38 }],
    ],
  ];
  for (const [stu, st, rounds] of googleApps) {
    await mkApp(
      driveGoogle,
      stu,
      st,
      rounds,
      st === "Selected"
        ? {
            offered: true,
            salary: rand(2800000, 3500000),
            accepted: true,
            joiningDate: new Date("2026-07-01"),
          }
        : {},
      accSet,
    );
  }

  // Amazon (ABCU): 12 apps
  const amznPool = [
    A[0],
    A[3],
    A[6],
    A[9],
    A[10],
    A[13],
    A[16],
    A[17],
    A[4],
    A[7],
    A[20],
    A[22],
  ];
  for (let i = 0; i < amznPool.length; i++) {
    const st =
      i < 2
        ? "Selected"
        : i < 4
          ? "Shortlisted"
          : i < 7
            ? "Rejected"
            : "Applied";
    await mkApp(
      driveAmazon,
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
            joiningDate: new Date("2026-08-01"),
          }
        : {},
      accSet,
    );
  }

  // Infosys (ABCU): 20 apps
  for (let i = 0; i < Math.min(20, A.length); i++) {
    const st = i < 8 ? "Selected" : i < 14 ? "Shortlisted" : "Applied";
    await mkApp(
      driveInfosys,
      A[i],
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
            joiningDate: new Date("2026-06-01"),
          }
        : {},
      accSet,
    );
  }

  // Zoho (NITU): 18 apps
  for (let i = 0; i < Math.min(18, N.length); i++) {
    const st = i < 5 ? "Selected" : i < 11 ? "Shortlisted" : "Applied";
    await mkApp(
      driveZoho,
      N[i],
      st,
      st === "Selected"
        ? [
            {
              roundName: "Written Test",
              status: "Cleared",
              score: rand(68, 88),
            },
            {
              roundName: "Technical Interview",
              status: "Cleared",
              score: rand(70, 90),
            },
            {
              roundName: "HR Interview",
              status: "Cleared",
              score: rand(75, 92),
            },
          ]
        : [],
      st === "Selected"
        ? {
            offered: true,
            salary: rand(700000, 1100000),
            accepted: i < 4,
            joiningDate: new Date("2026-07-01"),
          }
        : {},
      accSet,
    );
  }

  // HCL (NITU): 22 apps
  for (let i = 0; i < Math.min(22, N.length); i++) {
    const st = i < 10 ? "Selected" : i < 16 ? "Shortlisted" : "Rejected";
    await mkApp(
      driveHCL,
      N[i],
      st,
      st === "Selected"
        ? [
            {
              roundName: "Aptitude Test",
              status: "Cleared",
              score: rand(60, 85),
            },
            {
              roundName: "Technical Interview",
              status: "Cleared",
              score: rand(65, 88),
            },
            { roundName: "HR Round", status: "Cleared", score: rand(70, 92) },
          ]
        : [],
      st === "Selected"
        ? {
            offered: true,
            salary: rand(400000, 550000),
            accepted: i < 7,
            joiningDate: new Date("2026-06-15"),
          }
        : {},
      accSet,
    );
  }

  // Update drive stats from actual Application counts
  for (const drive of [
    driveGoogle,
    driveAmazon,
    driveInfosys,
    driveZoho,
    driveHCL,
  ]) {
    const apps = await Application.find({ placementDrive: drive._id })
      .select("status offerDetails")
      .lean();
    drive.stats = {
      totalApplications: apps.length,
      shortlisted: apps.filter(
        (a) => a.status === "Shortlisted" || a.status === "Selected",
      ).length,
      selected: apps.filter(
        (a) => a.offerDetails?.offered && a.offerDetails?.accepted,
      ).length,
    };
    await drive.save();
  }
  console.log("   ✔  Applications created for all 5 drives");

  // ── Reviews using existing module (pass ABCU drives only) ─────────────────
  console.log("\n" + "━".repeat(55));
  console.log("09  Interview Experiences & Reviews (ABCU)");
  console.log("━".repeat(55));
  await seedReviews({
    studentsArg: abcuStudents.slice(0, 10),
    drivesArg: [driveGoogle, driveAmazon, driveInfosys],
  });

  // ── More drives: Zoho, Swiggy, Razorpay, Deloitte, Accenture, PhonePe ─────
  console.log("\n" + "━".repeat(55));
  console.log("10  More Drives + Joe's 10+ attended drives");
  console.log("━".repeat(55));
  await seedMoreDrives({
    inst1Arg: abcu,
    studentsArg: abcuStudents,
    placementOfficerArg: abcuPO,
  });

  // ── Summary ───────────────────────────────────────────────────────────────
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log("\n" + "═".repeat(55));
  console.log("🎉  ALL SEEDS COMPLETE  (" + elapsed + "s)");
  console.log("═".repeat(55));
  console.log(`
📊  What was seeded
  🏫  Institutions         2  (ABCU – Chennai · NITU – Bangalore)
  👤  Staff                2 admins · 2 placement officers · 6 faculty
  🏢  Recruiters           5  (Google · Amazon · Infosys · Zoho · HCL)
  🎓  Students           120  (60 ABCU + 60 NITU)
  📱  Subscribers          3  (individual, no institution)
  🚀  Placement Drives     5  (3 ABCU + 2 NITU) – all Active, future deadlines
  📋  Applications        86  across all 5 drives
  🎯  Skills/Projects     60 students with extra skills & project entries
  📚  Courses/Assignments  ABCU – CS & ECE courses with submissions
  💬  Experiences & Reviews 10 students' Google/Amazon/Infosys entries

🔑  Login Credentials
  SUPERADMIN              admin@skillsage.com          ·  admin123
  INDIVIDUAL SUBSCRIBERS  aryan.mehta@gmail.com        ·  subscriber123
                          diya.kapoor@gmail.com        ·  subscriber123
                          sameer.bhatia@gmail.com      ·  subscriber123
  ─── ABCU ──────────────────────────────────────────────────────────────────
  INST ADMIN              admin@abcu.edu               ·  admin123
  PLACEMENT OFFICER       placement@abcu.edu           ·  admin123
  FACULTY (1-3)           sarah.connor@abcu.edu        ·  faculty123
                          ramesh.babu@abcu.edu         ·  faculty123
                          lakshmi.priya@abcu.edu       ·  faculty123
  STUDENT 1               student1@abcu.edu            ·  student123
  STUDENTS 2-60           student[N]@abcu.edu          ·  student123
  ─── NITU ──────────────────────────────────────────────────────────────────
  INST ADMIN              admin@nitu.edu               ·  admin123
  PLACEMENT OFFICER       placement@nitu.edu           ·  admin123
  FACULTY (1-3)           anand.sharma@nitu.edu        ·  faculty123
                          veena.krishnan@nitu.edu      ·  faculty123
                          suhas.patil@nitu.edu         ·  faculty123
  STUDENT 1               stud1@nitu.edu               ·  student123
  STUDENTS 2-60           stud[N]@nitu.edu             ·  student123
  ─── RECRUITERS ─────────────────────────────────────────────────────────────
  GOOGLE                  david.chen@google.com        ·  recruiter123
  AMAZON                  campus@amazon.com            ·  recruiter123
  INFOSYS                 talent@infosys.com           ·  recruiter123
  ZOHO                    hr@zoho.com                  ·  recruiter123
  HCL TECHNOLOGIES        campus@hcltech.com           ·  recruiter123
${"═".repeat(55)}
`);

  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
