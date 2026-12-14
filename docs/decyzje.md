# Decyzje techniczne

Rejestr decyzji projektowych: co ustaliliśmy i dlaczego. Nowe decyzje dopisujemy na końcu.

---

## D-01: 2 obszary zamiast „3 głównych kategorii” (sprint 3, #27)

**Kontekst:** plan sprintu 3 zakładał 3 główne kategorie punktowane (naukowa, dydaktyczna, organizacyjna).

**Decyzja:** model ma **2 obszary** zgodnie z § 2 ust. 1 Regulaminu oceny NA PB (Zarządzenie 112/2022 ze zm.):
- działalność naukowo-badawcza (załącznik nr 1),
- działalność dydaktyczno-organizacyjna (załącznik nr 2).

**Uzasadnienie:** regulamin liczy punkty i minima osobno dla tych dwóch rodzajów działalności (§ 2 ust. 2–5). Trzy obszary nie dałyby się zmapować na zasady minimów. Model pozwala na dowolną liczbę obszarów, więc gdyby regulamin się zmienił, wystarczy nowa wersja systemu.

**Skutki:** dane przykładowe we frontendzie (`frontend/src/data/EvaluationSystems.js`) trzeba dostosować do 2 obszarów przy podpinaniu API.

## D-02: Zastąpienie tabel `evaluation_criteria` i `sheet_criteria_scores` (sprint 3, #27)

**Kontekst:** tabele z migracji V3–V4 to płaska prowizorka ze sprintu 1 (kryterium z kategorią jako tekst). Nie ma w nich realnych danych.

**Decyzja:** nowa struktura (wersja systemu → obszar → kategoria → typ osiągnięcia) **zastępuje** `evaluation_criteria`. Tabelę `evaluation_criteria`, `sheet_criteria_scores` oraz encję `EvaluationCriterion` usuwamy w nowej migracji (V9+, issue migracji). Tabela `evaluation_sheets` zostaje do przebudowy w sprincie 4–5 (ewidencja osiągnięć).

**Uzasadnienie:** utrzymywanie dwóch modeli wprowadzałoby w błąd. Brak danych produkcyjnych, więc usunięcie jest bezpieczne.

## D-03: Wersjonowanie przez kopię drzewa (sprint 3, #27)

**Decyzja:** każda wersja systemu ma własną kopię obszarów, kategorii, typów osiągnięć i minimów. Aktywna wersja jest tylko do odczytu, zmiana = nowa wersja `DRAFT` utworzona jako kopia. Okres oceny wskazuje na konkretną wersję.

**Uzasadnienie:** zarządzenie (§ 3) wymaga oceniania okresów sprzed zmiany według kryteriów obowiązujących wtedy. Kopia jest prostsza w implementacji i zapytaniach niż śledzenie zmian pojedynczych pól.

## D-04: Typy naliczania punktów (sprint 3, #27)

**Decyzja:** typ osiągnięcia ma pole `scoring_type` (`FIXED`, `VARIANTS`, `PER_UNIT`, `RANGE`, `EXTERNAL`, `COMMITTEE`) oraz opcjonalne `annual_limit`, `per_year`, `split_between_authors`.

**Uzasadnienie:** parametry w załącznikach liczą punkty na różne sposoby (stała liczba, warianty „30/15”, punkty za godzinę, przedziały, punkty z wykazów ministerialnych). Jedna kolumna `points` nie wystarcza. Szczegóły: [`model-systemu-oceny.md`](model-systemu-oceny.md).

## D-05: Minima jako dane, warunki szczególne jako logika (sprint 3, #27)

**Decyzja:** minimum średnioroczne wg stanowiska (80/100/120) i udziały obszarów wg grupy pracowników zapisujemy w tabelach (`position_thresholds`, `group_area_rules`). Warunki szczególne (35% dla osób pełniących funkcje, wymóg publikacji w każdej dyscyplinie, proporcje przy zmianie etatu) obsługujemy w logice wyliczania oceny (sprint 8).

**Uzasadnienie:** liczby z tabel zmieniają się przy nowelizacjach, więc powinny być edytowalne przez administratora. Warunki szczególne są zbyt różnorodne, by sensownie opisać je w bazie.
