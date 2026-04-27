/**
 * 04-seed-students.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  20 Student users · StudentProfiles · AcademicRecords (7 semesters each)
 *
 * Requires: institution ABCU already in DB
 * Run standalone:  node scripts/04-seed-students.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB, rand, pick } = require("./shared");

const User = require("../models/User");
const Institution = require("../models/Institution");
const StudentProfile = require("../models/StudentProfile");
const AcademicRecord = require("../models/AcademicRecord");

// ── Joe Anidas semester SGPA plan ─────────────────────────────────────────────
// Target: cumulative CGPA = 8.5 after 7 semesters
// SGPAs: 8.0, 8.2, 8.4, 8.5, 8.6, 8.8, 9.0  → avg = 59.5 / 7 ≈ 8.50
const JOE_SGPAS = [8.0, 8.2, 8.4, 8.5, 8.6, 8.8, 9.0];

// Running CGPA after each semester (cumulative average)
const joeCumulativeCGPA = (semIndex) =>
  parseFloat(
    (
      JOE_SGPAS.slice(0, semIndex + 1).reduce((a, b) => a + b, 0) /
      (semIndex + 1)
    ).toFixed(2),
  );

const STUDENT_DATA = [
  {
    first: "Joe",
    last: "Anidas",
    dept: "Information Technology",
    cgpa: 8.5,
    email: "student1@abcu.edu",
    // Extra fields used only for the first (demo) student
    isDemo: true,
    phone: "9344626239",
    linkedinUrl: "https://linkedin.com/in/joe-anidas",
    githubUrl: "https://github.com/joeanidas",
    portfolioUrl: "https://joe-anidas.portfolio.dev",
    leetcodeUrl: "https://leetcode.com/joeanidas",
    bio: "Aspiring Full-Stack Developer with expertise in building web-based systems and decentralized platforms. Proficient in React.js, Express.js, and blockchain integration, with hands-on experience developing a Shopify store, an AI-powered document simplifier, a student information system, and blockchain applications.",
    studentId: "STU2024001",
    rollNo: "22IT001",
    joiningYear: 2022,
    graduationYear: 2026,
    city: "Chennai",
    state: "Tamil Nadu",
  },
  {
    first: "Priya",
    last: "Patel",
    dept: "Computer Science",
    cgpa: 8.8,
    email: "student2@abcu.edu",
  },
  {
    first: "Rohit",
    last: "Kumar",
    dept: "Electronics & Communication",
    cgpa: 8.1,
    email: "student3@abcu.edu",
  },
  {
    first: "Sneha",
    last: "Iyer",
    dept: "Computer Science",
    cgpa: 9.0,
    email: "student4@abcu.edu",
  },
  {
    first: "Vikram",
    last: "Singh",
    dept: "Computer Science",
    cgpa: 7.8,
    email: "student5@abcu.edu",
  },
  {
    first: "Ananya",
    last: "Reddy",
    dept: "Electronics & Communication",
    cgpa: 8.5,
    email: "student6@abcu.edu",
  },
  {
    first: "Karthik",
    last: "Nair",
    dept: "Computer Science",
    cgpa: 8.9,
    email: "student7@abcu.edu",
  },
  {
    first: "Meera",
    last: "Krishnan",
    dept: "Computer Science",
    cgpa: 7.5,
    email: "student8@abcu.edu",
  },
  {
    first: "Rahul",
    last: "Gupta",
    dept: "Electronics & Communication",
    cgpa: 8.3,
    email: "student9@abcu.edu",
  },
  {
    first: "Divya",
    last: "Menon",
    dept: "Computer Science",
    cgpa: 9.4,
    email: "student10@abcu.edu",
  },
  {
    first: "Aditya",
    last: "Joshi",
    dept: "Computer Science",
    cgpa: 8.6,
    email: "student11@abcu.edu",
  },
  {
    first: "Lakshmi",
    last: "Pillai",
    dept: "Electronics & Communication",
    cgpa: 7.9,
    email: "student12@abcu.edu",
  },
  {
    first: "Sanjay",
    last: "Bose",
    dept: "Computer Science",
    cgpa: 8.2,
    email: "student13@abcu.edu",
  },
  {
    first: "Pooja",
    last: "Shah",
    dept: "Computer Science",
    cgpa: 9.1,
    email: "student14@abcu.edu",
  },
  {
    first: "Nikhil",
    last: "Verma",
    dept: "Electronics & Communication",
    cgpa: 7.6,
    email: "student15@abcu.edu",
  },
  {
    first: "Kavya",
    last: "Nambiar",
    dept: "Computer Science",
    cgpa: 8.7,
    email: "student16@abcu.edu",
  },
  {
    first: "Harish",
    last: "Rao",
    dept: "Computer Science",
    cgpa: 8.0,
    email: "student17@abcu.edu",
  },
  {
    first: "Tanya",
    last: "Malhotra",
    dept: "Computer Science",
    cgpa: 9.3,
    email: "student18@abcu.edu",
  },
  {
    first: "Suresh",
    last: "Pandit",
    dept: "Electronics & Communication",
    cgpa: 7.4,
    email: "student19@abcu.edu",
  },
  {
    first: "Ritu",
    last: "Agarwal",
    dept: "Computer Science",
    cgpa: 8.4,
    email: "student20@abcu.edu",
  },
];

// ── Joe Anidas – real projects ─────────────────────────────────────────────────
const JOE_PROJECTS = [
  {
    title: "AcademIQ – Student Information System",
    description:
      "Full-stack MERN website with role-based access for admin, faculty, and students to manage reports, courses, and student/faculty information. Integrated authentication, REST APIs, and MongoDB for real-time data management.",
    techStack: ["MongoDB", "Express.js", "React.js", "Node.js", "JWT", "Vite"],
    role: "Full Stack Developer",
    duration: "2 months",
    githubLink: "https://github.com/joeanidas/academiq",
    liveLink: "https://academiq-demo.vercel.app",
    achievements:
      "Implemented role-based access control for three user types and real-time data management with REST APIs.",
    startDate: new Date("2025-01-01"),
    endDate: new Date("2025-03-01"),
  },
  {
    title: "Clarity-Docs – AI-Powered Document Simplifier",
    description:
      "Web app to simplify complex legal documents using Google Gemini API, Genkit flows, and Document AI for summaries, risk scores, timelines, and scenario analysis. Added secure authentication, multilingual summaries, term lookup, and negotiation tips.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Google Gemini API",
      "Genkit",
      "Document AI",
    ],
    role: "Full Stack Developer",
    duration: "2 months",
    githubLink: "https://github.com/joeanidas/clarity-docs",
    liveLink: "https://clarity-docs.vercel.app",
    achievements:
      "Empowered users with AI-driven legal document analysis including risk scoring and multilingual support.",
    startDate: new Date("2025-07-01"),
    endDate: new Date("2025-09-01"),
  },
  {
    title: "Anti-Fake – Certificate Verification DApp",
    description:
      "Blockchain-based credential verification platform using LUKSO Universal Profiles, Solidity, and Hardhat to issue NFT-based academic certificates. Leverages IPFS for decentralized storage and enables on-chain verification to prevent credential fraud.",
    techStack: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Solidity",
      "Hardhat",
      "IPFS",
      "LUKSO",
    ],
    role: "Blockchain Developer",
    duration: "2 months",
    githubLink: "https://github.com/joeanidas/anti-fake",
    liveLink: "https://anti-fake.vercel.app",
    achievements:
      "Designed NFT-based academic certificate issuance with on-chain verification to eliminate credential fraud.",
    startDate: new Date("2025-03-01"),
    endDate: new Date("2025-05-01"),
  },
];

// ── Joe Anidas – real certifications ──────────────────────────────────────────
const JOE_CERTIFICATIONS = [
  {
    name: "Data Structure and Algorithms using Java",
    issuingOrganization: "NPTEL",
    issuedDate: new Date("2025-11-01"),
    credentialId: "NPTEL-DSA-JAVA-2025",
    credentialUrl: "https://nptel.ac.in/certificates/",
    skills: ["Java", "Data Structures", "Algorithms"],
  },
  {
    name: "Full Stack Web Development",
    issuingOrganization: "Amazon / Coursera",
    issuedDate: new Date("2025-04-01"),
    credentialId: "COURSERA-AMZN-FSWD-2025",
    credentialUrl: "https://coursera.org/verify/",
    skills: ["React", "Node.js", "REST APIs", "AWS"],
  },
  {
    name: "Advanced MERN Development",
    issuingOrganization: "Infosys Springboard",
    issuedDate: new Date("2024-11-01"),
    credentialId: "INFOSYS-MERN-ADV-2024",
    credentialUrl: "https://infosysspringboard.com/certificates/",
    skills: ["MongoDB", "Express.js", "React.js", "Node.js"],
  },
  {
    name: "Master Course in Full Stack Development",
    issuingOrganization: "Great Learning",
    issuedDate: new Date("2024-09-01"),
    credentialId: "GL-FSDEV-2024",
    credentialUrl: "https://greatlearning.in/certificates/",
    skills: ["HTML", "CSS", "JavaScript", "React", "Node.js"],
  },
];

// ── Generic project samples for other students ─────────────────────────────────
const PROJECT_SAMPLES = [
  {
    title: "E-Commerce Platform",
    tech: ["React", "Node.js", "MongoDB", "Stripe"],
    status: "completed",
  },
  {
    title: "AI Resume Analyzer",
    tech: ["Python", "FastAPI", "Azure OpenAI", "React"],
    status: "completed",
  },
  {
    title: "Real-time Chat App",
    tech: ["React", "Socket.io", "Node.js", "Redis"],
    status: "completed",
  },
  {
    title: "Student Management System",
    tech: ["React", "Express", "PostgreSQL", "JWT"],
    status: "completed",
  },
  {
    title: "IoT Smart Home Dashboard",
    tech: ["React", "MQTT", "Node.js", "InfluxDB"],
    status: "completed",
  },
  {
    title: "ML Stock Predictor",
    tech: ["Python", "TensorFlow", "Pandas", "Flask"],
    status: "completed",
  },
];

const CERTIFICATIONS = [
  {
    name: "AWS Cloud Practitioner",
    issuingOrganization: "Amazon Web Services",
    skills: ["Cloud", "AWS", "Architecture"],
  },
  {
    name: "Meta Front-End Developer",
    issuingOrganization: "Meta / Coursera",
    skills: ["React", "JavaScript", "UI Development"],
  },
  {
    name: "Azure AI Fundamentals",
    issuingOrganization: "Microsoft",
    skills: ["Azure", "AI", "Machine Learning"],
  },
];

const ROADMAP_TRACKS = ["fullstack", "datascientist", "aiengineer"];

const seedStudents = async (inst1Arg) => {
  const inst1 = inst1Arg || (await Institution.findOne({ code: "ABCU" }));
  if (!inst1)
    throw new Error("Institution ABCU not found – run 01-seed-base first.");

  console.log("\n🎓  Creating 20 students with profiles & academic records...");
  const students = [];

  for (let i = 0; i < STUDENT_DATA.length; i++) {
    const sd = STUDENT_DATA[i];
    const isDemo = i === 0; // Joe Anidas is the demo student

    // ── User ────────────────────────────────────────────────────────────────
    const student = await User.create({
      firstName: sd.first,
      lastName: sd.last,
      email: sd.email,
      password: "student123",
      role: "student",
      institution: inst1._id,
      department: sd.dept,
      studentId: isDemo ? sd.studentId : `STU2024${String(i + 1).padStart(3, "0")}`,
      course: "B.Tech",
      semester: 7,
      phone: isDemo ? sd.phone : `98765${43200 + i}`,
      joiningDate: new Date("2022-08-01"),
      status: "active",
    });
    students.push(student);

    // ── Build semester records ───────────────────────────────────────────────
    // For Joe: use real SGPA progression targeting 8.5 cumulative CGPA
    // For others: derive from their cgpa with a simple formula
    const semesterRecords = [1, 2, 3, 4, 5, 6, 7].map((sem) => {
      const semIdx = sem - 1;
      const sgpa = isDemo
        ? JOE_SGPAS[semIdx]
        : parseFloat((sd.cgpa - 0.3 + sem * 0.05).toFixed(2));

      // IT subjects for Joe, CS/EC for others
      const prefix = isDemo
        ? "IT"
        : sd.dept === "Computer Science"
          ? "CS"
          : "EC";

      const itSubjects = [
        ["Problem Solving & Python", "Web Technologies", "Database Management Systems", "Data Structures"],
        ["Object Oriented Programming", "Computer Networks", "Operating Systems", "Software Engineering"],
        ["Full Stack Web Development", "Cloud Computing", "Algorithms", "Mobile Application Development"],
        ["Advanced Databases", "Microservices Architecture", "Artificial Intelligence", "DevOps Fundamentals"],
        ["React & Node.js Development", "System Design", "Blockchain Technology", "Machine Learning"],
        ["Project Management", "API Design & REST", "Security Engineering", "Distributed Systems"],
        ["Capstone Project", "Entrepreneurship & Innovation", "Professional Ethics", "Elective – AI/ML"],
      ];

      const subjectNames = isDemo
        ? itSubjects[semIdx]
        : [
            `${prefix} Core ${sem}A`,
            `${prefix} Core ${sem}B`,
            `Elective ${sem}`,
            "Communication Skills",
          ];

      const gradeFor = (marks) => {
        if (marks >= 91) return "O";
        if (marks >= 81) return "A+";
        if (marks >= 71) return "A";
        if (marks >= 61) return "B+";
        return "B";
      };

      return {
        semester: sem,
        sgpa,
        attendance: isDemo ? rand(88, 97) : rand(82, 97),
        backlogs: !isDemo && i === 18 && sem >= 5 ? 1 : 0,
        subjects: subjectNames.map((name, idx) => {
          const marks = isDemo
            ? rand(sgpa >= 8.8 ? 85 : sgpa >= 8.5 ? 80 : 75, 96)
            : rand(74, 96);
          return {
            name,
            code: `${prefix}${sem}${String(idx + 1).padStart(2, "0")}`,
            credits: idx === 0 ? 4 : 3,
            grade: gradeFor(marks),
            marks,
          };
        }),
      };
    });

    // ── StudentProfile ──────────────────────────────────────────────────────
    await StudentProfile.create({
      student: student._id,
      isPublic: true,
      bio: isDemo
        ? sd.bio
        : `${sd.first} is a ${sd.dept} student focused on building industry-ready skills through projects, coding practice, and internships.`,
      linkedinUrl: isDemo
        ? sd.linkedinUrl
        : `https://linkedin.com/in/${sd.first.toLowerCase()}-${sd.last.toLowerCase()}`,
      githubUrl: isDemo
        ? sd.githubUrl
        : `https://github.com/${sd.first.toLowerCase()}${i + 1}`,
      portfolioUrl: isDemo
        ? sd.portfolioUrl
        : `https://${sd.first.toLowerCase()}-${sd.last.toLowerCase()}.portfolio.dev`,
      phoneNumber: isDemo ? sd.phone : `98765${43200 + i}`,
      alternateEmail: isDemo
        ? "joeanidas.26it@licet.ac.in"
        : `${sd.first.toLowerCase()}.${sd.last.toLowerCase()}@gmail.com`,
      githubUsername: isDemo ? "joeanidas" : undefined,
      leetcodeUsername: isDemo ? "joeanidas" : undefined,
      onlineProfiles: isDemo
        ? {
            leetcode: sd.leetcodeUrl,
            github: sd.githubUrl,
            linkedin: sd.linkedinUrl,
            portfolio: sd.portfolioUrl,
          }
        : {},
      codingStats: isDemo
        ? {
            easy: 45,
            medium: 28,
            hard: 7,
            totalSolved: 80,
            streak: 12,
            ranking: 185000,
            links: { leetcode: sd.leetcodeUrl },
          }
        : { easy: 0, medium: 0, hard: 0, totalSolved: 0 },
      overallCGPA: isDemo ? joeCumulativeCGPA(6) : sd.cgpa, // CGPA after 7 sems
      totalBacklogs: !isDemo && i === 18 ? 1 : 0,
      semesters: semesterRecords.slice(0, 6), // embedded semesters 1-6 (7th in AcademicRecord)
      skills: isDemo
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
            { name: "Git", category: "Tool", proficiency: 4 },
          ],
      projects: isDemo
        ? JOE_PROJECTS
        : [
            {
              title: PROJECT_SAMPLES[i % PROJECT_SAMPLES.length].title,
              description:
                "Full-featured academic project with real-world use-cases.",
              techStack: PROJECT_SAMPLES[i % PROJECT_SAMPLES.length].tech,
              role: "Full Stack Developer",
              duration: `${rand(2, 5)} months`,
              githubLink: `https://github.com/${sd.first.toLowerCase()}${i + 1}/${PROJECT_SAMPLES[i % PROJECT_SAMPLES.length].title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
              liveLink: "https://demo.skillsage.app",
              achievements:
                "Improved performance and implemented end-to-end user workflows.",
              startDate: new Date("2024-01-01"),
              endDate: new Date("2024-04-30"),
            },
          ],
      internships: isDemo
        ? [
            {
              company: "Banana Threads",
              role: "Front End Developer Intern",
              description:
                "Redesigned the company's Shopify storefront using HTML, CSS, JavaScript, and Liquid, significantly improving the UI/UX with responsive layouts and interactive animations. Enhanced product pages, optimized mobile experience, and integrated Shopify CMS with hover effects.",
              techStack: ["HTML", "CSS", "JavaScript", "Liquid", "Shopify"],
              duration: "2 months",
              location: "Chennai",
              mode: "On-site",
              stipend: 8000,
              startDate: new Date("2025-05-01"),
              endDate: new Date("2025-06-30"),
              certificateLink: "https://example.com/certificates/banana-threads.pdf",
              achievements:
                "Improved UI/UX with responsive layouts, interactive animations, and Shopify CMS integration.",
            },
            {
              company: "Data Corp",
              role: "Software Developer Intern",
              description:
                "Improved a web-based real estate registration management system using CodeIgniter 3, PHP, MySQL, and jQuery. Implemented key modules for plot registration, customer information, payment tracking, and document uploads.",
              techStack: ["PHP", "CodeIgniter 3", "MySQL", "jQuery", "HTML", "CSS"],
              duration: "4 months",
              location: "Chennai",
              mode: "On-site",
              stipend: 12000,
              startDate: new Date("2025-01-01"),
              endDate: new Date("2025-04-30"),
              certificateLink: "https://example.com/certificates/data-corp.pdf",
              achievements:
                "Improved process efficiency and data security through key module implementations.",
            },
          ]
        : i < 14
          ? [
              {
                company: pick([
                  "Google",
                  "Microsoft",
                  "Amazon",
                  "Infosys",
                  "TCS",
                  "Wipro",
                  "Zoho",
                  "PhonePe",
                ]),
                role: pick([
                  "SDE Intern",
                  "Data Science Intern",
                  "Full Stack Intern",
                  "ML Intern",
                  "Backend Intern",
                ]),
                description:
                  "Worked on production systems; contributed to core features and performance improvements.",
                techStack: pick([
                  ["React", "Node.js", "MongoDB"],
                  ["Python", "FastAPI", "PostgreSQL"],
                  ["Java", "Spring Boot", "MySQL"],
                ]),
                duration: `${pick([1, 2, 3])} months`,
                location: pick([
                  "Remote",
                  "Bangalore",
                  "Hyderabad",
                  "Chennai",
                  "Pune",
                ]),
                mode: pick(["On-site", "Remote", "Hybrid"]),
                stipend: rand(12000, 65000),
                startDate: new Date("2024-05-01"),
                endDate: new Date("2024-07-31"),
                certificateLink:
                  "https://example.com/certificates/internship.pdf",
                achievements:
                  "Delivered production-ready features and collaborated with mentor-led sprint teams.",
              },
            ]
          : [],
      activities: isDemo
        ? [
            {
              name: "Developer Community",
              category: "Technical",
              role: "Member",
              description:
                "Actively participated in developer community events, workshops, and peer learning sessions focused on MERN stack and blockchain development.",
              achievement:
                "Contributed to open-source projects and organized coding workshops.",
              date: new Date("2024-08-01"),
              duration: "Ongoing",
            },
            {
              name: "Coding Club",
              category: "Technical",
              role: "Coordinator",
              description:
                "Coordinated coding club activities including competitive programming sessions and project showcases.",
              achievement: "Organized 3 inter-department hackathons.",
              date: new Date("2023-09-01"),
              duration: "1 year",
            },
          ]
        : [
            {
              name: pick([
                "Coding Club",
                "IEEE Student Chapter",
                "Developer Community",
                "Entrepreneurship Cell",
              ]),
              category: pick(["Technical", "Leadership", "Social Service"]),
              role: pick(["Member", "Coordinator", "Lead"]),
              description:
                "Actively participated in student-led initiatives and peer learning activities.",
              achievement: "Organized workshops and hack sessions.",
              date: new Date("2024-02-14"),
              duration: "6 months",
            },
          ],
      hackathons: isDemo
        ? [
            {
              name: "Smart India Hackathon 2024",
              organizer: "Government of India",
              description:
                "Built a decentralized credential verification system using blockchain to prevent academic fraud.",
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
              description:
                "Developed an AI-powered document simplifier for legal documents using Google Gemini API.",
              techStack: ["Next.js", "TypeScript", "Google Gemini API", "Tailwind CSS"],
              teamSize: 3,
              achievement: "Winner",
              prize: "INR 15000",
              projectLink: "https://github.com/joeanidas/clarity-docs",
              certificateLink: "https://example.com/certificates/licet-hack.pdf",
              date: new Date("2024-03-15"),
            },
          ]
        : i < 12
          ? [
              {
                name: pick([
                  "Smart India Hackathon",
                  "Hack The Future",
                  "CodeSprint University Challenge",
                ]),
                organizer: pick([
                  "Government of India",
                  "College Tech Club",
                  "Industry Partner",
                ]),
                description:
                  "Built an MVP solution under time constraints with a cross-functional team.",
                techStack: pick([
                  ["React", "Node.js", "MongoDB"],
                  ["Python", "FastAPI", "Azure OpenAI"],
                  ["Flutter", "Firebase", "TensorFlow Lite"],
                ]),
                teamSize: rand(3, 5),
                achievement: i < 4 ? "Winner" : "Participant",
                prize: i < 4 ? `INR ${rand(10000, 50000)}` : undefined,
                projectLink: "https://github.com/skillsage/hackathon-project",
                certificateLink:
                  "https://example.com/certificates/hackathon.pdf",
                date: new Date("2024-09-10"),
              },
            ]
          : [],
      publications: !isDemo && i < 6
        ? [
            {
              title: `${sd.first}'s Research on ${sd.dept === "Computer Science" ? "Applied AI Systems" : "Embedded Intelligence"}`,
              authors: [`${sd.first} ${sd.last}`, "Faculty Mentor"],
              conference: "National Student Research Symposium",
              publicationType: "Conference",
              publicationLink: "https://example.com/publication.pdf",
              abstract:
                "A student-led research paper exploring practical system implementation and evaluation.",
              publishedDate: new Date("2024-11-20"),
              status: "Published",
            },
          ]
        : [],
      certifications: isDemo
        ? JOE_CERTIFICATIONS
        : CERTIFICATIONS.slice(0, i % 2 === 0 ? 3 : 2).map((cert, index) => ({
            name: cert.name,
            issuingOrganization: cert.issuingOrganization,
            issuedDate: new Date(2024, index, 15 + index),
            credentialId: `CERT-${i + 1}-${index + 1}`,
            credentialUrl: `https://example.com/certificates/${i + 1}-${index + 1}`,
            skills: cert.skills,
          })),
      placementOpted: true,
      resume: {
        url: `https://example.com/resumes/${student._id}.pdf`,
        fileName: isDemo ? "Joe_Anidas_Resume.pdf" : `${sd.first}_${sd.last}_Resume.pdf`,
        uploadedAt: new Date("2025-01-10"),
      },
      careerPreferences: isDemo
        ? {
            targetRoles: [
              "Full Stack Developer",
              "MERN Stack Developer",
              "Software Engineer",
              "Frontend Developer",
            ],
            preferredLocations: ["Chennai", "Bangalore", "Remote"],
            expectedSalary: "8 LPA+",
            willingToRelocate: true,
            noticePeriod: "Immediate",
          }
        : {
            targetRoles: [
              "Software Engineer",
              "Full Stack Developer",
              "Product Engineer",
            ],
            preferredLocations: ["Bangalore", "Hyderabad", "Remote"],
            expectedSalary: sd.cgpa >= 9 ? "20 LPA+" : "10 LPA+",
            willingToRelocate: true,
            noticePeriod: "Immediate",
          },
      roadmapProgress: {
        selectedTrack: isDemo ? "fullstack" : ROADMAP_TRACKS[i % ROADMAP_TRACKS.length],
        completedTopics: isDemo
          ? {
              basics: true,
              dsa: true,
              sql: true,
              projects: true,
              systemDesign: false,
              aptitude: true,
            }
          : {
              basics: true,
              dsa: i < 15,
              sql: i < 17,
              projects: i < 14,
              systemDesign: i < 8,
              aptitude: i < 18,
            },
        lastUpdatedAt: new Date("2025-02-20"),
      },
    });

    // ── AcademicRecords — 7 semesters ───────────────────────────────────────
    const prefix = isDemo ? "IT" : sd.dept === "Computer Science" ? "CS" : "EC";

    // IT subject names per semester for Joe
    const itSubjectsBySem = [
      ["Problem Solving & Python", "Web Technologies", "Database Management Systems", "Data Structures"],
      ["Object Oriented Programming", "Computer Networks", "Operating Systems", "Software Engineering"],
      ["Full Stack Web Development", "Cloud Computing", "Algorithms", "Mobile Application Development"],
      ["Advanced Databases", "Microservices Architecture", "Artificial Intelligence", "DevOps Fundamentals"],
      ["React & Node.js Development", "System Design", "Blockchain Technology", "Machine Learning"],
      ["Project Management", "API Design & REST", "Security Engineering", "Distributed Systems"],
      ["Capstone Project", "Entrepreneurship & Innovation", "Professional Ethics", "Elective – AI/ML"],
    ];

    const gradeFor = (marks) => {
      if (marks >= 91) return "O";
      if (marks >= 81) return "A+";
      if (marks >= 71) return "A";
      if (marks >= 61) return "B+";
      return "B";
    };

    for (const sem of [1, 2, 3, 4, 5, 6, 7]) {
      const semIdx = sem - 1;
      const sgpa = isDemo
        ? JOE_SGPAS[semIdx]
        : parseFloat((sd.cgpa - 0.4 + sem * 0.06).toFixed(2));
      const cgpaAtSem = isDemo ? joeCumulativeCGPA(semIdx) : sd.cgpa;

      const subjectNames = isDemo
        ? itSubjectsBySem[semIdx]
        : [
            `Core ${prefix} ${sem}A`,
            `Core ${prefix} ${sem}B`,
            `Elective ${sem}`,
            "Communication Skills",
          ];

      await AcademicRecord.create({
        student: student._id,
        institution: inst1._id,
        semester: sem,
        year: sem <= 2 ? "2022-23" : sem <= 4 ? "2023-24" : "2024-25",
        subjects: subjectNames.map((name, idx) => {
          const marks = isDemo
            ? rand(sgpa >= 8.8 ? 85 : sgpa >= 8.5 ? 80 : 75, 96)
            : rand(idx === 0 ? 75 : 68, idx === 0 ? 98 : 96);
          return {
            name,
            code: `${prefix}${sem}${String(idx + 1).padStart(2, "0")}`,
            grade: gradeFor(marks),
            credits: idx === 0 ? 4 : 3,
            score: marks,
          };
        }),
        sgpa,
        cgpa: cgpaAtSem,
        attendance: isDemo ? rand(88, 97) : rand(80, 98),
        status: sem <= 6 ? "completed" : "current",
      });
    }

    process.stdout.write(`   ✔  ${sd.first} ${sd.last} (${sd.email})\n`);
  }

  console.log("✅  Students seed done.\n");
  return { students, STUDENT_DATA };
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await User.deleteMany({ role: "student" });
    await StudentProfile.deleteMany({});
    await AcademicRecord.deleteMany({});
    await seedStudents();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedStudents, STUDENT_DATA };
