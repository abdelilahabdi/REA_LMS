import { useDispatch, useSelector } from "react-redux";
import { keys } from "../services/queries";
import { showNotification } from "../store/uiSlice";
import useAction from "./useAction";

export default function useStudio(courseId) {
  const user = useSelector(state => state.auth.user);
  const dispatch = useDispatch();
  const action = useAction([
    keys.builder(user.id, courseId),
    keys.detail(courseId),
    keys.learners(user.id, courseId),
  ]);

  return {
    ...action,
    saved: text => dispatch(showNotification(text)),
  };
}
