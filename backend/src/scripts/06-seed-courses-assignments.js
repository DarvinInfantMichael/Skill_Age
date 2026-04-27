/**
 * 06-seed-courses-assignments.js
 * ──────────────────────────────────────────────────────────────────────────────
 * Seeds:  8 Courses (CS + ECE) + 3 Assignments each with full student
 *         submissions and grades  (Week 8 — 25/02/26 Faculty Dashboard)
 *
 * Requires: institution + students + faculty in DB
 * Run standalone:  node scripts/06-seed-courses-assignments.js
 * ──────────────────────────────────────────────────────────────────────────────
 */
const {
  connectDB,
  disconnectDB,
  rand,
  pick,
  daysFromNow,
} = require("./shared");

const User = require("../models/User");
const Institution = require("../models/Institution");
const Course = require("../models/Course");
const Assignment = require("../models/Assignment");

const seedCoursesAssignments = async ({
  inst1Arg,
  faculty1Arg,
  faculty2Arg,
  faculty3Arg,
  studentsArg,
} = {}) => {
  const inst1 = inst1Arg || (await Institution.findOne({ code: "ABCU" }));
  const faculty1 =
    faculty1Arg || (await User.findOne({ email: "sarah.connor@abcu.edu" }));
  const faculty2 =
    faculty2Arg || (await User.findOne({ email: "ramesh.babu@abcu.edu" }));
  const faculty3 =
    faculty3Arg || (await User.findOne({ email: "lakshmi.priya@abcu.edu" }));
  const students = studentsArg || (await User.find({ role: "student" }));

  if (!inst1 || !faculty1)
    throw new Error(
      "Missing institution or faculty – run earlier seeds first.",
    );

  const csStudents = students.filter(
    (s) => s.department === "Computer Science" || s.department === "Information Technology",
  );
  const eceStudents = students.filter(
    (s) => s.department === "Electronics & Communication",
  );

  const courseDefs = [
    // CS Courses
    {
      code: "CS301",
      name: "Data Structures & Algorithms",
      dept: "Computer Science",
      faculty: faculty1,
      credits: 4,
      totalL: 48,
      doneL: 42,
      list: csStudents,
    },
    {
      code: "CS401",
      name: "Database Management Systems",
      dept: "Computer Science",
      faculty: faculty1,
      credits: 4,
      totalL: 40,
      doneL: 35,
      list: csStudents,
    },
    {
      code: "CS501",
      name: "Machine Learning",
      dept: "Computer Science",
      faculty: faculty2,
      credits: 4,
      totalL: 45,
      doneL: 38,
      list: csStudents,
    },
    {
      code: "CS601",
      name: "Web Development (MERN Stack)",
      dept: "Computer Science",
      faculty: faculty2,
      credits: 3,
      totalL: 36,
      doneL: 30,
      list: csStudents,
    },
    {
      code: "CS701",
      name: "System Design",
      dept: "Computer Science",
      faculty: faculty1,
      credits: 3,
      totalL: 30,
      doneL: 26,
      list: csStudents,
    },
    // ECE Courses
    {
      code: "EC301",
      name: "Digital Signal Processing",
      dept: "Electronics & Communication",
      faculty: faculty3,
      credits: 4,
      totalL: 44,
      doneL: 40,
      list: eceStudents,
    },
    {
      code: "EC401",
      name: "VLSI Design",
      dept: "Electronics & Communication",
      faculty: faculty3,
      credits: 4,
      totalL: 40,
      doneL: 36,
      list: eceStudents,
    },
    {
      code: "EC501",
      name: "Embedded Systems",
      dept: "Electronics & Communication",
      faculty: faculty3,
      credits: 3,
      totalL: 36,
      doneL: 30,
      list: eceStudents,
    },
  ];

  console.log("\n📚  Creating courses & assignments...");

  const createdCourses = [];

  for (const cd of courseDefs) {
    // ── Course ──────────────────────────────────────────────────────────────
    const course = await Course.create({
      code: cd.code,
      name: cd.name,
      description: `Comprehensive ${cd.name} covering industry-relevant concepts with practical labs.`,
      institution: inst1._id,
      department: cd.dept,
      faculty: cd.faculty._id,
      semester: "Spring 2025",
      credits: cd.credits,
      totalLectures: cd.totalL,
      completedLectures: cd.doneL,
      students: cd.list.map((s) => s._id),
      status: "active",
    });

    // ── 3 Assignments  ───────────────────────────────────────────────────────
    const assignDefs = [
      {
        title: `${cd.name} – Lab Assignment 1`,
        due: daysFromNow(-15),
        status: "completed",
        graded: true,
      },
      {
        title: `${cd.name} – Mid-Semester Project`,
        due: daysFromNow(3),
        status: "active",
        graded: false,
      },
      {
        title: `${cd.name} – Final Assignment`,
        due: daysFromNow(21),
        status: "active",
        graded: false,
      },
    ];

    for (const ad of assignDefs) {
      // Build submissions – all students submit; past ones are graded
      const submissions = cd.list
        .map((stu) => ({
          student: stu._id,
          submittedAt: ad.graded
            ? new Date(Date.now() - rand(1, 12) * 86_400_000)
            : Math.random() > 0.25
              ? new Date(Date.now() - rand(1, 5) * 86_400_000)
              : undefined,
          score: ad.graded ? rand(55, 100) : undefined,
          status: ad.graded ? "graded" : "submitted",
        }))
        .filter((s) => s.submittedAt !== undefined);

      await Assignment.create({
        title: ad.title,
        description: `Complete all exercises as per the course syllabus. Use proper comments and documentation.`,
        course: course._id,
        faculty: cd.faculty._id,
        institution: inst1._id,
        dueDate: ad.due,
        totalMarks: pick([50, 100]),
        submissions,
        status: ad.status,
      });
    }

    createdCourses.push(course);
    console.log(
      `   ✔  ${cd.code} – ${cd.name} (${cd.list.length} students, 3 assignments)`,
    );
  }

  console.log("✅  Courses & assignments seed done.\n");
  return { courses: createdCourses };
};

// ── Standalone ────────────────────────────────────────────────────────────────
if (require.main === module) {
  (async () => {
    await connectDB();
    await Course.deleteMany({});
    await Assignment.deleteMany({});
    await seedCoursesAssignments();
    await disconnectDB();
    process.exit(0);
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { seedCoursesAssignments };
