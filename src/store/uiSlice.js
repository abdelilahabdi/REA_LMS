import { createSlice } from "@reduxjs/toolkit";
import { sessionClosed, sessionExpired } from "./authSlice";

const initialState = { notification: "" };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    showNotification(state, action) {
      state.notification = action.payload;
    },
    clearNotification() {
      return initialState;
    },
  },
  extraReducers: builder => {
    builder.addCase(sessionClosed, () => initialState);
    builder.addCase(sessionExpired, () => initialState);
  },
});

export const { showNotification, clearNotification } = uiSlice.actions;
export const selectNotification = state => state.ui.notification;
export default uiSlice.reducer;
