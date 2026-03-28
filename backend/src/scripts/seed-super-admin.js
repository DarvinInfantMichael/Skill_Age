const User = require("../models/User");
const { connectDB, disconnectDB } = require("./shared");

const seedSuperAdmin = async () => {
  await connectDB();

  const superAdminData = {
    firstName: "Super",
    lastName: "Admin",
    email: "superadmin@skillsage.com",
    password: "Password123", // Will be hashed by pre-save middleware
    role: "superadmin",
    status: "active",
  };

  const existing = await User.findOne({ email: superAdminData.email });
  if (existing) {
    console.log("ℹ️  Super admin user already exists");
  } else {
    await User.create(superAdminData);
    console.log(
      "✅ Super admin created: superadmin@skillsage.com / Password123",
    );
  }

  await disconnectDB();
};

seedSuperAdmin().catch((err) => {
  console.error("❌  Seeding failed:", err);
  process.exit(1);
});
