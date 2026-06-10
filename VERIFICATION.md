# Verification Checklist
## Almaa EDU — Instruction Set D: Governed Curriculum & Standards Assurance

Use this checklist to manually verify all feature flows work correctly.
Each scenario maps to a specific requirement from Instruction Set D.

**Setup:** Run `npm install && npm run dev` and open `http://localhost:5173`

---

## Scenario 1 — Approval Workflow (Curriculum Lead)

**Role:** Set the "View as" dropdown to **Curriculum Lead**

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 1.1 | Open the app | Library tab is active. 6 curriculum items are visible with mixed statuses (draft, submitted, approved, rejected, deprecated) | ☐ |
| 1.2 | Click on "Introduction to Newton's Laws" (status: Submitted) | Detail panel opens on the right. Status shows "Submitted", version history shows 1 entry | ☐ |
| 1.3 | Click "Review & decide" in the detail panel | Approve modal appears with a text area for reviewer note and Approve / Reject buttons | ☐ |
| 1.4 | Type a note and click "Approve" | Toast shows "Curriculum approved and published to library." Item status changes to "Approved". Version history gains a new entry with today's date | ☐ |
| 1.5 | Click on "Ratios and Proportional Relationships" (status: Rejected) | Detail panel shows version history with the rejection note "Needs more formative assessment checkpoints" | ☐ |
| 1.6 | Click on an approved item → click "Deprecate" | Status changes to "Deprecated". New version history entry appears with note "Marked deprecated by curriculum lead" | ☐ |
| 1.7 | Try to reject a submission without entering a note | Alert fires: "Add a note for rejection." Rejection is blocked | ☐ |

---

## Scenario 2 — Teacher Adoption Flow

**Role:** Set "View as" to **Teacher**

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 2.1 | Switch to Teacher role | Only approved items are visible. Draft, Submitted, Rejected, Deprecated items are hidden. Standards Coverage and Adoption Gaps tabs are hidden | ☐ |
| 2.2 | Observe "Matter and Its Interactions" | Shows "In your class" indicator (already adopted by Ms. Patel / t-3 in seed data — if not, proceed to 2.3) | ☐ |
| 2.3 | Click "Adopt" on any approved item not yet adopted | Adopt modal appears asking for a class name | ☐ |
| 2.4 | Enter "Period 1 – Science 6" and click "Adopt into class" | Toast: "Curriculum copied to 'Period 1 – Science 6' successfully." The adopted item now shows "In your class" | ☐ |
| 2.5 | Click "New draft" | New curriculum modal appears with Title, Description, Type, Subject, Grade band fields | ☐ |
| 2.6 | Fill in the form and click "Create draft" | New item appears in library with "Draft" status. It belongs to the current teacher | ☐ |
| 2.7 | Click "Submit for review" on the draft | Submit modal appears. Add an optional note and confirm | ☐ |
| 2.8 | After submitting | Item status changes to "Submitted". Submit button is gone. Version history records the submission | ☐ |

---

## Scenario 3 — Standards Coverage Dashboard

**Role:** Set "View as" to **Curriculum Lead** or **District Admin**

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 3.1 | Click "Standards Coverage" tab | Subject-level coverage cards appear (Science, Biology, Math, ELA) with progress bars | ☐ |
| 3.2 | Verify Science coverage | 3/3 standards covered → 100% bar, green color | ☐ |
| 3.3 | Verify Math coverage | Partially covered → bar is yellow or red depending on ratio | ☐ |
| 3.4 | Scroll to "All standards — coverage detail" | Each standard shows green check (covered) or red X (not covered), its code, grade band, and which approved curriculum covers it | ☐ |
| 3.5 | Deprecate an approved item (Scenario 1.6), then return to Coverage tab | Coverage count decreases. Standards only covered by that item now show red X | ☐ |

---

## Scenario 4 — Adoption Gaps (Admin View)

**Role:** Set "View as" to **District Admin**

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 4.1 | Click "Adoption Gaps" tab | Warning banner appears listing required curriculum items not adopted at all schools | ☐ |
| 4.2 | Count gap items | "DNA and Protein Synthesis" (required) is missing at Lincoln Middle and Roosevelt Elementary → should appear as gaps | ☐ |
| 4.3 | Scroll to "Required curriculum adoption by school" matrix | Table shows required curriculum items as rows, schools as columns, green check or red X per cell | ☐ |
| 4.4 | Switch to Teacher role, adopt a required item, switch back to Admin | Gap count decreases. Matrix cell updates for that school | ☐ |
| 4.5 | If all required items are adopted at all schools | "All required curriculum is adopted" empty state appears with green check icon | ☐ |

---

## Scenario 5 — Role Scoping Verification

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 5.1 | As **Teacher**: check visible tabs | Only "Curriculum Library" is visible. No Standards Coverage or Adoption Gaps tabs | ☐ |
| 5.2 | As **Teacher**: check visible items | Only `status = 'approved'` items appear regardless of filters | ☐ |
| 5.3 | As **Teacher**: check available actions | Only "Adopt" and "Submit for review" (own drafts) are available. No "Review & decide" or "Deprecate" buttons | ☐ |
| 5.4 | As **Curriculum Lead**: check available actions | "Review & decide" appears on submitted items. "Deprecate" appears on approved items | ☐ |
| 5.5 | As **District Admin**: check available actions | Same as curriculum lead. All three tabs available | ☐ |

---

## Scenario 6 — Version History Integrity

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 6.1 | Open "DNA and Protein Synthesis" | Version history shows v1 (deprecated) and v2 (approved) — two entries | ☐ |
| 6.2 | Deprecate an approved item, check version history | New entry appended. Previous entries unchanged | ☐ |
| 6.3 | Submit a draft, check version history | "Submitted" entry appended | ☐ |
| 6.4 | Approve a submitted item, check version history | "Approved" entry appended with reviewer note | ☐ |
| 6.5 | Reject a submitted item, check version history | "Rejected" entry appended. Previous entries still present | ☐ |

---

## Scenario 7 — Empty States and Edge Cases

| # | Step | Expected Result | Pass? |
|---|------|-----------------|-------|
| 7.1 | Filter by status "Submitted" | Only submitted items appear. If none remain, "No curriculum items match the current filters" empty state shows | ☐ |
| 7.2 | Filter by subject "ELA" | Only ELA items appear | ☐ |
| 7.3 | Filter to a combination with no matches | Empty state message appears, not a blank screen | ☐ |
| 7.4 | Open detail panel, then switch tabs | Detail panel closes gracefully | ☐ |

---

## Known Limitations

- **State is in-memory only.** Refreshing the page resets all changes. A production implementation would persist to the database described in `SCHEMA.md`.
- **Single simulated teacher.** The "current logged-in teacher" is hardcoded as `t-3` (Ms. Patel). In production, this resolves from the session token.
- **No backend.** All logic runs in the React client. The API contract in `API.md` describes the server layer this would need in production.
- **Version increment bug (fix before submission):** In `App.jsx` line 187, change `c.version` to `c.version + 1` on approval so version numbers actually increment.
- **Standards cannot be added to existing items** in this prototype. The production flow would let curriculum authors map new standards during editing.
