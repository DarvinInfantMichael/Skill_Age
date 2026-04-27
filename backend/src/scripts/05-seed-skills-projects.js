/**
 * 05-seed-skills-projects.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  8-15 Skills + 2-3 Projects per student  (Week 8 — 23/02/26)
 *
 * Requires: students already in DB
 * Run standalone:  node scripts/05-seed-skills-projects.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB, rand } = require("./shared");

const User = require("../models/User");
const StudentProfile = require("../models/StudentProfile");
const { Skill, Project } = require("../models/SkillProject");

const SKILL_POOLS = {
  technical: [
    { name: "Data Structures & Algorithms", proficiency: 85 },
    { name: "System Design", proficiency: 70 },
    { name: "Operating Systems", proficiency: 75 },
    { name: "Computer Networks", proficiency: 68 },
    { name: "Database Management", proficiency: 80 },
    { name: "Object-Oriented Programming", proficiency: 88 },
    { name: "Design Patterns", proficiency: 65 },
  ],
  language: [
    { name: "Python", proficiency: 90 },
    { name: "JavaScript", proficiency: 88 },
    { name: "Java", proficiency: 82 },
    { name: "C++", proficiency: 75 },
    { name: "TypeScript", proficiency: 78 },
    { name: "Go", proficiency: 60 },
    { name: "Rust", proficiency: 50 },
    { name: "SQL", proficiency: 85 },
  ],
  framework: [
    { name: "React.js", proficiency: 87 },
    { name: "Node.js", proficiency: 83 },
    { name: "Express.js", proficiency: 80 },
    { name: "Django", proficiency: 72 },
    { name: "Spring Boot", proficiency: 65 },
    { name: "Next.js", proficiency: 78 },
    { name: "FastAPI", proficiency: 70 },
    { name: "Flutter", proficiency: 62 },
  ],
  tools: [
    { name: "Git & GitHub", proficiency: 92 },
    { name: "Docker", proficiency: 70 },
    { name: "AWS", proficiency: 65 },
    { name: "VS Code", proficiency: 95 },
    { name: "Postman", proficiency: 88 },
    { name: "Linux", proficiency: 75 },
    { name: "Kubernetes", proficiency: 55 },
    { name: "CI/CD (Jenkins)", proficiency: 60 },
  ],
  soft: [
    { name: "Problem Solving", proficiency: 88 },
    { name: "Team Collaboration", proficiency: 90 },
    { name: "Communication", proficiency: 85 },
    { name: "Time Management", proficiency: 80 },
    { name: "Critical Thinking", proficiency: 83 },
    { name: "Agile / Scrum", proficiency: 75 },
  ],
};

const PROJECT_POOL = [
  {
    title: "E-Commerce Platform",
    desc: "Full-stack e-commerce with payment gateway, cart management, and admin analytics panel.",
    tech: ["React", "Node.js", "MongoDB", "Stripe", "Redux"],
    github: "https://github.com/skillsage/ecommerce",
    live: "https://ecommerce-demo.vercel.app",
    status: "completed",
  },
  {
    title: "AI Resume Analyzer",
    desc: "NLP-powered resume scoring and ATS optimization tool built with Python and Azure OpenAI.",
    tech: ["Python", "FastAPI", "Azure OpenAI", "React", "MongoDB"],
    github: "https://github.com/skillsage/resume-ai",
    status: "completed",
  },
  {
    title: "Real-time Chat App",
    desc: "WebSocket-based group chat application with rooms, file sharing, and persistent history.",
    tech: ["React", "Socket.io", "Node.js", "Redis", "PostgreSQL"],
    github: "https://github.com/skillsage/chat-app",
    live: "https://chat-demo.netlify.app",
    status: "completed",
  },
  {
    title: "Student Management System",
    desc: "Complete ERP for managing students, courses, grades, attendance, and fee records.",
    tech: ["React", "Express", "PostgreSQL", "JWT", "Tailwind"],
    github: "https://github.com/skillsage/sms",
    status: "completed",
  },
  {
    title: "IoT Smart Home Dashboard",
    desc: "Real-time IoT device monitoring with sensor data visualization and remote control.",
    tech: ["React", "MQTT", "Node.js", "InfluxDB", "Grafana"],
    github: "https://github.com/skillsage/iot-dashboard",
    status: "completed",
  },
  {
    title: "Blockchain Voting System",
    desc: "Decentralized voting dApp using Ethereum smart contracts ensuring full transparency.",
    tech: ["Solidity", "React", "Web3.js", "Hardhat", "IPFS"],
    github: "https://github.com/skillsage/voting-dapp",
    status: "in-progress",
  },
  {
    title: "ML Stock Predictor",
    desc: "LSTM neural network for stock price prediction with backtesting and portfolio analytics.",
    tech: ["Python", "TensorFlow", "Pandas", "Flask", "Chart.js"],
    github: "https://github.com/skillsage/stock-ml",
    status: "completed",
  },
  {
    title: "DevOps CI/CD Pipeline",
    desc: "Full CI/CD infrastructure using Jenkins, Docker, and Kubernetes deployed on AWS EKS.",
    tech: ["Jenkins", "Docker", "Kubernetes", "AWS", "Terraform"],
    github: "https://github.com/skillsage/cicd",
    status: "completed",
  },
  {
    title: "Social Media Analytics Dashboard",
    desc: "Multi-platform social media metrics aggregator with AI-powered trend insights.",
    tech: ["Python", "React", "MongoDB", "D3.js", "FastAPI"],
    github: "https://github.com/skillsage/analytics",
    status: "completed",
  },
  {
    title: "Mobile Fitness Tracker",
    desc: "React Native fitness app with workout plans, progress tracking, and wearable sync.",
    tech: ["React Native", "Firebase", "Node.js", "HealthKit"],
    github: "https://github.com/skillsage/fitness-app",
    status: "in-progress",
  },
];

const pickRoleFromTech = (tech = []) => {
  if (tech.includes("React") || tech.includes("Next.js"))
    return "Frontend Developer";
  if (
    tech.includes("Node.js") ||
    tech.includes("Express") ||
    tech.includes("FastAPI")
  )
    return "Full Stack Developer";
  if (tech.includes("TensorFlow") || tech.includes("Pandas"))
    return "ML Engineer";
  if (
    tech.includes("Docker") ||
    tech.includes("Kubernetes") ||
    tech.includes("Terraform")
  )
    return "DevOps Engineer";
  return "Software Developer";
};

const shuffle = (arr) => [...arr].sort(() => 0.5 - Math.random());

const seedSkillsProjects = async (studentsArg) => {
  const students = studentsArg || (await User.find({ role: "student" }));
  if (!students.length)
    throw new Error("No students found – run 04-seed-students first.");

  console.log(
    `\n🎯  Seeding skills & projects for ${students.length} students...`,
  );

  for (let i = 0; i < students.length; i++) {
    const stu = students[i];
    const profile = await StudentProfile.findOne({ student: stu._id });

    // Skip the demo student (Joe Anidas, student1@abcu.edu) — already seeded with real data
    // BUT still seed the standalone Skill/Project collection entries for him
    if (stu.email === "student1@abcu.edu") {
      // Seed standalone Skill collection entries for Joe
      const joeSkills = [
        { name: "JavaScript", category: "language", proficiency: 95, verified: true },
        { name: "Java", category: "language", proficiency: 82, verified: true },
        { name: "TypeScript", category: "language", proficiency: 80, verified: true },
        { name: "SQL", category: "language", proficiency: 78, verified: true },
        { name: "React.js", category: "framework", proficiency: 92, verified: true },
        { name: "Next.js", category: "framework", proficiency: 85, verified: true },
        { name: "Express.js", category: "framework", proficiency: 90, verified: true },
        { name: "Node.js", category: "framework", proficiency: 90, verified: true },
        { name: "Data Structures & Algorithms", category: "technical", proficiency: 80, verified: true },
        { name: "Object-Oriented Programming", category: "technical", proficiency: 88, verified: true },
        { name: "Database Management", category: "technical", proficiency: 85, verified: true },
        { name: "Git & GitHub", category: "tools", proficiency: 95, verified: true },
        { name: "VS Code", category: "tools", proficiency: 98, verified: false },
        { name: "Postman", category: "tools", proficiency: 88, verified: false },
        { name: "AWS", category: "tools", proficiency: 65, verified: false },
        { name: "Problem Solving", category: "soft", proficiency: 88, verified: false },
        { name: "Team Collaboration", category: "soft", proficiency: 90, verified: false },
      ];
      for (const sk of joeSkills) {
        await Skill.create({ student: stu._id, name: sk.name, category: sk.category, proficiency: sk.proficiency, verified: sk.verified });
      }

      // Seed standalone Project collection entries for Joe
      const joeProjects = [
        {
          title: "AcademIQ – Student Information System",
          description: "Full-stack MERN website with role-based access for admin, faculty, and students to manage reports, courses, and student/faculty information. Integrated authentication, REST APIs, and MongoDB for real-time data management.",
          technologies: ["MongoDB", "Express.js", "React.js", "Node.js", "JWT", "Vite"],
          githubUrl: "https://github.com/joeanidas/academiq",
          liveUrl: "https://academiq-demo.vercel.app",
          status: "completed",
          startDate: new Date("2025-01-01"),
          endDate: new Date("2025-03-01"),
        },
        {
          title: "Clarity-Docs – AI-Powered Document Simplifier",
          description: "Web app to simplify complex legal documents using Google Gemini API, Genkit flows, and Document AI for summaries, risk scores, timelines, and scenario analysis.",
          technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Google Gemini API", "Genkit", "Document AI"],
          githubUrl: "https://github.com/joeanidas/clarity-docs",
          liveUrl: "https://clarity-docs.vercel.app",
          status: "completed",
          startDate: new Date("2025-07-01"),
          endDate: new Date("2025-09-01"),
        },
        {
          title: "Anti-Fake – Certificate Verification DApp",
          description: "Blockchain-based credential verification platform using LUKSO Universal Profiles, Solidity, and Hardhat to issue NFT-based academic certificates. Leverages IPFS for decentralized storage.",
          technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Solidity", "Hardhat", "IPFS", "LUKSO"],
          githubUrl: "https://github.com/joeanidas/anti-fake",
          liveUrl: "https://anti-fake.vercel.app",
          status: "completed",
          startDate: new Date("2025-03-01"),
          endDate: new Date("2025-05-01"),
        },
      ];
      for (const proj of joeProjects) {
        await Project.create({ student: stu._id, ...proj });
      }

      process.stdout.write(`   ✔  Joe Anidas – standalone Skill & Project entries seeded\n`);
      continue;
    }

    const embeddedSkills = [];
    const embeddedProjects = [];

    // ── Skills ───────────────────────────────────────────────────────────────
    const picked = [
      ...shuffle(SKILL_POOLS.technical).slice(0, rand(2, 4)),
      ...shuffle(SKILL_POOLS.language).slice(0, rand(2, 3)),
      ...shuffle(SKILL_POOLS.framework).slice(0, rand(2, 3)),
      ...shuffle(SKILL_POOLS.tools).slice(0, rand(2, 3)),
      ...shuffle(SKILL_POOLS.soft).slice(0, rand(2, 3)),
    ];

    // Derive category from which pool the skill came from
    const catOf = (s) => {
      if (SKILL_POOLS.technical.some((x) => x.name === s.name))
        return "technical";
      if (SKILL_POOLS.language.some((x) => x.name === s.name))
        return "language";
      if (SKILL_POOLS.framework.some((x) => x.name === s.name))
        return "framework";
      if (SKILL_POOLS.tools.some((x) => x.name === s.name)) return "tools";
      return "soft";
    };

    for (const sk of picked) {
      const standaloneProficiency = rand(
        Math.max(40, sk.proficiency - 20),
        Math.min(100, sk.proficiency + 8),
      );
      await Skill.create({
        student: stu._id,
        name: sk.name,
        category: catOf(sk),
        proficiency: standaloneProficiency,
        verified: Math.random() > 0.4,
      });

      embeddedSkills.push({
        name: sk.name,
        category:
          catOf(sk) === "language"
            ? "Programming"
            : catOf(sk) === "framework"
              ? "Framework"
              : catOf(sk) === "tools"
                ? "Tool"
                : catOf(sk) === "technical"
                  ? "Other"
                  : "Other",
        proficiency: Math.max(
          1,
          Math.min(5, Math.round(standaloneProficiency / 20)),
        ),
      });
    }

    // ── Projects ─────────────────────────────────────────────────────────────
    const numProjects = rand(2, 3);
    for (let p = 0; p < numProjects; p++) {
      const proj = PROJECT_POOL[(i + p) % PROJECT_POOL.length];
      const isCompleted = proj.status === "completed";
      const startDate = new Date(Date.now() - rand(60, 300) * 86_400_000);
      await Project.create({
        student: stu._id,
        title: proj.title,
        description: proj.desc,
        technologies: proj.tech,
        githubUrl: proj.github,
        liveUrl: proj.live || undefined,
        status: proj.status,
        startDate,
        endDate: isCompleted
          ? new Date(startDate.getTime() + rand(30, 90) * 86_400_000)
          : undefined,
      });

      embeddedProjects.push({
        title: proj.title,
        description: proj.desc,
        techStack: proj.tech,
        role: pickRoleFromTech(proj.tech),
        duration: `${rand(2, 6)} months`,
        githubLink: proj.github,
        liveLink: proj.live || undefined,
        achievements:
          "Designed, implemented, tested, and documented the project end-to-end.",
        startDate,
        endDate: isCompleted
          ? new Date(startDate.getTime() + rand(30, 90) * 86_400_000)
          : undefined,
        isOngoing: !isCompleted,
      });
    }

    if (profile) {
      profile.skills = embeddedSkills;
      profile.projects = embeddedProjects;
      await profile.save();
    }
  }

  console.log("✅  Skills & projects seed done.\n");
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await Skill.deleteMany({});
    await Project.deleteMany({});
    await seedSkillsProjects();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedSkillsProjects };
