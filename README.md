# System oceny okresowej nauczycieli akademickich PB

Aplikacja internetowa do okresowej oceny nauczycieli akademickich Politechniki Białostockiej. Pracownicy wpisują swoje osiągnięcia, przełożeni i komisja je weryfikują, a Dział Kadr monitoruje cały proces i generuje raporty.

> Projekt zespołowy realizowany w ramach przedmiotu Projekt Zespołowy, rok akad. 2026/2027.

## Spis treści

- [Funkcjonalności](#funkcjonalności)
- [Technologie](#technologie)
- [Struktura repozytorium](#struktura-repozytorium)
- [Uruchomienie](#uruchomienie)
- [Sposób pracy](#sposób-pracy)
- [Dokumentacja](#dokumentacja)
- [Dokumentacja API (Swagger)](#dokumentacja-api-swagger)
- [Zespół](#zespół)

## Funkcjonalności

Role w systemie: **pracownik**, **przełożony**, **komisja**, **administrator / Dział Kadr**.

- Ewidencja osiągnięć pracownika (formularze: obszar → kategoria → osiągnięcie)
- Podgląd stanu oceny i postępu względem minimów
- Dwuetapowa weryfikacja: przełożony, potem komisja
- Automatyczne generowanie arkuszy oceny
- Historia poprzednich ocen
- Powiadomienia i przypomnienia o terminach
- Raporty indywidualne i zbiorcze

Pełny zakres opisuje [Dokument inicjujący projekt](docs/DIP.md).

## Technologie

| Warstwa | Technologia |
|---------|-------------|
| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA |
| Baza danych | PostgreSQL 15, migracje Flyway |
| Frontend | React *(w przygotowaniu)* |
| Uruchamianie | Docker, Docker Compose |
| CI | GitHub Actions *(w przygotowaniu)* |
| Organizacja pracy | GitHub Projects |

## Struktura repozytorium

```
├── docs/                    # dokumentacja projektu (DIP, plan sprintów, ERD, architektura)
├── src/main/java/...        # kod backendu (controller, entity, repository)
├── src/main/resources/
│   ├── application.yaml     # konfiguracja aplikacji
│   └── db/migration/        # migracje Flyway (V1__..., V2__...)
├── src/test/                # testy
├── Dockerfile               # wieloetapowy obraz backendu (Maven + JRE 21)
├── docker-compose.yml       # kontenery (PostgreSQL + backend)
└── pom.xml                  # zależności Maven
```

## Uruchomienie

### Wymagania

- Java 21 (JDK)
- Docker Desktop (z Docker Compose)
- Git

### Krok po kroku

1. Sklonuj repozytorium:
   ```bash
   git clone https://github.com/kubus2731/system-oceny-pracownikow-pb.git
   cd system-oceny-pracownikow-pb
   ```

2. Zbuduj i uruchom całość (baza PostgreSQL + backend):
   ```bash
   docker compose up --build
   ```
   - Backend buduje się z `Dockerfile` (wieloetapowy build: Maven, potem JRE 21).
   - Kontener backendu czeka, aż baza zgłosi gotowość (healthcheck `pg_isready`), a następnie Flyway automatycznie wykonuje migracje przy starcie.

3. Backend działa pod adresem `http://localhost:8080`, baza pod `localhost:5432`.

> Uruchomienie w tle: `docker compose up --build -d`. Logi backendu: `docker compose logs -f backend`.

### Uruchamianie backendu lokalnie (bez Dockera dla backendu)

Jeśli chcesz uruchomić backend bezpośrednio z IDE/Mavena, wystartuj samą bazę, a potem backend:

```bash
docker compose up -d postgres
./mvnw spring-boot:run      # Linux / macOS
mvnw.cmd spring-boot:run    # Windows
```

Backend domyślnie łączy się z `localhost:5432`, więc lokalnie działa bez dodatkowej konfiguracji.

### Konfiguracja bazy (zmienne środowiskowe)

Backend czyta dane połączenia ze zmiennych środowiskowych (z wartościami domyślnymi, dzięki czemu lokalnie działa `localhost`):

| Zmienna | Wartość domyślna | Opis |
|---------|------------------|------|
| `DB_HOST` | `localhost` | Host bazy danych |
| `DB_PORT` | `5432` | Port bazy danych |
| `DB_NAME` | `soopu_db` | Nazwa bazy |
| `DB_USER` | `postgres` | Użytkownik bazy |
| `DB_PASSWORD` | `haslo` | Hasło użytkownika |

W `docker-compose.yml` backend ma ustawione `DB_HOST=postgres` (nazwa serwisu), więc łączy się z kontenerem bazy wewnątrz sieci Docker.

> Dane to wyłącznie środowisko lokalne — nie używać ich na produkcji.

### Testy

```bash
./mvnw test
```

## Sposób pracy

- Pracujemy w **sprintach** (Scrum). Plan znajduje się w [`docs/plan-sprintow.md`](docs/plan-sprintow.md).
- Zadania są na tablicy w **GitHub Projects**.
- Każde zadanie robimy na osobnej gałęzi, np. `feature/logowanie-jwt` albo `fix/migracja-v5`.
- Zmiany trafiają na `main` tylko przez **Pull Request**, sprawdzony przez co najmniej jedną inną osobę.
- Zmiany w bazie robimy wyłącznie **nową migracją** (`V5__...sql`). Nigdy nie edytujemy migracji, które są już na `main`.

## Dokumentacja

| Dokument | Opis |
|----------|------|
| [`docs/DIP.md`](docs/DIP.md) | Dokument inicjujący projekt: cel, zakres, role, ryzyka |
| [`docs/plan-sprintow.md`](docs/plan-sprintow.md) | Plan 11 sprintów |
| `docs/architektura.md` | Opis architektury *(do dodania)* |
| `docs/erd.png` | Diagram ERD *(do dodania)* |

## Dokumentacja API (Swagger)

Po uruchomieniu backendu dokumentacja REST API (springdoc-openapi) jest dostępna bez logowania:

- **Swagger UI:** [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **Specyfikacja OpenAPI (JSON):** [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)

Aby wypróbować chronione endpointy (np. `/api/admin/users`):

1. Wywołaj `POST /api/auth/login` i skopiuj pole `token` z odpowiedzi.
2. Kliknij **Authorize**, wklej token i zatwierdź.
3. Endpointy administratora wymagają konta z rolą `ADMIN`.

## Zespół

- Jakub Matusiewicz
- Kinga Kardasz
- Adam Boryszewski
- Yelizaveta Anoshyna
- Aleks Łokić
