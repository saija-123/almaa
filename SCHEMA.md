# Database Schema Proposal
## Almaa EDU — Instruction Set D: Governed Curriculum & Standards Assurance

This document describes the proposed database tables for the Curriculum Governance feature.
All new tables are additive — they sit on top of Almaa EDU's existing `teachers`, `classes`,
`schools`, and `users` tables without modifying them.

---

## New Tables

### `curriculum_items`

The core district curriculum record. Each row represents one lesson or unit in the district library.

```sql
CREATE TABLE curriculum_items (
  id              TEXT PRIMARY KEY,           -- e.g. "cur-abc123"
  type            TEXT NOT NULL               -- 'lesson' | 'unit'
                  CHECK (type IN ('lesson', 'unit')),
  title           TEXT NOT NULL,
  description     TEXT,
  subject         TEXT NOT NULL,              -- 'Science' | 'Biology' | 'Math' | 'ELA'
  grade_band      TEXT NOT NULL,              -- 'K-5' | '6-8' | '9-12'
  status          TEXT NOT NULL DEFAULT 'draft'
                  CHECK (status IN ('draft','submitted','approved','rejected','deprecated','required')),
  required        BOOLEAN NOT NULL DEFAULT FALSE,  -- district-mandated adoption
  current_version INTEGER NOT NULL DEFAULT 1,
  author_id       TEXT NOT NULL               -- FK → users.id (teacher who created it)
                  REFERENCES users(id),
  submitted_at    TIMESTAMP,
  approved_at     TIMESTAMP,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_curriculum_status   ON curriculum_items(status);
CREATE INDEX idx_curriculum_subject  ON curriculum_items(subject);
CREATE INDEX idx_curriculum_author   ON curriculum_items(author_id);
```

**Integration note:** `author_id` references Almaa EDU's existing `users` table.
`required` + `status = 'approved'` together define district-mandated curriculum.

---

### `curriculum_versions`

Immutable version history. Every status transition appends a row here — nothing is overwritten.

```sql
CREATE TABLE curriculum_versions (
  id              TEXT PRIMARY KEY,
  curriculum_id   TEXT NOT NULL
                  REFERENCES curriculum_items(id) ON DELETE CASCADE,
  version_number  INTEGER NOT NULL,
  status          TEXT NOT NULL
                  CHECK (status IN ('draft','submitted','approved','rejected','deprecated','required')),
  reviewer_id     TEXT                          -- FK → users.id; NULL for author actions
                  REFERENCES users(id),
  note            TEXT NOT NULL,               -- reviewer feedback or submission note
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),

  UNIQUE (curriculum_id, version_number)       -- one row per version per item
);

CREATE INDEX idx_versions_curriculum ON curriculum_versions(curriculum_id);
```

**Integration note:** When a curriculum lead approves, `curriculum_items.current_version`
increments by 1 and a new row is inserted here. Rejection does not increment version.

---

### `standards`

CASE-inspired standards registry. Stable identifiers that curriculum items can map to.

```sql
CREATE TABLE standards (
  id          TEXT PRIMARY KEY,   -- e.g. "NGSS.MS-PS1-1" (stable CASE-style URI)
  code        TEXT NOT NULL,      -- e.g. "MS-PS1-1" (human-readable short code)
  subject     TEXT NOT NULL,
  grade_band  TEXT NOT NULL,
  description TEXT NOT NULL,
  framework   TEXT NOT NULL,      -- 'NGSS' | 'CCSS' | 'TEKS' | custom
  source_url  TEXT,               -- link to authoritative standard definition
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_standards_subject ON standards(subject);
CREATE INDEX idx_standards_grade   ON standards(grade_band);
```

**Integration note:** These identifiers are stable and portable. Districts can bulk-import
standards via CSV using the CASE framework's `identifier` field as the `id`.

---

### `curriculum_standards`

Many-to-many join: which standards does each curriculum item address?

```sql
CREATE TABLE curriculum_standards (
  curriculum_id   TEXT NOT NULL
                  REFERENCES curriculum_items(id) ON DELETE CASCADE,
  standard_id     TEXT NOT NULL
                  REFERENCES standards(id) ON DELETE CASCADE,
  mapped_by       TEXT NOT NULL     -- FK → users.id (who added this mapping)
                  REFERENCES users(id),
  mapped_at       TIMESTAMP NOT NULL DEFAULT NOW(),

  PRIMARY KEY (curriculum_id, standard_id)
);
```

---

### `curriculum_adoptions`

Records each teacher's decision to copy a district-approved curriculum item into a class.

```sql
CREATE TABLE curriculum_adoptions (
  id              TEXT PRIMARY KEY,
  curriculum_id   TEXT NOT NULL
                  REFERENCES curriculum_items(id) ON DELETE CASCADE,
  teacher_id      TEXT NOT NULL         -- FK → users.id
                  REFERENCES users(id),
  school_id       TEXT NOT NULL         -- FK → schools.id (Almaa EDU existing table)
                  REFERENCES schools(id),
  class_id        TEXT                  -- FK → classes.id (Almaa EDU existing table)
                  REFERENCES classes(id),
  class_name      TEXT NOT NULL,        -- denormalized label for display
  curriculum_version_at_adoption INTEGER NOT NULL,  -- snapshot of version when adopted
  adopted_at      TIMESTAMP NOT NULL DEFAULT NOW(),

  UNIQUE (curriculum_id, teacher_id, class_id)   -- one adoption per curriculum per class
);

CREATE INDEX idx_adoptions_curriculum ON curriculum_adoptions(curriculum_id);
CREATE INDEX idx_adoptions_teacher    ON curriculum_adoptions(teacher_id);
CREATE INDEX idx_adoptions_school     ON curriculum_adoptions(school_id);
```

**Key design decision:** `curriculum_version_at_adoption` records which version the teacher
copied. This lets the admin gap view flag classes running an outdated version when the district
later approves v2.

---

## Entity Relationships

```
users (Almaa EDU existing)
  └─ authors curriculum_items (1:many)
  └─ reviews curriculum_versions (1:many)
  └─ performs curriculum_adoptions (1:many)

schools (Almaa EDU existing)
  └─ has curriculum_adoptions (1:many)

classes (Almaa EDU existing)
  └─ has curriculum_adoptions (1:many)

curriculum_items
  ├─ has curriculum_versions (1:many, append-only)
  ├─ maps to standards via curriculum_standards (many:many)
  └─ has curriculum_adoptions (1:many)

standards
  └─ mapped by curriculum_standards (many:many)
```

---

## Coverage Calculation

Standards coverage % is derived at query time — not stored — to stay consistent with live data:

```sql
-- District-wide coverage by subject
SELECT
  s.subject,
  COUNT(DISTINCT s.id)                                      AS total_standards,
  COUNT(DISTINCT cs.standard_id)                            AS covered_standards,
  ROUND(COUNT(DISTINCT cs.standard_id) * 100.0
        / NULLIF(COUNT(DISTINCT s.id), 0), 1)              AS coverage_pct
FROM standards s
LEFT JOIN curriculum_standards cs ON cs.standard_id = s.id
LEFT JOIN curriculum_items ci
       ON ci.id = cs.curriculum_id
      AND ci.status = 'approved'
GROUP BY s.subject;
```

---

## Migration Strategy

Since all tables are new, migration is non-destructive:

1. Run `CREATE TABLE` statements above (no existing tables altered)
2. Seed `standards` from a CASE-compatible CSV (NGSS, CCSS, or district custom)
3. Existing Almaa EDU lessons/units can be bulk-imported into `curriculum_items` with `status = 'draft'`
4. Teachers go through the submit → approve flow from there

No rollback risk to existing classroom data.
