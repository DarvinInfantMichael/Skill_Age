/**
 * 08-seed-reviews.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  InterviewExperiences + CompanyReviews (Glassdoor-style)
 *
 * Covers Weeks:
 *   17/02/26 – Drive details, company reviews, interview experience submission
 *
 * Requires: students + placement drives already in DB
 * Run standalone:  node scripts/08-seed-reviews.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const mongoose = require("mongoose");
const { connectDB, disconnectDB, rand } = require("./shared");

const User = require("../models/User");
const PlacementDrive = require("../models/PlacementDrive");
const InterviewExperience = require("../models/InterviewExperience");
const CompanyReview = require("../models/CompanyReview");

const seedReviews = async ({ studentsArg, drivesArg } = {}) => {
  const students = studentsArg || (await User.find({ role: "student" }));
  const drivesList = drivesArg || (await PlacementDrive.find({}));

  if (!students.length || !drivesList.length) {
    throw new Error("Missing students or drives – run earlier seeds first.");
  }

  // Helper: find drive by company name
  const driveByCompany = (name) =>
    drivesList.find((d) => d.companyName === name);

  // Placeholder (we don't need a real application ID for seeds)
  const appId = new mongoose.Types.ObjectId();

  // ── Interview Experiences ──────────────────────────────────────────────────
  console.log("\n💬  Creating interview experiences...");

  const IE_DATA = [
    {
      company: "Microsoft",
      role: "SDE Intern",
      studentIdx: 0,
      difficulty: "Medium",
      experience: "Positive",
      result: "Selected",
      skillsTested: ["DSA", "OOP", "System Design", "OS Concepts"],
      prepTips:
        "Solved 250+ LeetCode. Read Grokking System Design. Revised OS from GATE notes.",
      helpful: 12,
      rounds: [
        {
          roundNumber: 1,
          roundName: "Coding Test",
          roundType: "Coding",
          difficulty: "Medium",
          duration: "90 mins",
          description: "Two medium + one hard DSA problem on HackerRank.",
          questions: [
            {
              question: "Longest Substring Without Repeating Characters",
              topic: "Strings",
              difficulty: "Medium",
            },
            {
              question: "Binary Tree Level Order Traversal",
              topic: "Trees",
              difficulty: "Medium",
            },
            {
              question: "Merge K Sorted Lists",
              topic: "Linked Lists",
              difficulty: "Hard",
            },
          ],
          tips: "Practice sliding window and tree traversals. Time management is key.",
        },
        {
          roundNumber: 2,
          roundName: "Technical Interview",
          roundType: "Technical",
          difficulty: "Hard",
          duration: "60 mins",
          description:
            "Deep dive into OOP, OS concepts, and a live coding problem.",
          questions: [
            {
              question: "Explain OOPS principles with real examples",
              topic: "OOP",
              difficulty: "Medium",
            },
            {
              question: "What happens when you type a URL in a browser?",
              topic: "Networking",
              difficulty: "Easy",
            },
            {
              question: "Design a URL Shortener",
              topic: "System Design",
              difficulty: "Hard",
            },
          ],
          tips: "Think out loud. Interviewers value the thought process, not just the answer.",
        },
      ],
    },
    {
      company: "TCS",
      role: "Ninja Engineer",
      studentIdx: 2,
      difficulty: "Easy",
      experience: "Positive",
      result: "Selected",
      skillsTested: ["Aptitude", "Communication", "Basic Programming"],
      prepTips:
        "PrepInsta mock tests for NQT pattern. Focus on sectional cut-offs. InfyTQ helps too.",
      helpful: 18,
      rounds: [
        {
          roundNumber: 1,
          roundName: "TCS NQT",
          roundType: "Aptitude",
          difficulty: "Easy",
          duration: "180 mins",
          description:
            "Aptitude + Verbal + Coding. Need to clear each section independently.",
          questions: [
            {
              question: "Time and Work problems",
              topic: "Quantitative Aptitude",
              difficulty: "Easy",
            },
            {
              question: "Reverse a linked list",
              topic: "Data Structures",
              difficulty: "Easy",
            },
          ],
          tips: "Each section has its own cut-off. Attempt all questions in Aptitude and Verbal first.",
        },
      ],
    },
    {
      company: "Google",
      role: "Software Engineer",
      studentIdx: 6,
      difficulty: "Very Hard",
      experience: "Positive",
      result: "Waiting",
      skillsTested: ["Advanced DSA", "Problem Solving", "System Design"],
      prepTips:
        "Studied CLRS algorithms + solved 400+ LeetCode. Google values algorithmic thinking above all.",
      helpful: 25,
      rounds: [
        {
          roundNumber: 1,
          roundName: "Online Assessment",
          roundType: "Coding",
          difficulty: "Hard",
          duration: "90 mins",
          description:
            "Google's OA via Codility. 3 problems – 90 minutes. Time-pressured.",
          questions: [
            { question: "Jump Game II", topic: "Greedy", difficulty: "Medium" },
            {
              question: "Segment Tree Range Query",
              topic: "Data Structures",
              difficulty: "Hard",
            },
          ],
          tips: "Google's OA is significantly harder than average. Practice Hard-level LeetCode exclusively.",
        },
      ],
    },
    {
      company: "Amazon",
      role: "SDE I",
      studentIdx: 9,
      difficulty: "Hard",
      experience: "Positive",
      result: "Selected",
      skillsTested: ["DSA", "Leadership Principles", "System Design"],
      prepTips:
        "Memorise all 16 Amazon Leadership Principles with personal STAR stories. Code daily.",
      helpful: 21,
      rounds: [
        {
          roundNumber: 1,
          roundName: "Online Assessment",
          roundType: "Coding",
          difficulty: "Medium",
          duration: "105 mins",
          description:
            "2 coding problems + Work Style Assessment (personality) section.",
          questions: [
            {
              question: "LRU Cache implementation",
              topic: "Design",
              difficulty: "Medium",
            },
            {
              question: "Number of Islands",
              topic: "Graphs",
              difficulty: "Medium",
            },
          ],
          tips: "Work Style Assessment matters at Amazon – read Leadership Principles carefully first.",
        },
        {
          roundNumber: 2,
          roundName: "On-Site Round 1 (Coding)",
          roundType: "Coding",
          difficulty: "Hard",
          duration: "60 mins",
          description: "Hard DSA problem with LP discussion woven in.",
          questions: [
            {
              question: "Alien Dictionary",
              topic: "Graphs / Topological Sort",
              difficulty: "Hard",
            },
          ],
          tips: "Always clarify constraints first. Amazon loves graph + DP problems.",
        },
        {
          roundNumber: 3,
          roundName: "System Design Round",
          roundType: "Technical",
          difficulty: "Hard",
          duration: "60 mins",
          description: "Design a notification delivery system at Amazon scale.",
          questions: [
            {
              question: "Design Amazon Notification System",
              topic: "System Design",
              difficulty: "Hard",
            },
          ],
          tips: "Think about fan-out, durable queues (SQS), retry logic, and idempotency.",
        },
      ],
    },
    {
      company: "Infosys",
      role: "Systems Engineer",
      studentIdx: 4,
      difficulty: "Easy",
      experience: "Positive",
      result: "Selected",
      skillsTested: ["Aptitude", "Java", "SQL"],
      prepTips:
        "Complete InfyTQ certification before the drive – it boosts shortlisting chances significantly.",
      helpful: 9,
      rounds: [
        {
          roundNumber: 1,
          roundName: "InfyTQ Assessment",
          roundType: "Aptitude",
          difficulty: "Easy",
          duration: "180 mins",
          description: "All questions mirror the InfyTQ practice platform.",
          questions: [
            {
              question: "Basic Java/Python programs and SQL queries",
              topic: "Programming",
              difficulty: "Easy",
            },
          ],
          tips: "Practice on InfyTQ portal. All questions are from the platform. Get certified beforehand.",
        },
      ],
    },
    {
      company: "Flipkart",
      role: "Product Engineer",
      studentIdx: 0,
      difficulty: "Hard",
      experience: "Positive",
      result: "Selected",
      skillsTested: ["DSA", "Distributed Systems", "System Design", "Java"],
      prepTips:
        "Flipkart loves backend + distributed systems problems. Practice Grokking System Design.",
      helpful: 16,
      rounds: [
        {
          roundNumber: 1,
          roundName: "Coding Round",
          roundType: "Coding",
          difficulty: "Hard",
          duration: "90 mins",
          description: "2 medium + 1 hard coding problem.",
          questions: [
            {
              question: "Serialize and Deserialize Binary Tree",
              topic: "Trees",
              difficulty: "Hard",
            },
            {
              question: "Find Median from Data Stream",
              topic: "Heaps",
              difficulty: "Hard",
            },
            { question: "Two Sum", topic: "Arrays / Hash", difficulty: "Easy" },
          ],
          tips: "Write clean, modular code. Verbalize your approach before coding.",
        },
        {
          roundNumber: 2,
          roundName: "System Design",
          roundType: "Technical",
          difficulty: "Hard",
          duration: "60 mins",
          description:
            "Design Flipkart Flash Sale system handling 10M concurrent users.",
          questions: [
            {
              question: "Design a Flash Sale System at Flipkart scale",
              topic: "System Design",
              difficulty: "Hard",
            },
          ],
          tips: "Focus on rate limiting, distributed locking, and queue-based inventory management.",
        },
      ],
    },
  ];

  for (const ie of IE_DATA) {
    const drive = driveByCompany(ie.company);
    const student = students[ie.studentIdx];
    if (!drive || !student) continue;

    await InterviewExperience.create({
      placementDrive: drive._id,
      application: appId,
      student: student._id,
      companyName: ie.company,
      jobRole: ie.role,
      interviewDate: new Date(Date.now() - rand(5, 30) * 86_400_000),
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
    console.log(`   ✔  ${ie.company} – ${ie.role} (${ie.result})`);
  }

  // ── Company Reviews ────────────────────────────────────────────────────────
  console.log("\n⭐  Creating company reviews...");

  const REVIEW_DATA = [
    {
      company: "Microsoft",
      studentIdx: 0,
      ratings: {
        overall: 5,
        workCulture: 5,
        compensation: 4,
        careerGrowth: 5,
        workLifeBalance: 4,
        interviewExperience: 4,
      },
      title: "Exceptional intern experience – world-class mentorship!",
      pros: "World-class tech stack and mentorship. Great engineering culture. Smart colleagues.",
      cons: "Interview process is long – takes 3 weeks from OA to offer.",
      advice:
        "Brush up on .NET and Azure ecosystem if targeting the Azure team. Know your DSA cold.",
      helpful: 14,
    },
    {
      company: "TCS",
      studentIdx: 2,
      ratings: {
        overall: 4,
        workCulture: 4,
        compensation: 3,
        careerGrowth: 3,
        workLifeBalance: 5,
        interviewExperience: 4,
      },
      title: "Great for freshers starting out – structured training",
      pros: "Huge company with a lot to learn. Great work-life balance. Mysore training is top-notch.",
      cons: "Salary is below market rate. Vertical growth can be slow without upskilling.",
      advice:
        "Clear NQT sectional cut-offs. Get an InfyTQ certification for better project allocation.",
      helpful: 22,
    },
    {
      company: "Google",
      studentIdx: 6,
      ratings: {
        overall: 5,
        workCulture: 5,
        compensation: 5,
        careerGrowth: 5,
        workLifeBalance: 4,
        interviewExperience: 5,
      },
      title: "Dream company with the most rigorous process in the industry",
      pros: "Best compensation in the industry. Brilliant colleagues. Most impactful work at scale.",
      cons: "Interview is extremely tough. Shortlisting criteria is very competitive.",
      advice:
        "Focus on graph algorithms, DP, and system design. Start prep at least 6 months early.",
      helpful: 31,
    },
    {
      company: "Amazon",
      studentIdx: 9,
      ratings: {
        overall: 4,
        workCulture: 4,
        compensation: 5,
        careerGrowth: 4,
        workLifeBalance: 3,
        interviewExperience: 4,
      },
      title: "Great pay and ownership culture – but fast-paced",
      pros: "Excellent compensation with sign-on bonus. Strong ownership culture and career growth.",
      cons: "Work-life balance can suffer. Leadership Principles dominate every conversation.",
      advice:
        "Must live and breathe Amazon's 16 Leadership Principles. Prepare STAR stories for each one.",
      helpful: 18,
    },
    {
      company: "Infosys",
      studentIdx: 4,
      ratings: {
        overall: 3,
        workCulture: 4,
        compensation: 3,
        careerGrowth: 3,
        workLifeBalance: 5,
        interviewExperience: 4,
      },
      title: "Good stepping stone for freshers – great training",
      pros: "Excellent global training at Mysore campus. Good work culture and work-life balance.",
      cons: "Salary hike per year is limited. Work can become repetitive after 1-2 years.",
      advice:
        "Score well in InfyTQ. Certifications help you get better project placements.",
      helpful: 11,
    },
    {
      company: "Flipkart",
      studentIdx: 0,
      ratings: {
        overall: 5,
        workCulture: 5,
        compensation: 5,
        careerGrowth: 5,
        workLifeBalance: 4,
        interviewExperience: 5,
      },
      title: "Startup energy inside a unicorn – problems at massive scale",
      pros: "ESOPs are valuable. Extremely challenging and interesting problems at scale every day.",
      cons: "Very fast-paced environment. Tech stack changes frequently – need to keep learning.",
      advice:
        "Deep knowledge of distributed systems and HLD/LLD is non-negotiable for this role.",
      helpful: 16,
    },
  ];

  for (const rv of REVIEW_DATA) {
    const drive = driveByCompany(rv.company);
    const student = students[rv.studentIdx];
    if (!drive || !student) continue;

    await CompanyReview.create({
      placementDrive: drive._id,
      application: appId,
      student: student._id,
      companyName: rv.company,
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
    console.log(
      `   ✔  ${rv.company} review (${rv.ratings.overall}⭐) by ${student.firstName}`,
    );
  }

  console.log("✅  Reviews seed done.\n");
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await InterviewExperience.deleteMany({});
    await CompanyReview.deleteMany({});
    await seedReviews();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedReviews };
