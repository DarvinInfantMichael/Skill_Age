/**
 * 02-seed-staff.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  Institution Admin · Placement Officer · Faculty (3)
 *
 * Requires: institution document already in DB  (run 01-seed-base first)
 * Run standalone:  node scripts/02-seed-staff.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const { connectDB, disconnectDB } = require("./shared");

const User = require("../models/User");
const Institution = require("../models/Institution");

const seedStaff = async (inst1Arg) => {
  const inst1 = inst1Arg || (await Institution.findOne({ code: "ABCU" }));
  if (!inst1)
    throw new Error("Institution ABCU not found – run 01-seed-base first.");

  console.log("\n👤  Creating institution admin...");
  const instAdmin = await User.create({
    firstName: "John",
    lastName: "Dean",
    email: "admin@abcu.edu",
    password: "admin123",
    role: "institutionadmin",
    institution: inst1._id,
    phone: "9876543210",
    status: "active",
  });

  console.log("🎯  Creating placement officer...");
  const placementOfficer = await User.create({
    firstName: "Robert",
    lastName: "Wilson",
    email: "placement@abcu.edu",
    password: "admin123",
    role: "placement_officer",
    institution: inst1._id,
    phone: "9876543211",
    status: "active",
  });

  console.log("🧑‍🏫  Creating faculty members...");
  const faculty1 = await User.create({
    firstName: "Dr. Sarah",
    lastName: "Connor",
    email: "sarah.connor@abcu.edu",
    password: "faculty123",
    role: "faculty",
    institution: inst1._id,
    department: "Computer Science",
    employeeId: "FAC001",
    status: "active",
  });
  const faculty2 = await User.create({
    firstName: "Prof. Ramesh",
    lastName: "Babu",
    email: "ramesh.babu@abcu.edu",
    password: "faculty123",
    role: "faculty",
    institution: inst1._id,
    department: "Computer Science",
    employeeId: "FAC002",
    status: "active",
  });
  const faculty3 = await User.create({
    firstName: "Dr. Lakshmi",
    lastName: "Priya",
    email: "lakshmi.priya@abcu.edu",
    password: "faculty123",
    role: "faculty",
    institution: inst1._id,
    department: "Electronics & Communication",
    employeeId: "FAC003",
    status: "active",
  });

  console.log("✅  Staff seed done.\n");
  return { instAdmin, placementOfficer, faculty1, faculty2, faculty3 };
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await User.deleteMany({
      role: { $in: ["institutionadmin", "placement_officer", "faculty"] },
    });
    await seedStaff();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedStaff };
