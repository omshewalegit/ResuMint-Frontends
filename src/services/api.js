import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000, // 2 min — AI calls can be slow
});

/* ─── Request Interceptor: attach JWT ─── */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

/* ─── Response Interceptor: handle 401 ─── */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
      const path = window.location.pathname;
      if (path !== "/login" && path !== "/signup") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

/* ═══════════════════════════════════════════
   AUTH API
   ═══════════════════════════════════════════ */
export const loginUser = async (email, password) => {
  const response = await api.post("/api/auth/login", { email, password });
  return response.data;
};

export const registerUser = async (fullName, email, password) => {
  const response = await api.post("/api/auth/register", {
    fullName,
    email,
    password,
  });
  return response.data;
};

export const getCurrentUser = async (token) => {
  const response = await api.get("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

/* ═══════════════════════════════════════════
   AI API
   ═══════════════════════════════════════════ */
export const generateResume = async (description) => {
  const response = await api.post("/api/ai/generate", { description });
  return response.data?.data || response.data;
};

export const generateResumeForJob = async (description, jobDescription) => {
  const response = await api.post("/api/ai/generate-for-job", {
    description,
    jobDescription,
  });
  return response.data?.data || response.data;
};

export const analyzeResume = async (resumeContent, jobDescription, resumeId = null) => {
  const response = await api.post("/api/ai/analyze", {
    resumeContent,
    jobDescription,
    resumeId,
  });
  return response.data?.data || response.data;
};

export const improveSection = async (sectionName, sectionContent, targetRole, additionalInstructions) => {
  const response = await api.post("/api/ai/improve-section", {
    sectionName,
    sectionContent,
    targetRole,
    additionalInstructions,
  });
  return response.data?.data || response.data;
};

export const generateInterviewQuestions = async (resumeContent, jobDescription, resumeId = null) => {
  const response = await api.post("/api/ai/interview-prep", {
    resumeContent,
    jobDescription,
    resumeId
  });
  return response.data?.data || response.data;
};

/* ═══════════════════════════════════════════
   RESUME CRUD API
   ═══════════════════════════════════════════ */
export const saveResume = async (title, content, templateId, targetRole, targetCompany) => {
  const response = await api.post("/api/resumes", {
    title,
    content,
    templateId,
    targetRole,
    targetCompany,
  });
  return response.data?.data || response.data;
};

export const getUserResumes = async (page = 0, size = 10) => {
  const response = await api.get(`/api/resumes?page=${page}&size=${size}`);
  return response.data?.data || response.data;
};

export const getResume = async (id) => {
  const response = await api.get(`/api/resumes/${id}`);
  return response.data?.data || response.data;
};

export const updateResume = async (id, content, changeSummary, title, templateId) => {
  const response = await api.put(`/api/resumes/${id}`, {
    content,
    changeSummary,
    title,
    templateId,
  });
  return response.data?.data || response.data;
};

export const deleteResume = async (id) => {
  const response = await api.delete(`/api/resumes/${id}`);
  return response.data;
};

export const getResumeVersions = async (id) => {
  const response = await api.get(`/api/resumes/${id}/versions`);
  return response.data?.data || response.data;
};

export const getVersionContent = async (id, versionNumber) => {
  const response = await api.get(`/api/resumes/${id}/versions/${versionNumber}`);
  return response.data?.data || response.data;
};

export const restoreVersion = async (id, versionNumber) => {
  const response = await api.post(`/api/resumes/${id}/restore/${versionNumber}`);
  return response.data?.data || response.data;
};

export const getLatestInterviewQuestions = async (id) => {
  const response = await api.get(`/api/resumes/${id}/interview-questions`);
  return response.data?.data || response.data;
};

/* ═══════════════════════════════════════════
   DASHBOARD API
   ═══════════════════════════════════════════ */
export const getDashboardStats = async () => {
  const response = await api.get("/api/dashboard/stats");
  return response.data?.data || response.data;
};

export default api;
