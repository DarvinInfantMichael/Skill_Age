import axiosInstance from "../utils/axiosInstance";
import { API_ENDPOINTS } from "../config/api";

/**
 * Auth Service - Handles all authentication API calls
 */
export const authService = {
  login: (email, password) =>
    axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, { email, password }),

  signup: (userData) => axiosInstance.post(API_ENDPOINTS.AUTH.SIGNUP, userData),

  logout: () => axiosInstance.post(API_ENDPOINTS.AUTH.LOGOUT),

  refreshToken: () => axiosInstance.post(API_ENDPOINTS.AUTH.REFRESH),
};

/**
 * Student Service - Handles student-related API calls
 */
export const studentService = {
  getAllStudents: () => axiosInstance.get(API_ENDPOINTS.STUDENTS.GET_ALL),

  getStudent: (id) => axiosInstance.get(API_ENDPOINTS.STUDENTS.GET_ONE(id)),

  updateStudent: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.STUDENTS.UPDATE(id), data),

  getAcademics: (id) =>
    axiosInstance.get(API_ENDPOINTS.STUDENTS.GET_ACADEMICS(id)),

  getSkills: (id) => axiosInstance.get(API_ENDPOINTS.STUDENTS.GET_SKILLS(id)),

  getPlacements: (id) =>
    axiosInstance.get(API_ENDPOINTS.STUDENTS.GET_PLACEMENTS(id)),
};

/**
 * Faculty Service - Handles faculty-related API calls
 */
export const facultyService = {
  getAllFaculty: () => axiosInstance.get(API_ENDPOINTS.FACULTY.GET_ALL),

  getFaculty: (id) => axiosInstance.get(API_ENDPOINTS.FACULTY.GET_ONE(id)),

  getCourses: (id) => axiosInstance.get(API_ENDPOINTS.FACULTY.GET_COURSES(id)),

  getStudents: (id) =>
    axiosInstance.get(API_ENDPOINTS.FACULTY.GET_STUDENTS(id)),
};

/**
 * Institution Service - Handles institution-related API calls
 */
export const institutionService = {
  getAllInstitutions: () =>
    axiosInstance.get(API_ENDPOINTS.INSTITUTIONS.GET_ALL),

  createInstitution: (data) =>
    axiosInstance.post(API_ENDPOINTS.INSTITUTIONS.CREATE, data),

  getInstitution: (id) =>
    axiosInstance.get(API_ENDPOINTS.INSTITUTIONS.GET_ONE(id)),

  updateInstitution: (id, data) =>
    axiosInstance.put(API_ENDPOINTS.INSTITUTIONS.UPDATE(id), data),
};

/**
 * AI Service - Handles AI/Chatbot API calls
 */
export const aiService = {
  chat: (message) => axiosInstance.post(API_ENDPOINTS.AI.CHAT, { message }),

  analyzeResume: (resumeData) =>
    axiosInstance.post(API_ENDPOINTS.AI.ANALYZE_RESUME, resumeData),

  getRecommendations: (studentId) =>
    axiosInstance.get(API_ENDPOINTS.AI.GET_RECOMMENDATIONS, {
      params: { studentId },
    }),
};

export default {
  authService,
  studentService,
  facultyService,
  institutionService,
  aiService,
};
