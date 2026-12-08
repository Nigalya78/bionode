import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import observationService from "../../services/observationService";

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

// Fetch all observations
export const fetchObservations = createAsyncThunk(
  "observations/fetchObservations",
  async (_, thunkAPI) => {
    try {
      return await observationService.getAll();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to fetch observations")
      );
    }
  }
);

// Create observation
export const createObservation = createAsyncThunk(
  "observations/createObservation",
  async (data, thunkAPI) => {
    try {
      return await observationService.create(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to create observation")
      );
    }
  }
);

// Update observation
export const updateObservation = createAsyncThunk(
  "observations/updateObservation",
  async ({ id, data }, thunkAPI) => {
    try {
      return await observationService.update(id, data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to update observation")
      );
    }
  }
);

// Delete observation
export const deleteObservation = createAsyncThunk(
  "observations/deleteObservation",
  async (id, thunkAPI) => {
    try {
      await observationService.delete(id);
      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to delete observation")
      );
    }
  }
);

// Verify observation
export const verifyObservation = createAsyncThunk(
  "observations/verifyObservation",
  async (id, thunkAPI) => {
    try {
      return await observationService.verify(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to verify observation")
      );
    }
  }
);

// Flag observation
export const flagObservation = createAsyncThunk(
  "observations/flagObservation",
  async (id, thunkAPI) => {
    try {
      return await observationService.flag(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to flag observation")
      );
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const observationSlice = createSlice({
  name: "observations",

  initialState,

  reducers: {
    clearObservationError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchObservations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchObservations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })

      .addCase(fetchObservations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // CREATE
      .addCase(createObservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createObservation.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })

      .addCase(createObservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE
      .addCase(updateObservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(updateObservation.fulfilled, (state, action) => {
        state.loading = false;

        const index = state.items.findIndex(
          (item) => item.id === action.payload.id
        );

        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      .addCase(updateObservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // DELETE
      .addCase(deleteObservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deleteObservation.fulfilled, (state, action) => {
        state.loading = false;

        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      })

      .addCase(deleteObservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // VERIFY
      .addCase(verifyObservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(verifyObservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(
          (item) => item.id === action.payload.id
        );
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      .addCase(verifyObservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // FLAG
      .addCase(flagObservation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(flagObservation.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex(
          (item) => item.id === action.payload.id
        );
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      .addCase(flagObservation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearObservationError,
} = observationSlice.actions;

export default observationSlice.reducer;