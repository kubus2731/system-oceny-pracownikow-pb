// Przykładowe dane użytkowników do panelu administratora.
//
// Docelowo ten plik zastąpimy danymi z backendu (GET /api/admin/users -> UserDto[]),
// więc kształt pól jest zbliżony do UserDto:
//   id, email, firstName, lastName, roles (List<String>), faculty, supervisorId
//
// Na potrzeby samej tabeli trzymamy tu dwa pola pomocnicze zamiast relacji:
//   unit       -> nazwa jednostki (w UserDto to faculty.name)
//   supervisor -> imię i nazwisko przełożonego (w UserDto to supervisorId)
export const adminUsersMock = [
  {
    id: 1,
    firstName: "Jan",
    lastName: "Kowalski",
    email: "admin@uczelnia.edu.pl",
    roles: ["ROLE_ADMIN"],
    unit: "Wydział Informatyki",
    supervisor: "—",
  },
  {
    id: 2,
    firstName: "Anna",
    lastName: "Nowak",
    email: "anna.nowak@uczelnia.edu.pl",
    roles: ["ROLE_MANAGER"],
    unit: "Wydział Informatyki",
    supervisor: "Jan Kowalski",
  },
  {
    id: 3,
    firstName: "Maria",
    lastName: "Wiśniewska",
    email: "maria.wisniewska@uczelnia.edu.pl",
    roles: ["ROLE_EMPLOYEE"],
    unit: "Wydział Informatyki",
    supervisor: "Anna Nowak",
  },
  {
    id: 4,
    firstName: "Piotr",
    lastName: "Zieliński",
    email: "piotr.zielinski@uczelnia.edu.pl",
    roles: ["ROLE_EMPLOYEE", "ROLE_COMMISSION"],
    unit: "Wydział Mechaniczny",
    supervisor: "Tomasz Lewandowski",
  },
  {
    id: 5,
    firstName: "Tomasz",
    lastName: "Lewandowski",
    email: "tomasz.lewandowski@uczelnia.edu.pl",
    roles: ["ROLE_MANAGER"],
    unit: "Wydział Mechaniczny",
    supervisor: "Jan Kowalski",
  },
  {
    id: 6,
    firstName: "Katarzyna",
    lastName: "Wójcik",
    email: "katarzyna.wojcik@uczelnia.edu.pl",
    roles: ["ROLE_EMPLOYEE"],
    unit: "Wydział Elektryczny",
    supervisor: "Anna Nowak",
  },
];
