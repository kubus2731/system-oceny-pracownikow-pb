import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "./Subordinates.css";

function Subordinates() {
  const [subordinates, setSubordinates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchSubordinates() {
      try {
        setLoading(true);
        const data = await apiRequest("/api/me/subordinates");
        setSubordinates(data);
      } catch (err) {
        setError("Nie udało się pobrać listy podwładnych.");
      } finally {
        setLoading(false);
      }
    }

    fetchSubordinates();
  }, []);

  return (
    <section className="subordinates">
      <header className="subordinates-header">
        <div>
          <h2>
            Moi podwładni
            <span className="subordinates-count">
              {subordinates.length}
            </span>
          </h2>

          <p>Pracownicy przypisani do Ciebie jako przełożonego.</p>
        </div>
      </header>

      {loading ? (
        <p className="profile-message" role="status">
          Ładowanie listy podwładnych...
        </p>
      ) : error ? (
        <p className="profile-message profile-message--error" role="alert">
          {error}
        </p>
      ) : subordinates.length === 0 ? (
        <div className="subordinates-empty">
          <h3>Brak podwładnych</h3>
          <p>
            Lista pojawi się tutaj, gdy zostaną przypisani do Ciebie
            pracownicy.
          </p>
        </div>
      ) : (
        <div
          className="subordinates-table-wrapper"
          role="region"
          aria-label="Lista podwładnych — przewijana tabela"
          tabIndex={0}
        >
          <table className="subordinates-table">
            <caption className="subordinates-visually-hidden">
              Moi podwładni — dane pracowników
            </caption>

            <thead>
              <tr>
                <th scope="col">Imię</th>
                <th scope="col">Nazwisko</th>
                <th scope="col">Stanowisko</th>
                <th scope="col">Jednostka</th>
              </tr>
            </thead>

            <tbody>
              {subordinates.map((person) => (
                <tr key={person.id}>
                  <td>{person.firstName}</td>
                  <td className="subordinates-last-name">
                    {person.lastName}
                  </td>
                  <td>
                    <span className="subordinates-position">
                      {person.position || "—"}
                    </span>
                  </td>
                  <td>{person.faculty?.name || "Nie przypisano"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Subordinates;