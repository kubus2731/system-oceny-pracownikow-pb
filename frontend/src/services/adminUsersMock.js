// Przykładowe dane użytkowników do panelu administratora.
//
// Docelowo ten plik zastąpimy danymi z backendu (GET /api/admin/users -> UserDto[]),
// więc kształt pól odpowiada UserDto:
//   id, email, firstName, lastName, roles (List<String>), unit (faculty.name),
//   supervisorId (Long)
//
// unit         -> nazwa jednostki (w UserDto to faculty.name)
// supervisorId -> id przełożonego (null oznacza brak przełożonego)

// Dostępne role w systemie wraz z polskimi etykietami do wyświetlania.
export const ROLE_OPTIONS = [
  { value: "ROLE_ADMIN", label: "Administrator" },
  { value: "ROLE_EMPLOYEE", label: "Pracownik" },
  { value: "ROLE_MANAGER", label: "Przełożony" },
  { value: "ROLE_COMMISSION", label: "Komisja" },
];

export const adminUsersMock = [
  {
    id: 1,
    firstName: "Jan",
    lastName: "Kowalski",
    email: "admin@uczelnia.edu.pl",
    roles: ["ROLE_ADMIN"],
    unit: "Wydział Informatyki",
    supervisorId: null,
  },
  {
    id: 2,
    firstName: "Anna",
    lastName: "Nowak",
    email: "anna.nowak@uczelnia.edu.pl",
    roles: ["ROLE_MANAGER"],
    unit: "Wydział Informatyki",
    supervisorId: 1,
  },
  {
    id: 3,
    firstName: "Maria",
    lastName: "Wiśniewska",
    email: "maria.wisniewska@uczelnia.edu.pl",
    roles: ["ROLE_EMPLOYEE"],
    unit: "Wydział Informatyki",
    supervisorId: 2,
  },
  {
    id: 4,
    firstName: "Piotr",
    lastName: "Zieliński",
    email: "piotr.zielinski@uczelnia.edu.pl",
    roles: ["ROLE_EMPLOYEE", "ROLE_COMMISSION"],
    unit: "Wydział Mechaniczny",
    supervisorId: 5,
  },
  {
    id: 5,
    firstName: "Tomasz",
    lastName: "Lewandowski",
    email: "tomasz.lewandowski@uczelnia.edu.pl",
    roles: ["ROLE_MANAGER"],
    unit: "Wydział Mechaniczny",
    supervisorId: 1,
  },
  {
    id: 6,
    firstName: "Katarzyna",
    lastName: "Wójcik",
    email: "katarzyna.wojcik@uczelnia.edu.pl",
    roles: ["ROLE_EMPLOYEE"],
    unit: "Wydział Elektryczny",
    supervisorId: 2,
  },
];
