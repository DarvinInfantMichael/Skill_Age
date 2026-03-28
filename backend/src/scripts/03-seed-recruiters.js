/**
 * 03-seed-recruiters.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  6 Recruiter users + RecruiterProfiles (Google, Microsoft, Amazon,
 *         Infosys, TCS, Flipkart)
 *
 * Run standalone:  node scripts/03-seed-recruiters.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB } = require("./shared");

const User = require("../models/User");
const RecruiterProfile = require("../models/RecruiterProfile");

const RECRUITER_DATA = [
  {
    first: "David",
    last: "Chen",
    email: "david.chen@google.com",
    company: "Google",
    industry: "Technology",
    loc: "Mountain View, CA",
    size: "10000+",
    desc: "Organizing the world's information and making it universally accessible.",
    website: "https://careers.google.com",
    linkedin: "https://linkedin.com/company/google",
    contact: "campus@google.com",
  },
  {
    first: "Jennifer",
    last: "Lopez",
    email: "hr@microsoft.com",
    company: "Microsoft",
    industry: "Technology",
    loc: "Redmond, WA",
    size: "10000+",
    desc: "Empowering every person and every organization on the planet to achieve more.",
    website: "https://careers.microsoft.com",
    linkedin: "https://linkedin.com/company/microsoft",
    contact: "campus@microsoft.com",
  },
  {
    first: "Ankit",
    last: "Jain",
    email: "campus@amazon.com",
    company: "Amazon",
    industry: "E-Commerce / Cloud",
    loc: "Seattle, WA / Bangalore",
    size: "10000+",
    desc: "Earth's most customer-centric company. AWS leads cloud computing globally.",
    website: "https://amazon.jobs",
    linkedin: "https://linkedin.com/company/amazon",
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
    desc: "Navigate your next. A global leader in technology services and consulting.",
    website: "https://infosys.com/careers",
    linkedin: "https://linkedin.com/company/infosys",
    contact: "careers@infosys.com",
  },
  {
    first: "Raj",
    last: "Mehta",
    email: "careers@tcs.com",
    company: "TCS",
    industry: "IT Services",
    loc: "Mumbai, India",
    size: "10000+",
    desc: "Building on belief. TCS is a global IT services leader operating in 50+ countries.",
    website: "https://tcs.com/careers",
    linkedin: "https://linkedin.com/company/tata-consultancy-services",
    contact: "freshers@tcs.com",
  },
  {
    first: "Sonu",
    last: "Kapoor",
    email: "hiring@flipkart.com",
    company: "Flipkart",
    industry: "E-Commerce",
    loc: "Bangalore, India",
    size: "5001-10000",
    desc: "India's leading e-commerce marketplace with 500M+ products and 400M+ customers.",
    website: "https://flipkart.com/careers",
    linkedin: "https://linkedin.com/company/flipkart",
    contact: "campus@flipkart.com",
  },
];

const seedRecruiters = async () => {
  console.log("\n🏢  Creating recruiters & company profiles...");
  const recruiters = [];

  for (const rd of RECRUITER_DATA) {
    const user = await User.create({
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
    recruiters.push(user);
    console.log(`   ✔  ${rd.company} (${rd.email})`);
  }

  console.log("✅  Recruiters seed done.\n");
  return { recruiters };
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await User.deleteMany({ role: "recruiter" });
    await RecruiterProfile.deleteMany({});
    await seedRecruiters();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedRecruiters };
