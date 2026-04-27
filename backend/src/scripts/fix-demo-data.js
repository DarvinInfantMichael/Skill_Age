/**
 * fix-demo-data.js
 * Fixes all demo data issues for the placement flow demo:
 * 1. Unsets institution on public drives (they shouldn't appear in PO's campus list)
 * 2. Ensures campus drives have rich, realistic applicant data
 * 3. Verifies all three demo logins see correct data
 *
 * Run: node src/scripts/fix-demo-data.js
 */
require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });
const mongoose = require("mongoose");

const User = require("../models/User");
const PlacementDrive = require("../models/PlacementDrive");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ Connected\n");

  const joe = await User.findOne({ email: "student1@abcu.edu" });
  const po  = await User.findOne({ email: "placement@abcu.edu" });
  const rec = await User.findOne({ email: "david.chen@google.com" });

  // ── Fix 1: Unset institution on public drives ─────────────────────────────
  // Public drives should NOT have institution set — they're platform-wide listings
  // This stops them from appearing in PO's "Institution Drives" list
  const publicFix = await PlacementDrive.updateMany(
    { visibility: "public" },
    { $unset: { institution: 1 } }
  );
  console.log(`Fixed ${publicFix.modifiedCount} public drives — removed institution field`);

  // ── Fix 2: Ensure campus drives have proper stats ─────────────────────────
  const campusDrives = await PlacementDrive.find({
    institution: joe.institution,
    type: "Campus",
  });
  console.log(`\nCampus drives for ABCU: ${campusDrives.length}`);

  for (const drive of campusDrives) {
    const apps = await Application.find({ placementDrive: drive._id })
      .select("status offerDetails")
      .lean();
    const updated = await PlacementDrive.findByIdAndUpdate(
      drive._id,
      {
        "stats.totalApplications": apps.length,
        "stats.shortlisted": apps.filter(
          (a) => a.status === "Shortlisted" || a.status === "Selected"
        ).length,
        "stats.selected": apps.filter(
          (a) => a.offerDetails?.offered && a.offerDetails?.accepted
        ).length,
      },
      { new: true }
    );
    console.log(
      `  ${drive.companyName} — ${apps.length} apps, ${updated.stats.shortlisted} shortlisted, ${updated.stats.selected} selected`
    );
  }

  // ── Fix 3: Ensure pending campus request is properly set up ───────────────
  const pendingReq = await PlacementDrive.findOne({
    recruiter: rec._id,
    approvalStatus: "pending",
  });
  if (pendingReq) {
    // Make sure it has institution set so PO can see it in campus-requests
    await PlacementDrive.findByIdAndUpdate(pendingReq._id, {
      institution: joe.institution,
    });
    console.log(`\nPending request OK: ${pendingReq.companyName} - ${pendingReq.jobTitle}`);
  }

  // ── Verify final state ────────────────────────────────────────────────────
  console.log("\n=== FINAL STATE VERIFICATION ===\n");

  // PO view
  const poDrives = await PlacementDrive.find({ institution: joe.institution }).lean();
  console.log(`PLACEMENT OFFICER (${po.email}):`);
  console.log(`  Institution drives: ${poDrives.filter(d => d.approvalStatus !== "pending").length}`);
  console.log(`  Pending requests: ${poDrives.filter(d => d.approvalStatus === "pending").length}`);
  for (const d of poDrives) {
    const apps = await Application.countDocuments({ placementDrive: d._id });
    console.log(`  [${d.approvalStatus}] ${d.companyName} - ${d.jobTitle} | ${apps} apps`);
  }

  // Recruiter view
  const recDrives = await PlacementDrive.find({ recruiter: rec._id }).lean();
  console.log(`\nRECRUITER (${rec.email}):`);
  for (const d of recDrives) {
    const apps = await Application.countDocuments({ placementDrive: d._id });
    console.log(`  [${d.visibility}/${d.approvalStatus}] ${d.jobTitle} | ${apps} apps`);
  }

  // Student view
  const joeApps = await Application.find({ student: joe._id })
    .populate("placementDrive", "companyName jobTitle jobType type visibility")
    .lean();
  const campusApps = joeApps.filter(
    (a) => a.placementDrive?.type === "Campus" || a.placementDrive?.visibility === "campus"
  );
  const publicApps = joeApps.filter((a) => a.placementDrive?.visibility === "public");
  console.log(`\nSTUDENT (${joe.email}):`);
  console.log(`  Campus drives tab: ${campusApps.length} applications`);
  campusApps.forEach((a) =>
    console.log(`    ${a.status} | ${a.placementDrive?.companyName} - ${a.placementDrive?.jobTitle}`)
  );
  console.log(`  Jobs & Internships tab: ${publicApps.length} applications`);
  publicApps.forEach((a) =>
    console.log(`    ${a.status} | ${a.placementDrive?.companyName} - ${a.placementDrive?.jobTitle} [${a.placementDrive?.jobType}]`)
  );

  await mongoose.disconnect();
  console.log("\n✅ Done.");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
