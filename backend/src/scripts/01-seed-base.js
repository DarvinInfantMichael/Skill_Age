/**
 * 01-seed-base.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  Institutions · Departments · Super Admin
 *
 * Run standalone:   node scripts/01-seed-base.js
 * Returns:          { inst1, deptCS, deptECE }  (used by seed-all.js)
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB } = require("./shared");

const Institution = require("../models/Institution");
const Department = require("../models/Department");
const User = require("../models/User");

const seedBase = async () => {
  // ── Institutions ─────────────────────────────────────────────────────────
  console.log("\n🏫  Creating institution...");
  const inst1 = await Institution.create({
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

  // ── Departments ───────────────────────────────────────────────────────────
  console.log("🏛️   Creating departments...");
  const deptCS = await Department.create({
    name: "Computer Science",
    code: "CS",
    institution: inst1._id,
    description: "Department of Computer Science & Engineering",
    status: "active",
  });
  const deptECE = await Department.create({
    name: "Electronics & Communication",
    code: "ECE",
    institution: inst1._id,
    description: "Department of Electronics & Communication Engineering",
    status: "active",
  });

  // ── Super Admin ───────────────────────────────────────────────────────────
  console.log("🔑  Creating super admin...");
  await User.create({
    firstName: "Super",
    lastName: "Admin",
    email: "admin@skillsage.com",
    password: "admin123",
    role: "superadmin",
    status: "active",
  });

  console.log("✅  Base seed done.\n");
  return { inst1, deptCS, deptECE };
};

// ── Standalone entry-point ────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await Promise.all([
      Institution.deleteMany({}),
      Department.deleteMany({}),
      User.deleteMany({ role: "superadmin" }),
    ]);
    await seedBase();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedBase };
