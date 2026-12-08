import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import trialService from "../../services/trialService";

// ==========================================
// CLEAR SESSION
// ==========================================

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("userId");
  localStorage.removeItem("user");
};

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
  if (error.response?.status === 401) {
    clearSession();
    return "Session expired. Please log in again.";
  }
  if (error.message === "Network Error" || !error.response) {
    return "Network Error: Unable to reach backend server at http://localhost:8080. Please ensure the backend is running.";
  }
  return error.message || fallback;
};

// ==========================================
// FETCH ALL TRIALS
// ==========================================

export const fetchTrials = createAsyncThunk(
  "trials/fetchTrials",
  async (_, thunkAPI) => {
    try {
      return await trialService.getAll();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Unable to fetch clinical trials.")
      );
    }
  }
);

// ==========================================
// FETCH TRIAL BY ID
// ==========================================

export const fetchTrialById = createAsyncThunk(
  "trials/fetchTrialById",
  async (id, thunkAPI) => {
    try {
      return await trialService.getById(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Unable to fetch clinical trial.")
      );
    }
  }
);

// ==========================================
// CREATE TRIAL
// ==========================================

export const createTrial = createAsyncThunk(
  "trials/createTrial",
  async (trialData, thunkAPI) => {
    try {
      return await trialService.create(trialData);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Unable to create clinical trial.")
      );
    }
  }
);

// ==========================================
// UPDATE TRIAL
// ==========================================

export const updateTrial = createAsyncThunk(
  "trials/updateTrial",
  async ({ id, trialData, data }, thunkAPI) => {
    try {
      const payload = data || trialData;
      return await trialService.update(
        id,
        payload
      );
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Unable to update clinical trial.")
      );
    }
  }
);

// ==========================================
// DELETE TRIAL
// ==========================================

export const deleteTrial = createAsyncThunk(
  "trials/deleteTrial",
  async (id, thunkAPI) => {
    try {
      await trialService.delete(id);

      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Unable to delete clinical trial.")
      );
    }
  }
);

// ==========================================
// UPDATE TRIAL STATUS
// ==========================================

export const updateTrialStatus = createAsyncThunk(
  "trials/updateTrialStatus",
  async ({ id, status }, thunkAPI) => {
    try {
      return await trialService.updateStatus(
        id,
        status
      );
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Unable to update clinical trial status.")
      );
    }
  }
);

// ==========================================
// INITIAL STATE
// ==========================================

const initialState = {
  items: [],
  selectedTrial: null,
  loading: false,
  error: null,
};

// ==========================================
// TRIAL SLICE
// ==========================================

const trialSlice = createSlice({
  name: "trials",

  initialState,

  reducers: {
    clearTrialError: (state) => {
      state.error = null;
    },

    clearSelectedTrial: (state) => {
      state.selectedTrial = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ======================================
      // FETCH TRIALS
      // ======================================

      .addCase(fetchTrials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchTrials.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.items = action.payload || [];
      })

      .addCase(fetchTrials.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          "Unable to fetch clinical trials.";
      })

      // ======================================
      // FETCH TRIAL BY ID
      // ======================================

      .addCase(fetchTrialById.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.selectedTrial = null;
      })

      .addCase(
        fetchTrialById.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;
          state.selectedTrial = action.payload;
        }
      )

      .addCase(
        fetchTrialById.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Unable to fetch clinical trial.";
        }
      )

      // ======================================
      // CREATE TRIAL
      // ======================================

      .addCase(createTrial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createTrial.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        if (action.payload) {
          state.items.push(action.payload);
        }
      })

      .addCase(createTrial.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          "Unable to create clinical trial.";
      })

      // ======================================
      // UPDATE TRIAL
      // ======================================

      .addCase(updateTrial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(updateTrial.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedTrial = action.payload;

        if (
          !updatedTrial ||
          typeof updatedTrial !== "object" ||
          updatedTrial.id === undefined
        ) {
          return;
        }

        const index = state.items.findIndex(
          (item) =>
            String(item.id) ===
            String(updatedTrial.id)
        );

        if (index !== -1) {
          state.items[index] = updatedTrial;
        }

        if (
          state.selectedTrial &&
          String(state.selectedTrial.id) ===
            String(updatedTrial.id)
        ) {
          state.selectedTrial = updatedTrial;
        }
      })

      .addCase(updateTrial.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          "Unable to update clinical trial.";
      })

      // ======================================
      // DELETE TRIAL
      // ======================================

      .addCase(deleteTrial.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deleteTrial.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        state.items = state.items.filter(
          (item) =>
            String(item.id) !==
            String(action.payload)
        );

        if (
          state.selectedTrial &&
          String(state.selectedTrial.id) ===
            String(action.payload)
        ) {
          state.selectedTrial = null;
        }
      })

      .addCase(deleteTrial.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          "Unable to delete clinical trial.";
      })

      // ======================================
      // UPDATE TRIAL STATUS
      // ======================================

      .addCase(
        updateTrialStatus.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        updateTrialStatus.fulfilled,
        (state, action) => {
          state.loading = false;
          state.error = null;

          const updatedTrial =
            action.payload;

          if (
            !updatedTrial ||
            typeof updatedTrial !== "object" ||
            updatedTrial.id === undefined
          ) {
            return;
          }

          const index =
            state.items.findIndex(
              (item) =>
                String(item.id) ===
                String(updatedTrial.id)
            );

          if (index !== -1) {
            state.items[index] =
              updatedTrial;
          }

          if (
            state.selectedTrial &&
            String(
              state.selectedTrial.id
            ) ===
              String(updatedTrial.id)
          ) {
            state.selectedTrial =
              updatedTrial;
          }
        }
      )

      .addCase(
        updateTrialStatus.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Unable to update clinical trial status.";
        }
      );
  },
});

// ==========================================
// EXPORTS
// ==========================================

export const {
  clearTrialError,
  clearSelectedTrial,
} = trialSlice.actions;

export default trialSlice.reducer;