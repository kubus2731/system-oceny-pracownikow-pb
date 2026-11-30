import { adminUsersMock } from "../services/adminUsersMock";
import "./AdminUsers.css";

const ROLE_LABELS = {
  ROLE_ADMIN: "Administrator",
  ROLE_EMPLOYEE: "Pracownik",
  ROLE_MANAGER: "Przełożony",
  ROLE_COMMISSION: "Komisja",
};

function formatRole(role) {
  return ROLE_LABELS[role] ?? role;
}

function AdminUsers() {
  const users = adminUsersMock;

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
              Użytkownicy systemu — imię, nazwisko, e-mail, role, jednostka i
              przełożony
            </caption>

            <thead>
              <tr>
                <th scope="col">Imię</th>
                <th scope="col">Nazwisko</th>
                <th scope="col">E-mail</th>
                <th scope="col">Role</th>
                <th scope="col">Jednostka</th>
                <th scope="col">Przełożony</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.firstName}</td>
                  <td className="admin-users-last-name">{user.lastName}</td>
                  <td>{user.email}</td>
                  <td>
                    <ul className="admin-users-roles">
                      {user.roles.map((role) => (
                        <li key={role} className="admin-users-role">
                          {formatRole(role)}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>{user.unit}</td>
                  <td>{user.supervisor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default AdminUsers;
