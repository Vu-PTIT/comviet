CREATE TABLE catalog (
    kind TEXT NOT NULL CHECK(kind IN ('dish','preset')),
    id INTEGER NOT NULL,
    body TEXT NOT NULL,
    PRIMARY KEY (kind, id)
);

-- Each anonymous session owns exactly one versioned draft, including the
-- initial empty draft. Updating it never requires a read/modify/write cycle.
CREATE TABLE sessions (
    id TEXT PRIMARY KEY NOT NULL,
    version INTEGER NOT NULL DEFAULT 0,
    draft TEXT
);

CREATE TABLE meals (
    session_id TEXT NOT NULL REFERENCES sessions(id),
    meal_id TEXT NOT NULL,
    body TEXT NOT NULL,
    PRIMARY KEY (session_id, meal_id)
);
