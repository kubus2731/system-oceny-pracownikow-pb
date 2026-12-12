export const evaluationSystems = [
  {
    id: 1,
    name: "System oceny pracowników",
    version: "2026",
    areas: [
      {
        id: 1,
        name: "Działalność naukowa",
        categories: [
          {
            id: 1,
            name: "Publikacje naukowe",
            achievements: [
              {
                id: 1,
                name: "Artykuł naukowy",
                points: 20,
                minimum: 2,
                limit: 100,
              },
              {
                id: 2,
                name: "Monografia",
                points: 40,
                minimum: 0,
                limit: 80,
              },
            ],
          },
          {
            id: 2,
            name: "Projekty badawcze",
            achievements: [
              {
                id: 3,
                name: "Udział w projekcie badawczym",
                points: 15,
                minimum: 0,
                limit: 60,
              },
            ],
          },
        ],
      },
      {
        id: 2,
        name: "Działalność dydaktyczna",
        categories: [
          {
            id: 3,
            name: "Prowadzenie zajęć",
            achievements: [
              {
                id: 4,
                name: "Prowadzenie wykładów",
                points: 10,
                minimum: 1,
                limit: 50,
              },
            ],
          },
        ],
      },
      {
        id: 3,
        name: "Działalność organizacyjna",
        categories: [
          {
            id: 4,
            name: "Praca organizacyjna",
            achievements: [
              {
                id: 5,
                name: "Udział w komisji wydziałowej",
                points: 10,
                minimum: 0,
                limit: 20,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 2,
    name: "System oceny pracowników",
    version: "2025",
    areas: [
      {
        id: 4,
        name: "Działalność naukowa",
        categories: [
          {
            id: 5,
            name: "Publikacje naukowe",
            achievements: [
              {
                id: 6,
                name: "Artykuł naukowy",
                points: 15,
                minimum: 1,
                limit: 80,
              },
            ],
          },
        ],
      },
    ],
  },
];
