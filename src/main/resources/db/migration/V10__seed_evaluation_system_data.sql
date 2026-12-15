INSERT INTO evaluation_systems (code, name, description, version_number, active)
VALUES (
    'SYS_SAMPLE_2026',
    'Przykładowy system oceny pracowników',
    'Przykładowy system oceny utworzony na potrzeby danych startowych',
    1,
    TRUE
);

INSERT INTO evaluation_areas (system_id, code, name, description, sort_order)
SELECT s.id, v.code, v.name, v.description, v.sort_order
FROM evaluation_systems s
CROSS JOIN (
    VALUES
        ('AREA_TEACHING', 'Dydaktyka', 'Obszar działalności dydaktycznej', 1),
        ('AREA_RESEARCH', 'Nauka i rozwój', 'Obszar działalności naukowej i badawczej', 2),
        ('AREA_ORG', 'Działalność organizacyjna', 'Obszar prac organizacyjnych i społecznych', 3)
) AS v(code, name, description, sort_order)
WHERE s.code = 'SYS_SAMPLE_2026';

INSERT INTO evaluation_categories (area_id, code, name, description, sort_order)
SELECT a.id, 'CAT_COURSES', 'Prowadzenie zajęć i materiały', 'Zajęcia dydaktyczne oraz materiały dla studentów', 1
FROM evaluation_areas a
JOIN evaluation_systems s ON a.system_id = s.id
WHERE s.code = 'SYS_SAMPLE_2026' AND a.code = 'AREA_TEACHING'

UNION ALL

SELECT a.id, 'CAT_PUBLICATIONS', 'Publikacje i projekty', 'Artykuły, monografie oraz projekty badawcze', 1
FROM evaluation_areas a
JOIN evaluation_systems s ON a.system_id = s.id
WHERE s.code = 'SYS_SAMPLE_2026' AND a.code = 'AREA_RESEARCH'

UNION ALL

SELECT a.id, 'CAT_COMMITTEES', 'Komisje i wydarzenia', 'Udział w komisjach oraz organizacja wydarzeń', 1
FROM evaluation_areas a
JOIN evaluation_systems s ON a.system_id = s.id
WHERE s.code = 'SYS_SAMPLE_2026' AND a.code = 'AREA_ORG';

INSERT INTO achievement_types (category_id, code, name, description, scoring_mode, points_value, max_points, active)
SELECT c.id, 'ACH_SYLLABUS', 'Aktualizacja programu przedmiotu', 'Zaktualizowanie sylabusa i materiałów', 'FIXED', 10.00, 20.00, TRUE
FROM evaluation_categories c
JOIN evaluation_areas a ON c.area_id = a.id
JOIN evaluation_systems s ON a.system_id = s.id
WHERE s.code = 'SYS_SAMPLE_2026' AND c.code = 'CAT_COURSES'

UNION ALL

SELECT c.id, 'ACH_PAPER', 'Artykuł naukowy', 'Publikacja w recenzowanym czasopiśmie', 'FIXED', 25.00, 100.00, TRUE
FROM evaluation_categories c
JOIN evaluation_areas a ON c.area_id = a.id
JOIN evaluation_systems s ON a.system_id = s.id
WHERE s.code = 'SYS_SAMPLE_2026' AND c.code = 'CAT_PUBLICATIONS'

UNION ALL

SELECT c.id, 'ACH_EVENT', 'Współorganizacja wydarzenia', 'Udział w komitecie organizacyjnym', 'FIXED', 5.00, 15.00, TRUE
FROM evaluation_categories c
JOIN evaluation_areas a ON c.area_id = a.id
JOIN evaluation_systems s ON a.system_id = s.id
WHERE s.code = 'SYS_SAMPLE_2026' AND c.code = 'CAT_COMMITTEES';

INSERT INTO evaluation_periods (code, name, start_date, end_date, active)
VALUES ('PERIOD_2026_2027', 'Okres oceny 2026/2027', DATE '2026-10-01', DATE '2027-09-30', TRUE);

INSERT INTO evaluation_period_systems (period_id, system_id, active)
SELECT p.id, s.id, TRUE
FROM evaluation_periods p
CROSS JOIN evaluation_systems s
WHERE p.code = 'PERIOD_2026_2027' AND s.code = 'SYS_SAMPLE_2026';

INSERT INTO evaluation_minimums (system_id, period_id, area_id, category_id, min_points, description)
SELECT s.id, p.id, NULL, NULL, 30.00, 'Minimalna liczba punktów w systemie w okresie oceny'
FROM evaluation_systems s
CROSS JOIN evaluation_periods p
WHERE s.code = 'SYS_SAMPLE_2026' AND p.code = 'PERIOD_2026_2027';