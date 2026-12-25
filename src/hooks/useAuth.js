import { useDispatch, useSelector } from "react-redux";
import { selectIsAuthenticated, selectUser, sessionClosed } from "../store/authSlice";

export default function useAuth() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { isLoading, restoreError, sessionMessage } = useSelector(state => state.auth);
  return {
    user, isAuthenticated, isLoading, restoreError, sessionMessage,
    logout: () => dispatch(sessionClosed()),
  };
}
