import { useState } from "react";
import { Link } from "react-router-dom";
import {
  activateVersion,
  addAchievement,
  addArea,
  addCategory,
  createDraftSystem,
  deleteAchievement,
  deleteArea,
  deleteCategory,
  getEvaluationSystems,
  updateAchievement,
  updateArea,
  updateCategory,
  updateSystemName,
} from "../services/evaluationSystemsMock";
import "./AdminEvaluationSystems.css";

const STATUS_LABELS = {
  DRAFT: "Szkic",
  ACTIVE: "Aktywna",
  ARCHIVED: "Archiwalna",
};

function formatDate(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("pl-PL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function parsePoints(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

function AdminEvaluationSystems() {
  const [systems, setSystems] = useState(() => getEvaluationSystems());
  const [selectedId, setSelectedId] = useState(() => {
    const list = getEvaluationSystems();
    const draft = list.find((system) => system.status === "DRAFT");
    return (draft ?? list[0])?.id ?? null;
  });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activateTarget, setActivateTarget] = useState(null);

  const selected = systems.find((system) => system.id === selectedId) ?? null;
  const readOnly = selected ? selected.status !== "DRAFT" : true;

  function handleCreateDraft(name, sourceId) {
    const next = createDraftSystem(name, sourceId);
    setSystems(next);
    setSelectedId(next[0]?.id ?? null);
    setShowCreateModal(false);
  }

  function handleConfirmActivate() {
    if (!activateTarget) {
      return;
    }
    setSystems(activateVersion(activateTarget.id));
    setActivateTarget(null);
  }

  return (
    <main className="eval-page">
      <header className="eval-page-header">
        <div>
          <span className="eval-eyebrow">PANEL ADMINISTRATORA</span>
          <h1>Systemy oceny</h1>
          <p>
            Definiuj obszary, kategorie, osiągnięcia, punktację i minima.
            Wersja aktywna jest dostępna tylko do odczytu.
          </p>
        </div>

        <Link to="/admin/users" className="eval-back-link">
          Użytkownicy
        </Link>
      </header>

      <div className="eval-layout">
        <aside className="eval-versions" aria-label="Wersje systemu oceny">
          <div className="eval-versions-head">
            <h2>Wersje</h2>
            <button
              type="button"
              className="eval-button eval-button--primary"
              onClick={() => setShowCreateModal(true)}
            >
              Nowy system oceny (szkic)
            </button>
          </div>

          {systems.length === 0 ? (
            <p className="eval-empty">Brak wersji systemu oceny.</p>
          ) : (
            <ul className="eval-version-list">
              {systems.map((system) => (
                <li key={system.id}>
                  <button
                    type="button"
                    className={
                      system.id === selectedId
                        ? "eval-version-item eval-version-item--selected"
                        : "eval-version-item"
                    }
                    onClick={() => setSelectedId(system.id)}
                  >
                    <span className="eval-version-name">{system.name}</span>
                    <span
                      className={`eval-status eval-status--${system.status.toLowerCase()}`}
                    >
                      {STATUS_LABELS[system.status] ?? system.status}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="eval-detail" aria-label="Szczegóły wersji">
          {selected ? (
            <>
              <header className="eval-detail-header">
                <div className="eval-detail-heading">
                  <span className="eval-detail-eyebrow">WYBRANA WERSJA</span>

                  {readOnly ? (
                    <h2>{selected.name}</h2>
                  ) : (
                    <SystemNameEditor
                      name={selected.name}
                      onSave={(name) =>
                        setSystems(updateSystemName(selected.id, name))
                      }
                    />
                  )}

                  <p className="eval-detail-meta">
                    Status:{" "}
                    <span
                      className={`eval-status eval-status--${selected.status.toLowerCase()}`}
                    >
                      {STATUS_LABELS[selected.status] ?? selected.status}
                    </span>
                    {" · "}
                    Utworzono: {formatDate(selected.createdAt)}
                    {" · "}
                    Aktywacja: {formatDate(selected.activatedAt)}
                  </p>
                </div>

                {!readOnly && (
                  <button
                    type="button"
                    className="eval-button eval-button--activate"
                    onClick={() => setActivateTarget(selected)}
                  >
                    Aktywuj wersję
                  </button>
                )}
              </header>

              {readOnly && (
                <div className="eval-readonly-banner" role="status">
                  {selected.status === "ACTIVE"
                    ? "Wersja aktywna — tylko do odczytu."
                    : "Wersja archiwalna — tylko do odczytu."}
                </div>
              )}

              <div className="eval-areas">
                {selected.areas.length === 0 ? (
                  <p className="eval-empty">
                    Brak obszarów. Dodaj pierwszy obszar, aby rozpocząć edycję.
                  </p>
                ) : (
                  selected.areas.map((area) => (
                    <AreaCard
                      key={area.id}
                      area={area}
                      readOnly={readOnly}
                      onUpdate={(patch) =>
                        setSystems(updateArea(selected.id, area.id, patch))
                      }
                      onDelete={() =>
                        setSystems(deleteArea(selected.id, area.id))
                      }
                      onAddCategory={(name) =>
                        setSystems(addCategory(selected.id, area.id, name))
                      }
                      onUpdateCategory={(categoryId, name) =>
                        setSystems(
                          updateCategory(selected.id, area.id, categoryId, name)
                        )
                      }
                      onDeleteCategory={(categoryId) =>
                        setSystems(
                          deleteCategory(selected.id, area.id, categoryId)
                        )
                      }
                      onAddAchievement={(categoryId, data) =>
                        setSystems(
                          addAchievement(selected.id, area.id, categoryId, data)
                        )
                      }
                      onUpdateAchievement={(categoryId, achievementId, patch) =>
                        setSystems(
                          updateAchievement(
                            selected.id,
                            area.id,
                            categoryId,
                            achievementId,
                            patch
                          )
                        )
                      }
                      onDeleteAchievement={(categoryId, achievementId) =>
                        setSystems(
                          deleteAchievement(
                            selected.id,
                            area.id,
                            categoryId,
                            achievementId
                          )
                        )
                      }
                    />
                  ))
                )}

                {!readOnly && (
                  <AddAreaForm
                    onAdd={(data) => setSystems(addArea(selected.id, data))}
                  />
                )}
              </div>
            </>
          ) : (
            <p className="eval-empty">
              Wybierz wersję z listy lub utwórz nowy system oceny.
            </p>
          )}
        </section>
      </div>

      {showCreateModal && (
        <CreateSystemModal
          systems={systems}
          onCancel={() => setShowCreateModal(false)}
          onCreate={handleCreateDraft}
        />
      )}

      {activateTarget && (
        <ConfirmActivateModal
          system={activateTarget}
          onCancel={() => setActivateTarget(null)}
          onConfirm={handleConfirmActivate}
        />
      )}
    </main>
  );
}

function CreateSystemModal({ systems, onCancel, onCreate }) {
  const [name, setName] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Podaj nazwę systemu oceny.");
      return;
    }
    onCreate(name.trim(), sourceId === "" ? null : Number(sourceId));
  }

  return (
    <div className="eval-modal-backdrop" role="presentation">
      <div
        className="eval-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="eval-create-title"
      >
        <form onSubmit={handleSubmit} noValidate>
          <h2 id="eval-create-title">Nowy system oceny (szkic)</h2>
          <p className="eval-modal-lead">
            Utwórz pustą wersję lub skopiuj strukturę istniejącej wersji jako
            nowy szkic.
          </p>

          <label htmlFor="eval-system-name">Nazwa wersji</label>
          <input
            id="eval-system-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="np. System oceny 2025/2026"
            autoFocus
          />

          <label htmlFor="eval-system-source">Struktura początkowa</label>
          <select
            id="eval-system-source"
            value={sourceId}
            onChange={(event) => setSourceId(event.target.value)}
          >
            <option value="">Pusta wersja</option>
            {systems.map((system) => (
              <option key={system.id} value={String(system.id)}>
                Sklonuj: {system.name}
              </option>
            ))}
          </select>

          {error && (
            <p className="eval-error" role="alert">
              {error}
            </p>
          )}

          <div className="eval-modal-actions">
            <button type="button" className="eval-button" onClick={onCancel}>
              Anuluj
            </button>
            <button type="submit" className="eval-button eval-button--primary">
              Utwórz szkic
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ConfirmActivateModal({ system, onCancel, onConfirm }) {
  return (
    <div className="eval-modal-backdrop" role="presentation">
      <div
        className="eval-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="eval-activate-title"
        aria-describedby="eval-activate-desc"
      >
        <h2 id="eval-activate-title">Aktywuj wersję</h2>
        <p id="eval-activate-desc">
          Czy na pewno chcesz aktywować wersję „{system.name}”?
        </p>
        <ul className="eval-modal-list">
          <li>Ta wersja stanie się tylko do odczytu — edycja zostanie zablokowana.</li>
          <li>
            Poprzednia aktywna wersja zostanie dezaktywowana i oznaczona jako
            archiwalna.
          </li>
        </ul>
        <div className="eval-modal-actions">
          <button type="button" className="eval-button" onClick={onCancel}>
            Anuluj
          </button>
          <button
            type="button"
            className="eval-button eval-button--danger"
            onClick={onConfirm}
          >
            Aktywuj wersję
          </button>
        </div>
      </div>
    </div>
  );
}

function SystemNameEditor({ name, onSave }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = value.trim();
    if (trimmed) {
      onSave(trimmed);
    }
    setEditing(false);
  }

  if (!editing) {
    return (
      <div className="eval-name-row">
        <h2>{name}</h2>
        <button
          type="button"
          className="eval-link-button"
          onClick={() => {
            setValue(name);
            setEditing(true);
          }}
        >
          Edytuj nazwę
        </button>
      </div>
    );
  }

  return (
    <form className="eval-name-edit" onSubmit={handleSubmit} noValidate>
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Nazwa wersji"
        autoFocus
      />
      <button type="submit" className="eval-button">
        Zapisz
      </button>
      <button
        type="button"
        className="eval-button eval-button--ghost"
        onClick={() => setEditing(false)}
      >
        Anuluj
      </button>
    </form>
  );
}

function AddAreaForm({ onAdd }) {
  const [name, setName] = useState("");
  const [minimumPoints, setMinimumPoints] = useState("0");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    const minimum = parsePoints(minimumPoints);
    if (!trimmed) {
      setError("Podaj nazwę obszaru.");
      return;
    }
    if (minimum == null) {
      setError("Podaj poprawną minimalną liczbę punktów (całkowitą, ≥ 0).");
      return;
    }
    onAdd({ name: trimmed, minimumPoints: minimum });
    setName("");
    setMinimumPoints("0");
    setError("");
  }

  return (
    <form className="eval-add-area" onSubmit={handleSubmit} noValidate>
      <div className="eval-add-area-fields">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nazwa obszaru"
          aria-label="Nazwa nowego obszaru"
        />
        <label className="eval-inline-label">
          Min. punktów
          <input
            type="number"
            min="0"
            value={minimumPoints}
            onChange={(event) => setMinimumPoints(event.target.value)}
          />
        </label>
        <button type="submit" className="eval-button eval-button--primary">
          Dodaj obszar
        </button>
      </div>
      {error && (
        <p className="eval-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function AreaCard({
  area,
  readOnly,
  onUpdate,
  onDelete,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onAddAchievement,
  onUpdateAchievement,
  onDeleteAchievement,
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(area.name);
  const [minimumPoints, setMinimumPoints] = useState(String(area.minimumPoints));
  const [error, setError] = useState("");
  const [showAddCategory, setShowAddCategory] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    const minimum = parsePoints(minimumPoints);
    if (!trimmed) {
      setError("Podaj nazwę obszaru.");
      return;
    }
    if (minimum == null) {
      setError("Podaj poprawną minimalną liczbę punktów (całkowitą, ≥ 0).");
      return;
    }
    onUpdate({ name: trimmed, minimumPoints: minimum });
    setEditing(false);
    setError("");
  }

  function startEditing() {
    setName(area.name);
    setMinimumPoints(String(area.minimumPoints));
    setError("");
    setEditing(true);
  }

  return (
    <article className="eval-area">
      <header className="eval-area-header">
        {editing ? (
          <form className="eval-area-edit" onSubmit={handleSubmit} noValidate>
            <input
              className="eval-area-name-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-label="Nazwa obszaru"
              autoFocus
            />
            <label className="eval-inline-label">
              Min. punktów
              <input
                type="number"
                min="0"
                value={minimumPoints}
                onChange={(event) => setMinimumPoints(event.target.value)}
              />
            </label>
            <button type="submit" className="eval-button">
              Zapisz
            </button>
            <button
              type="button"
              className="eval-button eval-button--ghost"
              onClick={() => setEditing(false)}
            >
              Anuluj
            </button>
            {error && (
              <p className="eval-error" role="alert">
                {error}
              </p>
            )}
          </form>
        ) : (
          <>
            <div className="eval-area-title">
              <h3>{area.name}</h3>
              <span className="eval-area-min">
                Minimum: {area.minimumPoints} pkt
              </span>
            </div>
            {!readOnly && (
              <div className="eval-actions">
                <button
                  type="button"
                  className="eval-link-button"
                  onClick={startEditing}
                >
                  Edytuj
                </button>
                <button
                  type="button"
                  className="eval-link-button eval-link-button--danger"
                  onClick={onDelete}
                >
                  Usuń
                </button>
              </div>
            )}
          </>
        )}
      </header>

      <div className="eval-categories">
        {area.categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            readOnly={readOnly}
            onUpdate={(name) => onUpdateCategory(category.id, name)}
            onDelete={() => onDeleteCategory(category.id)}
            onAddAchievement={(data) => onAddAchievement(category.id, data)}
            onUpdateAchievement={(achievementId, patch) =>
              onUpdateAchievement(category.id, achievementId, patch)
            }
            onDeleteAchievement={(achievementId) =>
              onDeleteAchievement(category.id, achievementId)
            }
          />
        ))}

        {!readOnly &&
          (showAddCategory ? (
            <AddCategoryForm
              onAdd={(name) => {
                onAddCategory(name);
                setShowAddCategory(false);
              }}
              onCancel={() => setShowAddCategory(false)}
            />
          ) : (
            <button
              type="button"
              className="eval-button eval-button--dashed"
              onClick={() => setShowAddCategory(true)}
            >
              + Dodaj kategorię
            </button>
          ))}
      </div>
    </article>
  );
}

function AddCategoryForm({ onAdd, onCancel }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Podaj nazwę kategorii.");
      return;
    }
    onAdd(name.trim());
  }

  return (
    <form className="eval-inline-form" onSubmit={handleSubmit} noValidate>
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Nazwa kategorii"
        aria-label="Nazwa nowej kategorii"
        autoFocus
      />
      <button type="submit" className="eval-button">
        Dodaj
      </button>
      <button
        type="button"
        className="eval-button eval-button--ghost"
        onClick={onCancel}
      >
        Anuluj
      </button>
      {error && (
        <p className="eval-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function CategoryCard({
  category,
  readOnly,
  onUpdate,
  onDelete,
  onAddAchievement,
  onUpdateAchievement,
  onDeleteAchievement,
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(category.name);
  const [error, setError] = useState("");
  const [showAddAchievement, setShowAddAchievement] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Podaj nazwę kategorii.");
      return;
    }
    onUpdate(name.trim());
    setEditing(false);
    setError("");
  }

  return (
    <div className="eval-category">
      <header className="eval-category-header">
        {editing ? (
          <form className="eval-inline-form" onSubmit={handleSubmit} noValidate>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-label="Nazwa kategorii"
              autoFocus
            />
            <button type="submit" className="eval-button">
              Zapisz
            </button>
            <button
              type="button"
              className="eval-button eval-button--ghost"
              onClick={() => setEditing(false)}
            >
              Anuluj
            </button>
            {error && (
              <p className="eval-error" role="alert">
                {error}
              </p>
            )}
          </form>
        ) : (
          <>
            <h4>{category.name}</h4>
            {!readOnly && (
              <div className="eval-actions">
                <button
                  type="button"
                  className="eval-link-button"
                  onClick={() => {
                    setName(category.name);
                    setError("");
                    setEditing(true);
                  }}
                >
                  Edytuj
                </button>
                <button
                  type="button"
                  className="eval-link-button eval-link-button--danger"
                  onClick={onDelete}
                >
                  Usuń
                </button>
              </div>
            )}
          </>
        )}
      </header>

      <ul className="eval-achievements">
        {category.achievements.map((achievement) => (
          <AchievementRow
            key={achievement.id}
            achievement={achievement}
            readOnly={readOnly}
            onUpdate={(patch) => onUpdateAchievement(achievement.id, patch)}
            onDelete={() => onDeleteAchievement(achievement.id)}
          />
        ))}
      </ul>

      {!readOnly &&
        (showAddAchievement ? (
          <AddAchievementForm
            onAdd={(data) => {
              onAddAchievement(data);
              setShowAddAchievement(false);
            }}
            onCancel={() => setShowAddAchievement(false)}
          />
        ) : (
          <button
            type="button"
            className="eval-button eval-button--dashed"
            onClick={() => setShowAddAchievement(true)}
          >
            + Dodaj osiągnięcie
          </button>
        ))}
    </div>
  );
}

function AchievementRow({ achievement, readOnly, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(achievement.name);
  const [description, setDescription] = useState(achievement.description ?? "");
  const [points, setPoints] = useState(String(achievement.points));
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    const parsed = parsePoints(points);
    if (!trimmed) {
      setError("Podaj nazwę osiągnięcia.");
      return;
    }
    if (parsed == null) {
      setError("Podaj poprawną liczbę punktów (całkowitą, ≥ 0).");
      return;
    }
    onUpdate({ name: trimmed, description: description.trim(), points: parsed });
    setEditing(false);
    setError("");
  }

  function startEditing() {
    setName(achievement.name);
    setDescription(achievement.description ?? "");
    setPoints(String(achievement.points));
    setError("");
    setEditing(true);
  }

  if (editing) {
    return (
      <li className="eval-achievement eval-achievement--editing">
        <form className="eval-achievement-edit" onSubmit={handleSubmit} noValidate>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-label="Nazwa osiągnięcia"
            autoFocus
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-label="Opis osiągnięcia"
            rows={2}
          />
          <label className="eval-inline-label">
            Punkty
            <input
              type="number"
              min="0"
              value={points}
              onChange={(event) => setPoints(event.target.value)}
            />
          </label>
          <div className="eval-actions">
            <button type="submit" className="eval-button">
              Zapisz
            </button>
            <button
              type="button"
              className="eval-button eval-button--ghost"
              onClick={() => setEditing(false)}
            >
              Anuluj
            </button>
          </div>
          {error && (
            <p className="eval-error" role="alert">
              {error}
            </p>
          )}
        </form>
      </li>
    );
  }

  return (
    <li className="eval-achievement">
      <div className="eval-achievement-main">
        <span className="eval-achievement-name">{achievement.name}</span>
        <span className="eval-achievement-points">{achievement.points} pkt</span>
      </div>
      {achievement.description && (
        <p className="eval-achievement-desc">{achievement.description}</p>
      )}
      {!readOnly && (
        <div className="eval-actions">
          <button
            type="button"
            className="eval-link-button"
            onClick={startEditing}
          >
            Edytuj
          </button>
          <button
            type="button"
            className="eval-link-button eval-link-button--danger"
            onClick={onDelete}
          >
            Usuń
          </button>
        </div>
      )}
    </li>
  );
}

function AddAchievementForm({ onAdd, onCancel }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [points, setPoints] = useState("0");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    const parsed = parsePoints(points);
    if (!trimmed) {
      setError("Podaj nazwę osiągnięcia.");
      return;
    }
    if (parsed == null) {
      setError("Podaj poprawną liczbę punktów (całkowitą, ≥ 0).");
      return;
    }
    onAdd({ name: trimmed, description: description.trim(), points: parsed });
  }

  return (
    <form
      className="eval-achievement-edit eval-add-achievement"
      onSubmit={handleSubmit}
      noValidate
    >
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Nazwa osiągnięcia"
        aria-label="Nazwa nowego osiągnięcia"
        autoFocus
      />
      <textarea
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Opis osiągnięcia (opcjonalnie)"
        aria-label="Opis nowego osiągnięcia"
        rows={2}
      />
      <label className="eval-inline-label">
        Punkty
        <input
          type="number"
          min="0"
          value={points}
          onChange={(event) => setPoints(event.target.value)}
        />
      </label>
      <div className="eval-actions">
        <button type="submit" className="eval-button">
          Dodaj
        </button>
        <button
          type="button"
          className="eval-button eval-button--ghost"
          onClick={onCancel}
        >
          Anuluj
        </button>
      </div>
      {error && (
        <p className="eval-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

export default AdminEvaluationSystems;






