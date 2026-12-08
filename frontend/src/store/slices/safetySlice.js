import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import safetyService from "../../services/safetyService";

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

// Fetch all adverse events
export const fetchSafetyEvents = createAsyncThunk(
  "safety/fetchSafetyEvents",
  async (_, thunkAPI) => {
    try {
      return await safetyService.getAll();
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to fetch adverse events")
      );
    }
  }
);

// Create adverse event
export const createSafetyEvent = createAsyncThunk(
  "safety/createSafetyEvent",
  async (data, thunkAPI) => {
    try {
      return await safetyService.create(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to create adverse event")
      );
    }
  }
);

// Update adverse event
export const updateSafetyEvent = createAsyncThunk(
  "safety/updateSafetyEvent",
  async ({ id, data }, thunkAPI) => {
    try {
      return await safetyService.update(id, data);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to update adverse event")
      );
    }
  }
);

// Delete adverse event
export const deleteSafetyEvent = createAsyncThunk(
  "safety/deleteSafetyEvent",
  async (id, thunkAPI) => {
    try {
      await safetyService.delete(id);
      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to delete adverse event")
      );
    }
  }
);

const initialState = {
  items: [],
  loading: false,
  error: null,
};

const safetySlice = createSlice({
  name: "safety",

  initialState,

  reducers: {
    clearSafetyError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // FETCH
      .addCase(fetchSafetyEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchSafetyEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })

      .addCase(fetchSafetyEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // CREATE
      .addCase(createSafetyEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(createSafetyEvent.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })

      .addCase(createSafetyEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // UPDATE
      .addCase(updateSafetyEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(updateSafetyEvent.fulfilled, (state, action) => {
        state.loading = false;

        const index = state.items.findIndex(
          (item) => item.id === action.payload.id
        );

        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      .addCase(updateSafetyEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // DELETE
      .addCase(deleteSafetyEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deleteSafetyEvent.fulfilled, (state, action) => {
        state.loading = false;

        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      })

      .addCase(deleteSafetyEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearSafetyError,
} = safetySlice.actions;

export default safetySlice.reducer;