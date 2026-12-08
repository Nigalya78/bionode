import api from "./api";

const observationService = {
  // Get all clinical observations
  getAll: async () => {
    const response = await api.get("/observations");
    return response.data;
  },

  // Get observation by ID
  getById: async (id) => {
    const response = await api.get(`/observations/${id}`);
    return response.data;
  },

  // Create observation
  create: async (data) => {
    const response = await api.post("/observations", data);
    return response.data;
  },

  // Update observation
  update: async (id, data) => {
    const response = await api.put(`/observations/${id}`, data);
    return response.data;
  },

  // Verify observation
  verify: async (id) => {
    const response = await api.put(`/observations/${id}/verify`);
    return response.data;
  },

  // Flag observation
  flag: async (id) => {
    const response = await api.put(`/observations/${id}/flag`);
    return response.data;
  },

  // Delete observation
  delete: async (id) => {
    const response = await api.delete(`/observations/${id}`);
    return response.data;
  },

  // Get by enrollment
  getByEnrollment: async (enrollmentId) => {
    const response = await api.get(`/observations/enrollment/${enrollmentId}`);
    return response.data;
  },

  // Get by status
  getByStatus: async (status) => {
    const response = await api.get(`/observations/status/${status}`);
    return response.data;
  },
};

export default observationService;