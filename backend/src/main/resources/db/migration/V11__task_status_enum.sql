-- Real PostgreSQL migration (ignored by jOOQ DDL simulation).
-- [jooq ignore start]
CREATE TYPE task_status AS ENUM ('Active', 'Archived');

ALTER TABLE tasks
    ADD COLUMN status task_status NOT NULL DEFAULT 'Active';

UPDATE tasks
SET status = CASE
    WHEN archived THEN 'Archived'::task_status
    ELSE 'Active'::task_status
END;

DROP INDEX IF EXISTS tasks_resource_archived_idx;

ALTER TABLE tasks
    DROP COLUMN archived;

CREATE INDEX tasks_resource_status_idx
    ON tasks (resource_type, resource_id, status);
-- [jooq ignore stop]

-- jOOQ DDL simulation only (commented out for PostgreSQL / Flyway).
-- [jooq ignore start]
/*
-- [jooq ignore stop]
ALTER TABLE tasks
    ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT 'Active';

UPDATE tasks
SET status = CASE
    WHEN archived THEN 'Archived'
    ELSE 'Active'
END;

DROP INDEX IF EXISTS tasks_resource_archived_idx;

ALTER TABLE tasks
    DROP COLUMN archived;

CREATE INDEX tasks_resource_status_idx
    ON tasks (resource_type, resource_id, status);
-- [jooq ignore start]
*/
-- [jooq ignore stop]
