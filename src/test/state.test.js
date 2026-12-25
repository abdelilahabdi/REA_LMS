import { describe, expect, it } from "vitest";
import { createStore } from "../store/store";
import {
  selectIsAuthenticated, selectRole, selectToken, selectUser, sessionClosed, sessionOpened, sessionExpired,
} from "../store/authSlice";
import { clearNotification, selectNotification, showNotification } from "../store/uiSlice";
import { previewConsultation, validProgress } from "../utils/progress";
import { keys } from "../services/queries";
import { learner, program } from "./handlers";

describe("État client", () => {
  it("ouvre une session, expose ses sélecteurs et purge le token à la déconnexion", () => {
    const store = createStore();
    expect(selectIsAuthenticated(store.getState())).toBe(false);
    store.dispatch(sessionOpened({ user: learner, token: "example" }));
    expect(selectUser(store.getState())).toEqual(learner);
    expect(selectRole(store.getState())).toBe("learner");
    expect(selectToken(store.getState())).toBe("example");
    expect(selectIsAuthenticated(store.getState())).toBe(true);
    expect(sessionStorage.getItem("edulearn_token")).toBe("example");
    store.dispatch(sessionClosed());
    expect(selectUser(store.getState())).toBeNull();
    expect(sessionStorage.getItem("edulearn_token")).toBeNull();
  });

  it("efface les notifications à la fermeture et à l’expiration", () => {
    const store = createStore();
    for (const action of [clearNotification, sessionClosed, sessionExpired]) {
      store.dispatch(showNotification("Enregistré"));
      expect(selectNotification(store.getState())).toBe("Enregistré");
      store.dispatch(action());
      expect(selectNotification(store.getState())).toBe("");
    }
  });

  it("isole les clés par utilisateur et par module", () => {
    expect(keys.enrollments("a")).not.toEqual(keys.enrollments("b"));
    expect(keys.resources("a", "m1")).not.toEqual(keys.resources("a", "m2"));
  });
});

describe("Progression", () => {
  it.each([0, 25.5, 100])("accepte %s", value => expect(validProgress(value)).toBe(true));
  it.each([-1, 101, null, "25", NaN])("rejette %s", value => expect(validProgress(value)).toBe(false));
  it("estime une consultation une seule fois sans ouvrir le module suivant", () => {
    const updated = previewConsultation(program, "m1", "r1");
    expect(updated.progress.percentage).toBe(33.33);
    expect(updated.modules[1].state).toBe("locked");
    expect(program.modules[0].resources[0].consulted).toBe(false);
    expect(previewConsultation(updated, "m1", "r1")).toBe(updated);
  });
  it("ignore les actions sur un module verrouillé", () => {
    const locked = { ...program, modules: [{ ...program.modules[0], state: "locked" }] };
    expect(previewConsultation(locked, "m1", "r1")).toBe(locked);
  });
});
