import api from "./api";

const trialService = {
  getAll: async () => {
    const response = await api.get("/trials");
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/trials/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/trials", data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/trials/${id}`, data);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(
      `/trials/${id}/status`,
      null,
      {
        params: {
          status,
        },
      }
    );

    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/trials/${id}`);
    return response.data;
  },
};

export default trialService;