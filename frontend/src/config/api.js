// API Configuration
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
  },

  // Students
  STUDENTS: {
    GET_ALL: "/students",
    GET_ONE: (id) => `/students/${id}`,
    UPDATE: (id) => `/students/${id}`,
    GET_ACADEMICS: (id) => `/students/${id}/academics`,
    GET_SKILLS: (id) => `/students/${id}/skills`,
    GET_PLACEMENTS: (id) => `/students/${id}/placements`,
  },

  // Faculty
  FACULTY: {
    GET_ALL: "/faculty",
    GET_ONE: (id) => `/faculty/${id}`,
    GET_COURSES: (id) => `/faculty/${id}/courses`,
    GET_STUDENTS: (id) => `/faculty/${id}/students`,
  },

  // Institutions
  INSTITUTIONS: {
    GET_ALL: "/institutions",
    CREATE: "/institutions",
    GET_ONE: (id) => `/institutions/${id}`,
    UPDATE: (id) => `/institutions/${id}`,
  },

  // AI/Chatbot
  AI: {
    CHAT: "/ai/chat",
    ANALYZE_RESUME: "/ai/analyze-resume",
    GET_RECOMMENDATIONS: "/ai/recommendations",
  },
};

export default API_BASE_URL;
