import { useState } from "react";
import {
  STATUS_OPTIONS,
  deleteEvaluationPeriod,
  deriveStatus,
  getEvaluationPeriods,
  saveEvaluationPeriod,
} from "../services/evaluationPeriodsMock";
import { evaluationSystemsMock } from "../services/evaluationSystemsMock";
import "./AdminEvaluationPeriods.css";

const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map((status) => [status.value, status.label])
);

const EMPTY_FORM = {
  name: "",
  startDate: "",
  endDate: "",
  evaluationSystemId: "",
};

function formatDate(isoDate) {
  if (!isoDate) {
    return "—";
  }

  const [year, month, day] = isoDate.split("-");
  return `${day}.${month}.${year}`;
}

function formatStatus(status) {
  return STATUS_LABELS[status] ?? status;
}

function statusClass(status) {
  return `admin-evaluation-periods-status--${String(status ?? "").toLowerCase()}`;
}

function evaluationSystemLabel(systemId) {
  const system = evaluationSystemsMock.find((item) => item.id === systemId);
  return system ? `${system.name} (${system.version})` : "Nie przypisano";
}

function validate(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Podaj nazwę okresu oceny.";
  }

  if (!form.startDate) {
    errors.startDate = "Podaj datę rozpoczęcia.";
  }

  if (!form.endDate) {
    errors.endDate = "Podaj datę zakończenia.";
  } else if (form.startDate && form.endDate < form.startDate) {
    errors.endDate =
      "Data zakończenia nie może być wcześniejsza niż data rozpoczęcia.";
  }

  if (!form.evaluationSystemId) {
    errors.evaluationSystemId = "Wybierz system oceny.";
  }

  return errors;
}

function AdminEvaluationPeriods() {
  const [periods, setPeriods] = useState(getEvaluationPeriods);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  const isEditing = editingId != null;

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate(form);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const period = {
      id: isEditing ? editingId : null,
      name: form.name.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      evaluationSystemId: Number(form.evaluationSystemId),
      status: deriveStatus(form.startDate, form.endDate),
    };

    saveEvaluationPeriod(period);
    setPeriods(getEvaluationPeriods());
    setNotice(
      isEditing
        ? "Zapisano zmiany w okresie oceny."
        : "Dodano nowy okres oceny."
    );
    resetForm();
  }

  function handleEdit(period) {
    setEditingId(period.id);
    setForm({
      name: period.name,
      startDate: period.startDate,
      endDate: period.endDate,
      evaluationSystemId: String(period.evaluationSystemId),
    });
    setErrors({});
    setNotice("");
  }

  function handleCancel() {
    resetForm();
    setNotice("");
  }

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Czy na pewno chcesz usunąć ten okres oceny?"
    );

    if (!confirmed) {
      return;
    }

    deleteEvaluationPeriod(id);
    setPeriods(getEvaluationPeriods());

    if (editingId === id) {
      resetForm();
    }
  }

  const sortedPeriods = [...periods].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );

  const previewStatus =
    form.startDate && form.endDate && form.endDate >= form.startDate
      ? deriveStatus(form.startDate, form.endDate)
      : null;

  return (
    <main className="admin-evaluation-periods-page">
      <header className="admin-evaluation-periods-page-header">
        <div>
          <span className="admin-evaluation-periods-eyebrow">
            PANEL ADMINISTRATORA
          </span>
          <h1>Okresy oceny</h1>
          <p>
            Zarządzaj okresami oceny i przypisuj do nich odpowiedni system
            oceny.
          </p>
        </div>
      </header>

      {notice && (
        <p className="admin-evaluation-periods-notice" role="status">
          {notice}
        </p>
      )}

      <section
        className="admin-evaluation-periods-form-card"
        aria-labelledby="period-form-title"
      >
        <header className="admin-evaluation-periods-form-header">
          <div>
            <h2 id="period-form-title">
              {isEditing ? "Edytuj okres oceny" : "Dodaj okres oceny"}
            </h2>
            <p>
              {isEditing
                ? "Zmień dane wybranego okresu oceny."
                : "Wypełnij formularz, aby utworzyć nowy okres oceny."}
            </p>
          </div>

          {isEditing && (
            <button
              type="button"
              className="admin-evaluation-periods-cancel"
              onClick={handleCancel}
            >
              Anuluj
            </button>
          )}
        </header>

        <form
          className="admin-evaluation-periods-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="admin-evaluation-periods-form-grid">
            <div className="admin-evaluation-periods-field">
              <label htmlFor="period-name">Nazwa okresu</label>
              <input
                id="period-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="np. Ocena okresowa 2025/2026"
              />
              {errors.name && (
                <p className="admin-evaluation-periods-error" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="admin-evaluation-periods-field">
              <label htmlFor="period-start-date">Data rozpoczęcia</label>
              <input
                id="period-start-date"
                name="startDate"
                type="date"
                value={form.startDate}
                onChange={handleChange}
              />
              {errors.startDate && (
                <p className="admin-evaluation-periods-error" role="alert">
                  {errors.startDate}
                </p>
              )}
            </div>

            <div className="admin-evaluation-periods-field">
              <label htmlFor="period-end-date">Data zakończenia</label>
              <input
                id="period-end-date"
                name="endDate"
                type="date"
                value={form.endDate}
                onChange={handleChange}
              />
              {errors.endDate && (
                <p className="admin-evaluation-periods-error" role="alert">
                  {errors.endDate}
                </p>
              )}
            </div>

            <div className="admin-evaluation-periods-field">
              <label htmlFor="period-system">System oceny</label>
              <select
                id="period-system"
                name="evaluationSystemId"
                value={form.evaluationSystemId}
                onChange={handleChange}
              >
                <option value="">Wybierz system oceny</option>
                {evaluationSystemsMock.map((system) => (
                  <option key={system.id} value={String(system.id)}>
                    {system.name} — {system.version}
                  </option>
                ))}
              </select>
              {errors.evaluationSystemId && (
                <p className="admin-evaluation-periods-error" role="alert">
                  {errors.evaluationSystemId}
                </p>
              )}
            </div>
          </div>

          <div className="admin-evaluation-periods-form-footer">
            <p className="admin-evaluation-periods-status-hint">
              Status wyznaczamy automatycznie na podstawie dat.
              {previewStatus && (
                <>
                  {" "}
                  <span
                    className={`admin-evaluation-periods-status ${statusClass(previewStatus)}`}
                  >
                    {formatStatus(previewStatus)}
                  </span>
                </>
              )}
            </p>

            <button type="submit" className="admin-evaluation-periods-submit">
              {isEditing ? "Zapisz zmiany" : "Dodaj okres oceny"}
            </button>
          </div>
        </form>
      </section>

      <section
        className="admin-evaluation-periods-card"
        aria-label="Lista okresów oceny"
      >
        {sortedPeriods.length === 0 ? (
          <div className="admin-evaluation-periods-empty">
            <h2>Brak okresów oceny</h2>
            <p>Dodaj pierwszy okres oceny, aby zobaczyć go na liście.</p>
          </div>
        ) : (
          <div
            className="admin-evaluation-periods-table-wrapper"
            role="region"
            aria-label="Tabela okresów oceny — przewijana"
            tabIndex={0}
          >
            <table className="admin-evaluation-periods-table">
              <caption className="admin-evaluation-periods-visually-hidden">
                Okresy oceny — nazwa, daty, system oceny, status i akcje
              </caption>

              <thead>
                <tr>
                  <th scope="col">Nazwa okresu</th>
                  <th scope="col">Data rozpoczęcia</th>
                  <th scope="col">Data zakończenia</th>
                  <th scope="col">System oceny</th>
                  <th scope="col">Status</th>
                  <th scope="col">Akcje</th>
                </tr>
              </thead>

              <tbody>
                {sortedPeriods.map((period) => (
                  <tr key={period.id}>
                    <td className="admin-evaluation-periods-name">
                      {period.name}
                    </td>
                    <td>{formatDate(period.startDate)}</td>
                    <td>{formatDate(period.endDate)}</td>
                    <td>{evaluationSystemLabel(period.evaluationSystemId)}</td>
                    <td>
                      <span
                        className={`admin-evaluation-periods-status ${statusClass(period.status)}`}
                      >
                        {formatStatus(period.status)}
                      </span>
                    </td>
                    <td>
                      <div className="admin-evaluation-periods-actions">
                        <button
                          type="button"
                          className="admin-evaluation-periods-edit"
                          onClick={() => handleEdit(period)}
                        >
                          Edytuj
                        </button>

                        {period.status === "PLANNED" && (
                          <button
                            type="button"
                            className="admin-evaluation-periods-delete"
                            onClick={() => handleDelete(period.id)}
                          >
                            Usuń
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminEvaluationPeriods;

