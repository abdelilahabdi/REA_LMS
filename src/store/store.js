import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "./uiSlice";
import authReducer from "./authSlice";


const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
  },

  //stack frames
});

export default store;