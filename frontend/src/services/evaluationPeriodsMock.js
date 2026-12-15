// Przykładowe dane okresów oceny do panelu administratora (WF-43).
//
// Docelowo ten plik zastąpimy danymi z backendu
// (GET /api/admin/evaluation-periods), więc kształt pól odpowiada
// planowanemu DTO EvaluationPeriodDto:
//   id, name, startDate, endDate, evaluationSystemId, status
//
// Dane są zapisywane w localStorage, żeby administrator mógł dodawać,
// edytować i usuwać okresy oceny już w tej wersji frontendu.

const STORAGE_KEY = "evaluationPeriods";

export const STATUS_OPTIONS = [
  { value: "PLANNED", label: "Zaplanowany" },
  { value: "ACTIVE", label: "Aktywny" },
  { value: "COMPLETED", label: "Zakończony" },
];

// Domyślne okresy pokazywane przy pierwszym uruchomieniu (przed pierwszym
// zapisem). Statusy odpowiadają datom względem bieżącego dnia: jeden
// zakończony, jeden aktywny i jeden zaplanowany.
export const evaluationPeriodsSeed = [
  {
    id: 1,
    name: "Ocena okresowa 2024/2025",
    startDate: "2024-10-01",
    endDate: "2025-09-30",
    evaluationSystemId: 1,
    status: "COMPLETED",
  },
  {
    id: 2,
    name: "Ocena okresowa 2026/2027",
    startDate: "2026-10-01",
    endDate: "2027-09-30",
    evaluationSystemId: 2,
    status: "ACTIVE",
  },
  {
    id: 3,
    name: "Ocena okresowa 2027/2028",
    startDate: "2027-10-01",
    endDate: "2028-09-30",
    evaluationSystemId: 3,
    status: "PLANNED",
  },
];

function readPeriods() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return evaluationPeriodsSeed.map((period) => ({ ...period }));
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return evaluationPeriodsSeed.map((period) => ({ ...period }));
    }

    return parsed;
  } catch {
    return evaluationPeriodsSeed.map((period) => ({ ...period }));
  }
}

function writePeriods(periods) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(periods));
}

export function getEvaluationPeriods() {
  return readPeriods();
}

// Zapisuje nowy okres (gdy `period.id` jest nullem) albo nadpisuje istniejący.
export function saveEvaluationPeriod(period) {
  const periods = readPeriods();

  if (period.id == null) {
    const nextId =
      periods.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const created = { ...period, id: nextId };
    writePeriods([...periods, created]);
    return created;
  }

  const updated = periods.map((item) =>
    item.id === period.id ? { ...item, ...period, id: item.id } : item
  );
  writePeriods(updated);
  return { ...period };
}

export function deleteEvaluationPeriod(id) {
  writePeriods(readPeriods().filter((period) => period.id !== id));
}

// Status okresu wyznaczany automatycznie na podstawie dat względem dnia
// dzisiejszego: zakończony, gdy koniec już minął; zaplanowany, gdy początek
// jest w przyszłości; w pozostałych przypadkach — aktywny.
export function deriveStatus(startDate, endDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  if (end < today) {
    return "COMPLETED";
  }

  if (start > today) {
    return "PLANNED";
  }

  return "ACTIVE";
}
