-- Real PostgreSQL migration (ignored by jOOQ DDL simulation).
-- [jooq ignore start]
CREATE TYPE note_status AS ENUM ('Active', 'Archived');

ALTER TABLE notes
    ADD COLUMN status note_status NOT NULL DEFAULT 'Active';

UPDATE notes
SET status = CASE
    WHEN archived THEN 'Archived'::note_status
    ELSE 'Active'::note_status
END;

DROP INDEX IF EXISTS notes_resource_archived_idx;

ALTER TABLE notes
    DROP COLUMN archived;

CREATE INDEX notes_resource_status_idx
    ON notes (resource_type, resource_id, status);
-- [jooq ignore stop]

-- jOOQ DDL simulation only (commented out for PostgreSQL / Flyway).
-- [jooq ignore start]
/*
-- [jooq ignore stop]
ALTER TABLE notes
    ADD COLUMN status VARCHAR(16) NOT NULL DEFAULT 'Active';

UPDATE notes
SET status = CASE
    WHEN archived THEN 'Archived'
    ELSE 'Active'
END;

DROP INDEX IF EXISTS notes_resource_archived_idx;

ALTER TABLE notes
    DROP COLUMN archived;

CREATE INDEX notes_resource_status_idx
    ON notes (resource_type, resource_id, status);
-- [jooq ignore start]
*/
-- [jooq ignore stop]
