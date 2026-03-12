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

const STUDENT_DATA = [
  {
    first: "Arjun",
    last: "Sharma",
    dept: "Computer Science",
    cgpa: 9.2,
    email: "student1@abcu.edu",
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

    // ── User ────────────────────────────────────────────────────────────────
    const student = await User.create({
      firstName: sd.first,
      lastName: sd.last,
      email: sd.email,
      password: "student123",
      role: "student",
      institution: inst1._id,
      department: sd.dept,
      studentId: `STU2024${String(i + 1).padStart(3, "0")}`,
      course: "B.Tech",
      semester: 7,
      phone: `98765${43200 + i}`,
      joiningDate: new Date("2022-08-01"),
      status: "active",
    });
    students.push(student);

    // ── StudentProfile ──────────────────────────────────────────────────────
    await StudentProfile.create({
      student: student._id,
      isPublic: true,
      bio: `${sd.first} is a ${sd.dept} student focused on building industry-ready skills through projects, coding practice, and internships.`,
      linkedinUrl: `https://linkedin.com/in/${sd.first.toLowerCase()}-${sd.last.toLowerCase()}`,
      githubUrl: `https://github.com/${sd.first.toLowerCase()}${i + 1}`,
      portfolioUrl: `https://${sd.first.toLowerCase()}-${sd.last.toLowerCase()}.portfolio.dev`,
      phoneNumber: `98765${43200 + i}`,
      alternateEmail: `${sd.first.toLowerCase()}.${sd.last.toLowerCase()}@gmail.com`,
      overallCGPA: sd.cgpa,
      totalBacklogs: i === 18 ? 1 : 0,
      semesters: [1, 2, 3, 4, 5, 6].map((sem) => ({
        semester: sem,
        sgpa: parseFloat((sd.cgpa - 0.3 + sem * 0.05).toFixed(2)),
        attendance: rand(82, 97),
        backlogs: i === 18 && sem >= 5 ? 1 : 0,
        subjects: [
          {
            name: `${sd.dept === "Computer Science" ? "Data Structures" : "Signals & Systems"}`,
            code: `${sd.dept === "Computer Science" ? "CS" : "EC"}${sem}11`,
            credits: 4,
            grade: sd.cgpa >= 9 ? "O" : sd.cgpa >= 8 ? "A+" : "A",
            marks: rand(74, 96),
          },
          {
            name: `${sd.dept === "Computer Science" ? "Database Systems" : "Microprocessors"}`,
            code: `${sd.dept === "Computer Science" ? "CS" : "EC"}${sem}12`,
            credits: 3,
            grade: sd.cgpa >= 8.5 ? "A+" : "A",
            marks: rand(70, 94),
          },
        ],
      })),
      skills: [
        { name: "JavaScript", category: "Programming", proficiency: 4 },
        { name: "Python", category: "Programming", proficiency: 4 },
        { name: "React", category: "Framework", proficiency: 3 },
        { name: "SQL", category: "Database", proficiency: 4 },
        { name: "Git", category: "Tool", proficiency: 4 },
      ],
      projects: [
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
      internships:
        i < 14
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
      activities: [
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
      hackathons:
        i < 12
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
      publications:
        i < 6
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
      certifications: CERTIFICATIONS.slice(0, i % 2 === 0 ? 3 : 2).map(
        (cert, index) => ({
          name: cert.name,
          issuingOrganization: cert.issuingOrganization,
          issuedDate: new Date(2024, index, 15 + index),
          credentialId: `CERT-${i + 1}-${index + 1}`,
          credentialUrl: `https://example.com/certificates/${i + 1}-${index + 1}`,
          skills: cert.skills,
        }),
      ),
      placementOpted: true,
      resume: {
        url: `https://example.com/resumes/${student._id}.pdf`,
        fileName: `${sd.first}_${sd.last}_Resume.pdf`,
        uploadedAt: new Date("2025-01-10"),
      },
      careerPreferences: {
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
        selectedTrack: ROADMAP_TRACKS[i % ROADMAP_TRACKS.length],
        completedTopics: {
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
    const prefix = sd.dept === "Computer Science" ? "CS" : "EC";
    for (const sem of [1, 2, 3, 4, 5, 6, 7]) {
      await AcademicRecord.create({
        student: student._id,
        institution: inst1._id,
        semester: sem,
        year: sem <= 2 ? "2022-23" : sem <= 4 ? "2023-24" : "2024-25",
        subjects: [
          {
            name: `Core ${prefix} ${sem}A`,
            code: `${prefix}${sem}01`,
            grade: sd.cgpa >= 9 ? "A+" : "A",
            credits: 4,
            score: rand(75, 98),
          },
          {
            name: `Core ${prefix} ${sem}B`,
            code: `${prefix}${sem}02`,
            grade: sd.cgpa >= 8 ? "A" : "B+",
            credits: 3,
            score: rand(68, 92),
          },
          {
            name: `Elective ${sem}`,
            code: `EL${sem}01`,
            grade: "A",
            credits: 3,
            score: rand(72, 96),
          },
          {
            name: "Communication Skills",
            code: `HS${sem}01`,
            grade: "A+",
            credits: 2,
            score: rand(80, 99),
          },
        ],
        sgpa: parseFloat((sd.cgpa - 0.4 + sem * 0.06).toFixed(2)),
        cgpa: sd.cgpa,
        attendance: rand(80, 98),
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
