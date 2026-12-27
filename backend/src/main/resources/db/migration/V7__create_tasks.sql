CREATE TABLE tasks (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(255)  NOT NULL,
    content       TEXT          NOT NULL,
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    created_by    VARCHAR(255)  NOT NULL,
    resource_type VARCHAR(64),
    resource_id   BIGINT,
    archived      BOOLEAN       NOT NULL DEFAULT FALSE
);

CREATE INDEX tasks_resource_archived_idx
    ON tasks (resource_type, resource_id, archived);
