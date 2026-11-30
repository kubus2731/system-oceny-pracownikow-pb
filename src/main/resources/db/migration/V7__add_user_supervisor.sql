ALTER TABLE users ADD COLUMN supervisor_id BIGINT;
ALTER TABLE users ADD CONSTRAINT fk_user_supervisor FOREIGN KEY (supervisor_id) REFERENCES users(id) ON DELETE SET NULL;