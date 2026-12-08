import api from "./api";

const enrollmentService = {
  // Get all enrollments
  getAll: async () => {
    const response = await api.get("/enrollments");
    return response.data;
  },

  // Get enrollment by ID
  getById: async (id) => {
    const response = await api.get(`/enrollments/${id}`);
    return response.data;
  },

  // Create enrollment
  create: async (data) => {
    const response = await api.post("/enrollments", data);
    return response.data;
  },

  // Update enrollment (legacy alias to status methods)
  update: async (id, status) => {
    if (status === "ENROLL" || status === "CONSENTED") {
      const response = await api.put(`/enrollments/${id}/consent`);
      return response.data;
    }
    if (status === "DECLINED") {
      const response = await api.put(`/enrollments/${id}/decline`);
      return response.data;
    }
    if (status === "WITHDRAWN") {
      const response = await api.put(`/enrollments/${id}/withdraw`);
      return response.data;
    }
    const response = await api.put(`/enrollments/${id}/consent`);
    return response.data;
  },

  // Give consent
  consent: async (id) => {
    const response = await api.put(`/enrollments/${id}/consent`);
    return response.data;
  },

  // Decline enrollment
  decline: async (id) => {
    const response = await api.put(`/enrollments/${id}/decline`);
    return response.data;
  },

  // Withdraw enrollment
  withdraw: async (id) => {
    const response = await api.put(`/enrollments/${id}/withdraw`);
    return response.data;
  },

  // Delete enrollment
  delete: async (id) => {
    const response = await api.delete(
      `/enrollments/${id}`
    );

    return response.data;
  },
};

export default enrollmentService;