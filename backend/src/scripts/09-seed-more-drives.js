/**
 * 09-seed-more-drives.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  6 new Recruiter users + RecruiterProfiles (Zoho, Swiggy, Razorpay,
 *         Deloitte, Accenture, PhonePe)
 *         + 8 new PlacementDrives (mix of Full-time, Internship, jobs)
 *         + Applications ensuring Joe Anidas (demo student) attends 10+ drives
 *         + InterviewExperiences + CompanyReviews for all new drives by Joe
 *
 * Requires: all earlier seeds (01–08) already run
 * Run standalone:  node src/scripts/09-seed-more-drives.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require("mongoose");
const { connectDB, disconnectDB, rand, daysFromNow } = require("./shared");

const User = require("../models/User");
const Institution = require("../models/Institution");
const RecruiterProfile = require("../models/RecruiterProfile");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");
const InterviewExperience = require("../models/InterviewExperience");
const CompanyReview = require("../models/CompanyReview");

// ── New Recruiters ────────────────────────────────────────────────────────────
const NEW_RECRUITER_DATA = [
  {
    first: "Sridhar",
    last: "Vembu",
    email: "campus@zoho.com",
    company: "Zoho",
    industry: "SaaS / Technology",
    loc: "Chennai, India",
    size: "10000+",
    desc: "Zoho builds business software used by 100M+ users worldwide. Known for bootstrapped culture and deep engineering.",
    website: "https://zoho.com/careers",
    linkedin: "https://linkedin.com/company/zoho",
    contact: "campus@zoho.com",
  },
  {
    first: "Nandita",
    last: "Sharma",
    email: "talent@swiggy.in",
    company: "Swiggy",
    industry: "Food Tech / Logistics",
    loc: "Bangalore, India",
    size: "5001-10000",
    desc: "India's leading food delivery platform. Building the future of hyperlocal commerce.",
    website: "https://careers.swiggy.com",
    linkedin: "https://linkedin.com/company/swiggy",
    contact: "campus@swiggy.in",
  },
  {
    first: "Harshil",
    last: "Mathur",
    email: "hiring@razorpay.com",
    company: "Razorpay",
    industry: "Fintech",
    loc: "Bangalore, India",
    size: "1001-5000",
    desc: "India's leading full-stack payments and business banking platform powering 8M+ businesses.",
    website: "https://razorpay.com/jobs",
    linkedin: "https://linkedin.com/company/razorpay",
    contact: "campus@razorpay.com",
  },
  {
    first: "Punit",
    last: "Renjen",
    email: "campus@deloitte.com",
    company: "Deloitte",
    industry: "Consulting / Technology",
    loc: "Mumbai / Hyderabad, India",
    size: "10000+",
    desc: "Deloitte is a global leader in audit, consulting, financial advisory, risk advisory, and tax services.",
    website: "https://deloitte.com/careers",
    linkedin: "https://linkedin.com/company/deloitte",
    contact: "campus@deloitte.com",
  },
  {
    first: "Rekha",
    last: "Menon",
    email: "freshers@accenture.com",
    company: "Accenture",
    industry: "IT Services / Consulting",
    loc: "Bangalore / Chennai / Pune",
    size: "10000+",
    desc: "Accenture is a global professional services company with capabilities in digital, cloud, and security.",
    website: "https://accenture.com/careers",
    linkedin: "https://linkedin.com/company/accenture",
    contact: "campus@accenture.com",
  },
  {
    first: "Sameer",
    last: "Nigam",
    email: "campus@phonepe.com",
    company: "PhonePe",
    industry: "Fintech / Payments",
    loc: "Bangalore, India",
    size: "1001-5000",
    desc: "PhonePe is India's leading digital payments platform with 500M+ registered users.",
    website: "https://phonepe.com/careers",
    linkedin: "https://linkedin.com/company/phonepe",
    contact: "campus@phonepe.com",
  },
];

// ── New Drive Definitions ─────────────────────────────────────────────────────
const NEW_DRIVE_DEFS = [
  {
    key: "zoho",
    company: "Zoho",
    title: "Member Technical Staff",
    desc: "Join Zoho's core product engineering team. Build SaaS products used by millions of businesses globally. No VC funding – pure engineering culture.",
    type: "Full-time",
    cgpa: 7.0,
    maxBacklogs: 1,
    salary: { min: 700000, max: 1200000, currency: "INR" },
    stipend: null,
    locations: ["Chennai", "Coimbatore"],
    mode: "On-site",
    status: "Active",
    deadline: daysFromNow(80),
    drive: daysFromNow(90),
    rounds: [
      { name: "Written Test", description: "Aptitude + Programming MCQs", duration: "90 mins" },
      { name: "Coding Round", description: "2 programming problems in any language", duration: "60 mins" },
      { name: "Technical Interview", description: "CS fundamentals + project discussion", duration: "60 mins" },
      { name: "HR Interview", description: "Culture fit and career goals", duration: "30 mins" },
    ],
    skills: ["Java", "C++", "Problem Solving", "OOP"],
    benefits: ["Health Insurance", "Profit Sharing", "Free Meals", "Learning Budget"],
    totalApps: 16, shortlisted: 8, selected: 4,
  },
  {
    key: "swiggy",
    company: "Swiggy",
    title: "SDE Intern – 6 Months",
    desc: "Work on Swiggy's core delivery platform, recommendation engine, or logistics optimization. Real ownership from day one.",
    type: "Internship",
    cgpa: 7.5,
    maxBacklogs: 0,
    salary: null,
    stipend: 50000,
    locations: ["Bangalore"],
    mode: "Hybrid",
    status: "Active",
    deadline: daysFromNow(55),
    drive: daysFromNow(65),
    rounds: [
      { name: "Online Coding Test", description: "2 medium DSA problems on HackerEarth", duration: "90 mins" },
      { name: "Technical Interview", description: "DSA + system design basics", duration: "60 mins" },
      { name: "Hiring Manager Round", description: "Project discussion + culture fit", duration: "45 mins" },
    ],
    skills: ["Python", "Go", "DSA", "Distributed Systems"],
    benefits: ["PPO Eligible", "Free Swiggy Credits", "Internship Certificate", "Mentorship"],
    totalApps: 14, shortlisted: 6, selected: 3,
  },
  {
    key: "razorpay",
    company: "Razorpay",
    title: "Software Development Engineer I",
    desc: "Build the payment infrastructure that powers India's digital economy. Work on high-throughput, low-latency systems processing millions of transactions.",
    type: "Full-time",
    cgpa: 8.0,
    maxBacklogs: 0,
    salary: { min: 1400000, max: 2000000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore"],
    mode: "Hybrid",
    status: "Active",
    deadline: daysFromNow(70),
    drive: daysFromNow(80),
    rounds: [
      { name: "Online Assessment", description: "3 coding problems – DSA focused", duration: "90 mins" },
      { name: "Technical Round 1", description: "DSA + Backend concepts", duration: "60 mins" },
      { name: "Technical Round 2", description: "System Design + Payments domain", duration: "60 mins" },
      { name: "Culture Fit Round", description: "Values and team alignment", duration: "30 mins" },
    ],
    skills: ["Java", "Go", "Distributed Systems", "DSA", "Microservices"],
    benefits: ["ESOPs", "Health Insurance", "Flexible Hours", "Learning Stipend"],
    totalApps: 11, shortlisted: 5, selected: 2,
  },
  {
    key: "deloitte",
    company: "Deloitte",
    title: "Analyst – Technology Consulting",
    desc: "Join Deloitte's Technology Consulting practice. Work with Fortune 500 clients on digital transformation, cloud migration, and enterprise tech implementations.",
    type: "Full-time",
    cgpa: 7.0,
    maxBacklogs: 1,
    salary: { min: 700000, max: 900000, currency: "INR" },
    stipend: null,
    locations: ["Mumbai", "Hyderabad", "Bangalore", "Chennai"],
    mode: "Hybrid",
    status: "Active",
    deadline: daysFromNow(95),
    drive: daysFromNow(105),
    rounds: [
      { name: "Aptitude Test", description: "Quantitative + Verbal + Logical Reasoning", duration: "60 mins" },
      { name: "Group Discussion", description: "Topic-based GD with 8-10 candidates", duration: "30 mins" },
      { name: "Technical Interview", description: "Core CS + domain knowledge", duration: "45 mins" },
      { name: "HR Interview", description: "Competency-based interview", duration: "30 mins" },
    ],
    skills: ["Communication", "Problem Solving", "SQL", "Cloud Basics"],
    benefits: ["Health Insurance", "Global Exposure", "Certification Support", "Performance Bonus"],
    totalApps: 19, shortlisted: 10, selected: 6,
  },
  {
    key: "accenture",
    company: "Accenture",
    title: "Associate Software Engineer",
    desc: "Accenture's ASE program for 2025 graduates. Work on enterprise digital transformation projects across cloud, AI, and security domains.",
    type: "Full-time",
    cgpa: 6.5,
    maxBacklogs: 1,
    salary: { min: 450000, max: 600000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore", "Chennai", "Pune", "Hyderabad", "Mumbai"],
    mode: "Hybrid",
    status: "Completed",
    deadline: daysFromNow(-30),
    drive: daysFromNow(-20),
    rounds: [
      { name: "Cognitive & Technical Assessment", description: "Aptitude + Coding + Communication", duration: "3 hours" },
      { name: "Communication Assessment", description: "Spoken English evaluation", duration: "30 mins" },
      { name: "HR Interview", description: "Background + motivation check", duration: "30 mins" },
    ],
    skills: ["Communication", "Java", "SQL", "Problem Solving"],
    benefits: ["Health Insurance", "Transport", "Global Projects", "Certification Reimbursement"],
    totalApps: 20, shortlisted: 14, selected: 9,
  },
  {
    key: "phonepe",
    company: "PhonePe",
    title: "SDE I – Payments Platform",
    desc: "Build the payments infrastructure for 500M+ users. Work on UPI, wallet, and merchant solutions at massive scale.",
    type: "Full-time",
    cgpa: 8.0,
    maxBacklogs: 0,
    salary: { min: 1600000, max: 2400000, currency: "INR" },
    stipend: null,
    locations: ["Bangalore"],
    mode: "On-site",
    status: "Active",
    deadline: daysFromNow(65),
    drive: daysFromNow(75),
    rounds: [
      { name: "Online Coding Test", description: "2 medium + 1 hard DSA problem", duration: "90 mins" },
      { name: "Technical Round 1", description: "DSA + Java/Go deep dive", duration: "60 mins" },
      { name: "Technical Round 2", description: "System Design – payments domain", duration: "60 mins" },
      { name: "HR Round", description: "Culture and offer discussion", duration: "30 mins" },
    ],
    skills: ["Java", "Go", "DSA", "System Design", "Microservices"],
    benefits: ["ESOPs", "Health Insurance", "Relocation Bonus", "Free Meals"],
    totalApps: 10, shortlisted: 4, selected: 2,
  },
  {
    key: "zoho_intern",
    company: "Zoho",
    title: "Software Intern – Product Engineering",
    desc: "6-month internship embedded in Zoho's product teams. Work on real features shipped to millions of users. Strong PPO track record.",
    type: "Internship",
    cgpa: 6.5,
    maxBacklogs: 1,
    salary: null,
    stipend: 25000,
    locations: ["Chennai"],
    mode: "On-site",
    status: "Completed",
    deadline: daysFromNow(-45),
    drive: daysFromNow(-35),
    rounds: [
      { name: "Written Test", description: "Aptitude + Programming MCQs", duration: "90 mins" },
      { name: "Coding Round", description: "1 programming problem", duration: "45 mins" },
      { name: "Technical Interview", description: "Project discussion + CS basics", duration: "45 mins" },
    ],
    skills: ["Java", "C++", "Problem Solving"],
    benefits: ["PPO Eligible", "Free Meals", "Certificate", "Mentorship"],
    totalApps: 15, shortlisted: 7, selected: 4,
  },
  {
    key: "razorpay_intern",
    company: "Razorpay",
    title: "Backend Engineering Intern",
    desc: "3-month internship on Razorpay's backend platform team. Build APIs and microservices handling real payment flows.",
    type: "Internship",
    cgpa: 7.5,
    maxBacklogs: 0,
    salary: null,
    stipend: 45000,
    locations: ["Bangalore"],
    mode: "Hybrid",
    status: "Completed",
    deadline: daysFromNow(-50),
    drive: daysFromNow(-40),
    rounds: [
      { name: "Online Assessment", description: "2 coding problems", duration: "60 mins" },
      { name: "Technical Interview", description: "DSA + backend concepts", duration: "60 mins" },
    ],
    skills: ["Go", "Java", "REST APIs", "DSA"],
    benefits: ["PPO Eligible", "Certificate", "Mentorship", "Swag Kit"],
    totalApps: 12, shortlisted: 5, selected: 3,
  },
];

// ── Joe's interview experiences for new drives ────────────────────────────────
const JOE_IE_DATA = [
  {
    driveKey: "zoho",
    role: "Member Technical Staff",
    difficulty: "Medium",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["Java", "OOP", "Problem Solving", "CS Fundamentals"],
    prepTips: "Zoho focuses heavily on CS fundamentals and OOP. Practice coding in Java/C++. Their written test is unique – no LeetCode patterns, more logic-based.",
    helpful: 14,
    rounds: [
      {
        roundNumber: 1, roundName: "Written Test", roundType: "Aptitude",
        difficulty: "Medium", duration: "90 mins",
        description: "Aptitude + programming MCQs. Unique Zoho-style questions – not standard LeetCode.",
        questions: [
          { question: "Pattern-based logical reasoning problems", topic: "Aptitude", difficulty: "Medium" },
          { question: "OOP MCQs – polymorphism, inheritance edge cases", topic: "OOP", difficulty: "Medium" },
        ],
        tips: "Don't rely on LeetCode prep alone. Practice Zoho-specific aptitude papers from previous years.",
      },
      {
        roundNumber: 2, roundName: "Coding Round", roundType: "Coding",
        difficulty: "Medium", duration: "60 mins",
        description: "Two programming problems. Can use any language. Focus on correctness over optimization.",
        questions: [
          { question: "Implement a stack with getMin() in O(1)", topic: "Data Structures", difficulty: "Medium" },
          { question: "Find all permutations of a string", topic: "Recursion", difficulty: "Medium" },
        ],
        tips: "Write clean, readable code. Zoho values code quality and comments.",
      },
      {
        roundNumber: 3, roundName: "Technical Interview", roundType: "Technical",
        difficulty: "Medium", duration: "60 mins",
        description: "Deep dive into projects and CS fundamentals. Very conversational.",
        questions: [
          { question: "Explain your MERN stack project architecture", topic: "Projects", difficulty: "Medium" },
          { question: "Difference between process and thread", topic: "OS", difficulty: "Easy" },
          { question: "How does indexing work in MongoDB?", topic: "Databases", difficulty: "Medium" },
        ],
        tips: "Know your projects inside out. They will ask about every design decision you made.",
      },
    ],
  },
  {
    driveKey: "swiggy",
    role: "SDE Intern",
    difficulty: "Medium",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["DSA", "Python", "System Design Basics", "Problem Solving"],
    prepTips: "Swiggy's OA is straightforward DSA. The technical interview focuses on real-world problem solving – think about delivery routing, ETA prediction, etc.",
    helpful: 11,
    rounds: [
      {
        roundNumber: 1, roundName: "Online Coding Test", roundType: "Coding",
        difficulty: "Medium", duration: "90 mins",
        description: "2 medium DSA problems on HackerEarth. Standard graph/DP problems.",
        questions: [
          { question: "Shortest path in a weighted graph (Dijkstra)", topic: "Graphs", difficulty: "Medium" },
          { question: "Coin change problem (DP)", topic: "Dynamic Programming", difficulty: "Medium" },
        ],
        tips: "Standard DSA prep is sufficient. Focus on graphs and DP.",
      },
      {
        roundNumber: 2, roundName: "Technical Interview", roundType: "Technical",
        difficulty: "Medium", duration: "60 mins",
        description: "DSA problem + discussion on how you'd design a delivery ETA system.",
        questions: [
          { question: "Design a real-time delivery tracking system", topic: "System Design", difficulty: "Medium" },
          { question: "Implement LRU Cache", topic: "Data Structures", difficulty: "Medium" },
        ],
        tips: "Think about Swiggy's domain – delivery, routing, real-time updates. Relate your answers to their product.",
      },
    ],
  },
  {
    driveKey: "razorpay",
    role: "Software Development Engineer I",
    difficulty: "Hard",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["DSA", "System Design", "Distributed Systems", "Java"],
    prepTips: "Razorpay's bar is high. They care deeply about distributed systems and payment reliability. Study idempotency, eventual consistency, and retry mechanisms.",
    helpful: 19,
    rounds: [
      {
        roundNumber: 1, roundName: "Online Assessment", roundType: "Coding",
        difficulty: "Hard", duration: "90 mins",
        description: "3 coding problems – 1 easy, 1 medium, 1 hard. Time-pressured.",
        questions: [
          { question: "Valid Parentheses", topic: "Stack", difficulty: "Easy" },
          { question: "Word Break Problem", topic: "Dynamic Programming", difficulty: "Medium" },
          { question: "Minimum Cost to Connect All Points", topic: "Graphs / MST", difficulty: "Hard" },
        ],
        tips: "Solve easy and medium first to secure partial marks. Hard is a bonus.",
      },
      {
        roundNumber: 2, roundName: "Technical Round 1", roundType: "Technical",
        difficulty: "Hard", duration: "60 mins",
        description: "DSA + backend system concepts. Live coding on shared editor.",
        questions: [
          { question: "Design a rate limiter", topic: "System Design", difficulty: "Hard" },
          { question: "Explain idempotency in payment APIs", topic: "Payments Domain", difficulty: "Medium" },
        ],
        tips: "Rate limiting and idempotency are Razorpay favourites. Study token bucket and sliding window algorithms.",
      },
      {
        roundNumber: 3, roundName: "Technical Round 2", roundType: "Technical",
        difficulty: "Hard", duration: "60 mins",
        description: "Full system design round – design a payment gateway.",
        questions: [
          { question: "Design a payment gateway handling 10K TPS", topic: "System Design", difficulty: "Hard" },
        ],
        tips: "Cover: API design, idempotency keys, retry with backoff, database transactions, fraud detection hooks.",
      },
    ],
  },
  {
    driveKey: "deloitte",
    role: "Analyst – Technology Consulting",
    difficulty: "Easy",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["Communication", "Aptitude", "SQL", "Problem Solving"],
    prepTips: "Deloitte's process is more about communication and aptitude than hard coding. GD is the key differentiator – be confident and structured in your points.",
    helpful: 8,
    rounds: [
      {
        roundNumber: 1, roundName: "Aptitude Test", roundType: "Aptitude",
        difficulty: "Easy", duration: "60 mins",
        description: "Standard quant + verbal + logical reasoning. Similar to TCS NQT difficulty.",
        questions: [
          { question: "Time, Speed, Distance problems", topic: "Quantitative Aptitude", difficulty: "Easy" },
          { question: "Reading comprehension passage", topic: "Verbal", difficulty: "Easy" },
        ],
        tips: "Practice IndiaBix and PrepInsta for aptitude. Sectional cut-offs apply.",
      },
      {
        roundNumber: 2, roundName: "Group Discussion", roundType: "Group Discussion",
        difficulty: "Medium", duration: "30 mins",
        description: "Topic: 'Is AI a threat or opportunity for IT jobs?' – 10 candidates, 30 minutes.",
        questions: [
          { question: "Group Discussion on AI and employment", topic: "Communication", difficulty: "Medium" },
        ],
        tips: "Initiate or summarize the GD. Be structured: state your point, give 2 supporting arguments, acknowledge counter-views.",
      },
      {
        roundNumber: 3, roundName: "Technical Interview", roundType: "Technical",
        difficulty: "Easy", duration: "45 mins",
        description: "Basic CS + SQL queries + project walkthrough.",
        questions: [
          { question: "Write a SQL query to find the second highest salary", topic: "SQL", difficulty: "Medium" },
          { question: "Explain REST vs SOAP", topic: "Web Technologies", difficulty: "Easy" },
        ],
        tips: "Know SQL well – joins, subqueries, window functions. Deloitte uses SQL heavily in consulting projects.",
      },
    ],
  },
  {
    driveKey: "accenture",
    role: "Associate Software Engineer",
    difficulty: "Easy",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["Aptitude", "Communication", "Java", "SQL"],
    prepTips: "Accenture's process is straightforward. The Cognitive & Technical Assessment is the main filter. Communication assessment is important – speak clearly and confidently.",
    helpful: 17,
    rounds: [
      {
        roundNumber: 1, roundName: "Cognitive & Technical Assessment", roundType: "Aptitude",
        difficulty: "Easy", duration: "3 hours",
        description: "Three sections: Cognitive (aptitude), Technical (coding MCQs), Communication (English). All sections have cut-offs.",
        questions: [
          { question: "Pseudo-code output prediction", topic: "Programming Logic", difficulty: "Easy" },
          { question: "Sentence correction and fill-in-the-blanks", topic: "English", difficulty: "Easy" },
        ],
        tips: "Don't skip the communication section – many students fail here. Practice spoken English and grammar.",
      },
      {
        roundNumber: 2, roundName: "HR Interview", roundType: "HR",
        difficulty: "Easy", duration: "30 mins",
        description: "Standard HR questions about background, motivation, and relocation willingness.",
        questions: [
          { question: "Tell me about yourself", topic: "HR", difficulty: "Easy" },
          { question: "Are you willing to relocate?", topic: "HR", difficulty: "Easy" },
        ],
        tips: "Be honest and enthusiastic. Accenture values attitude and learning mindset over technical depth at this stage.",
      },
    ],
  },
  {
    driveKey: "phonepe",
    role: "SDE I – Payments Platform",
    difficulty: "Hard",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["DSA", "Java", "System Design", "Microservices", "Payments Domain"],
    prepTips: "PhonePe's bar is similar to Razorpay. Study UPI architecture, payment flows, and distributed systems. They love questions about consistency and fault tolerance.",
    helpful: 22,
    rounds: [
      {
        roundNumber: 1, roundName: "Online Coding Test", roundType: "Coding",
        difficulty: "Hard", duration: "90 mins",
        description: "2 medium + 1 hard. Competitive programming style.",
        questions: [
          { question: "Trapping Rain Water", topic: "Arrays / Two Pointer", difficulty: "Hard" },
          { question: "Course Schedule II (Topological Sort)", topic: "Graphs", difficulty: "Medium" },
          { question: "Kth Largest Element in a Stream", topic: "Heaps", difficulty: "Medium" },
        ],
        tips: "PhonePe's OA is harder than average. Practice Hard-level LeetCode, especially arrays, graphs, and heaps.",
      },
      {
        roundNumber: 2, roundName: "Technical Round 1", roundType: "Technical",
        difficulty: "Hard", duration: "60 mins",
        description: "DSA + Java internals + microservices concepts.",
        questions: [
          { question: "Explain Java memory model and garbage collection", topic: "Java", difficulty: "Hard" },
          { question: "Design a circuit breaker pattern", topic: "Microservices", difficulty: "Hard" },
        ],
        tips: "Know Java deeply – not just syntax but JVM internals. Circuit breaker, bulkhead, and retry patterns are common.",
      },
      {
        roundNumber: 3, roundName: "Technical Round 2", roundType: "Technical",
        difficulty: "Hard", duration: "60 mins",
        description: "System design – design UPI payment flow end to end.",
        questions: [
          { question: "Design the UPI payment system end-to-end", topic: "System Design", difficulty: "Hard" },
        ],
        tips: "Cover: NPCI integration, VPA resolution, debit/credit flows, idempotency, failure handling, and reconciliation.",
      },
    ],
  },
  {
    driveKey: "zoho_intern",
    role: "Software Intern",
    difficulty: "Easy",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["Java", "Problem Solving", "OOP", "CS Basics"],
    prepTips: "Zoho intern process is lighter than full-time. Focus on OOP and basic data structures. They value passion for building products.",
    helpful: 9,
    rounds: [
      {
        roundNumber: 1, roundName: "Written Test", roundType: "Aptitude",
        difficulty: "Easy", duration: "90 mins",
        description: "Aptitude + programming MCQs. Easier than full-time written test.",
        questions: [
          { question: "Basic OOP MCQs", topic: "OOP", difficulty: "Easy" },
          { question: "Simple array manipulation problems", topic: "Arrays", difficulty: "Easy" },
        ],
        tips: "Revise OOP concepts thoroughly. Zoho loves encapsulation, inheritance, and polymorphism questions.",
      },
      {
        roundNumber: 2, roundName: "Technical Interview", roundType: "Technical",
        difficulty: "Easy", duration: "45 mins",
        description: "Project discussion + basic CS questions. Very friendly interviewers.",
        questions: [
          { question: "Walk me through your best project", topic: "Projects", difficulty: "Easy" },
          { question: "What is a REST API? How did you use it in your project?", topic: "Web", difficulty: "Easy" },
        ],
        tips: "Be enthusiastic about your projects. Zoho loves builders who are passionate about their work.",
      },
    ],
  },
  {
    driveKey: "razorpay_intern",
    role: "Backend Engineering Intern",
    difficulty: "Medium",
    experience: "Positive",
    result: "Selected",
    skillsTested: ["DSA", "Go", "REST APIs", "Backend Concepts"],
    helpfulCount: 13,
    prepTips: "Razorpay intern OA is easier than full-time. Focus on medium DSA and basic backend concepts. Know REST API design principles well.",
    helpful: 13,
    rounds: [
      {
        roundNumber: 1, roundName: "Online Assessment", roundType: "Coding",
        difficulty: "Medium", duration: "60 mins",
        description: "2 medium coding problems. Standard DSA.",
        questions: [
          { question: "Group Anagrams", topic: "Strings / Hash Map", difficulty: "Medium" },
          { question: "Binary Search on Answer – Minimum Days to Make Bouquets", topic: "Binary Search", difficulty: "Medium" },
        ],
        tips: "Medium LeetCode prep is sufficient. Focus on hash maps and binary search.",
      },
      {
        roundNumber: 2, roundName: "Technical Interview", roundType: "Technical",
        difficulty: "Medium", duration: "60 mins",
        description: "DSA + REST API design + basic backend concepts.",
        questions: [
          { question: "Design a REST API for a payment transaction", topic: "API Design", difficulty: "Medium" },
          { question: "What is idempotency and why does it matter in payments?", topic: "Payments Domain", difficulty: "Medium" },
        ],
        tips: "Learn REST API best practices – status codes, versioning, idempotency keys. Razorpay will always ask about payments.",
      },
    ],
  },
];

// ── Joe's company reviews for new drives ──────────────────────────────────────
const JOE_REVIEW_DATA = [
  {
    driveKey: "zoho",
    ratings: { overall: 4, workCulture: 5, compensation: 3, careerGrowth: 4, workLifeBalance: 5, interviewExperience: 4 },
    title: "Unique culture – no VC pressure, pure engineering focus",
    pros: "Bootstrapped culture means no pressure to chase metrics. Great work-life balance. Free meals and profit sharing are real perks.",
    cons: "Salary is below market rate compared to product companies. Limited remote work options.",
    advice: "Don't compare Zoho's salary to FAANG. The learning and stability are unmatched for freshers. Get InfyTQ certified before applying.",
    helpful: 12,
  },
  {
    driveKey: "swiggy",
    ratings: { overall: 4, workCulture: 4, compensation: 4, careerGrowth: 4, workLifeBalance: 3, interviewExperience: 4 },
    title: "Fast-paced startup energy with real ownership from day one",
    pros: "Real ownership of features. Interesting problems in logistics and real-time systems. Good stipend for an internship.",
    cons: "Fast-paced can mean stressful. Work-life balance during peak seasons (Big Billion Days equivalent) is tough.",
    advice: "Know your graphs and DP cold. Read about delivery routing algorithms before the interview.",
    helpful: 10,
  },
  {
    driveKey: "razorpay",
    ratings: { overall: 5, workCulture: 5, compensation: 5, careerGrowth: 5, workLifeBalance: 4, interviewExperience: 4 },
    title: "Best fintech company to start your career – incredible engineering culture",
    pros: "ESOPs are valuable. Brilliant engineers. Problems are genuinely hard and interesting. Great mentorship.",
    cons: "Interview process is tough and lengthy. Requires deep preparation in distributed systems.",
    advice: "Study idempotency, rate limiting, and payment flows deeply. Razorpay's bar is close to FAANG for backend roles.",
    helpful: 20,
  },
  {
    driveKey: "deloitte",
    ratings: { overall: 4, workCulture: 4, compensation: 3, careerGrowth: 4, workLifeBalance: 4, interviewExperience: 4 },
    title: "Great for consulting exposure – global projects from year one",
    pros: "Global client exposure. Structured career path. Good training programs. Certification reimbursement is a real benefit.",
    cons: "Salary is average. Work can be client-dependent – some projects are more interesting than others.",
    advice: "Prepare for GD thoroughly. Communication skills matter more than coding here. Know SQL and cloud basics.",
    helpful: 9,
  },
  {
    driveKey: "accenture",
    ratings: { overall: 3, workCulture: 4, compensation: 3, careerGrowth: 3, workLifeBalance: 4, interviewExperience: 4 },
    title: "Good entry point – easy process, structured training",
    pros: "Easy to get in. Good training at Accenture Academy. Global project exposure. Work-life balance is decent.",
    cons: "Salary is below market. Growth can be slow. Work can become repetitive on long-running projects.",
    advice: "Clear the communication assessment – many students fail here. Be willing to upskill on your own to grow faster.",
    helpful: 15,
  },
  {
    driveKey: "phonepe",
    ratings: { overall: 5, workCulture: 5, compensation: 5, careerGrowth: 5, workLifeBalance: 4, interviewExperience: 5 },
    title: "Top fintech company – incredible scale and engineering depth",
    pros: "500M+ users means every bug you fix impacts millions. ESOPs are valuable. Brilliant team. Great compensation.",
    cons: "Interview is very tough. Requires deep preparation. On-site only – no remote option currently.",
    advice: "Study UPI architecture and distributed systems deeply. PhonePe loves candidates who understand the payments domain.",
    helpful: 21,
  },
  {
    driveKey: "zoho_intern",
    ratings: { overall: 4, workCulture: 5, compensation: 3, careerGrowth: 4, workLifeBalance: 5, interviewExperience: 4 },
    title: "Best internship for learning – real product work from week one",
    pros: "You work on real Zoho products used by millions. Great mentorship. Free meals. Friendly team culture.",
    cons: "Stipend is lower than other companies. Chennai-only – no remote option.",
    advice: "Apply early. Zoho intern slots fill up fast. Know your OOP and basic data structures well.",
    helpful: 8,
  },
  {
    driveKey: "razorpay_intern",
    ratings: { overall: 5, workCulture: 5, compensation: 4, careerGrowth: 5, workLifeBalance: 4, interviewExperience: 4 },
    title: "Excellent internship – real backend work on payment APIs",
    pros: "You write production code from week 2. Great mentorship. PPO conversion rate is high. Interesting payments domain.",
    cons: "Steep learning curve. Go language can be unfamiliar. Fast-paced environment.",
    advice: "Learn Go basics before joining. Understand REST API design and idempotency. Ask questions – the team is very helpful.",
    helpful: 11,
  },
];

// ── Profile snapshot builder (mirrors 07-seed-placements.js) ─────────────────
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
            profile.semesters.reduce((sum, sem) => sum + (sem.attendance || 0), 0) /
              profile.semesters.length,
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
  skills: (profile?.skills || []).map((s) => ({ name: s.name, category: s.category, proficiency: s.proficiency })),
  projects: (profile?.projects || []).map((p) => ({ title: p.title, techStack: p.techStack, role: p.role })),
  internships: (profile?.internships || []).map((i) => ({ company: i.company, role: i.role, duration: i.duration })),
  certifications: (profile?.certifications || []).map((c) => ({ name: c.name, issuingOrganization: c.issuingOrganization })),
  placementReadiness: {
    overallScore: profile?.placementReadiness?.overallScore || 0,
    breakdown: profile?.placementReadiness?.breakdown || {},
  },
});

// ── Main seed function ────────────────────────────────────────────────────────
const seedMoreDrives = async ({ inst1Arg, studentsArg, recruitersArg, placementOfficerArg } = {}) => {
  const inst1 = inst1Arg || (await Institution.findOne({ code: "ABCU" }));
  const students = studentsArg || (await User.find({ role: "student" }));
  const placementOfficer =
    placementOfficerArg || (await User.findOne({ email: "placement@abcu.edu" }));

  if (!inst1 || !students.length) {
    throw new Error("Missing prerequisites – run earlier seeds first.");
  }

  const joe = students.find((s) => s.email === "student1@abcu.edu") || students[0];
  const S = students;

  // ── 1. Create new recruiters ──────────────────────────────────────────────
  console.log("\n🏢  Creating new recruiters...");
  const newRecruiterUsers = [];
  for (const rd of NEW_RECRUITER_DATA) {
    // Skip if already exists
    let user = await User.findOne({ email: rd.email });
    if (!user) {
      user = await User.create({
        firstName: rd.first,
        lastName: rd.last,
        email: rd.email,
        password: "recruiter123",
        role: "recruiter",
        status: "active",
      });
      await RecruiterProfile.create({
        user: user._id,
        companyName: rd.company,
        industry: rd.industry,
        location: rd.loc,
        size: rd.size,
        description: rd.desc,
        website: rd.website,
        linkedinUrl: rd.linkedin,
        contactEmail: rd.contact,
        isVerified: true,
      });
      console.log(`   ✔  ${rd.company} (${rd.email})`);
    } else {
      console.log(`   ↩  ${rd.company} already exists – skipping`);
    }
    newRecruiterUsers.push(user);
  }

  // ── 2. Create new placement drives ───────────────────────────────────────
  console.log("\n🚀  Creating new placement drives...");

  // Map company name → recruiter user
  const recruiterByCompany = {};
  for (let i = 0; i < NEW_RECRUITER_DATA.length; i++) {
    recruiterByCompany[NEW_RECRUITER_DATA[i].company] = newRecruiterUsers[i];
  }

  const newDriveDocs = {};
  for (const dd of NEW_DRIVE_DEFS) {
    const rec = recruiterByCompany[dd.company];
    const drive = await PlacementDrive.create({
      institution: inst1._id,
      recruiter: rec._id,
      type: "Campus",
      companyName: dd.company,
      companyWebsite: `https://${dd.company.toLowerCase().replace(/\s/g, "")}.com`,
      companySize: dd.company === "Razorpay" || dd.company === "PhonePe" ? "1001-5000" : "10000+",
      industry: NEW_RECRUITER_DATA.find((r) => r.company === dd.company)?.industry || "Technology",
      jobTitle: dd.title,
      jobDescription: dd.desc,
      jobType: dd.type,
      eligibilityCriteria: {
        minCGPA: dd.cgpa,
        maxBacklogs: dd.maxBacklogs,
        allowedBranches: ["Computer Science", "Electronics & Communication", "Information Technology"],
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
      stats: { totalApplications: dd.totalApps, shortlisted: dd.shortlisted, selected: dd.selected },
      contactPerson: { name: `${rec.firstName} ${rec.lastName}`, email: rec.email },
      createdBy: placementOfficer?._id,
    });
    newDriveDocs[dd.key] = drive;
    console.log(`   ✔  ${dd.company} – ${dd.title} [${dd.status}]`);
  }

  // ── 3. Create applications ────────────────────────────────────────────────
  console.log("\n📋  Creating applications...");

  const joeProfile = await StudentProfile.findOne({ student: joe._id });
  const appId = new mongoose.Types.ObjectId(); // placeholder for reviews

  // Joe applies to ALL 8 new drives (ensuring 10+ total across all drives)
  const joeApps = [
    { key: "zoho",          status: "Selected",     salary: 900000,  accepted: true,  joining: new Date("2025-07-01") },
    { key: "swiggy",        status: "Selected",     salary: 50000,   accepted: true,  joining: new Date("2025-06-01") },
    { key: "razorpay",      status: "Selected",     salary: 1600000, accepted: true,  joining: new Date("2025-08-01") },
    { key: "deloitte",      status: "Selected",     salary: 750000,  accepted: false, joining: new Date("2025-07-15") },
    { key: "accenture",     status: "Selected",     salary: 500000,  accepted: false, joining: new Date("2025-06-15") },
    { key: "phonepe",       status: "Selected",     salary: 1800000, accepted: true,  joining: new Date("2025-08-15") },
    { key: "zoho_intern",   status: "Selected",     salary: 25000,   accepted: false, joining: new Date("2024-12-01") },
    { key: "razorpay_intern", status: "Selected",   salary: 45000,   accepted: false, joining: new Date("2024-11-01") },
  ];

  const joeApplicationIds = {};
  for (const ja of joeApps) {
    const drive = newDriveDocs[ja.key];
    const ieData = JOE_IE_DATA.find((ie) => ie.driveKey === ja.key);
    const rounds = ieData
      ? ieData.rounds.map((r) => ({ roundName: r.roundName, status: "Cleared", score: rand(80, 97) }))
      : [];

    try {
      const app = await Application.create({
        placementDrive: drive._id,
        student: joe._id,
        profileSnapshot: buildProfileSnapshot(joe, joeProfile),
        coverLetter: `I am excited to apply for the ${drive.jobTitle} role at ${drive.companyName}. My strong academic record and project experience make me a great fit.`,
        resumeUrl: joeProfile?.resume?.url,
        status: ja.status,
        rounds,
        offerDetails: {
          offered: true,
          salary: ja.salary,
          accepted: ja.accepted,
          joiningDate: ja.joining,
        },
        appliedAt: new Date(Date.now() - rand(10, 40) * 86_400_000),
      });
      joeApplicationIds[ja.key] = app._id;
    } catch {
      // ignore duplicate
    }
  }

  // Other students apply to new drives (realistic spread)
  const otherApps = [
    // Zoho full-time – 16 apps
    ...S.slice(1, 9).map((s, i) => ({ drive: "zoho", student: s, status: i < 3 ? "Selected" : i < 6 ? "Shortlisted" : "Applied" })),
    ...S.slice(9, 17).map((s, i) => ({ drive: "zoho", student: s, status: i < 2 ? "Rejected" : "Applied" })),
    // Swiggy intern – 14 apps
    ...S.slice(1, 8).map((s, i) => ({ drive: "swiggy", student: s, status: i < 2 ? "Selected" : i < 5 ? "Shortlisted" : "Applied" })),
    ...S.slice(8, 15).map((s, i) => ({ drive: "swiggy", student: s, status: i < 2 ? "Rejected" : "Applied" })),
    // Razorpay – 11 apps
    ...S.slice(1, 7).map((s, i) => ({ drive: "razorpay", student: s, status: i < 1 ? "Selected" : i < 4 ? "Shortlisted" : "Applied" })),
    ...S.slice(7, 12).map((s, i) => ({ drive: "razorpay", student: s, status: i < 2 ? "Rejected" : "Applied" })),
    // Deloitte – 19 apps
    ...S.slice(1, 11).map((s, i) => ({ drive: "deloitte", student: s, status: i < 5 ? "Selected" : i < 9 ? "Shortlisted" : "Applied" })),
    ...S.slice(11, 20).map((s, i) => ({ drive: "deloitte", student: s, status: i < 2 ? "Rejected" : "Applied" })),
    // Accenture – 20 apps
    ...S.slice(1, 11).map((s, i) => ({ drive: "accenture", student: s, status: i < 8 ? "Selected" : "Shortlisted" })),
    ...S.slice(11, 20).map((s, i) => ({ drive: "accenture", student: s, status: i < 3 ? "Rejected" : "Applied" })),
    // PhonePe – 10 apps
    ...S.slice(1, 6).map((s, i) => ({ drive: "phonepe", student: s, status: i < 1 ? "Selected" : i < 3 ? "Shortlisted" : "Applied" })),
    ...S.slice(6, 11).map((s, i) => ({ drive: "phonepe", student: s, status: i < 2 ? "Rejected" : "Applied" })),
    // Zoho intern – 15 apps
    ...S.slice(1, 8).map((s, i) => ({ drive: "zoho_intern", student: s, status: i < 3 ? "Selected" : i < 6 ? "Shortlisted" : "Applied" })),
    ...S.slice(8, 16).map((s, i) => ({ drive: "zoho_intern", student: s, status: i < 2 ? "Rejected" : "Applied" })),
    // Razorpay intern – 12 apps
    ...S.slice(1, 7).map((s, i) => ({ drive: "razorpay_intern", student: s, status: i < 2 ? "Selected" : i < 4 ? "Shortlisted" : "Applied" })),
    ...S.slice(7, 13).map((s, i) => ({ drive: "razorpay_intern", student: s, status: i < 2 ? "Rejected" : "Applied" })),
  ];

  for (const oa of otherApps) {
    const drive = newDriveDocs[oa.drive];
    if (!drive || !oa.student) continue;
    try {
      const profile = await StudentProfile.findOne({ student: oa.student._id });
      await Application.create({
        placementDrive: drive._id,
        student: oa.student._id,
        profileSnapshot: buildProfileSnapshot(oa.student, profile),
        coverLetter: `I am excited to apply for the ${drive.jobTitle} role at ${drive.companyName}.`,
        resumeUrl: profile?.resume?.url,
        status: oa.status,
        rounds: oa.status === "Selected"
          ? drive.selectionRounds.map((r) => ({ roundName: r.name, status: "Cleared", score: rand(70, 95) }))
          : [],
        offerDetails: oa.status === "Selected"
          ? { offered: true, salary: rand(400000, 1000000), accepted: Math.random() > 0.4, joiningDate: new Date("2025-07-01") }
          : {},
        appliedAt: new Date(Date.now() - rand(5, 30) * 86_400_000),
      });
    } catch {
      // ignore duplicates
    }
  }

  // Update drive stats from actual application counts
  for (const drive of Object.values(newDriveDocs)) {
    const apps = await Application.find({ placementDrive: drive._id }).select("status offerDetails").lean();
    drive.stats = {
      totalApplications: apps.length,
      shortlisted: apps.filter((a) => a.status === "Shortlisted" || a.status === "Selected").length,
      selected: apps.filter((a) => a.offerDetails?.offered && a.offerDetails?.accepted).length,
    };
    await drive.save();
  }

  // ── 4. Interview Experiences for Joe ─────────────────────────────────────
  console.log("\n💬  Creating Joe's interview experiences for new drives...");
  for (const ie of JOE_IE_DATA) {
    const drive = newDriveDocs[ie.driveKey];
    if (!drive) continue;
    await InterviewExperience.create({
      placementDrive: drive._id,
      application: joeApplicationIds[ie.driveKey] || appId,
      student: joe._id,
      companyName: drive.companyName,
      jobRole: ie.role,
      interviewDate: new Date(Date.now() - rand(5, 50) * 86_400_000),
      mode: "Virtual",
      overallDifficulty: ie.difficulty,
      overallExperience: ie.experience,
      rounds: ie.rounds,
      skillsTested: ie.skillsTested,
      result: ie.result,
      offerReceived: ie.result === "Selected",
      preparationTips: ie.prepTips,
      helpfulCount: ie.helpful,
      visible: true,
      verified: true,
    });
    console.log(`   ✔  ${drive.companyName} – ${ie.role} (${ie.result})`);
  }

  // ── 5. Company Reviews for Joe ────────────────────────────────────────────
  console.log("\n⭐  Creating Joe's company reviews for new drives...");
  for (const rv of JOE_REVIEW_DATA) {
    const drive = newDriveDocs[rv.driveKey];
    if (!drive) continue;
    await CompanyReview.create({
      placementDrive: drive._id,
      application: joeApplicationIds[rv.driveKey] || appId,
      student: joe._id,
      companyName: drive.companyName,
      ratings: rv.ratings,
      title: rv.title,
      pros: rv.pros,
      cons: rv.cons,
      advice: rv.advice,
      isVerified: true,
      attended: true,
      gotOffer: true,
      helpfulCount: rv.helpful,
      visible: true,
    });
    console.log(`   ✔  ${drive.companyName} review (${rv.ratings.overall}⭐)`);
  }

  console.log("\n✅  More drives seed done.\n");
  return { newDriveDocs };
};

// ── Standalone entry-point ────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    // Clean up only the new companies' drives to allow re-runs
    const newCompanies = NEW_DRIVE_DEFS.map((d) => d.company);
    const existingDrives = await PlacementDrive.find({ companyName: { $in: newCompanies } }).select("_id");
    const existingIds = existingDrives.map((d) => d._id);
    await Application.deleteMany({ placementDrive: { $in: existingIds } });
    await InterviewExperience.deleteMany({ companyName: { $in: newCompanies } });
    await CompanyReview.deleteMany({ companyName: { $in: newCompanies } });
    await PlacementDrive.deleteMany({ companyName: { $in: newCompanies } });
    await User.deleteMany({ email: { $in: NEW_RECRUITER_DATA.map((r) => r.email) } });
    await RecruiterProfile.deleteMany({});

    await seedMoreDrives();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedMoreDrives };
