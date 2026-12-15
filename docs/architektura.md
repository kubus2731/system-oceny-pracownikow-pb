# Architektura systemu

## 1. Ogólny opis

System jest aplikacją internetową w architekturze **klient–serwer** z podziałem na trzy warstwy:

1. **Frontend (React)**: interfejs użytkownika uruchamiany w przeglądarce. Komunikuje się z backendem wyłącznie przez REST API (JSON).
2. **Backend (Spring Boot)**: logika biznesowa, uwierzytelnianie i autoryzacja, liczenie punktów, generowanie arkuszy i raportów.
3. **Baza danych (PostgreSQL)**: przechowuje użytkowników, definicje systemów oceny, osiągnięcia i oceny. Schemat zarządzany jest migracjami Flyway.

Każda warstwa działa w osobnym kontenerze Dockera, a całość uruchamia Docker Compose.

```mermaid
flowchart LR
    U[Użytkownik<br/>przeglądarka]

    subgraph Docker Compose
        F[Frontend<br/>React]
        B[Backend<br/>Spring Boot<br/>REST API]
        D[(PostgreSQL)]
    end

    U -->|HTTP| F
    F -->|REST / JSON<br/>token JWT| B
    B -->|JPA / JDBC| D
```

## 2. Uwierzytelnianie

Logowanie odbywa się tokenem **JWT** (bez sesji po stronie serwera):

```mermaid
sequenceDiagram
    participant F as Frontend
    participant B as Backend
    participant D as Baza

    F->>B: POST /api/auth/login (email, hasło)
    B->>D: znajdź użytkownika po e-mailu
    D-->>B: użytkownik + hash hasła + role
    B->>B: sprawdź hasło (BCrypt), wygeneruj JWT
    B-->>F: token JWT
    F->>B: kolejne żądania z nagłówkiem Authorization: Bearer <token>
    B->>B: weryfikacja tokenu i roli
    B-->>F: dane
```

## 3. Struktura backendu

Backend ma klasyczny podział warstwowy:

| Pakiet | Odpowiedzialność |
|--------|------------------|
| `controller` | Endpointy REST: przyjmują żądania i zwracają DTO |
| `service` | Logika biznesowa (liczenie punktów, przebieg weryfikacji) |
| `repository` | Dostęp do bazy (Spring Data JPA) |
| `entity` | Encje JPA odpowiadające tabelom |
| `dto` | Obiekty przesyłane przez API (bez danych wrażliwych) |
| `security` | Konfiguracja Spring Security, obsługa JWT |

Przepływ żądania: **Controller → Service → Repository → Baza**.

## 4. Model danych (ERD)

Stan bazy po sprincie 2 (migracje V1–V8):

```mermaid
erDiagram
    USERS {
        bigint id PK
        varchar email UK
        varchar password
        varchar first_name
        varchar last_name
        varchar position
        timestamp created_at
        bigint faculty_id FK
        bigint supervisor_id FK
    }
    ROLES {
        bigint id PK
        varchar name UK
    }
    USER_ROLES {
        bigint user_id PK, FK
        bigint role_id PK, FK
    }
    FACULTIES {
        bigint id PK
        varchar name UK
        varchar code UK
    }
    EVALUATION_CRITERIA {
        bigint id PK
        varchar name
        text description
        int max_points
        varchar category
    }
    EVALUATION_SHEETS {
        bigint id PK
        bigint user_id FK
        varchar academic_year
        varchar status
        int total_score
        timestamp created_at
    }
    SHEET_CRITERIA_SCORES {
        bigint id PK
        bigint sheet_id FK
        bigint criterion_id FK
        int awarded_points
        text comment
    }

    USERS ||--o{ USER_ROLES : "ma"
    ROLES ||--o{ USER_ROLES : "przypisana"
    FACULTIES |o--o{ USERS : "zatrudnia"
    USERS |o--o{ USERS : "przełożony"
    USERS ||--o{ EVALUATION_SHEETS : "posiada"
    EVALUATION_SHEETS ||--o{ SHEET_CRITERIA_SCORES : "zawiera"
    EVALUATION_CRITERIA ||--o{ SHEET_CRITERIA_SCORES : "oceniane w"
```

### 4.1. Model systemu oceny (projekt – sprint 3)

Projekt struktury do definiowania systemów oceny zgodnie z Regulaminem oceny NA PB (Zarządzenie 112/2022 ze zm.). Szczegółowy opis pól, sposobów naliczania punktów i minimów: [`model-systemu-oceny.md`](model-systemu-oceny.md). Uzasadnienie decyzji: [`decyzje.md`](decyzje.md) (D-01 – D-05).

```mermaid
erDiagram
    EVALUATION_SYSTEMS {
        bigint id PK
        varchar code UK
        varchar name
    }
    EVALUATION_SYSTEM_VERSIONS {
        bigint id PK
        bigint system_id FK
        int version_no
        varchar status "DRAFT / ACTIVE / ARCHIVED"
        varchar legal_basis
        numeric distinction_multiplier
        timestamp created_at
        timestamp activated_at
    }
    EVALUATION_AREAS {
        bigint id PK
        bigint version_id FK
        varchar code "NB / DO"
        varchar name
        int sort_order
    }
    EVALUATION_CATEGORIES {
        bigint id PK
        bigint area_id FK
        bigint parent_id FK "podsekcja, np. II.1"
        varchar code "np. II"
        varchar name
        int sort_order
    }
    ACHIEVEMENT_TYPES {
        bigint id PK
        bigint category_id FK
        varchar code "np. II.1.1"
        varchar name
        varchar scoring_type "FIXED / VARIANTS / PER_UNIT / RANGE / EXTERNAL / COMMITTEE"
        numeric points
        numeric min_points
        numeric max_points
        varchar unit
        numeric annual_limit
        boolean per_year
        boolean split_between_authors
        varchar verifying_unit
        text notes
        int sort_order
    }
    ACHIEVEMENT_TYPE_VARIANTS {
        bigint id PK
        bigint achievement_type_id FK
        varchar label
        numeric points
        int sort_order
    }
    POSITION_THRESHOLDS {
        bigint id PK
        bigint version_id FK
        varchar position
        int annual_min_points
    }
    GROUP_AREA_RULES {
        bigint id PK
        bigint version_id FK
        varchar employee_group "BADAWCZA / BADAWCZO_DYDAKTYCZNA / DYDAKTYCZNA"
        bigint area_id FK
        numeric min_share_percent
        bigint supplement_from_area_id FK
        numeric max_supplement_percent
    }
    EVALUATION_PERIODS {
        bigint id PK
        bigint version_id FK
        varchar name
        date start_date
        date end_date
        varchar status "PLANNED / OPEN / CLOSED"
    }

    EVALUATION_SYSTEMS ||--o{ EVALUATION_SYSTEM_VERSIONS : "ma wersje"
    EVALUATION_SYSTEM_VERSIONS ||--o{ EVALUATION_AREAS : "zawiera"
    EVALUATION_AREAS ||--o{ EVALUATION_CATEGORIES : "zawiera"
    EVALUATION_CATEGORIES |o--o{ EVALUATION_CATEGORIES : "podkategorie"
    EVALUATION_CATEGORIES ||--o{ ACHIEVEMENT_TYPES : "zawiera"
    ACHIEVEMENT_TYPES ||--o{ ACHIEVEMENT_TYPE_VARIANTS : "warianty"
    EVALUATION_SYSTEM_VERSIONS ||--o{ POSITION_THRESHOLDS : "minima"
    EVALUATION_SYSTEM_VERSIONS ||--o{ GROUP_AREA_RULES : "reguły grup"
    EVALUATION_AREAS ||--o{ GROUP_AREA_RULES : "dotyczy"
    EVALUATION_SYSTEM_VERSIONS ||--o{ EVALUATION_PERIODS : "obowiązuje w"
```

**Najważniejsze zasady:**
- Wszystko poniżej wersji (obszary, kategorie, typy osiągnięć, minima, reguły) należy do **jednej wersji** systemu. Nowa wersja = kopia drzewa.
- Wersja `ACTIVE` jest tylko do odczytu.
- Okres oceny wskazuje na konkretną wersję, więc stare oceny liczą się według dawnych zasad.
- Tabele `evaluation_criteria` i `sheet_criteria_scores` zostaną usunięte (D-02).

### Planowane zmiany modelu

- **Sprint 3:** model systemu oceny z sekcji 4.1 (migracje V9+), usunięcie `evaluation_criteria` i `sheet_criteria_scores`; w `users` grupa pracowników (`employee_group`) oraz stanowisko jako kod zgodny z `position_thresholds`.
- **Sprint 4:** tabela osiągnięć pracownika i załączników.

## 5. Kluczowe decyzje techniczne

| Decyzja | Uzasadnienie |
|---------|--------------|
| REST API + osobny frontend | Niezależny rozwój backendu i frontendu przez dwie części zespołu |
| JWT zamiast sesji | Prosta współpraca z frontendem React, backend nie przechowuje stanu |
| Flyway | Wersjonowane zmiany bazy, ten sam schemat u każdego członka zespołu |
| Docker Compose | Jednakowe środowisko u wszystkich, uruchomienie jednym poleceniem |
| PostgreSQL | Darmowa, stabilna relacyjna baza, dobrze wspierana przez Spring |
