# API Contract
## Almaa EDU — Instruction Set D: Governed Curriculum & Standards Assurance

All routes are prefixed `/api/v1/curriculum`. Authentication uses Almaa EDU's existing
session/JWT mechanism. Role is resolved server-side from the token — never trusted from
the client.

Roles referenced: `district_admin`, `curriculum_lead`, `teacher`, `viewer`

---

## Curriculum Items

### `GET /api/v1/curriculum/items`

Returns the curriculum library. Filters and visible items are scoped by role:
- `teacher` → only `status = 'approved'` items
- `curriculum_lead`, `district_admin` → all statuses

**Query params:**

| Param     | Type   | Description                                      |
|-----------|--------|--------------------------------------------------|
| `status`  | string | Filter by status (draft/submitted/approved/…)    |
| `subject` | string | Filter by subject                                |
| `type`    | string | `lesson` or `unit`                               |
| `grade`   | string | Grade band (K-5, 6-8, 9-12)                      |

**Response `200`:**
```json
{
  "items": [
    {
      "id": "cur-1",
      "type": "unit",
      "title": "Matter and Its Interactions",
      "subject": "Science",
      "grade_band": "6-8",
      "status": "approved",
      "required": true,
      "current_version": 3,
      "author_id": "t-1",
      "author_name": "Ms. Chen",
      "submitted_at": "2026-01-10",
      "approved_at": "2026-01-15",
      "standards": ["NGSS.MS-PS1-1", "NGSS.MS-PS1-2"],
      "adopted_by_schools": ["sch-1", "sch-2"],
      "adoption_count": 2
    }
  ],
  "total": 6
}
```

---

### `POST /api/v1/curriculum/items`

Create a new curriculum item as a draft.

**Roles:** `teacher`, `curriculum_lead`

**Request body:**
```json
{
  "type": "lesson",
  "title": "Introduction to Ecosystems",
  "description": "Students explore food webs and energy flow...",
  "subject": "Science",
  "grade_band": "6-8",
  "standards": ["NGSS.MS-LS2-3"]
}
```

**Response `201`:**
```json
{
  "id": "cur-abc123",
  "status": "draft",
  "current_version": 1,
  "created_at": "2026-06-11T10:00:00Z"
}
```

---

### `GET /api/v1/curriculum/items/:id`

Returns a single curriculum item with full version history and adoption list.

**Response `200`:**
```json
{
  "id": "cur-1",
  "title": "Matter and Its Interactions",
  "status": "approved",
  "current_version": 3,
  "version_history": [
    { "version_number": 1, "date": "2025-09-01", "status": "approved", "note": "Initial release", "reviewer_id": null },
    { "version_number": 2, "date": "2025-12-01", "status": "approved", "note": "Added lab activities", "reviewer_id": "u-lead-1" },
    { "version_number": 3, "date": "2026-01-15", "status": "approved", "note": "Standards alignment update", "reviewer_id": "u-lead-1" }
  ],
  "standards": [
    { "id": "NGSS.MS-PS1-1", "code": "MS-PS1-1", "subject": "Science", "grade_band": "6-8", "description": "Develop models to describe atomic composition..." }
  ],
  "adoptions": [
    { "id": "adp-1", "teacher_id": "t-1", "teacher_name": "Ms. Chen", "school_id": "sch-1", "class_name": "Period 3 – Science 7", "adopted_at": "2026-01-20", "version_at_adoption": 2 }
  ]
}
```

**Errors:**
- `404` — item not found
- `403` — teacher requesting a non-approved item

---

### `PATCH /api/v1/curriculum/items/:id/status`

Transition an item's status. Enforces allowed transitions server-side.

**Roles:**
- `teacher` → can only move `draft → submitted` for items they authored
- `curriculum_lead`, `district_admin` → can move `submitted → approved/rejected`, `approved → deprecated`

**Allowed transitions:**

| From        | To          | Who                              |
|-------------|-------------|----------------------------------|
| draft       | submitted   | teacher (own items only)         |
| submitted   | approved    | curriculum_lead, district_admin  |
| submitted   | rejected    | curriculum_lead, district_admin  |
| approved    | deprecated  | curriculum_lead, district_admin  |
| approved    | required    | district_admin only              |

**Request body:**
```json
{
  "status": "approved",
  "note": "Standards alignment verified. Approved for district library."
}
```

**Response `200`:**
```json
{
  "id": "cur-2",
  "status": "approved",
  "current_version": 2,
  "version_history_entry": {
    "version_number": 2,
    "date": "2026-06-11",
    "status": "approved",
    "note": "Standards alignment verified. Approved for district library.",
    "reviewer_id": "u-lead-1"
  }
}
```

**Errors:**
- `400` — invalid transition (e.g. draft → approved)
- `400` — rejection attempted without a note
- `403` — role not permitted for this transition
- `404` — item not found

---

## Adoptions

### `POST /api/v1/curriculum/items/:id/adopt`

Teacher copies an approved curriculum item into one of their classes.

**Roles:** `teacher`

**Request body:**
```json
{
  "class_id": "cls-42",
  "class_name": "Period 2 – Math 7"
}
```

**Response `201`:**
```json
{
  "id": "adp-xyz",
  "curriculum_id": "cur-1",
  "teacher_id": "t-3",
  "school_id": "sch-1",
  "class_name": "Period 2 – Math 7",
  "curriculum_version_at_adoption": 3,
  "adopted_at": "2026-06-11T14:22:00Z"
}
```

**Errors:**
- `400` — curriculum is not in `approved` status
- `409` — teacher already adopted this item into this class

---

### `GET /api/v1/curriculum/adoptions`

Returns all adoptions. Used by admin gap view.

**Roles:** `curriculum_lead`, `district_admin`

**Query params:** `school_id`, `curriculum_id`, `teacher_id`

**Response `200`:**
```json
{
  "adoptions": [
    {
      "id": "adp-1",
      "curriculum_id": "cur-1",
      "curriculum_title": "Matter and Its Interactions",
      "teacher_id": "t-1",
      "teacher_name": "Ms. Chen",
      "school_id": "sch-1",
      "school_name": "Lincoln Middle School",
      "class_name": "Period 3 – Science 7",
      "curriculum_version_at_adoption": 2,
      "current_version": 3,
      "version_outdated": true,
      "adopted_at": "2026-01-20"
    }
  ]
}
```

Note: `version_outdated: true` flags classes running an old version after a district update.

---

## Standards

### `GET /api/v1/curriculum/standards`

Returns the standards registry with optional filters.

**Query params:** `subject`, `grade_band`, `framework`

**Response `200`:**
```json
{
  "standards": [
    {
      "id": "NGSS.MS-PS1-1",
      "code": "MS-PS1-1",
      "subject": "Science",
      "grade_band": "6-8",
      "description": "Develop models to describe the atomic composition of simple molecules...",
      "framework": "NGSS"
    }
  ]
}
```

---

### `GET /api/v1/curriculum/coverage`

Returns standards coverage summary — how many standards are covered by approved curriculum.

**Roles:** `curriculum_lead`, `district_admin`

**Response `200`:**
```json
{
  "district": {
    "total_standards": 8,
    "covered_standards": 6,
    "coverage_pct": 75.0
  },
  "by_subject": {
    "Science":  { "total": 3, "covered": 3, "coverage_pct": 100.0 },
    "Biology":  { "total": 1, "covered": 1, "coverage_pct": 100.0 },
    "Math":     { "total": 2, "covered": 1, "coverage_pct": 50.0 },
    "ELA":      { "total": 1, "covered": 1, "coverage_pct": 100.0 }
  },
  "uncovered_standards": [
    { "id": "CCSS.MATH.7.EE.1", "code": "7.EE.A.1", "subject": "Math", "grade_band": "7", "description": "Apply properties of operations..." }
  ]
}
```

---

### `GET /api/v1/curriculum/gaps`

Returns required curriculum items not yet adopted at one or more schools.

**Roles:** `curriculum_lead`, `district_admin`

**Response `200`:**
```json
{
  "gaps": [
    {
      "curriculum_id": "cur-1",
      "curriculum_title": "Matter and Its Interactions",
      "subject": "Science",
      "school_id": "sch-3",
      "school_name": "Roosevelt Elementary",
      "required": true
    }
  ],
  "total_gaps": 1
}
```

---

## Data Flow: How Almaa EDU Calls This Feature

```
Almaa EDU existing data                This feature reads
─────────────────────────────────────────────────────────────
users (id, name, role, school_id)  →  author lookups, role enforcement
schools (id, name)                 →  adoption gap matrix
classes (id, teacher_id, name)     →  adoption class linking
```

This feature writes only to its own tables (`curriculum_items`, `curriculum_versions`,
`standards`, `curriculum_standards`, `curriculum_adoptions`). It never modifies
Almaa EDU's core classroom tables.

---

## Error Shape (Consistent Across All Routes)

```json
{
  "error": {
    "code": "INVALID_TRANSITION",
    "message": "Cannot transition from 'draft' to 'approved'. Submit for review first.",
    "field": "status"
  }
}
```

Common error codes: `NOT_FOUND`, `FORBIDDEN`, `INVALID_TRANSITION`,
`REJECTION_REQUIRES_NOTE`, `ALREADY_ADOPTED`, `CURRICULUM_NOT_APPROVED`
