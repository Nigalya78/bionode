import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./slices/authSlice";
import trialReducer from "./slices/trialSlice";
import enrollmentReducer from "./slices/enrollmentSlice";
import observationReducer from "./slices/observationSlice";
import safetyReducer from "./slices/safetySlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    trials: trialReducer,
    enrollments: enrollmentReducer,
    observations: observationReducer,
    safety: safetyReducer,
  },
});

export default store;