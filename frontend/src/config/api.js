// API Configuration
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3005/api";

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
  },

  // Users
  USERS: {
    GET_ALL: "/users",
    GET_ONE: (id) => `/users/${id}`,
    CREATE: "/users",
    UPDATE: (id) => `/users/${id}`,
    DELETE: (id) => `/users/${id}`,
    STUDENTS: "/users/students",
    STUDENT_PROFILE: (id) => `/users/students/${id}/profile`,
    FACULTY: "/users/faculty",
  },

  // Institutions
  INSTITUTIONS: {
    GET_ALL: "/institutions",
    CREATE: "/institutions",
    GET_ONE: (id) => `/institutions/${id}`,
    UPDATE: (id) => `/institutions/${id}`,
    DELETE: (id) => `/institutions/${id}`,
  },

  // Courses
  COURSES: {
    GET_ALL: "/courses",
    CREATE: "/courses",
    GET_ONE: (id) => `/courses/${id}`,
    UPDATE: (id) => `/courses/${id}`,
    DELETE: (id) => `/courses/${id}`,
    ENROLL: (id) => `/courses/${id}/enroll`,
  },

  // Assignments
  ASSIGNMENTS: {
    GET_ALL: "/assignments",
    CREATE: "/assignments",
    GET_ONE: (id) => `/assignments/${id}`,
    UPDATE: (id) => `/assignments/${id}`,
    DELETE: (id) => `/assignments/${id}`,
    SUBMIT: (id) => `/assignments/${id}/submit`,
    GRADE: (id, subId) => `/assignments/${id}/submissions/${subId}/grade`,
  },

  // Academic Records
  ACADEMICS: {
    GET_ALL: "/academics",
    CREATE: "/academics",
    GET_ONE: (id) => `/academics/${id}`,
    UPDATE: (id) => `/academics/${id}`,
    DELETE: (id) => `/academics/${id}`,
    MARK_ATTENDANCE: "/academics/attendance",
  },

  // Skills & Projects
  SKILLS: {
    GET_ALL: "/student-profile/skills",
    CREATE: "/student-profile/skills",
    UPDATE: (id) => `/student-profile/skills/${id}`,
    DELETE: (id) => `/student-profile/skills/${id}`,
  },

  PROJECTS: {
    GET_ALL: "/student-profile/projects",
    CREATE: "/student-profile/projects",
    UPDATE: (id) => `/student-profile/projects/${id}`,
    DELETE: (id) => `/student-profile/projects/${id}`,
  },

  // Placements
  PLACEMENTS: {
    GET_ALL: "/placements",
    CREATE: "/placements",
    GET_ONE: (id) => `/placements/${id}`,
    UPDATE: (id) => `/placements/${id}`,
    DELETE: (id) => `/placements/${id}`,
    APPLY: (id) => `/placements/${id}/apply`,
  },

  // Departments
  DEPARTMENTS: {
    GET_ALL: "/departments",
    CREATE: "/departments",
    GET_ONE: (id) => `/departments/${id}`,
    UPDATE: (id) => `/departments/${id}`,
    DELETE: (id) => `/departments/${id}`,
  },

  // AI/Chatbot
  AI: {
    CHAT: "/ai/chat",
    ANALYZE_RESUME: "/ai/analyze-resume",
    ANALYZE_RESUME_JD: "/ai/analyze-resume-jd",
    UPLOAD_RESUME: "/ai/upload-resume",
    GET_RECOMMENDATIONS: "/ai/recommendations",
    GET_CHAT_HISTORY: "/ai/chat-history",
    CLEAR_CHAT_HISTORY: "/ai/chat-history",
    NEW_CHAT: "/ai/new-chat",
    GET_SESSIONS: "/ai/sessions",
    UPDATE_SESSION_TITLE: (id) => `/ai/sessions/${id}/title`,
  },

  // Student Profile
  PROFILE: {
    GET_ME: "/profile/me",
    UPDATE_BASIC: "/profile/basic",
    ADD_SEMESTER: "/profile/semester",
    ADD_SKILL: "/profile/skill",
    DELETE_SKILL: (id) => `/profile/skill/${id}`,
    ADD_PROJECT: "/profile/project",
    DELETE_PROJECT: (id) => `/profile/project/${id}`,
    ADD_INTERNSHIP: "/profile/internship",
    DELETE_INTERNSHIP: (id) => `/profile/internship/${id}`,
    ADD_ACTIVITY: "/profile/activity",
    DELETE_ACTIVITY: (id) => `/profile/activity/${id}`,
    ADD_HACKATHON: "/profile/hackathon",
    DELETE_HACKATHON: (id) => `/profile/hackathon/${id}`,
    ADD_PUBLICATION: "/profile/publication",
    DELETE_PUBLICATION: (id) => `/profile/publication/${id}`,
    ADD_CERTIFICATION: "/profile/certification",
    DELETE_CERTIFICATION: (id) => `/profile/certification/${id}`,
    UPDATE_CAREER_PREFERENCES: "/profile/career-preferences",
    GET_READINESS_SCORE: "/profile/readiness-score",
    GET_ROADMAP_PROGRESS: "/profile/roadmap-progress",
    UPDATE_ROADMAP_PROGRESS: "/profile/roadmap-progress",
    ADD_JOB_APPLICATION: "/profile/job-application",
    UPDATE_JOB_APPLICATION: (id) => `/profile/job-application/${id}`,
    DELETE_JOB_APPLICATION: (id) => `/profile/job-application/${id}`,
    UPDATE_PLACEMENT_STATUS: "/profile/placement-status",
    UPLOAD_RESUME: "/profile/upload-resume",
    UPDATE_ONLINE_PROFILES: "/profile/online-profiles",
  },

  // Placement Drives
  PLACEMENT_DRIVES: {
    // Student endpoints
    GET_DRIVES: "/placement-drives/drives",
    GET_DRIVE_DETAILS: (id) => `/placement-drives/drives/${id}`,
    APPLY_TO_DRIVE: (id) => `/placement-drives/drives/${id}/apply`,
    GET_MY_APPLICATIONS: "/placement-drives/my-applications",
    WITHDRAW_APPLICATION: (id) =>
      `/placement-drives/applications/${id}/withdraw`,
    SUBMIT_REVIEW: (id) => `/placement-drives/drives/${id}/review`,
    SUBMIT_EXPERIENCE: (id) => `/placement-drives/drives/${id}/experience`,
    MARK_REVIEW_HELPFUL: (id) => `/placement-drives/reviews/${id}/helpful`,
    MARK_EXPERIENCE_HELPFUL: (id) =>
      `/placement-drives/experiences/${id}/helpful`,

    // Institution endpoints
    CREATE_DRIVE: "/placement-drives/drives",
    UPDATE_DRIVE: (id) => `/placement-drives/drives/${id}`,
    GET_DRIVE_APPLICATIONS: (id) =>
      `/placement-drives/drives/${id}/applications`,
    UPDATE_APPLICATION_STATUS: (id) =>
      `/placement-drives/applications/${id}/status`,
    UPDATE_APPLICATION_ROUNDS: (id) =>
      `/placement-drives/applications/${id}/rounds`,
    GET_INSTITUTION_DRIVES: "/placement-drives/institution/drives",
    GET_COMPANY_MAILS: (companyName) =>
      `/placement-drives/companies/${encodeURIComponent(companyName)}/mails`,
    SEND_COMPANY_MAIL: (companyName) =>
      `/placement-drives/companies/${encodeURIComponent(companyName)}/mails/send`,
    GET_CAMPUS_REQUESTS: "/placement-drives/campus-requests",
    REVIEW_CAMPUS_REQUEST: (id) =>
      `/placement-drives/campus-requests/${id}/review`,
  },

  // Recruiter
  RECRUITER: {
    PROFILE: "/recruiter/profile",
    JOBS: "/recruiter/jobs",
    GET_JOB_APPLICANTS: (id) => `/recruiter/jobs/${id}/applicants`,
    UPDATE_APPLICATION_STATUS: (id) => `/recruiter/applications/${id}/status`,
    SEARCH_TALENT: "/recruiter/talent",
    VIEW_TALENT: (id) => `/recruiter/talent/${id}`,
  },

  // External Integrations (proxied through backend)
  INTEGRATIONS: {
    GITHUB_SYNC: `/integrations/github/sync`,
    GITHUB_REPOS: (username) =>
      `/integrations/github/${encodeURIComponent(username)}/repos`,
    LEETCODE_SYNC: `/integrations/leetcode/sync`,
    LEETCODE_STATS: (username) =>
      `/integrations/leetcode/${encodeURIComponent(username)}`,
  },

  // Quizzes
  QUIZZES: {
    GET_ALL: "/quizzes",
    CREATE: "/quizzes",
    GET_ONE: (id) => `/quizzes/${id}`,
    UPDATE: (id) => `/quizzes/${id}`,
    DELETE: (id) => `/quizzes/${id}`,
    SUBMIT: (id) => `/quizzes/${id}/submit`,
    RESULTS: (id) => `/quizzes/${id}/results`,
  },
};

export default API_BASE_URL;
