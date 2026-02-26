import { API_ENDPOINTS } from "../config/api";
import axiosInstance from "../utils/axiosInstance";

export const recruiterService = {
  getProfile: () => axiosInstance.get(API_ENDPOINTS.RECRUITER.PROFILE),
  updateProfile: (data) =>
    axiosInstance.post(API_ENDPOINTS.RECRUITER.PROFILE, data),

  postJob: (data) => axiosInstance.post(API_ENDPOINTS.RECRUITER.JOBS, data),
  getMyJobs: () => axiosInstance.get(API_ENDPOINTS.RECRUITER.JOBS),

  getJobApplicants: (id) =>
    axiosInstance.get(API_ENDPOINTS.RECRUITER.GET_JOB_APPLICANTS(id)),
  updateApplicantStatus: (id, status) =>
    axiosInstance.put(API_ENDPOINTS.RECRUITER.UPDATE_APPLICATION_STATUS(id), {
      status,
    }),

  searchTalent: (filters) =>
    axiosInstance.get(API_ENDPOINTS.RECRUITER.SEARCH_TALENT, {
      params: filters,
    }),
  viewTalentProfile: (id) =>
    axiosInstance.get(API_ENDPOINTS.RECRUITER.VIEW_TALENT(id)),
};
