import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearNotification, selectNotification } from "../store/uiSlice";

export default function Notification() {
  const message = useSelector(selectNotification);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => dispatch(clearNotification()), 5000);
    return () => clearTimeout(timer);
  }, [dispatch, message]);

  if (!message) return null;
  return (
    <div className="notification" role="status">
      {message}
      <button aria-label="Fermer la notification" onClick={() => dispatch(clearNotification())}>×</button>
    </div>
  );
}
