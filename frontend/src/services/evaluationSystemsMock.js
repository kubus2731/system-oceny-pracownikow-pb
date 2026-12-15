// Przykładowe dane systemów oceny do panelu administratora (WF-42, WF-44).
//
// Docelowo ten plik zastąpimy danymi z backendu (endpointy REST zarządzające
// wersjami systemu oceny), dlatego model odwzorowuje hierarchię z wymagań:
//
//   System oceny (wersja)
//     └── Obszar (z minimalną liczbą punktów)
//           └── Kategoria
//                 └── Osiągnięcie (nazwa, opis, punkty)
//
// Statusy wersji: DRAFT (szkic, edytowalna), ACTIVE (aktywna, tylko do odczytu),
// ARCHIVED (archiwalna, tylko do odczytu).
//
// Stan jest zapisywany w localStorage, aby wszystkie akcje działały
// interaktywnie między przeładowaniami strony.

const STORAGE_KEY = "evaluationSystemsMock";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildSeed() {
  const activeAreas = [
    {
      id: 101,
      name: "Działalność dydaktyczna",
      minimumPoints: 30,
      categories: [
        {
          id: 1001,
          name: "Dydaktyka",
          achievements: [
            {
              id: 10001,
              name: "Ocena zajęć dydaktycznych",
              description: "Wyniki ankiet studenckich oraz wizytacji zajęć",
              points: 40,
            },
            {
              id: 10002,
              name: "Materiały dydaktyczne",
              description: "Przygotowanie skryptów i materiałów e-learningowych",
              points: 15,
            },
          ],
        },
      ],
    },
    {
      id: 102,
      name: "Działalność naukowa",
      minimumPoints: 30,
      categories: [
        {
          id: 1002,
          name: "Nauka",
          achievements: [
            {
              id: 10003,
              name: "Publikacje naukowe",
              description: "Artykuły w czasopismach punktowanych i monografie",
              points: 40,
            },
          ],
        },
      ],
    },
    {
      id: 103,
      name: "Działalność organizacyjna",
      minimumPoints: 15,
      categories: [
        {
          id: 1003,
          name: "Organizacja",
          achievements: [
            {
              id: 10004,
              name: "Działalność organizacyjna",
              description:
                "Praca w komisjach wydziałowych, organizacja konferencji",
              points: 20,
            },
          ],
        },
      ],
    },
  ];

  // Szkic jest klonem struktury wersji aktywnej (nowe identyfikatory), żeby
  // od razu dało się demonstrować edycję na rozpoznawalnych danych.
  const draftAreas = clone(activeAreas).map((area) => ({
    ...area,
    id: area.id + 100,
    categories: area.categories.map((category) => ({
      ...category,
      id: category.id + 1000,
      achievements: category.achievements.map((achievement) => ({
        ...achievement,
        id: achievement.id + 10000,
      })),
    })),
  }));

  const archivedAreas = [
    {
      id: 301,
      name: "Działalność dydaktyczna",
      minimumPoints: 25,
      categories: [
        {
          id: 3001,
          name: "Dydaktyka",
          achievements: [
            {
              id: 30001,
              name: "Ocena zajęć dydaktycznych",
              description: "Wyniki ankiet studenckich oraz wizytacji zajęć",
              points: 35,
            },
          ],
        },
      ],
    },
    {
      id: 302,
      name: "Działalność naukowa",
      minimumPoints: 25,
      categories: [
        {
          id: 3002,
          name: "Nauka",
          achievements: [
            {
              id: 30002,
              name: "Publikacje naukowe",
              description: "Artykuły w czasopismach punktowanych i monografie",
              points: 35,
            },
          ],
        },
      ],
    },
  ];

  return [
    {
      id: 1,
      name: "System oceny 2023/2024",
      status: "ACTIVE",
      createdAt: "2023-10-01T08:00:00.000Z",
      activatedAt: "2023-10-01T08:00:00.000Z",
      areas: activeAreas,
    },
    {
      id: 2,
      name: "System oceny 2024/2025",
      status: "DRAFT",
      createdAt: "2024-10-01T08:00:00.000Z",
      activatedAt: null,
      areas: draftAreas,
    },
    {
      id: 3,
      name: "System oceny 2022/2023",
      status: "ARCHIVED",
      createdAt: "2022-10-01T08:00:00.000Z",
      activatedAt: "2022-10-01T08:00:00.000Z",
      areas: archivedAreas,
    },
  ];
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // ignorujemy uszkodzony zapis i wracamy do danych startowych
  }

  return buildSeed();
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function commit() {
  persist();
  return clone(state);
}

let state = load();

export function getEvaluationSystems() {
  return clone(state);
}

// Generuje kolejny unikalny identyfikator na podstawie największego istniejącego.
function nextId() {
  let max = 0;

  for (const system of state) {
    max = Math.max(max, system.id ?? 0);
    for (const area of system.areas ?? []) {
      max = Math.max(max, area.id ?? 0);
      for (const category of area.categories ?? []) {
        max = Math.max(max, category.id ?? 0);
        for (const achievement of category.achievements ?? []) {
          max = Math.max(max, achievement.id ?? 0);
        }
      }
    }
  }

  return max + 1;
}

// Wykonuje zmianę wyłącznie na szkicu (DRAFT). Wersje aktywne i archiwalne
// pozostają niezmienione.
function mutateDraft(systemId, updater) {
  const index = state.findIndex((system) => system.id === systemId);
  if (index === -1) {
    return clone(state);
  }

  const system = state[index];
  if (system.status !== "DRAFT") {
    return clone(state);
  }

  const next = [...state];
  next[index] = updater(system);
  state = next;
  return commit();
}

function mapArea(system, areaId, updater) {
  return {
    ...system,
    areas: (system.areas ?? []).map((area) =>
      area.id === areaId ? updater(area) : area
    ),
  };
}

function mapCategory(area, categoryId, updater) {
  return {
    ...area,
    categories: (area.categories ?? []).map((category) =>
      category.id === categoryId ? updater(category) : category
    ),
  };
}

function mapAchievement(category, achievementId, updater) {
  return {
    ...category,
    achievements: (category.achievements ?? []).map((achievement) =>
      achievement.id === achievementId ? updater(achievement) : achievement
    ),
  };
}

export function createDraftSystem(name, sourceSystemId = null) {
  const source =
    sourceSystemId == null
      ? null
      : state.find((system) => system.id === sourceSystemId) ?? null;

  const newSystem = {
    id: nextId(),
    name: name?.trim() || `Nowy system oceny ${new Date().getFullYear()}`,
    status: "DRAFT",
    createdAt: new Date().toISOString(),
    activatedAt: null,
    areas: source ? clone(source.areas) : [],
  };

  state = [newSystem, ...state];
  return commit();
}

export function updateSystemName(systemId, name) {
  const trimmed = name.trim();
  if (!trimmed) {
    return clone(state);
  }
  return mutateDraft(systemId, (system) => ({ ...system, name: trimmed }));
}

export function activateVersion(systemId) {
  const index = state.findIndex((system) => system.id === systemId);
  if (index === -1 || state[index].status !== "DRAFT") {
    return clone(state);
  }

  const now = new Date().toISOString();

  state = state.map((system) => {
    if (system.id === systemId) {
      return { ...system, status: "ACTIVE", activatedAt: now };
    }
    if (system.status === "ACTIVE") {
      return { ...system, status: "ARCHIVED" };
    }
    return system;
  });

  return commit();
}

export function addArea(systemId, { name, minimumPoints }) {
  return mutateDraft(systemId, (system) => ({
    ...system,
    areas: [
      ...(system.areas ?? []),
      {
        id: nextId(),
        name,
        minimumPoints,
        categories: [],
      },
    ],
  }));
}

export function updateArea(systemId, areaId, patch) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) => ({ ...area, ...patch }))
  );
}

export function deleteArea(systemId, areaId) {
  return mutateDraft(systemId, (system) => ({
    ...system,
    areas: (system.areas ?? []).filter((area) => area.id !== areaId),
  }));
}

export function addCategory(systemId, areaId, name) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) => ({
      ...area,
      categories: [
        ...(area.categories ?? []),
        { id: nextId(), name, achievements: [] },
      ],
    }))
  );
}

export function updateCategory(systemId, areaId, categoryId, name) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) =>
      mapCategory(area, categoryId, (category) => ({ ...category, name }))
    )
  );
}

export function deleteCategory(systemId, areaId, categoryId) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) => ({
      ...area,
      categories: (area.categories ?? []).filter(
        (category) => category.id !== categoryId
      ),
    }))
  );
}

export function addAchievement(
  systemId,
  areaId,
  categoryId,
  { name, description, points }
) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) =>
      mapCategory(area, categoryId, (category) => ({
        ...category,
        achievements: [
          ...(category.achievements ?? []),
          { id: nextId(), name, description, points },
        ],
      }))
    )
  );
}

export function updateAchievement(
  systemId,
  areaId,
  categoryId,
  achievementId,
  patch
) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) =>
      mapCategory(area, categoryId, (category) =>
        mapAchievement(category, achievementId, (achievement) => ({
          ...achievement,
          ...patch,
        }))
      )
    )
  );
}

export function deleteAchievement(systemId, areaId, categoryId, achievementId) {
  return mutateDraft(systemId, (system) =>
    mapArea(system, areaId, (area) =>
      mapCategory(area, categoryId, (category) => ({
        ...category,
        achievements: (category.achievements ?? []).filter(
          (achievement) => achievement.id !== achievementId
        ),
      }))
    )
  );
}

// Lista wersji do wyboru w panelu okresów oceny (AdminEvaluationPeriods).
const STATUS_LABELS = { ACTIVE: "aktywna", DRAFT: "szkic", ARCHIVED: "archiwalna" };

export const evaluationSystemsMock = getEvaluationSystems().map((system) => ({
  id: system.id,
  name: system.name,
  version: STATUS_LABELS[system.status] ?? system.status,
}));