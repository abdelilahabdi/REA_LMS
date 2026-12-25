import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { createStore, restoreSession } from "../store/store";
import { sessionOpened } from "../store/authSlice";

export function renderApp(path, user) {
  const store = createStore();
  if (user) store.dispatch(sessionOpened({ user, token: "test-token" }));
  else store.dispatch(restoreSession());
  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </MemoryRouter>
    </Provider>,
  );
  return { ...view, store, actor: userEvent.setup() };
}
