import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionOpened(state, action) {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },

    sessionClosed() {
      return initialState;
    },
  },
});

export const { sessionOpened, sessionClosed } = authSlice.actions;

export function selectUser(state) {
  return state.auth.user;
}

export function selectIsAuthenticated(state) {
  return state.auth.user !== null && state.auth.token !== null;
}

export default authSlice.reducer;