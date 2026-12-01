import { useState } from "react";
import { adminUsersMock, ROLE_OPTIONS } from "../services/adminUsersMock";
import "./AdminUsers.css";

const ROLE_LABELS = Object.fromEntries(
  ROLE_OPTIONS.map((role) => [role.value, role.label])
);

function formatRole(role) {
  return ROLE_LABELS[role] ?? role;
}

function AdminUsers() {
  const [users, setUsers] = useState(adminUsersMock);
  const [editingId, setEditingId] = useState(null);

  function fullName(user) {
    return `${user.firstName} ${user.lastName}`;
  }

  function supervisorName(supervisorId) {
    if (supervisorId == null) {
      return "Brak";
    }

    const supervisor = users.find((user) => user.id === supervisorId);
    return supervisor ? fullName(supervisor) : "Brak";
  }

  function handleRoleToggle(userId, role) {
    setUsers((previous) =>
      previous.map((user) => {
        if (user.id !== userId) {
          return user;
        }

        const hasRole = user.roles.includes(role);

        if (hasRole) {
          // Nie pozwalamy odebrać ostatniej roli.
          if (user.roles.length <= 1) {
            return user;
          }

          return { ...user, roles: user.roles.filter((r) => r !== role) };
        }

        return { ...user, roles: [...user.roles, role] };
      })
    );
  }

  function handleSupervisorChange(userId, value) {
    const supervisorId = value === "" ? null : Number(value);

    setUsers((previous) =>
      previous.map((user) =>
        user.id === userId ? { ...user, supervisorId } : user
      )
    );
  }

  return (
    <main className="admin-users-page">
      <header className="admin-users-page-header">
        <div>
          <span className="admin-users-eyebrow">PANEL ADMINISTRATORA</span>
          <h1>Użytkownicy</h1>
          <p>
            Lista użytkowników systemu wraz z rolami, jednostkami i
            przełożonymi.
          </p>
        </div>
      </header>

      <section className="admin-users-card" aria-label="Lista użytkowników">
        <div
          className="admin-users-table-wrapper"
          role="region"
          aria-label="Tabela użytkowników — przewijana"
          tabIndex={0}
        >
          <table className="admin-users-table">
            <caption className="admin-users-visually-hidden">
              Użytkownicy systemu — imię, nazwisko, e-mail, role, jednostka,
              przełożony i akcje
            </caption>

            <thead>
              <tr>
                <th scope="col">Imię</th>
                <th scope="col">Nazwisko</th>
                <th scope="col">E-mail</th>
                <th scope="col">Role</th>
                <th scope="col">Jednostka</th>
                <th scope="col">Przełożony</th>
                <th scope="col">Akcje</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => {
                const isEditing = editingId === user.id;

                return (
                  <tr
                    key={user.id}
                    className={
                      isEditing ? "admin-users-row--editing" : undefined
                    }
                  >
                    <td>{user.firstName}</td>
                    <td className="admin-users-last-name">{user.lastName}</td>
                    <td>{user.email}</td>

                    <td>
                      {isEditing ? (
                        <fieldset className="admin-users-role-editor">
                          <legend className="admin-users-visually-hidden">
                            Role użytkownika
                          </legend>
                          {ROLE_OPTIONS.map((option) => {
                            const checked = user.roles.includes(option.value);
                            const isLastRole =
                              checked && user.roles.length === 1;

                            return (
                              <label
                                key={option.value}
                                className="admin-users-role-check"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={isLastRole}
                                  onChange={() =>
                                    handleRoleToggle(user.id, option.value)
                                  }
                                />
                                <span>{option.label}</span>
                              </label>
                            );
                          })}
                        </fieldset>
                      ) : (
                        <ul className="admin-users-roles">
                          {user.roles.map((role) => (
                            <li key={role} className="admin-users-role">
                              {formatRole(role)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>

                    <td>{user.unit}</td>

                    <td>
                      {isEditing ? (
                        <select
                          className="admin-users-supervisor-select"
                          value={
                            user.supervisorId == null
                              ? ""
                              : String(user.supervisorId)
                          }
                          onChange={(event) =>
                            handleSupervisorChange(user.id, event.target.value)
                          }
                        >
                          <option value="">Brak przełożonego</option>
                          {users
                            .filter((candidate) => candidate.id !== user.id)
                            .map((candidate) => (
                              <option
                                key={candidate.id}
                                value={String(candidate.id)}
                              >
                                {fullName(candidate)}
                              </option>
                            ))}
                        </select>
                      ) : (
                        supervisorName(user.supervisorId)
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className="admin-users-edit"
                        onClick={() =>
                          setEditingId(isEditing ? null : user.id)
                        }
                      >
                        {isEditing ? "Zakończ" : "Edytuj"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AdminUsers;
