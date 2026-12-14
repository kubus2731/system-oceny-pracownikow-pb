# Model systemu oceny

Opis modelu danych dla definiowania systemów oceny (sprint 3, issue #27).
Źródło: Zarządzenie Nr 112/2022 Rektora PB (tekst ujednolicony ze zmianą wprowadzoną Zarządzeniem Nr 102/2024): Regulamin oceny nauczycieli akademickich PB wraz z załącznikami nr 1 i 2.
ERD: [`architektura.md`](architektura.md), sekcja 4.1. Podjęte decyzje: [`decyzje.md`](decyzje.md).

---

## 1. Jak regulamin jest zbudowany

| Poziom w regulaminie | Przykład | Element modelu |
|---|---|---|
| Rodzaj działalności (załącznik) | Zał. nr 1 – działalność naukowo-badawcza | **obszar** (`evaluation_areas`) |
| Sekcja z numerem rzymskim | II Działalność naukowa | **kategoria** (`evaluation_categories`) |
| Podsekcja | II.1 Publikacje naukowe | **podkategoria** (kategoria z `parent_id`) |
| Parametr z punktami | II.1.1 Artykuły naukowe… | **typ osiągnięcia** (`achievement_types`) |

Regulamin ma **2 obszary** (§ 2 ust. 1):
1. **NB** – działalność naukowo-badawcza (zał. nr 1), sekcje I–VI
2. **DO** – działalność dydaktyczno-organizacyjna (zał. nr 2), sekcje I–X

## 2. Sposoby naliczania punktów

Parametry w załącznikach liczą punkty na kilka różnych sposobów. Każdy typ osiągnięcia ma pole `scoring_type`:

| `scoring_type` | Znaczenie | Przykład z regulaminu |
|---|---|---|
| `FIXED` | stała liczba punktów | zał. 1 I.1 Tytuł profesora – 160 pkt |
| `VARIANTS` | kilka wariantów do wyboru, każdy z własną liczbą punktów (tabela `achievement_type_variants`) | zał. 1 I.4 promotor / promotor pomocniczy – 30/15; zał. 2 V.1 nagroda prezydenta / ministra / marszałka – 50/35/20 |
| `PER_UNIT` | punkty za jednostkę (`unit`) | zał. 2 III.2 – 0,5 pkt za 1 godz.; zał. 2 II.17 – 2 pkt za każde 10 godzin |
| `RANGE` | punkty z przedziału, przyznawane przy weryfikacji (`min_points`–`max_points`) | zał. 2 II.4 – od 15 do 25 pkt |
| `EXTERNAL` | punkty wynikające z wykazu ministerialnego lub z wyliczenia (np. wartość projektu × współczynnik W); wpisywane przy weryfikacji | zał. 1 II.1.1 Artykuły – „liczba punktów” z wykazu czasopism; zał. 1 III.1–III.4 projekty |
| `COMMITTEE` | punkty przyznawane przez komisję oceniającą, w ramach limitu | zał. 1 VI – 6–12 pkt; zał. 2 X – max 10 pkt za rok |

Dodatkowe cechy parametrów:

| Pole | Znaczenie | Przykład |
|---|---|---|
| `annual_limit` | maksymalna liczba punktów za rok | zał. 2 II.14 – nie więcej niż 20 pkt za rok |
| `per_year` | punkty za każdy rok pełnienia funkcji (naliczane proporcjonalnie do czasu) | zał. 1 V.1 – 12 pkt rocznie; zał. 2 IV (pełnienie funkcji) |
| `split_between_authors` | punkty dzielone między współautorów / członków zespołu | zał. 2 II.4, II.5 |
| `verifying_unit` | jednostka odpowiedzialna za naliczenie punktów | DN, OIN, OWI, DJK, DSP… |
| `notes` | dodatkowe warunki z przypisów i uwag | np. „dodatkowo 50% za pracę w języku angielskim” |

## 3. Minima i warunki oceny pozytywnej

### 3.1 Minimum średnioroczne wg stanowiska (§ 2 ust. 5)

| Stanowisko | Min. punktów średniorocznie |
|---|---|
| asystent, wykładowca, lektor, instruktor | 80 |
| adiunkt | 100 |
| profesor, profesor uczelni | 120 |

Tabela `position_thresholds` (wersja systemu + stanowisko + `annual_min_points`).

### 3.2 Udział obszarów wg grupy pracowników (§ 2 ust. 5 pkt 1–3)

| Grupa pracowników | NB | DO | Uzupełnianie |
|---|---|---|---|
| badawczo-dydaktyczna | min 50% | min 50% | DO może być uzupełnione punktami z NB |
| dydaktyczna | – | 100% | max 50% minimum może pochodzić z NB |
| badawcza | min 90% | reszta | DO może być uzupełnione punktami z NB |

Tabela `group_area_rules` (wersja + grupa + obszar + `min_share_percent` + `can_be_supplemented_from_area_id` + `max_supplement_percent`).

### 3.3 Warunki dodatkowe (obsługiwane w logice wyliczania oceny, sprint 8)

- Osoby pełniące funkcje (prorektor, dziekan, prodziekan, dyrektor instytutu, dyrektor Szkoły Doktorskiej) w grupie badawczo-dydaktycznej: min 35% minimum z NB.
- Grupa badawcza i badawczo-dydaktyczna: co najmniej jedna publikacja z listy ministerialnej (lub osiągnięcie artystyczne) w każdej zadeklarowanej dyscyplinie.
- Zmiana etatu, grupy, stanowiska lub funkcji w trakcie okresu: punkty proporcjonalnie do czasu.
- Wyróżnienie: 4-krotność minimum dla danego obszaru (w grupie badawczo-dydaktycznej × 50%). Mnożnik zapisany w wersji systemu (`distinction_multiplier`).

## 4. Okres oceny (§ 1 ust. 2 pkt 8 i ust. 4–6)

- Standardowo **2 lata**, kolejny okres zaczyna się zaraz po poprzednim.
- Dopuszczalnie od 1 roku do 4 lat (np. 1 rok po ocenie negatywnej).
- Datę rozpoczęcia określa rektor.

Tabela `evaluation_periods`: nazwa, data od–do, status (`PLANNED` / `OPEN` / `CLOSED`), wskazanie na **konkretną wersję** systemu oceny.

## 5. Wersjonowanie

- System oceny (`evaluation_systems`) ma wiele wersji (`evaluation_system_versions`).
- Wersja ma status `DRAFT` → `ACTIVE` → `ARCHIVED`.
- Obszary, kategorie, typy osiągnięć, minima i reguły należą do **jednej wersji**.
- Aktywnej wersji nie można edytować. Zmiana regulaminu = skopiowanie całego drzewa do nowej wersji (`DRAFT`), edycja kopii, aktywacja. Poprzednia aktywna wersja przechodzi do `ARCHIVED`.
- Okres oceny wskazuje na wersję, więc oceny ze starych okresów zawsze liczą się według zasad, które wtedy obowiązywały (zgodnie z § 3 zarządzenia).
- Kilka systemów działających równolegle = kilka okresów wskazujących na różne systemy/wersje.

## 6. Dane startowe (seed)

Do migracji: jeden system „Regulamin oceny NA PB” w wersji 1 (`ACTIVE`, podstawa prawna: Zarządzenie 112/2022 ze zm. 102/2024) z:
- 2 obszarami (NB, DO) i sekcjami jak w załącznikach,
- przykładowymi parametrami każdego `scoring_type` (pełne przepisanie załączników można zrobić później),
- minimami z tabel 3.1 i 3.2,
- jednym okresem oceny (np. 01.01.2025–31.12.2026).
