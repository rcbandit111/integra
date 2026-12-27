CREATE TABLE api_keys (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(255)  NOT NULL,
    api_key      VARCHAR(255)  NOT NULL,
    expire_date  TIMESTAMPTZ,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    created_by   VARCHAR(255)  NOT NULL,
    CONSTRAINT api_keys_api_key_unique UNIQUE (api_key)
);
