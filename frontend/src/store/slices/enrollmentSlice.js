import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import enrollmentService from "../../services/enrollmentService";

const getErrorMessage = (error, fallback) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.error) {
    if (error.response?.data?.errors && typeof error.response.data.errors === "object") {
      const fieldErrors = Object.entries(error.response.data.errors)
        .map(([f, msg]) => `${f}: ${msg}`)
        .join(", ");
      return `${error.response.data.error} - ${fieldErrors}`;
    }
    return error.response.data.error;
  }
  if (error.response?.status === 403) return "Access Denied: You do not have permission for this action.";
  if (error.response?.status === 401) return "Session expired. Please log in again.";
  if (error.message === "Network Error" || !error.response) {
    return "Network Error: Unable to reach backend server at http://localhost:8080. Please ensure the backend is running.";
  }
  return error.message || fallback;
};

// ===============================
// FETCH ALL
// ===============================

export const fetchEnrollments = createAsyncThunk(
  "enrollments/fetchEnrollments",
  async (_, thunkAPI) => {
    try {
      return await enrollmentService.getAll();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to fetch enrollments.")
      );
    }
  }
);

// ===============================
// FETCH BY ID
// ===============================

export const fetchEnrollmentById =
  createAsyncThunk(
    "enrollments/fetchEnrollmentById",
    async (id, thunkAPI) => {
      try {
        return await enrollmentService.getById(id);
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to fetch enrollment.")
        );
      }
    }
  );

// ===============================
// CREATE
// ===============================

export const createEnrollment =
  createAsyncThunk(
    "enrollments/createEnrollment",
    async (data, thunkAPI) => {
      try {
        return await enrollmentService.create(data);
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to create enrollment.")
        );
      }
    }
  );

// ===============================
// UPDATE STATUS
// ===============================

export const updateEnrollment =
  createAsyncThunk(
    "enrollments/updateEnrollment",
    async ({ id, status }, thunkAPI) => {
      try {
        return await enrollmentService.update(
          id,
          status
        );
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to update enrollment.")
        );
      }
    }
  );

// ===============================
// CONSENT
// ===============================

export const provideEnrollmentConsent =
  createAsyncThunk(
    "enrollments/provideConsent",
    async (
      payload,
      thunkAPI
    ) => {
      try {
        const id = typeof payload === "object" && payload !== null ? payload.id : payload;
        return await enrollmentService.consent(id);
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to provide enrollment consent.")
        );
      }
    }
  );

// ===============================
// DECLINE
// ===============================

export const declineEnrollment =
  createAsyncThunk(
    "enrollments/declineEnrollment",
    async (payload, thunkAPI) => {
      try {
        const id = typeof payload === "object" && payload !== null ? payload.id : payload;
        return await enrollmentService.decline(id);
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to decline enrollment.")
        );
      }
    }
  );

// ===============================
// WITHDRAW
// ===============================

export const withdrawEnrollment =
  createAsyncThunk(
    "enrollments/withdrawEnrollment",
    async (payload, thunkAPI) => {
      try {
        const id = typeof payload === "object" && payload !== null ? payload.id : payload;
        return await enrollmentService.withdraw(id);
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to withdraw enrollment.")
        );
      }
    }
  );

// ===============================
// DELETE
// ===============================

export const deleteEnrollment =
  createAsyncThunk(
    "enrollments/deleteEnrollment",
    async (id, thunkAPI) => {
      try {
        await enrollmentService.delete(id);
        return id;
      } catch (error) {
        return thunkAPI.rejectWithValue(
          getErrorMessage(error, "Failed to delete enrollment.")
        );
      }
    }
  );

// ===============================
// INITIAL STATE
// ===============================

const initialState = {
  items: [],
  selectedEnrollment: null,
  loading: false,
  error: null,
};

// ===============================
// SLICE
// ===============================

const enrollmentSlice = createSlice({
  name: "enrollments",

  initialState,

  reducers: {
    clearEnrollmentError: (state) => {
      state.error = null;
    },

    clearSelectedEnrollment: (state) => {
      state.selectedEnrollment = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ===============================
      // FETCH
      // ===============================

      .addCase(
        fetchEnrollments.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchEnrollments.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;
          state.items = action.payload || [];
        }
      )

      .addCase(
        fetchEnrollments.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to fetch enrollments.";
        }
      )

      // ===============================
      // FETCH BY ID
      // ===============================

      .addCase(
        fetchEnrollmentById.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        fetchEnrollmentById.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;
          state.selectedEnrollment =
            action.payload;
        }
      )

      .addCase(
        fetchEnrollmentById.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to fetch enrollment.";
        }
      )

      // ===============================
      // CREATE
      // ===============================

      .addCase(
        createEnrollment.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        createEnrollment.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          if (action.payload) {
            state.items.push(action.payload);
          }
        }
      )

      .addCase(
        createEnrollment.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to create enrollment.";
        }
      )

      // ===============================
      // UPDATE STATUS
      // ===============================

      .addCase(
        updateEnrollment.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        updateEnrollment.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          const updated =
            action.payload;

          if (!updated?.id) {
            return;
          }

          const index =
            state.items.findIndex(
              (item) =>
                String(item.id) ===
                String(updated.id)
            );

          if (index !== -1) {
            state.items[index] = updated;
          }

          if (
            state.selectedEnrollment &&
            String(
              state.selectedEnrollment.id
            ) === String(updated.id)
          ) {
            state.selectedEnrollment =
              updated;
          }
        }
      )

      .addCase(
        updateEnrollment.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to update enrollment.";
        }
      )

      // ===============================
      // CONSENT
      // ===============================

      .addCase(
        provideEnrollmentConsent.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        provideEnrollmentConsent.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          const updated =
            action.payload;

          const index =
            state.items.findIndex(
              (item) =>
                String(item.id) ===
                String(updated?.id)
            );

          if (index !== -1) {
            state.items[index] = updated;
          }
        }
      )

      .addCase(
        provideEnrollmentConsent.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to provide consent.";
        }
      )

      // ===============================
      // DECLINE
      // ===============================

      .addCase(
        declineEnrollment.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        declineEnrollment.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          const updated =
            action.payload;

          const index =
            state.items.findIndex(
              (item) =>
                String(item.id) ===
                String(updated?.id)
            );

          if (index !== -1) {
            state.items[index] = updated;
          }
        }
      )

      .addCase(
        declineEnrollment.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to decline enrollment.";
        }
      )

      // ===============================
      // WITHDRAW
      // ===============================

      .addCase(
        withdrawEnrollment.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        withdrawEnrollment.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          const updated =
            action.payload;

          const index =
            state.items.findIndex(
              (item) =>
                String(item.id) ===
                String(updated?.id)
            );

          if (index !== -1) {
            state.items[index] = updated;
          }
        }
      )

      .addCase(
        withdrawEnrollment.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to withdraw enrollment.";
        }
      )

      // ===============================
      // DELETE
      // ===============================

      .addCase(
        deleteEnrollment.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        deleteEnrollment.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          state.items =
            state.items.filter(
              (item) =>
                String(item.id) !==
                String(action.payload)
            );

          if (
            state.selectedEnrollment &&
            String(
              state.selectedEnrollment.id
            ) ===
              String(action.payload)
          ) {
            state.selectedEnrollment = null;
          }
        }
      )

      .addCase(
        deleteEnrollment.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Failed to delete enrollment.";
        }
      );
  },
});

export const {
  clearEnrollmentError,
  clearSelectedEnrollment,
} = enrollmentSlice.actions;

export default enrollmentSlice.reducer;