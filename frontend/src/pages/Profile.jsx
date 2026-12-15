import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { hasRole, logout } from "../services/auth";
import { apiRequest } from "../services/api";
import Subordinates from "./Subordinates";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const isAdmin = hasRole("ROLE_ADMIN");

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchUser() {
      try {
        setLoading(true);
        const data = await apiRequest("/api/me");
        setUser(data);
      } catch (err) {
        setError("Nie udało się pobrać danych użytkownika.");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isSupervisor = user?.roles?.includes("ROLE_MANAGER");

  if (loading) {
    return (
      <main className="profile-page">
        <p className="profile-message" role="status">
          Ładowanie danych...
        </p>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="profile-page">
        <p className="profile-message profile-message--error" role="alert">
          {error || "Nie znaleziono danych użytkownika."}
        </p>
        <button type="button" onClick={handleLogout}>
          Wyloguj się
        </button>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <header className="profile-page-header">
        <div>
          <span className="profile-eyebrow">MOJE KONTO</span>
          <h1>Profil użytkownika</h1>
          <p>Twoje dane w Systemie Oceny Okresowej Pracowników.</p>
        </div>

        {isAdmin && (
          <div className="profile-admin-actions">
            <Link to="/admin/users" className="profile-admin-link">
              Panel administratora
            </Link>
            <Link
            to="/admin/evaluation-systems"
            className="profile-admin-link profile-admin-link--secondary"
          >
            Systemy oceny
          </Link>
          <Link
            to="/admin/evaluation-periods"
            className="profile-admin-link profile-admin-link--secondary"
          >
            Okresy oceny
            </Link>
          </div>
        )}
      </header>

      <section className="profile-card" aria-labelledby="profile-name">
        <div className="profile-cover" />

        <div className="profile-identity">
          <div className="profile-avatar" aria-hidden="true">
            {user.firstName?.charAt(0)}
            {user.lastName?.charAt(0)}
          </div>

          <div className="profile-identity-text">
            <h2 id="profile-name">
              {user.firstName} {user.lastName}
            </h2>
            <p>{user.position || "Nie podano stanowiska"}</p>
          </div>

          <span className="profile-role">
            {isSupervisor ? "Przełożony" : "Pracownik"}
          </span>
        </div>

        <div className="profile-details">
          <div className="profile-section-heading">
            <h3>Dane pracownika</h3>
            <p>Podstawowe informacje o Twoim zatrudnieniu.</p>
          </div>

          <dl className="profile-data">
            <div>
              <dt>Imię</dt>
              <dd>{user.firstName || "—"}</dd>
            </div>

            <div>
              <dt>Nazwisko</dt>
              <dd>{user.lastName || "—"}</dd>
            </div>

            <div>
              <dt>Stanowisko</dt>
              <dd>{user.position || "—"}</dd>
            </div>

            <div>
              <dt>Jednostka organizacyjna</dt>
              <dd>{user.faculty?.name || "Nie przypisano"}</dd>
            </div>
          </dl>
        </div>
      </section>

      {isSupervisor && (
        <section
          className="profile-subordinates"
          aria-label="Podlegli pracownicy"
        >
          <Subordinates />
        </section>
      )}

      <footer className="profile-session">
        <div>
          <h3>Sesja użytkownika</h3>
          <p>Kończysz pracę? Wyloguj się ze swojego konta.</p>
        </div>

        <button
          className="profile-logout"
          type="button"
          onClick={handleLogout}
        >
          Wyloguj się
        </button>
      </footer>
    </main>
  );
}

export default Profile;