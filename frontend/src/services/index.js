import axiosInstance from "../utils/axiosInstance";
import { API_ENDPOINTS } from "../config/api";

/**
 * Auth Service
 */
export const authService = {
  login: (email, password) =>
    axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, { email, password }),
  signup: (userData) => axiosInstance.post(API_ENDPOINTS.AUTH.SIGNUP, userData),
  logout: async () => ({ data: { success: true } }),
  refreshToken: async () => ({
    data: { success: false, message: "Refresh endpoint not implemented" },
  }),
};

/**
 * Institution Service
 */
export const institutionService = {
  getAll: () => axiosInstance.get(API_ENDPOINTS.INSTITUTIONS.GET_ALL),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.INSTITUTIONS.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.INSTITUTIONS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.INSTITUTIONS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.INSTITUTIONS.DELETE(id)),
};

/**
 * User Service
 */
export const userService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.USERS.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.USERS.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.USERS.CREATE, data),
  update: (id, data) => axiosInstance.put(API_ENDPOINTS.USERS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.USERS.DELETE(id)),
  getStudents: () => axiosInstance.get(API_ENDPOINTS.USERS.STUDENTS),
  getStudentProfile: (id) =>
    axiosInstance.get(API_ENDPOINTS.USERS.STUDENT_PROFILE(id)),
  getFaculty: () => axiosInstance.get(API_ENDPOINTS.USERS.FACULTY),
};

/**
 * Course Service
 */
export const courseService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.COURSES.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.COURSES.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.COURSES.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.COURSES.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.COURSES.DELETE(id)),
  enroll: (id, data) =>
    axiosInstance.post(API_ENDPOINTS.COURSES.ENROLL(id), data),
};

/**
 * Assignment Service
 */
export const assignmentService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.ASSIGNMENTS.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.ASSIGNMENTS.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.ASSIGNMENTS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.ASSIGNMENTS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.ASSIGNMENTS.DELETE(id)),
  submit: (id) => axiosInstance.post(API_ENDPOINTS.ASSIGNMENTS.SUBMIT(id)),
  grade: (id, subId, data) =>
    axiosInstance.put(API_ENDPOINTS.ASSIGNMENTS.GRADE(id, subId), data),
};

/**
 * Academic Records Service
 */
export const academicService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.ACADEMICS.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.ACADEMICS.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.ACADEMICS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.ACADEMICS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.ACADEMICS.DELETE(id)),
  markAttendance: (data) =>
    axiosInstance.post(API_ENDPOINTS.ACADEMICS.MARK_ATTENDANCE, data),
};

/**
 * Skills Service
 */
export const skillService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.SKILLS.GET_ALL, { params }),
  create: (data) => axiosInstance.post(API_ENDPOINTS.SKILLS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.SKILLS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.SKILLS.DELETE(id)),
};

/**
 * Projects Service
 */
export const projectService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.PROJECTS.GET_ALL, { params }),
  create: (data) => axiosInstance.post(API_ENDPOINTS.PROJECTS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.PROJECTS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.PROJECTS.DELETE(id)),
};

/**
 * Placement Service
 */
export const placementService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.PLACEMENTS.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.PLACEMENTS.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.PLACEMENTS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.PLACEMENTS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.PLACEMENTS.DELETE(id)),
  apply: (id) => axiosInstance.post(API_ENDPOINTS.PLACEMENTS.APPLY(id)),
};

/**
 * Department Service
 */
export const departmentService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.DEPARTMENTS.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.DEPARTMENTS.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.DEPARTMENTS.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.DEPARTMENTS.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.DEPARTMENTS.DELETE(id)),
};

/**
 * AI Service
 */
export const aiService = {
  chat: (message, conversationHistory = [], sessionId = null) =>
    axiosInstance.post(API_ENDPOINTS.AI.CHAT, {
      message,
      conversationHistory,
      sessionId,
    }),
  analyzeResume: (resumeText) =>
    axiosInstance.post(API_ENDPOINTS.AI.ANALYZE_RESUME, { resumeText }),
  analyzeResumeWithJD: (resumeText, jobDescription) =>
    axiosInstance.post(API_ENDPOINTS.AI.ANALYZE_RESUME_JD, {
      resumeText,
      jobDescription,
    }),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append("resume", file);
    return axiosInstance.post(API_ENDPOINTS.AI.UPLOAD_RESUME, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getRecommendations: (studentId) =>
    axiosInstance.get(API_ENDPOINTS.AI.GET_RECOMMENDATIONS, {
      params: { studentId },
    }),
  getChatHistory: (sessionId) =>
    axiosInstance.get(API_ENDPOINTS.AI.GET_CHAT_HISTORY, {
      params: { sessionId },
    }),
  clearHistory: (sessionId) =>
    axiosInstance.delete(API_ENDPOINTS.AI.CLEAR_CHAT_HISTORY, {
      data: { sessionId },
    }),
  newChat: () => axiosInstance.post(API_ENDPOINTS.AI.NEW_CHAT),
  getSessions: () => axiosInstance.get(API_ENDPOINTS.AI.GET_SESSIONS),
  updateSessionTitle: (sessionId, title) =>
    axiosInstance.patch(API_ENDPOINTS.AI.UPDATE_SESSION_TITLE(sessionId), {
      title,
    }),
};

/**
 * Profile Service
 */
export const profileService = {
  // Get profile
  getMe: () => axiosInstance.get(API_ENDPOINTS.PROFILE.GET_ME),

  // Update basic info
  updateBasic: (data) =>
    axiosInstance.put(API_ENDPOINTS.PROFILE.UPDATE_BASIC, data),

  // Semesters
  addSemester: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_SEMESTER, data),

  // Skills
  addSkill: (data) => axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_SKILL, data),
  deleteSkill: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_SKILL(id)),

  // Projects
  addProject: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_PROJECT, data),
  deleteProject: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_PROJECT(id)),

  // Internships
  addInternship: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_INTERNSHIP, data),
  deleteInternship: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_INTERNSHIP(id)),

  // Activities
  addActivity: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_ACTIVITY, data),
  deleteActivity: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_ACTIVITY(id)),

  // Hackathons
  addHackathon: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_HACKATHON, data),
  deleteHackathon: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_HACKATHON(id)),

  // Publications
  addPublication: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_PUBLICATION, data),
  deletePublication: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_PUBLICATION(id)),

  // Certifications
  addCertification: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_CERTIFICATION, data),
  deleteCertification: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_CERTIFICATION(id)),

  // Career preferences
  updateCareerPreferences: (data) =>
    axiosInstance.put(API_ENDPOINTS.PROFILE.UPDATE_CAREER_PREFERENCES, data),

  // Readiness score
  getReadinessScore: () =>
    axiosInstance.get(API_ENDPOINTS.PROFILE.GET_READINESS_SCORE),

  // Roadmap progress
  getRoadmapProgress: () =>
    axiosInstance.get(API_ENDPOINTS.PROFILE.GET_ROADMAP_PROGRESS),
  updateRoadmapProgress: (data) =>
    axiosInstance.put(API_ENDPOINTS.PROFILE.UPDATE_ROADMAP_PROGRESS, data),

  // Job applications
  addJobApplication: (data) =>
    axiosInstance.post(API_ENDPOINTS.PROFILE.ADD_JOB_APPLICATION, data),
  updateJobApplication: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.PROFILE.UPDATE_JOB_APPLICATION(id), data),
  deleteJobApplication: (id) =>
    axiosInstance.delete(API_ENDPOINTS.PROFILE.DELETE_JOB_APPLICATION(id)),

  // Placement status
  updatePlacementStatus: (data) =>
    axiosInstance.put(API_ENDPOINTS.PROFILE.UPDATE_PLACEMENT_STATUS, data),

  // Online profile links
  updateOnlineProfiles: (data) =>
    axiosInstance.put(API_ENDPOINTS.PROFILE.UPDATE_ONLINE_PROFILES, data),

  // Upload profile picture
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return axiosInstance.post("/profile/upload-avatar", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Upload resume
  uploadResume: (file) => {
    const fd = new FormData();
    fd.append("resume", file);
    return axiosInstance.post(API_ENDPOINTS.PROFILE.UPLOAD_RESUME, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

/**
 * Placement Drive Service
 */
export const placementDriveService = {
  // Student endpoints
  getDrives: () => axiosInstance.get(API_ENDPOINTS.PLACEMENT_DRIVES.GET_DRIVES),
  getDriveDetails: (id) =>
    axiosInstance.get(API_ENDPOINTS.PLACEMENT_DRIVES.GET_DRIVE_DETAILS(id)),
  applyToDrive: (id, data) =>
    axiosInstance.post(API_ENDPOINTS.PLACEMENT_DRIVES.APPLY_TO_DRIVE(id), data),
  getMyApplications: () =>
    axiosInstance.get(API_ENDPOINTS.PLACEMENT_DRIVES.GET_MY_APPLICATIONS),
  withdrawApplication: (id) =>
    axiosInstance.put(API_ENDPOINTS.PLACEMENT_DRIVES.WITHDRAW_APPLICATION(id)),
  submitReview: (id, data) =>
    axiosInstance.post(API_ENDPOINTS.PLACEMENT_DRIVES.SUBMIT_REVIEW(id), data),
  submitExperience: (id, data) =>
    axiosInstance.post(
      API_ENDPOINTS.PLACEMENT_DRIVES.SUBMIT_EXPERIENCE(id),
      data,
    ),
  markReviewHelpful: (id, helpful) =>
    axiosInstance.put(API_ENDPOINTS.PLACEMENT_DRIVES.MARK_REVIEW_HELPFUL(id), {
      helpful,
    }),
  markExperienceHelpful: (id, helpful) =>
    axiosInstance.put(
      API_ENDPOINTS.PLACEMENT_DRIVES.MARK_EXPERIENCE_HELPFUL(id),
      { helpful },
    ),

  // Institution endpoints
  createDrive: (data) =>
    axiosInstance.post(API_ENDPOINTS.PLACEMENT_DRIVES.CREATE_DRIVE, data),
  updateDrive: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.PLACEMENT_DRIVES.UPDATE_DRIVE(id), data),
  getDriveApplications: (id, filters) =>
    axiosInstance.get(
      API_ENDPOINTS.PLACEMENT_DRIVES.GET_DRIVE_APPLICATIONS(id),
      { params: filters },
    ),
  updateApplicationStatus: (id, data) =>
    axiosInstance.put(
      API_ENDPOINTS.PLACEMENT_DRIVES.UPDATE_APPLICATION_STATUS(id),
      data,
    ),
  updateApplicationRounds: (id, data) =>
    axiosInstance.put(
      API_ENDPOINTS.PLACEMENT_DRIVES.UPDATE_APPLICATION_ROUNDS(id),
      data,
    ),
  getInstitutionDrives: () =>
    axiosInstance.get(API_ENDPOINTS.PLACEMENT_DRIVES.GET_INSTITUTION_DRIVES),
  getCompanyMails: (companyName) =>
    axiosInstance.get(
      API_ENDPOINTS.PLACEMENT_DRIVES.GET_COMPANY_MAILS(companyName),
    ),
  sendCompanyMail: (companyName, data) =>
    axiosInstance.post(
      API_ENDPOINTS.PLACEMENT_DRIVES.SEND_COMPANY_MAIL(companyName),
      data,
    ),
  getCampusDriveRequests: () =>
    axiosInstance.get(API_ENDPOINTS.PLACEMENT_DRIVES.GET_CAMPUS_REQUESTS),
  reviewCampusDriveRequest: (id, data) =>
    axiosInstance.put(
      API_ENDPOINTS.PLACEMENT_DRIVES.REVIEW_CAMPUS_REQUEST(id),
      data,
    ),
};

import { recruiterService } from "./recruiterService";

export { recruiterService };
/**
 * Integration Service (GitHub & LeetCode proxy)
 */
export const integrationService = {
  // Live proxy (cached, no persistence)
  getGitHubRepos: (username) =>
    axiosInstance.get(API_ENDPOINTS.INTEGRATIONS.GITHUB_REPOS(username)),
  getLeetCodeStats: (username) =>
    axiosInstance.get(API_ENDPOINTS.INTEGRATIONS.LEETCODE_STATS(username)),

  // GitHub persisted sync endpoints
  getGitHubSync: () =>
    axiosInstance.get(API_ENDPOINTS.INTEGRATIONS.GITHUB_SYNC),
  syncGitHub: (username) =>
    axiosInstance.post(API_ENDPOINTS.INTEGRATIONS.GITHUB_SYNC, { username }),
  removeGitHubSync: () =>
    axiosInstance.delete(API_ENDPOINTS.INTEGRATIONS.GITHUB_SYNC),

  // LeetCode persisted sync endpoints
  getLeetCodeSync: () =>
    axiosInstance.get(API_ENDPOINTS.INTEGRATIONS.LEETCODE_SYNC),
  syncLeetCode: (username) =>
    axiosInstance.post(API_ENDPOINTS.INTEGRATIONS.LEETCODE_SYNC, { username }),
};

/**
 * Quiz Service
 */
export const quizService = {
  getAll: (params) =>
    axiosInstance.get(API_ENDPOINTS.QUIZZES.GET_ALL, { params }),
  getOne: (id) => axiosInstance.get(API_ENDPOINTS.QUIZZES.GET_ONE(id)),
  create: (data) => axiosInstance.post(API_ENDPOINTS.QUIZZES.CREATE, data),
  update: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.QUIZZES.UPDATE(id), data),
  delete: (id) => axiosInstance.delete(API_ENDPOINTS.QUIZZES.DELETE(id)),
  submit: (id, data) =>
    axiosInstance.post(API_ENDPOINTS.QUIZZES.SUBMIT(id), data),
  getResults: (id) => axiosInstance.get(API_ENDPOINTS.QUIZZES.RESULTS(id)),
};

export default {
  authService,
  institutionService,
  userService,
  courseService,
  assignmentService,
  academicService,
  skillService,
  projectService,
  placementService,
  departmentService,
  aiService,
  profileService,
  placementDriveService,
  recruiterService,
  integrationService,
};
