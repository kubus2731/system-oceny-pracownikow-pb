// Domyślna lista wersji systemu oceny wykorzystywana przez panel administratora.
//
// Docelowo dane będą pochodzić z backendu (zadanie WF-42 — definiowanie
// systemów oceny: obszary, kategorie, osiągnięcia, punktacja i minima).
// Na ten moment to statyczna lista, do której okresy oceny odwołują się
// przez pole `evaluationSystemId`.

export const evaluationSystemsMock = [
  {
    id: 1,
    name: "System oceny nauczycieli akademickich",
    version: "2024/2025 v1",
    description:
      "Obszary: dydaktyka, nauka, organizacja. Punktacja i minima zgodne z regulaminem.",
  },
  {
    id: 2,
    name: "System oceny nauczycieli akademickich",
    version: "2025/2026 v1",
    description:
      "Zaktualizowane minima punktowe w obszarze nauka oraz nowa kategoria publikacji.",
  },
  {
    id: 3,
    name: "System oceny nauczycieli akademickich",
    version: "2026/2027 v1",
    description:
      "Wersja przygotowana na kolejny cykl oceny — zmiany progów w obszarze organizacja.",
  },
];
