import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { saveCourse, changeCourseStatus } from "../services/api";
import { keys, refreshQueries, usersQuery, adminCoursesQuery } from "../services/queries";
import { showNotification } from "../store/uiSlice";
import CourseForm from "./CourseForm";

function CourseManagement() {
  const auth = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const client = useQueryClient();
  const catalog = useQuery(adminCoursesQuery(auth));
  const trainersQuery = useQuery(usersQuery(auth));
  const courses = catalog.data || [];
  const users = trainersQuery.data || [];
  const hasLoaded = catalog.isSuccess && trainersQuery.isSuccess;
  const isLoading = catalog.isFetching || trainersQuery.isFetching;
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  function refresh(course) {
    return refreshQueries(client, keys.adminCourses(auth.user.id), keys.catalog, keys.detail(course._id));
  }

  const save = useMutation({
    mutationFn: values => saveCourse(auth.token, editingCourse?._id, values),
    onSuccess: refresh,
  });
  const publish = useMutation({
    mutationFn: status => changeCourseStatus(auth.token, selectedId, status),
    onSuccess: refresh,
  });
  const error = catalog.error || trainersQuery.error || publish.error;
  const isChangingStatus = publish.isPending;
  const isBusy = isLoading || isChangingStatus || isFormOpen;

  const trainers = users.filter(function (user) {
    return user.role === "trainer" && user.status === "active";
  });

  const categories = [];

  for (const course of courses) {
    if (!categories.includes(course.category)) {
      categories.push(course.category);
    }
  }

  const filteredCourses = courses.filter(function (course) {
    const matchesCategory = category === "" || course.category === category;
    const matchesStatus = status === "" || course.status === status;

    return matchesCategory && matchesStatus;
  });

  const selectedCourse = courses.find(function (course) {
    return course._id === selectedId;
  });

  function handleLoad() {
    publish.reset();
    catalog.refetch();
    trainersQuery.refetch();
  }

  function handleCreate() {
    setEditingCourse(null);
    setIsFormOpen(true);
  }

  function handleEdit() {
    setEditingCourse(selectedCourse);
    setIsFormOpen(true);
  }

  function handleCancel() {
    setIsFormOpen(false);
    setEditingCourse(null);
  }

  function handleSave(values) {
    return save.mutateAsync(values, {
      onSuccess: course => {
        setCategory("");
        setStatus("");
        setSelectedId(course._id);
        dispatch(showNotification(editingCourse ? "Cours modifié." : "Cours créé en brouillon."));
        handleCancel();
      },
    });
  }

  function handleStatusChange(newStatus) {
    if (!selectedCourse || isBusy) {
      return;
    }

    let question = "Publier ce cours ?";

    if (newStatus === "draft") {
      question = "Remettre ce cours en brouillon et le retirer du catalogue public ?";
    } else if (newStatus === "archived") {
      question = "Archiver ce cours et le retirer du catalogue public ?";
    }

    if (!window.confirm(question)) {
      return;
    }

    publish.mutate(newStatus, {
      onSuccess: course => {
        setCategory("");
        setStatus("");
        dispatch(showNotification("Statut confirmé : " + course.status));
      },
    });
  }

  return (
    <section>
      <h3>Gestion du catalogue</h3>

      <button type="button" onClick={handleLoad} disabled={isBusy}>
        {isLoading ? "Chargement..." : "Charger les cours"}
      </button>

      {hasLoaded && (
        <button type="button" onClick={handleCreate} disabled={isBusy}>
          Ajouter un cours
        </button>
      )}

      {isLoading && <p role="status">Chargement du catalogue...</p>}
      {isChangingStatus && <p role="status">Modification du statut...</p>}
      {error && <p role="alert">{error.message}</p>}

      {isFormOpen && (
        <CourseForm
          key={editingCourse ? editingCourse._id : "new"}
          initialData={editingCourse}
          trainers={trainers}
          onSubmit={handleSave}
          onCancel={handleCancel}
        />
      )}

      {hasLoaded && (
        <div>
          <div className="user-filters">
            <div>
              <label htmlFor="admin-course-category">Catégorie</label>
              <select
                id="admin-course-category"
                value={category}
                disabled={isBusy}
                onChange={function (event) {
                  setCategory(event.target.value);
                  setSelectedId(null);
                }}
              >
                <option value="">Toutes les catégories</option>
                {categories.map(function (item) {
                  return <option key={item} value={item}>{item}</option>;
                })}
              </select>
            </div>

            <div>
              <label htmlFor="admin-course-status">Statut</label>
              <select
                id="admin-course-status"
                value={status}
                disabled={isBusy}
                onChange={function (event) {
                  setStatus(event.target.value);
                  setSelectedId(null);
                }}
              >
                <option value="">Tous les statuts</option>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="archived">Archivé</option>
              </select>
            </div>
          </div>

          <p>Nombre de cours : {filteredCourses.length}</p>

          {courses.length === 0 && <p>Aucun cours. Ajoutez votre premier cours.</p>}

          {courses.length > 0 && filteredCourses.length === 0 && (
            <p>Aucun cours ne correspond aux filtres.</p>
          )}

          <div className="users-layout">
            <div>
              {filteredCourses.map(function (course) {
                return (
                  <article key={course._id}>
                    <h4>{course.title}</h4>
                    <p>Catégorie : {course.category}</p>
                    <p>Niveau : {course.level}</p>
                    <p>Statut : {course.status}</p>
                    <p>
                      Formateur : {course.trainer
                        ? course.trainer.name
                        : "Indisponible"}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      aria-pressed={selectedId === course._id}
                      onClick={function () {
                        setSelectedId(course._id);
                      }}
                    >
                      Voir les détails
                    </button>
                  </article>
                );
              })}
            </div>

            {selectedCourse && (
              <aside className="user-details" aria-label="Détails du cours">
                <h3>{selectedCourse.title}</h3>
                <p>{selectedCourse.description}</p>
                <p>Durée estimée : {selectedCourse.estimatedDuration}</p>
                <p>Statut : {selectedCourse.status}</p>

                <p>
                  Objectifs : {(selectedCourse.objectives || []).join(" ; ") || "Non précisés"}
                </p>

                <button type="button" onClick={handleEdit} disabled={isBusy}>
                  Modifier
                </button>

                {selectedCourse.status !== "published" && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={function () {
                      handleStatusChange("published");
                    }}
                  >
                    Publier
                  </button>
                )}

                {selectedCourse.status !== "draft" && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={function () {
                      handleStatusChange("draft");
                    }}
                  >
                    Remettre en brouillon
                  </button>
                )}

                {selectedCourse.status !== "archived" && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={function () {
                      handleStatusChange("archived");
                    }}
                  >
                    Archiver
                  </button>
                )}

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={function () {
                    setSelectedId(null);
                  }}
                >
                  Fermer
                </button>
              </aside>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default CourseManagement;
