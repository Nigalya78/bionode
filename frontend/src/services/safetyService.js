import api from "./api";

const safetyService = {
  // Get all adverse events
  getAll: async () => {
    const response = await api.get("/safety/adverse-events");
    return response.data;
  },

  // Get adverse event by ID
  getById: async (id) => {
    const response = await api.get(`/safety/adverse-events/${id}`);
    return response.data;
  },

  // Create adverse event
  create: async (data) => {
    const response = await api.post("/safety/adverse-events", data);
    return response.data;
  },

  // Update adverse event
  update: async (id, data) => {
    const response = await api.put(`/safety/adverse-events/${id}`, data);
    return response.data;
  },

  // Delete adverse event
  delete: async (id) => {
    const response = await api.delete(`/safety/adverse-events/${id}`);
    return response.data;
  },

  // Get by severity
  getBySeverity: async (severity) => {
    const response = await api.get(`/safety/adverse-events/severity/${severity}`);
    return response.data;
  },

  // Get hospitalization cases
  getHospitalized: async () => {
    const response = await api.get("/safety/adverse-events/hospitalized");
    return response.data;
  },

  // Get by enrollment
  getByEnrollment: async (enrollmentId) => {
    const response = await api.get(`/safety/adverse-events/enrollment/${enrollmentId}`);
    return response.data;
  },
};

export default safetyService;