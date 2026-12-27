ALTER TABLE notes
    ADD COLUMN resource_type VARCHAR(64),
    ADD COLUMN resource_id BIGINT,
    ADD COLUMN archived BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX notes_resource_archived_idx
    ON notes (resource_type, resource_id, archived);
