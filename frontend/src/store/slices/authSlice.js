import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "../../services/authService";

// Login
export const loginUser = createAsyncThunk(
  "auth/login",
  async ({ email, username, password }, thunkAPI) => {
    try {
      const loginIdentifier = email || username || "";

      return await authService.login(
        loginIdentifier,
        password
      );
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message ||
          "Login failed"
      );
    }
  }
);

// Get saved authentication information
const user = authService.getCurrentUser();
const token = authService.getToken();
const role = authService.getRole();
const userId = authService.getUserId();

const initialState = {
  user: user,
  token: token,
  role: role,
  userId: userId,
  isAuthenticated: !!token,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    clearError: (state) => {
      state.error = null;
    },

    logout: (state) => {
      authService.logout();

      state.user = null;
      state.token = null;
      state.role = null;
      state.userId = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // =========================
      // LOGIN PENDING
      // =========================

      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // =========================
      // LOGIN SUCCESS
      // =========================

      .addCase(
  loginUser.fulfilled,
  (state, action) => {
    state.loading = false;
    state.isAuthenticated = true;
    state.error = null;

    const payload =
      action.payload || {};

    state.token =
      payload.token || null;

    state.role =
      payload.role || null;

    state.userId =
      payload.userId ||
      payload.id ||
      payload.user?.userId ||
      payload.user?.id ||
      null;

    // Preserve EVERY domain field returned
    // by the login response/mock.
    state.user = {
      ...payload,
      ...(payload.user || {}),
    };

    // Remove technical fields from user only
    // when a nested user object exists.
    if (payload.user) {
      state.user = {
        ...payload.user,
      };
    }

    if (
      !payload.user &&
      !payload.userId &&
      !payload.id &&
      !payload.email &&
      !payload.username &&
      !payload.role &&
      !payload.title
    ) {
      state.user = null;
    }
  }
)

      // =========================
      // LOGIN FAILED
      // =========================

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;

        state.user = null;
        state.token = null;
        state.role = null;
        state.userId = null;

        state.error =
          action.payload ||
          "Login failed";
      });
  },
});

export const {
  clearError,
  logout,
} = authSlice.actions;

export default authSlice.reducer;