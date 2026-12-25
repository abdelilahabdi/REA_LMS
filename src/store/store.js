import { configureStore } from "@reduxjs/toolkit";
import auth, { restoring, restoreFailed, sessionOpened, sessionClosed, sessionExpired } from "./authSlice";
import ui from "./uiSlice";
import { getMyProfile } from "../services/api";

const tokenKey = "edulearn_token";

const persistSession = () => next => action => {
  if (sessionOpened.match(action)) sessionStorage.setItem(tokenKey, action.payload.token);
  if (sessionClosed.match(action) || sessionExpired.match(action)) sessionStorage.removeItem(tokenKey);
  return next(action);
};

export function createStore() {
  return configureStore({
    reducer: { auth, ui },
    middleware: defaults => defaults().concat(persistSession),
    devTools: import.meta.env.DEV && {
      stateSanitizer: state => ({ ...state, auth: { ...state.auth, token: Boolean(state.auth.token) } }),
      actionSanitizer: action => sessionOpened.match(action)
        ? { ...action, payload: { user: action.payload.user } }
        : action,
    },
  });
}

export const restoreSession = () => async (dispatch, getState) => {
  const token = sessionStorage.getItem(tokenKey);
  if (!token || getState().auth.isLoading) return;
  dispatch(restoring());
  try {
    const user = await getMyProfile(token);
    if (getState().auth.isLoading) dispatch(sessionOpened({ user, token }));
  } catch (error) {
    if (!getState().auth.isLoading) return;
    if (error.status === 401) dispatch(sessionExpired());
    else dispatch(restoreFailed("Impossible de vérifier votre session. " + error.message));
  }
};
