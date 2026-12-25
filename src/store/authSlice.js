import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  token: null,
  isLoading: false,
  restoreError: "",
  sessionMessage: "",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    restoring() {
      return { ...initialState, isLoading: true };
    },
    restoreFailed(state, action) {
      state.isLoading = false;
      state.restoreError = action.payload;
    },
    sessionOpened(state, action) {
      const { user, token } = action.payload;
      return { ...initialState, user, token };
    },
    sessionClosed() {
      return initialState;
    },
    sessionExpired() {
      return { ...initialState, sessionMessage: "Votre session a expiré. Veuillez vous reconnecter." };
    },
  },
});

export const { restoring, restoreFailed, sessionOpened, sessionClosed, sessionExpired } = authSlice.actions;
export const selectUser = state => state.auth.user;
export const selectToken = state => state.auth.token;
export const selectRole = state => selectUser(state)?.role;
export const selectIsAuthenticated = state => Boolean(selectUser(state) && selectToken(state));
export default authSlice.reducer;
