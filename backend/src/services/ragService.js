const StudentProfile = require("../models/StudentProfile");
const AcademicRecord = require("../models/AcademicRecord");
const { Skill, Project } = require("../models/SkillProject");
const Assignment = require("../models/Assignment");
const PlacementDrive = require("../models/PlacementDrive");
const Course = require("../models/Course");
const Placement = require("../models/Placement");
const Application = require("../models/Application");
const InterviewExperience = require("../models/InterviewExperience");
const { rankDocumentsBM25 } = require("../utils/embeddingUtils");

/**
 * RAG Service for retrieving and formatting student-specific context
 * for AI chatbot responses
 */
class RAGService {
  /**
   * Retrieve all relevant student data for RAG context
   * @param {String} userId - The student's user ID
   * @returns {Object} Comprehensive student context
   */
  async retrieveStudentContext(userId) {
    try {
      const [
        profile,
        academicRecords,
        skillProjects,
        assignments,
        placementDrives,
        courses,
        placements,
        applications,
        experiences,
      ] = await Promise.all([
        this.getStudentProfile(userId),
        this.getAcademicRecords(userId),
        this.getSkillProjects(userId),
        this.getAssignments(userId),
        this.getPlacementDrives(),
        this.getCourses(userId),
        this.getPlacements(userId),
        this.getApplications(userId),
        this.getInterviewExperiences(userId),
      ]);

      return {
        profile,
        academicRecords,
        skillProjects,
        assignments,
        placementDrives,
        courses,
        placements,
        applications,
        experiences,
      };
    } catch (error) {
      console.error("Error retrieving student context:", error);
      throw error;
    }
  }

  /**
   * Get student profile information
   */
  async getStudentProfile(userId) {
    try {
      const profile = await StudentProfile.findOne({ student: userId })
        .populate({
          path: "student",
          populate: { path: "institution", select: "name type" },
        })
        .lean();

      if (!profile || !profile.student) return null;

      const user = profile.student;

      return {
        name: user.firstName + " " + user.lastName,
        email: user.email,
        phone: user.phone || profile.phoneNumber,
        department: user.department,
        departmentCode: "", // User model has string department, no code field
        institution: user.institution?.name,
        institutionType: user.institution?.type,
        currentYear:
          profile.currentYear || user.semester
            ? Math.ceil(user.semester / 2)
            : 1,
        currentSemester: profile.currentSemester || user.semester,
        enrollmentYear: profile.enrollmentYear,
        graduationYear: profile.graduationYear,
        skills: profile.skills?.map((s) => s.name) || [],
        certifications: profile.certifications || [],
        interests: profile.interests || [],
        careerGoals: profile.careerGoals,
        linkedIn: profile.linkedinUrl,
        github: profile.githubUrl,
        portfolio: profile.portfolioUrl,
        leetcodeUsername: profile.leetcodeUsername,
        githubUsername: profile.githubUsername,
        codingStats: profile.codingStats,
      };
    } catch (error) {
      console.error("Error fetching student profile:", error);
      return null;
    }
  }

  /**
   * Get academic records
   */
  async getAcademicRecords(userId) {
    try {
      const records = await AcademicRecord.find({ student: userId })
        .sort({ semester: -1 })
        .lean();

      return records.map((r) => ({
        semester: r.semester,
        cgpa: r.cgpa,
        sgpa: r.sgpa,
        credits: r.credits,
        year: r.year,
        coursesCompleted: r.coursesCompleted,
      }));
    } catch (error) {
      console.error("Error fetching academic records:", error);
      return [];
    }
  }

  /**
   * Get skill projects
   */
  async getSkillProjects(userId) {
    try {
      const projects = await Project.find({ student: userId })
        .sort({ createdAt: -1 })
        .lean();

      return projects.map((p) => ({
        title: p.title,
        description: p.description,
        technologies: p.technologies,
        status: p.status,
        githubUrl: p.githubUrl,
        liveUrl: p.liveUrl,
        category: p.category,
        skills: p.skills,
        duration: p.duration,
        achievements: p.achievements,
      }));
    } catch (error) {
      console.error("Error fetching skill projects:", error);
      return [];
    }
  }

  /**
   * Get assignments
   */
  async getAssignments(userId) {
    try {
      const assignments = await Assignment.find()
        .populate({
          path: "course",
          select: "name code department",
          populate: { path: "department", select: "name" },
        })
        .lean();

      // Filter assignments relevant to student's department
      const profile = await StudentProfile.findOne({ student: userId })
        .populate("student", "department")
        .lean();

      if (!profile || !profile.student) return [];

      const studentDepartment = profile.student.department;

      const relevantAssignments = assignments.filter((a) => {
        const courseDept = a.course?.department;
        return (
          courseDept &&
          studentDepartment &&
          courseDept.toString() === studentDepartment.toString()
        );
      });

      return relevantAssignments.map((a) => ({
        title: a.title,
        description: a.description,
        course: a.course?.name,
        courseCode: a.course?.code,
        dueDate: a.dueDate,
        maxScore: a.maxScore,
        status: a.status,
        type: a.type,
      }));
    } catch (error) {
      console.error("Error fetching assignments:", error);
      return [];
    }
  }

  /**
   * Get placement drives
   */
  async getPlacementDrives() {
    try {
      const drives = await PlacementDrive.find({
        status: "Active",
        applicationDeadline: { $gte: new Date() },
      })
        .sort({ applicationDeadline: 1 })
        .limit(10)
        .lean();

      return drives.map((d) => ({
        company: d.companyName,
        industry: d.industry,
        position: d.jobTitle,
        jobDescription: d.jobDescription,
        eligibilityCriteria: d.eligibilityCriteria,
        ctc: d.salary?.max || d.salary?.min || 0,
        applicationDeadline: d.applicationDeadline,
        interviewDate: d.driveDate,
        requiredSkills: d.eligibilityCriteria?.skills || [],
        preferredSkills: [],
      }));
    } catch (error) {
      console.error("Error fetching placement drives:", error);
      return [];
    }
  }

  /**
   * Get courses
   */
  async getCourses(userId) {
    try {
      const profile = await StudentProfile.findOne({ student: userId })
        .populate("student", "department semester")
        .lean();

      if (!profile || !profile.student) return [];

      const studentDepartment = profile.student.department;
      const studentSemester =
        profile.currentSemester || profile.student.semester;

      const courses = await Course.find({
        department: studentDepartment,
        semester: { $lte: studentSemester },
      })
        .populate("faculty", "firstName lastName")
        .lean();

      return courses.map((c) => ({
        name: c.name,
        code: c.code,
        credits: c.credits,
        semester: c.semester,
        instructor: c.faculty
          ? `${c.faculty.firstName} ${c.faculty.lastName}`
          : "",
        description: c.description,
        syllabus: c.syllabus,
      }));
    } catch (error) {
      console.error("Error fetching courses:", error);
      return [];
    }
  }

  /**
   * Get placements
   */
  async getPlacements(userId) {
    try {
      const placements = await Placement.find({ student: userId }).lean();

      return placements.map((p) => ({
        company: p.company,
        industry: "",
        position: p.role,
        ctc: p.salary,
        joiningDate: p.driveDate,
        status: p.status,
        offerType: p.type,
      }));
    } catch (error) {
      console.error("Error fetching placements:", error);
      return [];
    }
  }

  /**
   * Get applications
   */
  async getApplications(userId) {
    try {
      const applications = await Application.find({ student: userId })
        .populate("placementDrive", "companyName jobTitle")
        .sort({ appliedAt: -1 })
        .lean();

      return applications.map((a) => ({
        company: a.placementDrive?.companyName,
        position: a.placementDrive?.jobTitle,
        status: a.status,
        appliedAt: a.appliedAt,
        interviewStage: a.rounds?.length || 0,
      }));
    } catch (error) {
      console.error("Error fetching applications:", error);
      return [];
    }
  }

  /**
   * Get interview experiences
   */
  async getInterviewExperiences(userId) {
    try {
      const experiences = await InterviewExperience.find({
        student: userId,
      }).lean();

      return experiences.map((e) => ({
        company: e.companyName,
        position: e.jobRole,
        rounds: e.rounds || [],
        difficulty: e.overallDifficulty,
        outcome: e.overallExperience,
        tips:
          e.rounds
            ?.map((r) => r.tips)
            .filter(Boolean)
            .join("; ") || "",
      }));
    } catch (error) {
      console.error("Error fetching interview experiences:", error);
      return [];
    }
  }

  /**
   * Generate a formatted context string for the AI model
   * @param {Object} context - The student context object
   * @param {String} userQuery - The user's query to determine relevant context
   * @returns {String} Formatted context string
   */
  generateContextString(context, _userQuery = "") {
    const sections = [];

    // Student Profile
    if (context.profile) {
      const p = context.profile;
      sections.push(`## Student Profile
Name: ${p.name}
Department: ${p.department} (${p.departmentCode})
Institution: ${p.institution}
Current Year: ${p.currentYear}, Semester: ${p.currentSemester}
Graduation Year: ${p.graduationYear}
Skills: ${p.skills.length > 0 ? p.skills.join(", ") : "None listed"}
Certifications: ${p.certifications.length > 0 ? p.certifications.map((c) => c.name).join(", ") : "None"}
Career Goals: ${p.careerGoals || "Not specified"}
Interests: ${p.interests.length > 0 ? p.interests.join(", ") : "None listed"}`);

      // Coding Practice Stats
      if (p.codingStats) {
        sections.push(`## Coding Practice Stats
LeetCode/Coding Platforms Total Solved: ${p.codingStats.totalSolved || 0}
Breakdown: Easy (${p.codingStats.easy || 0}), Medium (${p.codingStats.medium || 0}), Hard (${p.codingStats.hard || 0})
Streak: ${p.codingStats.streak || 0}
Ranking: ${p.codingStats.ranking || "N/A"}`);
      }
    }

    // Academic Performance
    if (context.academicRecords && context.academicRecords.length > 0) {
      const latest = context.academicRecords[0];
      const records = context.academicRecords
        .slice(0, 5)
        .map((r) => `Semester ${r.semester}: CGPA ${r.cgpa}, SGPA ${r.sgpa}`)
        .join("\n");
      sections.push(`## Academic Performance
Current CGPA: ${latest.cgpa}
Latest SGPA: ${latest.sgpa}
Recent Records:
${records}`);
    }

    // Projects
    if (context.skillProjects && context.skillProjects.length > 0) {
      const projectsList = context.skillProjects
        .slice(0, 5)
        .map(
          (p) =>
            `- ${p.title}: ${p.description} (${p.technologies.join(", ")}) [${p.status}]`,
        )
        .join("\n");
      sections.push(`## Projects (${context.skillProjects.length} total)
${projectsList}`);
    }

    // Active Assignments
    const activeAssignments = context.assignments?.filter(
      (a) => a.status === "active",
    );
    if (activeAssignments && activeAssignments.length > 0) {
      const assignmentsList = activeAssignments
        .slice(0, 5)
        .map(
          (a) =>
            `- ${a.title} (${a.course}) - Due: ${new Date(a.dueDate).toLocaleDateString()}`,
        )
        .join("\n");
      sections.push(`## Pending Assignments (${activeAssignments.length})
${assignmentsList}`);
    }

    // Placement Drives
    if (context.placementDrives && context.placementDrives.length > 0) {
      const drivesList = context.placementDrives
        .slice(0, 5)
        .map(
          (d) =>
            `- ${d.company} - ${d.position} (CTC: ${d.ctc}) - Deadline: ${new Date(d.applicationDeadline).toLocaleDateString()}`,
        )
        .join("\n");
      sections.push(`## Active Placement Drives (${context.placementDrives.length})
${drivesList}`);
    }

    // Applications
    if (context.applications && context.applications.length > 0) {
      const appsList = context.applications
        .slice(0, 5)
        .map((a) => `- ${a.company} - ${a.position}: ${a.status}`)
        .join("\n");
      sections.push(`## Recent Applications (${context.applications.length})
${appsList}`);
    }

    // Placements
    if (context.placements && context.placements.length > 0) {
      const placementsList = context.placements
        .map(
          (p) =>
            `- ${p.company} - ${p.position} (${p.ctc}) - Status: ${p.status}`,
        )
        .join("\n");
      sections.push(`## Placements
${placementsList}`);
    }

    // Interview Experiences
    if (context.experiences && context.experiences.length > 0) {
      const expList = context.experiences
        .slice(0, 3)
        .map(
          (e) =>
            `- ${e.company} (${e.position}): ${e.rounds.length} rounds, ${e.difficulty} difficulty, Outcome: ${e.outcome}`,
        )
        .join("\n");
      sections.push(`## Interview Experiences
${expList}`);
    }

    return sections.join("\n\n");
  }

  /**
   * Retrieve relevant context based on query using semantic ranking
   * Uses both keyword matching and semantic similarity
   * @param {String} userId - Student user ID
   * @param {String} query - User's query
   * @param {Boolean} useSemanticRanking - Whether to use semantic ranking
   * @returns {Object} Filtered context
   */
  async getRelevantContext(userId, query = "", useSemanticRanking = true) {
    const fullContext = await this.retrieveStudentContext(userId);
    const lowerQuery = query.toLowerCase();

    // Keywords for different contexts
    const keywords = {
      academic: [
        "cgpa",
        "grade",
        "marks",
        "semester",
        "exam",
        "study",
        "course",
      ],
      placement: [
        "job",
        "placement",
        "interview",
        "company",
        "recruit",
        "career",
        "salary",
        "ctc",
      ],
      project: [
        "project",
        "build",
        "create",
        "develop",
        "github",
        "code",
        "portfolio",
      ],
      skill: ["skill", "learn", "technology", "tech", "certification"],
      assignment: ["assignment", "homework", "due", "submit", "deadline"],
      coding: ["leetcode", "code", "problem", "algorithm", "data structure", "competitive", "dsa", "solve", "solved", "easy", "medium", "hard", "ranking"],
    };

    // Determine relevant sections based on query
    const relevance = {};
    for (const [category, words] of Object.entries(keywords)) {
      relevance[category] = words.some((word) => lowerQuery.includes(word));
    }

    // Always include profile (which now contains codingStats)
    const relevantContext = {
      profile: fullContext.profile,
    };

    // Include academic if relevant or CGPA mentioned
    if (relevance.academic || !query) {
      relevantContext.academicRecords = fullContext.academicRecords;
      relevantContext.courses = fullContext.courses;
    }

    // Include placement-related data
    if (relevance.placement || relevance.skill || !query) {
      relevantContext.placementDrives = fullContext.placementDrives;
      relevantContext.applications = fullContext.applications;
      relevantContext.placements = fullContext.placements;
      relevantContext.experiences = fullContext.experiences;
    }

    // Include projects - use semantic ranking if enabled
    if (relevance.project || relevance.skill || !query) {
      if (useSemanticRanking && query && fullContext.skillProjects.length > 5) {
        // Rank projects by relevance to query
        const projectDocs = fullContext.skillProjects.map((p) => ({
          ...p,
          text: `${p.title} ${p.description} ${(p.technologies || []).join(" ")} ${(p.skills || []).join(" ")}`,
        }));
        const rankedProjects = rankDocumentsBM25(query, projectDocs, 5);
        relevantContext.skillProjects = rankedProjects;
      } else {
        relevantContext.skillProjects = fullContext.skillProjects;
      }
    }

    // Include assignments - prioritize active ones
    if (relevance.assignment || relevance.academic || !query) {
      const activeAssignments = fullContext.assignments.filter(
        (a) => a.status === "active",
      );
      const otherAssignments = fullContext.assignments
        .filter((a) => a.status !== "active")
        .slice(0, 3);
      relevantContext.assignments = [...activeAssignments, ...otherAssignments];
    }

    // If semantic ranking is enabled and we have a query, rank placement drives
    if (
      useSemanticRanking &&
      query &&
      (relevance.placement || relevance.skill)
    ) {
      if (fullContext.placementDrives.length > 5) {
        const driveDocs = fullContext.placementDrives.map((d) => ({
          ...d,
          text: `${d.company} ${d.position} ${d.jobDescription} ${(d.requiredSkills || []).join(" ")} ${(d.preferredSkills || []).join(" ")}`,
        }));
        const rankedDrives = rankDocumentsBM25(query, driveDocs, 5);
        relevantContext.placementDrives = rankedDrives;
      }
    }

    return relevantContext;
  }

  /**
   * Generate intelligent recommendations based on student context
   * @param {String} userId - Student user ID
   * @returns {Array} Array of recommendations
   */
  async generateRecommendations(userId) {
    try {
      const context = await this.retrieveStudentContext(userId);
      const recommendations = [];

      // Academic recommendations
      if (context.academicRecords.length > 0) {
        const latestCGPA = context.academicRecords[0].cgpa;
        if (latestCGPA < 7.0) {
          recommendations.push({
            type: "academic",
            priority: "high",
            title: "Focus on Academic Performance",
            message:
              "Your current CGPA is below 7.0. Consider dedicating more time to studies and seeking help from faculty.",
          });
        } else if (latestCGPA >= 8.5) {
          recommendations.push({
            type: "academic",
            priority: "medium",
            title: "Excellent Academic Performance",
            message:
              "Your CGPA is strong! Consider applying for research opportunities or competitive placements.",
          });
        }
      }

      // Project recommendations
      if (context.skillProjects.length < 3) {
        recommendations.push({
          type: "project",
          priority: "high",
          title: "Build More Projects",
          message:
            "Having at least 3-4 quality projects significantly improves placement chances. Start a new project this month!",
        });
      }

      // Coding Practice recommendations
      if (context.profile?.codingStats) {
        const stats = context.profile.codingStats;
        if (stats.totalSolved < 50) {
          recommendations.push({
            type: "coding",
            priority: "high",
            title: "Improve Problem Solving Skills",
            message: "You have solved fewer than 50 coding problems. Regular practice on LeetCode or similar platforms is essential for technical interviews.",
          });
        } else if (stats.medium < 20 || stats.hard < 5) {
          recommendations.push({
            type: "coding",
            priority: "medium",
            title: "Tackle Harder Problems",
            message: "You have a good number of solved problems! Try challenging yourself more with Medium and Hard problems to prepare for top-tier companies.",
          });
        }
      }

      // Skills recommendations
      const studentSkills = context.profile?.skills || [];
      const demandedSkills = [];

      context.placementDrives.forEach((drive) => {
        drive.requiredSkills.forEach((skill) => {
          if (
            !studentSkills.includes(skill.toLowerCase()) &&
            !demandedSkills.includes(skill)
          ) {
            demandedSkills.push(skill);
          }
        });
      });

      if (demandedSkills.length > 0) {
        recommendations.push({
          type: "skill",
          priority: "medium",
          title: "Learn In-Demand Skills",
          message: `Consider learning: ${demandedSkills.slice(0, 5).join(", ")} - these are required by upcoming placement drives.`,
        });
      }

      // Placement drive recommendations
      const unappliedDrives = context.placementDrives.filter((drive) => {
        return !context.applications.some(
          (app) =>
            app.position === drive.position && app.company === drive.company,
        );
      });

      if (unappliedDrives.length > 0) {
        recommendations.push({
          type: "placement",
          priority: "high",
          title: "Apply to Placement Drives",
          message: `There are ${unappliedDrives.length} active placement drives you haven't applied to yet. Review and apply before deadlines!`,
        });
      }

      // Assignment recommendations
      const pendingAssignments = context.assignments.filter(
        (a) => a.status === "active",
      );

      if (pendingAssignments.length > 0) {
        const urgentAssignments = pendingAssignments.filter((a) => {
          const daysUntilDue = Math.ceil(
            (new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24),
          );
          return daysUntilDue <= 3;
        });

        if (urgentAssignments.length > 0) {
          recommendations.push({
            type: "assignment",
            priority: "high",
            title: "Urgent Assignments Due Soon",
            message: `You have ${urgentAssignments.length} assignment(s) due within 3 days. Prioritize completing them!`,
          });
        }
      }

      return recommendations;
    } catch (error) {
      console.error("Error generating recommendations:", error);
      return [];
    }
  }
}

module.exports = new RAGService();
