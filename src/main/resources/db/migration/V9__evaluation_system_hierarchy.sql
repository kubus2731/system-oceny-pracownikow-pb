CREATE TABLE evaluation_systems (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    version_number INT NOT NULL DEFAULT 1,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evaluation_areas (
    id BIGSERIAL PRIMARY KEY,
    system_id BIGINT NOT NULL REFERENCES evaluation_systems(id) ON DELETE CASCADE,
    code VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sort_order INT NOT NULL DEFAULT 0,
    CONSTRAINT uq_evaluation_area_system_code UNIQUE (system_id, code)
);

CREATE TABLE evaluation_categories (
    id BIGSERIAL PRIMARY KEY,
    area_id BIGINT NOT NULL REFERENCES evaluation_areas(id) ON DELETE CASCADE,
    code VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sort_order INT NOT NULL DEFAULT 0,
    CONSTRAINT uq_evaluation_category_area_code UNIQUE (area_id, code)
);

CREATE TABLE achievement_types (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT NOT NULL REFERENCES evaluation_categories(id) ON DELETE CASCADE,
    code VARCHAR(100) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    scoring_mode VARCHAR(30) NOT NULL DEFAULT 'FIXED',
    points_value NUMERIC(10, 2) NOT NULL DEFAULT 0,
    max_points NUMERIC(10, 2),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_achievement_type_category_code UNIQUE (category_id, code),
    CONSTRAINT chk_achievement_points_non_negative CHECK (points_value >= 0 AND (max_points IS NULL OR max_points >= 0))
);

CREATE TABLE evaluation_periods (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_evaluation_period_dates CHECK (end_date >= start_date)
);
 okresie)
CREATE TABLE evaluation_period_systems (
    id BIGSERIAL PRIMARY KEY,
    period_id BIGINT NOT NULL REFERENCES evaluation_periods(id) ON DELETE CASCADE,
    system_id BIGINT NOT NULL REFERENCES evaluation_systems(id) ON DELETE CASCADE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uq_period_system UNIQUE (period_id, system_id)
);

CREATE TABLE evaluation_minimums (
    id BIGSERIAL PRIMARY KEY,
    system_id BIGINT NOT NULL REFERENCES evaluation_systems(id) ON DELETE CASCADE,
    period_id BIGINT REFERENCES evaluation_periods(id) ON DELETE SET NULL,
    area_id BIGINT REFERENCES evaluation_areas(id) ON DELETE CASCADE,
    category_id BIGINT REFERENCES evaluation_categories(id) ON DELETE CASCADE,
    min_points NUMERIC(10, 2) NOT NULL,
    description VARCHAR(255),
    CONSTRAINT chk_minimum_points_non_negative CHECK (min_points >= 0)
);

CREATE INDEX idx_evaluation_areas_system_id ON evaluation_areas(system_id);
CREATE INDEX idx_evaluation_categories_area_id ON evaluation_categories(area_id);
CREATE INDEX idx_achievement_types_category_id ON achievement_types(category_id);
CREATE INDEX idx_period_systems_period_id ON evaluation_period_systems(period_id);
CREATE INDEX idx_period_systems_system_id ON evaluation_period_systems(system_id);
CREATE INDEX idx_evaluation_minimums_system_id ON evaluation_minimums(system_id);
CREATE INDEX idx_evaluation_minimums_period_id ON evaluation_minimums(period_id);