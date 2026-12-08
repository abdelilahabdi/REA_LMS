import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",

  initialState: {
    notification: "",
  },

  reducers: {
    showNotification(state, action) {
      state.notification = action.payload;
    },

    clearNotification(state) {
      state.notification = "";
    },
  },
});

export const { showNotification, clearNotification } = uiSlice.actions;

export function selectNotification(state) {
  return state.ui.notification;
}

export default uiSlice.reducer;