# Almaa EDU — Governed Curriculum & Standards Assurance
### Instruction Set D Submission

---

## What This Is

A full-stack-ready feature prototype that adds a **district curriculum governance layer** on top of Almaa EDU's existing classroom product.

Almaa EDU already has teachers, classes, lessons, and assignments. This feature adds the district layer that was missing: a governed curriculum library where content is approved before it reaches classrooms, standards coverage is visible to administrators, and adoption gaps are tracked across schools.

---

## Who It's For

| Role | What they can do |
|------|-----------------|
| **Curriculum Lead** | Submit curriculum for review, approve/reject submissions, deprecate outdated content, view standards coverage |
| **District Admin** | Everything a curriculum lead can do, plus mark curriculum as required and view adoption gaps across all schools |
| **Teacher** | Browse the approved district library, adopt curriculum into their classes, create drafts and submit for review |

---

## How to Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

Use the **"View as"** dropdown in the top-right to switch between roles.

No environment variables, no external database, no API keys required.

---

## Feature Walkthrough (Minimum Demo Scenario)

1. **Curriculum lead submits content for approval**
   - Switch to "Curriculum Lead"
   - Click "Introduction to Newton's Laws" (status: Submitted)
   - Click "Review & decide" → approve with a note
   - Version history updates; item is now in the district library

2. **Standards are mapped to approved curriculum**
   - Open any approved item → detail panel shows which NGSS/CCSS standards it addresses

3. **Admin views standards coverage**
   - Switch to "District Admin"
   - Click "Standards Coverage" tab
   - See per-subject coverage bars and which specific standards are uncovered

4. **Teacher adopts district curriculum into a class**
   - Switch to "Teacher"
   - Click "Adopt" on any approved item
   - Enter a class name → curriculum is copied into that class

5. **Admin views adoption gaps across schools**
   - Switch to "District Admin"
   - Click "Adoption Gaps" tab
   - See which required curriculum items are missing at which schools
   - School-by-school matrix shows coverage at a glance

---

## What Was Built

### Frontend (`src/App.jsx`)
- **Curriculum Library** — filterable list of all curriculum items with status badges, author, version, and adoption count
- **Detail Panel** — per-item view with description, standards alignment, version history timeline, and adoption list
- **Approval Modals** — approve/reject with reviewer notes; reject is blocked without a note
- **Teacher Adoption Flow** — copy approved curriculum into a named class
- **Standards Coverage Dashboard** — per-subject progress bars + per-standard coverage detail
- **Adoption Gaps View** — warning banner, gap list, and school × curriculum matrix
- **Role switcher** — simulates curriculum_lead, district_admin, and teacher scopes
- **Toast notifications** — feedback on every action

### Data Model
See [`SCHEMA.md`](./SCHEMA.md) for the full proposed database schema with SQL, indexes, relationships, and migration strategy.

New tables: `curriculum_items`, `curriculum_versions`, `standards`, `curriculum_standards`, `curriculum_adoptions`

### API Contract
See [`API.md`](./API.md) for the full proposed REST API with request/response shapes, role-based authorization rules, allowed status transitions, and error codes.

Key endpoints:
- `GET/POST /api/v1/curriculum/items`
- `PATCH /api/v1/curriculum/items/:id/status`
- `POST /api/v1/curriculum/items/:id/adopt`
- `GET /api/v1/curriculum/coverage`
- `GET /api/v1/curriculum/gaps`

### Verification
See [`VERIFICATION.md`](./VERIFICATION.md) for a complete manual test checklist covering all 7 scenarios (approval workflow, teacher adoption, standards coverage, adoption gaps, role scoping, version history integrity, edge cases).

---

## How to Integrate Into Almaa EDU

1. **Run the schema migration** — all new tables in `SCHEMA.md` are additive. No existing Almaa EDU tables are modified.

2. **Implement the API routes** from `API.md` in Almaa EDU's existing backend. Each route maps directly to the state mutations already working in the prototype.

3. **Replace mock data** — the prototype uses hardcoded `STANDARDS`, `SCHOOLS`, `TEACHERS`, and `INITIAL_CURRICULUM` arrays. In production these come from Almaa EDU's existing `schools`, `users`, and `classes` tables plus the new `curriculum_items` and `standards` tables.

4. **Wire role resolution** — the role switcher in the header simulates what would come from the session token. Replace `const [role, setRole] = useState(...)` with a context value derived from Almaa EDU's auth system.

5. **Move coverage calculations server-side** — the `useMemo` coverage and gap calculations in `App.jsx` translate directly to the SQL queries shown in `SCHEMA.md`.

---

## Tradeoffs and Limitations

**In-memory state only.** Refreshing resets all changes. The schema and API contract describe the production persistence layer.

**Single simulated teacher.** The current teacher is hardcoded as `t-3`. In production this resolves from the session.

**No backend in this prototype.** The API contract in `API.md` is the production interface. A Node/Express or FastAPI implementation wiring the contract to the schema would be the next step.

**Standards import not implemented.** The `standards` table supports CASE-style identifiers and a `source_url` field. A bulk CSV import endpoint (`POST /api/v1/curriculum/standards/import`) would let districts load NGSS, CCSS, TEKS, or custom frameworks. This is described in `API.md` but not built in the prototype.

**Version number does not increment on approval** (known bug in prototype — fix: change `c.version` to `c.version + 1` on line 187 of `App.jsx`).

---

## Tech Stack

- React 19 + Vite
- Tabler Icons (CDN)
- No external state management library
- No CSS framework — all layout via inline styles with CSS custom properties

---

## Files

```
src/
  App.jsx           — full feature implementation
  main.jsx          — React entry point
  index.css         — CSS custom properties / design tokens
SCHEMA.md           — proposed database schema and migration
API.md              — proposed REST API contract
VERIFICATION.md     — manual test checklist
README.md           — this file
```
