import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { saveUser } from "../services/api";
import { keys, refreshQueries, usersQuery } from "../services/queries";
import { showNotification } from "../store/uiSlice";
import UserList from "./UserList";
import UserForm from "./UserForm";

function UserManagement() {
  const auth = useSelector(state => state.auth);
  const client = useQueryClient();
  const dispatch = useDispatch();
  const query = useQuery(usersQuery(auth));
  const users = query.data || [];
  const isLoading = query.isFetching;
  const hasLoaded = query.isSuccess;
  const error = query.error?.message || "";
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const save = useMutation({
    mutationFn: values => saveUser(auth.token, editingUser?._id, values),
    onSuccess: () => refreshQueries(client, keys.users(auth.user.id)),
  });

  function handleRoleChange(event) {
    setRoleFilter(event.target.value);
    setSelectedId(null);
  }

  function handleStatusChange(event) {
    setStatusFilter(event.target.value);
    setSelectedId(null);
  }

  function handleCreateUser() {
    setEditingUser(null);
    setIsFormOpen(true);
  }

  function handleEditUser() {
    setEditingUser(selectedUser);
    setIsFormOpen(true);
  }

  function handleCancelForm() {
    setIsFormOpen(false);
    setEditingUser(null);
  }

  function handleSaveUser(values) {
    return save.mutateAsync(values, {
      onSuccess: savedUser => {
        setRoleFilter("");
        setStatusFilter("");
        setSelectedId(savedUser._id);
        dispatch(showNotification(editingUser ? "Apprenant modifié." : "Apprenant créé."));
        handleCancelForm();
      },
    });
  }

  const filteredUsers = users.filter(function (user) {
    const matchesRole =
      roleFilter === "" || user.role === roleFilter;

    const matchesStatus =
      statusFilter === "" || user.status === statusFilter;

    return matchesRole && matchesStatus;
  });

  const selectedUser = users.find(function (user) {
    return user._id === selectedId;
  });

  return (
    <section>
      <h3>Gestion des utilisateurs</h3>
      {hasLoaded && !isFormOpen && (
        <button type="button" onClick={handleCreateUser}>Ajouter un apprenant</button>
      )}
      {isFormOpen && (
        <UserForm
          key={editingUser?._id || "new"}
          initialData={editingUser}
          onSubmit={handleSaveUser}
          onCancel={handleCancelForm}
        />
      )}
      <button
        type="button"
        onClick={() => query.refetch()}
        disabled={isLoading || isFormOpen}
      >
        {isLoading ? "Chargement..." : "Charger les utilisateurs"}
      </button>

      {isLoading && (
        <p role="status">Chargement des utilisateurs...</p>
      )}

      {error !== "" && (
        <p role="alert">{error}</p>
      )}


      {hasLoaded && (
        <div>
          <div className="user-filters">
            <div>
              <label htmlFor="user-role">Rôle</label>

              <select
                id="user-role"
                value={roleFilter}
                onChange={handleRoleChange}
              >
                <option value="">Tous les rôles</option>
                <option value="admin">Admin</option>
                <option value="trainer">Trainer</option>
                <option value="learner">Learner</option>
              </select>
            </div>

            <div>
              <label htmlFor="user-status">Statut</label>

              <select
                id="user-status"
                value={statusFilter}
                onChange={handleStatusChange}
              >
                <option value="">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="suspended">Suspendu</option>
              </select>
            </div>
          </div>

          <p>Nombre d'utilisateurs : {filteredUsers.length}</p>

          {users.length === 0 && (
            <p>Aucun utilisateur enregistré.</p>
          )}

          {users.length > 0 && filteredUsers.length === 0 && (
            <p>Aucun utilisateur ne correspond aux filtres.</p>
          )}

          <div className="users-layout">
            <UserList
              users={filteredUsers}
              selectedId={selectedId}
              onSelectUser={setSelectedId}
            />

            {selectedUser && (
              <aside className="user-details" aria-label="Détails utilisateur">
                <h3>Détails de l'utilisateur</h3>
                <p>Nom : {selectedUser.name}</p>
                <p>Email : {selectedUser.email}</p>
                <p>Rôle : {selectedUser.role}</p>
                <p>Statut : {selectedUser.status}</p>
                  
                  {selectedUser.role === "learner" && !isFormOpen && (
  <button type="button" onClick={handleEditUser}>
    Modifier
  </button>
)} 


                <button type="button" onClick={() => setSelectedId(null)}>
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

export default UserManagement;
