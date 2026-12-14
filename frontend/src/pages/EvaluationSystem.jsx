import { useState } from "react";
import { evaluationSystems } from "../data/EvaluationSystems.js";
import "./EvaluationSystem.css";

function ChevronIcon({ expanded }) {
  return (
    <svg
      className={`evaluation-chevron ${
        expanded ? "evaluation-chevron--expanded" : ""
      }`}
      aria-hidden="true"
      fill="none"
      viewBox="0 0 20 20"
    >
      <path
        d="m7.5 4.5 5.5 5.5-5.5 5.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function EvaluationSystem() {
  const [selectedSystemId, setSelectedSystemId] = useState(
    evaluationSystems[0]?.id
  );

  const [expandedAreas, setExpandedAreas] = useState(
    evaluationSystems[0]?.areas[0]
      ? [evaluationSystems[0].areas[0].id]
      : []
  );

  const [expandedCategories, setExpandedCategories] = useState(() => {
    const firstArea = evaluationSystems[0]?.areas[0];
    const firstCategory = firstArea?.categories[0];

    return firstArea && firstCategory
      ? [`${firstArea.id}-${firstCategory.id}`]
      : [];
  });

  const selectedSystem =
    evaluationSystems.find(
      (system) => system.id === selectedSystemId
    ) ?? evaluationSystems[0];

  if (!selectedSystem) {
    return (
      <main className="evaluation-page">
        <section className="evaluation-card">
          <p>Nie znaleziono żadnego systemu oceniania.</p>
        </section>
      </main>
    );
  }

  const toggleItem = (id, setter) => {
    setter((currentItems) =>
      currentItems.includes(id)
        ? currentItems.filter((item) => item !== id)
        : [...currentItems, id]
    );
  };

  const handleSystemChange = (event) => {
    const nextSystemId = Number(event.target.value);
    const nextSystem = evaluationSystems.find(
      (system) => system.id === nextSystemId
    );

    setSelectedSystemId(nextSystemId);

    const firstArea = nextSystem?.areas[0];
    const firstCategory = firstArea?.categories[0];

    setExpandedAreas(firstArea ? [firstArea.id] : []);

    setExpandedCategories(
      firstArea && firstCategory
        ? [`${firstArea.id}-${firstCategory.id}`]
        : []
    );
  };

  const achievementCount = selectedSystem.areas.reduce(
    (areaTotal, area) =>
      areaTotal +
      area.categories.reduce(
        (categoryTotal, category) =>
          categoryTotal + category.achievements.length,
        0
      ),
    0
  );

  const maximumPoints = selectedSystem.areas.reduce(
    (areaTotal, area) =>
      areaTotal +
      area.categories.reduce(
        (categoryTotal, category) =>
          categoryTotal +
          category.achievements.reduce(
            (achievementTotal, achievement) =>
              achievementTotal + Number(achievement.points || 0),
            0
          ),
        0
      ),
    0
  );

  return (
    <main className="evaluation-page">
      <header className="evaluation-header">
        <div className="evaluation-eyebrow">
          <span className="evaluation-eyebrow-icon" aria-hidden="true">
            ◇
          </span>

          <span>SYSTEM OCENIANIA</span>
        </div>

        <h1>System oceny pracowników</h1>

        <p>
          Przegląd obszarów, kategorii i osiągnięć uwzględnianych
          w ocenie okresowej.
        </p>
      </header>

      <section className="evaluation-card">
        <div className="evaluation-version">
          <label htmlFor="system-version">
            System i wersja
          </label>

          <div className="evaluation-select-wrapper">
            <select
              id="system-version"
              value={selectedSystemId}
              onChange={handleSystemChange}
            >
              {evaluationSystems.map((system) => (
                <option key={system.id} value={system.id}>
                  {system.name} - {system.version}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="evaluation-tree-header">
          <div>
            <span className="evaluation-status">Aktywny</span>
            <h2>Struktura systemu</h2>
            <p>
              Wybierz obszar lub kategorię, aby rozwinąć listę.
            </p>
          </div>

          <div className="evaluation-summary">
            <div className="evaluation-summary-item">
              <strong>{selectedSystem.areas.length}</strong>
              <span>Obszary</span>
            </div>

            <div className="evaluation-summary-item">
              <strong>{achievementCount}</strong>
              <span>Osiągnięcia</span>
            </div>

            <div className="evaluation-summary-item">
              <strong>{maximumPoints}</strong>
              <span>Punktów</span>
            </div>
          </div>
        </div>

        <div className="evaluation-tree">
          {selectedSystem.areas.map((area) => {
            const areaExpanded = expandedAreas.includes(area.id);

            const areaAchievementCount = area.categories.reduce(
              (total, category) =>
                total + category.achievements.length,
              0
            );

            return (
              <article
                className={`evaluation-area ${
                  areaExpanded ? "evaluation-area--expanded" : ""
                }`}
                key={area.id}
              >
                <button
                  type="button"
                  className="evaluation-tree-button evaluation-area-button"
                  aria-expanded={areaExpanded}
                  onClick={() =>
                    toggleItem(area.id, setExpandedAreas)
                  }
                >
                  <span className="evaluation-toggle-icon">
                    <ChevronIcon expanded={areaExpanded} />
                  </span>

                  <span className="evaluation-button-content">
                    <strong>{area.name}</strong>

                    {area.description && (
                      <small>{area.description}</small>
                    )}
                  </span>

                  <span className="evaluation-count">
                    {areaAchievementCount} osiągnięć
                  </span>
                </button>

                {areaExpanded && (
                  <div className="evaluation-area-content">
                    {area.categories.map((category) => {
                      const categoryKey =
                        `${area.id}-${category.id}`;

                      const categoryExpanded =
                        expandedCategories.includes(categoryKey);

                      return (
                        <div
                          className="evaluation-category"
                          key={category.id}
                        >
                          <button
                            type="button"
                            className="evaluation-tree-button evaluation-category-button"
                            aria-expanded={categoryExpanded}
                            onClick={() =>
                              toggleItem(
                                categoryKey,
                                setExpandedCategories
                              )
                            }
                          >
                            <span className="evaluation-toggle-icon evaluation-toggle-icon--category">
                              <ChevronIcon
                                expanded={categoryExpanded}
                              />
                            </span>

                            <span className="evaluation-button-content">
                              <strong>{category.name}</strong>

                              {category.description && (
                                <small>
                                  {category.description}
                                </small>
                              )}
                            </span>

                            <span className="evaluation-category-count">
                              {category.achievements.length}
                            </span>
                          </button>

                          {categoryExpanded && (
                            <div className="evaluation-achievements">
                              {category.achievements.map(
                                (achievement, index) => (
                                  <article
                                    className="evaluation-achievement"
                                    key={achievement.id}
                                  >
                                    <div className="evaluation-achievement-heading">
                                      <span className="evaluation-achievement-number">
                                        {String(index + 1).padStart(
                                          2,
                                          "0"
                                        )}
                                      </span>

                                      <div>
                                        <strong>
                                          {achievement.name}
                                        </strong>

                                        {achievement.description && (
                                          <p>
                                            {
                                              achievement.description
                                            }
                                          </p>
                                        )}
                                      </div>
                                    </div>

                                    <div className="evaluation-achievement-details">
                                      <span className="evaluation-metric evaluation-metric--points">
                                        <small>Punkty</small>
                                        <strong>
                                          {achievement.points}
                                        </strong>
                                      </span>

                                      <span className="evaluation-metric">
                                        <small>Minimum</small>
                                        <strong>
                                          {achievement.minimum}
                                        </strong>
                                      </span>

                                      <span className="evaluation-metric">
                                        <small>Limit</small>
                                        <strong>
                                          {achievement.limit}
                                        </strong>
                                      </span>
                                    </div>
                                  </article>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <footer className="evaluation-footer">
          <span>
            Wartości punktowe dotyczą pojedynczego osiągnięcia.
          </span>
        </footer>
      </section>
    </main>
  );
}

export default EvaluationSystem;