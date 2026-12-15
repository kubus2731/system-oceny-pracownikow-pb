ALTER TABLE evaluation_systems
    ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';

UPDATE evaluation_systems
SET status = CASE
    WHEN active IS TRUE THEN 'ACTIVE'
    ELSE 'ARCHIVED'
END
WHERE status IS NULL OR status = '';

ALTER TABLE evaluation_systems
    ADD CONSTRAINT chk_evaluation_system_status
    CHECK (status IN ('DRAFT', 'ACTIVE', 'ARCHIVED'));

CREATE UNIQUE INDEX IF NOT EXISTS uq_evaluation_systems_single_active_per_code
    ON evaluation_systems (code)
    WHERE status = 'ACTIVE';

ALTER TABLE evaluation_sheets
    ADD COLUMN IF NOT EXISTS evaluation_system_id BIGINT REFERENCES evaluation_systems(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_evaluation_sheets_system_id
    ON evaluation_sheets(evaluation_system_id);