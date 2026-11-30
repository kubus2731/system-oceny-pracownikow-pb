ALTER TABLE users
    ADD COLUMN IF NOT EXISTS position VARCHAR(150);

CREATE INDEX IF NOT EXISTS idx_users_supervisor_id
    ON users(supervisor_id);