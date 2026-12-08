import api from "./api";

const login = async (email, password) => {
  const response = await api.post("/auth/login", {
    email,
    password,
  });

  const {
    token,
    role,
    userId,
    user,
  } = response.data;

  if (token) {
    localStorage.setItem("token", token);
  }

  if (role) {
    localStorage.setItem("role", role);
  }

  if (userId !== undefined && userId !== null) {
    localStorage.setItem(
      "userId",
      String(userId)
    );
  }

  if (user) {
    localStorage.setItem(
      "user",
      JSON.stringify(user)
    );
  }

  return response.data;
};
const register = async (name, email, password, role) => {
  const response = await api.post("/auth/register", {
    name,
    email,
    password,
    role,
  });

  return response.data;
};
const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("userId");
  localStorage.removeItem("user");
};

const getCurrentUser = () => {
  const user = localStorage.getItem("user");

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch (error) {
    return null;
  }
};

const getToken = () => {
  return localStorage.getItem("token");
};

const getRole = () => {
  return localStorage.getItem("role");
};

const getUserId = () => {
  return localStorage.getItem("userId");
};

const authService = {
  login,
  register,
  logout,
  getCurrentUser,
  getToken,
  getRole,
  getUserId,
};

export {
  login,
  register,
  logout,
  getCurrentUser,
  getToken,
  getRole,
  getUserId,
};

export default authService;