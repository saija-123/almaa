import { useState, useMemo } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
// In production these come from Almaa EDU's existing tables:
// schools, users, classes — plus the new curriculum_items and standards tables.

const STANDARDS = [
  { id: "NGSS.MS-PS1-1", code: "MS-PS1-1", subject: "Science", grade: "6-8", description: "Develop models to describe the atomic composition of simple molecules and extended structures." },
  { id: "NGSS.MS-PS1-2", code: "MS-PS1-2", subject: "Science", grade: "6-8", description: "Analyze and interpret data on the properties of substances before and after the substances interact." },
  { id: "NGSS.MS-PS2-1", code: "MS-PS2-1", subject: "Science", grade: "6-8", description: "Apply Newton's Third Law to design a solution to a problem involving the motion of two colliding objects." },
  { id: "NGSS.HS-PS1-1", code: "HS-PS1-1", subject: "Science", grade: "9-12", description: "Use the periodic table as a model to predict the relative properties of elements." },
  { id: "NGSS.HS-LS1-1", code: "HS-LS1-1", subject: "Biology", grade: "9-12", description: "Construct an explanation based on evidence for how the structure of DNA determines the structure of proteins." },
  { id: "CCSS.ELA.6.RST.1", code: "RST.6-8.1", subject: "ELA", grade: "6-8", description: "Cite textual evidence to support analysis of science or technical texts." },
  { id: "CCSS.MATH.6.RP.1", code: "6.RP.A.1", subject: "Math", grade: "6", description: "Understand the concept of a ratio and use ratio language to describe a ratio relationship." },
  { id: "CCSS.MATH.7.EE.1", code: "7.EE.A.1", subject: "Math", grade: "7", description: "Apply properties of operations to add, subtract, factor, and expand linear expressions with rational coefficients." },
];

const SCHOOLS = [
  { id: "sch-1", name: "Lincoln Middle School" },
  { id: "sch-2", name: "Jefferson High School" },
  { id: "sch-3", name: "Roosevelt Elementary" },
];

const TEACHERS = [
  { id: "t-1", name: "Ms. Chen",   school: "sch-1", subject: "Science" },
  { id: "t-2", name: "Mr. Okafor", school: "sch-2", subject: "Biology" },
  { id: "t-3", name: "Ms. Patel",  school: "sch-1", subject: "Math" },
  { id: "t-4", name: "Mr. Rivera", school: "sch-2", subject: "Science" },
];

const INITIAL_CURRICULUM = [
  {
    id: "cur-1", type: "unit", title: "Matter and Its Interactions",
    subject: "Science", grade: "6-8", author: "t-1", authorName: "Ms. Chen",
    status: "approved", version: 3, required: true,
    standards: ["NGSS.MS-PS1-1", "NGSS.MS-PS1-2"],
    submittedAt: "2026-01-10", approvedAt: "2026-01-15",
    versionHistory: [
      { version: 1, date: "2025-09-01", status: "approved",  note: "Initial release" },
      { version: 2, date: "2025-12-01", status: "approved",  note: "Added lab activities" },
      { version: 3, date: "2026-01-15", status: "approved",  note: "Standards alignment update" },
    ],
    adoptedBy: ["sch-1", "sch-2"],
    description: "A comprehensive unit exploring atomic structure, molecular composition, and chemical properties through lab-based inquiry.",
  },
  {
    id: "cur-2", type: "lesson", title: "Introduction to Newton's Laws",
    subject: "Science", grade: "6-8", author: "t-4", authorName: "Mr. Rivera",
    status: "submitted", version: 1, required: false,
    standards: ["NGSS.MS-PS2-1"],
    submittedAt: "2026-05-20", approvedAt: null,
    versionHistory: [
      { version: 1, date: "2026-05-20", status: "submitted", note: "Initial submission" },
    ],
    adoptedBy: [],
    description: "Hands-on lesson using collision simulations to demonstrate Newton's Third Law.",
  },
  {
    id: "cur-3", type: "unit", title: "DNA and Protein Synthesis",
    subject: "Biology", grade: "9-12", author: "t-2", authorName: "Mr. Okafor",
    status: "approved", version: 2, required: true,
    standards: ["NGSS.HS-LS1-1", "CCSS.ELA.6.RST.1"],
    submittedAt: "2026-02-01", approvedAt: "2026-02-10",
    versionHistory: [
      { version: 1, date: "2025-11-01", status: "deprecated", note: "Original version" },
      { version: 2, date: "2026-02-10", status: "approved",   note: "Updated with CRISPR extension activity" },
    ],
    adoptedBy: ["sch-2"],
    description: "A rigorous unit combining molecular biology content with scientific reading and writing skills.",
  },
  {
    id: "cur-4", type: "lesson", title: "Periodic Table Trends",
    subject: "Science", grade: "9-12", author: "t-1", authorName: "Ms. Chen",
    status: "draft", version: 1, required: false,
    standards: ["NGSS.HS-PS1-1"],
    submittedAt: null, approvedAt: null,
    versionHistory: [],
    adoptedBy: [],
    description: "Students explore electronegativity, atomic radius, and ionization energy trends using interactive data tables.",
  },
  {
    id: "cur-5", type: "unit", title: "Ratios and Proportional Relationships",
    subject: "Math", grade: "6", author: "t-3", authorName: "Ms. Patel",
    status: "rejected", version: 1, required: false,
    standards: ["CCSS.MATH.6.RP.1"],
    submittedAt: "2026-03-15", approvedAt: null,
    versionHistory: [
      { version: 1, date: "2026-03-15", status: "rejected", note: "Needs more formative assessment checkpoints" },
    ],
    adoptedBy: [],
    description: "Unit covering ratio concepts, unit rates, and percent using real-world contexts.",
  },
  {
    id: "cur-6", type: "lesson", title: "Linear Expressions",
    subject: "Math", grade: "7", author: "t-3", authorName: "Ms. Patel",
    status: "approved", version: 1, required: false,
    standards: ["CCSS.MATH.7.EE.1"],
    submittedAt: "2026-04-01", approvedAt: "2026-04-08",
    versionHistory: [
      { version: 1, date: "2026-04-08", status: "approved", note: "Approved with minor edits" },
    ],
    adoptedBy: ["sch-1"],
    description: "Students model and simplify linear expressions using algebra tiles and properties of operations.",
  },
];

// Class-level adoptions: which teacher copied which curriculum into which class
const INITIAL_ADOPTIONS = [
  { id: "adp-1", curriculumId: "cur-1", teacherId: "t-1", schoolId: "sch-1", className: "Period 3 - Science 7",  adoptedAt: "2026-01-20", versionAtAdoption: 2 },
  { id: "adp-2", curriculumId: "cur-1", teacherId: "t-4", schoolId: "sch-2", className: "AP Physics Prep",       adoptedAt: "2026-01-22", versionAtAdoption: 3 },
  { id: "adp-3", curriculumId: "cur-3", teacherId: "t-2", schoolId: "sch-2", className: "Biology Honors",        adoptedAt: "2026-02-12", versionAtAdoption: 2 },
  { id: "adp-4", curriculumId: "cur-6", teacherId: "t-3", schoolId: "sch-1", className: "Math 7B",               adoptedAt: "2026-04-10", versionAtAdoption: 1 },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const STATUS_META = {
  draft:      { label: "Draft",      bg: "#f1efe8", color: "#5f5e5a", border: "#d3d1c7" },
  submitted:  { label: "Submitted",  bg: "#e6f1fb", color: "#185fa5", border: "#b5d4f4" },
  approved:   { label: "Approved",   bg: "#eaf3de", color: "#3b6d11", border: "#c0dd97" },
  rejected:   { label: "Rejected",   bg: "#fcebeb", color: "#a32d2d", border: "#f7c1c1" },
  deprecated: { label: "Deprecated", bg: "#faeeda", color: "#854f0b", border: "#fac775" },
  required:   { label: "Required",   bg: "#fbeaf0", color: "#993556", border: "#f4c0d1" },
};

// Allowed status transitions per role
const ALLOWED_TRANSITIONS = {
  teacher:          { draft: ["submitted"] },
  curriculum_lead:  { submitted: ["approved", "rejected"], approved: ["deprecated"] },
  admin:            { submitted: ["approved", "rejected"], approved: ["deprecated", "required"] },
};

function canTransition(role, fromStatus, toStatus) {
  return ALLOWED_TRANSITIONS[role]?.[fromStatus]?.includes(toStatus) ?? false;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

// ─── SHARED UI COMPONENTS ─────────────────────────────────────────────────────

function StatusBadge({ status, small }) {
  const m = STATUS_META[status] || STATUS_META.draft;
  return (
    <span style={{
      background: m.bg, color: m.color, border: `0.5px solid ${m.border}`,
      borderRadius: 6, padding: small ? "2px 7px" : "3px 10px",
      fontSize: small ? 11 : 12, fontWeight: 500, whiteSpace: "nowrap",
      display: "inline-block",
    }}>{m.label}</span>
  );
}

function Avatar({ name, size = 32 }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const colors     = ["#E6F1FB", "#EAF3DE", "#FAEEDA", "#FBEAF0", "#EEEDFE"];
  const textColors = ["#185fa5", "#3b6d11", "#854f0b", "#993556", "#534ab7"];
  const idx = name.charCodeAt(0) % 5;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: colors[idx], color: textColors[idx],
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 500, flexShrink: 0,
    }}>{initials}</div>
  );
}

function CoverageBar({ value, total }) {
  const pct   = total === 0 ? 0 : Math.round((value / total) * 100);
  const color = pct >= 80 ? "#639922" : pct >= 50 ? "#ba7517" : "#e24b4a";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: "var(--color-background-tertiary)", borderRadius: 3 }}>
        <div style={{ width: `${pct}%`, height: 6, background: color, borderRadius: 3, transition: "width 0.4s" }} />
      </div>
      <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 36 }}>{pct}%</span>
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────

function Modal({ children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", width: "100%", maxWidth: 480, padding: 24, position: "relative" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)" }}>
          <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}

function ApproveModal({ item, onClose, onDecide }) {
  const [note, setNote] = useState("");
  return (
    <Modal onClose={onClose}>
      <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>Review curriculum</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 16px" }}>{item.title}</p>
      <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>
        Reviewer note <span style={{ color: "#a32d2d" }}>(required for rejection)</span>
      </label>
      <textarea
        value={note} onChange={e => setNote(e.target.value)} rows={3}
        placeholder="Add feedback for the author..."
        style={{ width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box" }}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <button
          onClick={() => onDecide(item.id, "approved", note || "Approved")}
          style={{ flex: 1, padding: "9px", background: "#eaf3de", color: "#3b6d11", border: "0.5px solid #c0dd97", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
          Approve
        </button>
        <button
          onClick={() => { if (!note.trim()) { alert("Please add a note explaining the rejection."); return; } onDecide(item.id, "rejected", note); }}
          style={{ flex: 1, padding: "9px", background: "#fcebeb", color: "#a32d2d", border: "0.5px solid #f7c1c1", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
          Reject
        </button>
      </div>
    </Modal>
  );
}

function AdoptModal({ item, onClose, onAdopt }) {
  const [className, setClassName] = useState("");
  return (
    <Modal onClose={onClose}>
      <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>Adopt curriculum</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 16px" }}>Copy &ldquo;{item.title}&rdquo; into one of your classes.</p>
      <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Class name</label>
      <input
        value={className} onChange={e => setClassName(e.target.value)}
        placeholder="e.g. Period 2 — Math 7"
        style={{ width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box" }}
      />
      <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "8px 0 16px", lineHeight: 1.5 }}>
        This creates a copy of the district-approved version in your class. Future district updates won&apos;t automatically override your copy.
      </p>
      <button
        onClick={() => { if (className.trim()) onAdopt(item.id, className); }}
        style={{ width: "100%", padding: "9px", background: "#eaf3de", color: "#3b6d11", border: "0.5px solid #c0dd97", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
        Adopt into class
      </button>
    </Modal>
  );
}

function SubmitModal({ item, onClose, onSubmit }) {
  const [note, setNote] = useState("");
  return (
    <Modal onClose={onClose}>
      <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>Submit for district review</h2>
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 16px" }}>
        &ldquo;{item.title}&rdquo; will be reviewed by the curriculum lead before being added to the district library.
      </p>
      <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Submission note (optional)</label>
      <textarea
        value={note} onChange={e => setNote(e.target.value)} rows={3}
        placeholder="Describe any context or goals for this submission..."
        style={{ width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box" }}
      />
      <button
        onClick={() => onSubmit(item.id, note)}
        style={{ width: "100%", marginTop: 16, padding: "9px", background: "#e6f1fb", color: "#185fa5", border: "0.5px solid #b5d4f4", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
        Submit for review
      </button>
    </Modal>
  );
}

function NewCurriculumModal({ onClose, onSave }) {
  const [form, setForm] = useState({ title: "", type: "lesson", subject: "Science", grade: "6-8", description: "", standards: [] });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal onClose={onClose}>
      <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>New curriculum draft</h2>
      {[
        { label: "Title",       key: "title",       type: "text",     placeholder: "e.g. Introduction to Ecosystems" },
        { label: "Description", key: "description", type: "textarea", placeholder: "Brief description of the lesson or unit..." },
      ].map(f => (
        <div key={f.key} style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>{f.label}</label>
          {f.type === "textarea"
            ? <textarea value={form[f.key]} onChange={e => set(f.key, e.target.value)} rows={2} placeholder={f.placeholder} style={{ width: "100%", fontSize: 13, padding: "7px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box" }} />
            : <input value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} style={{ width: "100%", fontSize: 13, padding: "7px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", boxSizing: "border-box" }} />
          }
        </div>
      ))}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
        {[
          { label: "Type",       key: "type",    options: ["lesson", "unit"] },
          { label: "Subject",    key: "subject", options: ["Science", "Biology", "Math", "ELA"] },
          { label: "Grade band", key: "grade",   options: ["K-5", "6-8", "9-12"] },
        ].map(f => (
          <div key={f.key}>
            <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>{f.label}</label>
            <select value={form[f.key]} onChange={e => set(f.key, e.target.value)} style={{ width: "100%", fontSize: 13, padding: "7px 8px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}>
              {f.options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        ))}
      </div>
      <button
        onClick={() => { if (form.title.trim()) onSave(form); }}
        style={{ width: "100%", padding: "9px", background: "#eaf3de", color: "#3b6d11", border: "0.5px solid #c0dd97", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
        Create draft
      </button>
    </Modal>
  );
}

// ─── CURRICULUM CARD ──────────────────────────────────────────────────────────

function CurriculumCard({ item, role, adoptions, currentTeacher, selected, onClick, onAdopt, onSubmit }) {
  const myAdoption = adoptions.find(a => a.curriculumId === item.id && a.teacherId === currentTeacher);
  const outdated   = myAdoption && myAdoption.versionAtAdoption < item.version;

  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--color-background-primary)",
        border: selected ? "0.5px solid var(--color-border-info)" : "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)", padding: "14px 16px", cursor: "pointer",
        transition: "border-color 0.15s", display: "flex", alignItems: "flex-start", gap: 14,
      }}
    >
      {/* Type icon */}
      <div style={{ width: 36, height: 36, borderRadius: 8, background: item.type === "unit" ? "#eeedfe" : "#e6f1fb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <i className={`ti ${item.type === "unit" ? "ti-layout-list" : "ti-file-text"}`} style={{ fontSize: 18, color: item.type === "unit" ? "#534ab7" : "#185fa5" }} aria-hidden="true" />
      </div>

      {/* Main info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
          <span style={{ fontWeight: 500, fontSize: 14, color: "var(--color-text-primary)" }}>{item.title}</span>
          <StatusBadge status={item.status} small />
          {item.required && item.status === "approved" && <StatusBadge status="required" small />}
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{item.subject} · Grades {item.grade}</span>
          <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>v{item.version} · {item.authorName}</span>
          {item.status === "approved" && (
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>
              {item.adoptedBy.length} school{item.adoptedBy.length !== 1 ? "s" : ""} adopted
            </span>
          )}
          {outdated && (
            <span style={{ fontSize: 12, color: "#854f0b", display: "flex", alignItems: "center", gap: 3 }}>
              <i className="ti ti-alert-triangle" style={{ fontSize: 12 }} aria-hidden="true" /> Newer version available
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 6, flexShrink: 0 }} onClick={e => e.stopPropagation()}>
        {role === "teacher" && item.status === "approved" && !myAdoption && (
          <button onClick={onAdopt} style={{ padding: "5px 12px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
            <i className="ti ti-copy" style={{ fontSize: 13 }} aria-hidden="true" /> Adopt
          </button>
        )}
        {role === "teacher" && myAdoption && (
          <span style={{ fontSize: 12, color: "#3b6d11", display: "flex", alignItems: "center", gap: 4, padding: "5px 8px" }}>
            <i className="ti ti-circle-check" style={{ fontSize: 13 }} aria-hidden="true" /> In your class
          </span>
        )}
        {role === "teacher" && item.status === "draft" && item.author === currentTeacher && (
          <button onClick={onSubmit} style={{ padding: "5px 12px", borderRadius: 6, border: "0.5px solid #b5d4f4", background: "#e6f1fb", color: "#185fa5", fontSize: 12, cursor: "pointer" }}>
            Submit for review
          </button>
        )}
      </div>
    </div>
  );
}

// ─── DETAIL PANEL ─────────────────────────────────────────────────────────────

function DetailPanel({ item, role, standards, adoptions, onApprove, onDeprecate, onClose }) {
  const itemStandards = standards.filter(s => item.standards.includes(s.id));
  const itemAdoptions = adoptions.filter(a => a.curriculumId === item.id);

  return (
    <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "20px", position: "sticky", top: 24, maxHeight: "80vh", overflowY: "auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>{item.title}</h2>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <StatusBadge status={item.status} small />
            {item.required && item.status === "approved" && <StatusBadge status="required" small />}
          </div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, color: "var(--color-text-secondary)" }}>
          <i className="ti ti-x" style={{ fontSize: 18 }} aria-hidden="true" />
        </button>
      </div>

      {/* Description */}
      <p style={{ fontSize: 13, color: "var(--color-text-secondary)", lineHeight: 1.6, margin: "0 0 16px" }}>{item.description}</p>

      {/* Metadata grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
        {[
          { label: "Type",      value: item.type === "unit" ? "Unit" : "Lesson" },
          { label: "Subject",   value: item.subject },
          { label: "Grade band",value: item.grade },
          { label: "Version",   value: `v${item.version}` },
          { label: "Author",    value: item.authorName },
          { label: "Submitted", value: item.submittedAt || "—" },
        ].map(f => (
          <div key={f.label}>
            <p style={{ fontSize: 11, color: "var(--color-text-tertiary)", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "0.04em" }}>{f.label}</p>
            <p style={{ fontSize: 13, color: "var(--color-text-primary)", margin: 0 }}>{f.value}</p>
          </div>
        ))}
      </div>

      {/* Standards alignment */}
      {itemStandards.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 8px", fontWeight: 500 }}>Standards alignment</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {itemStandards.map(s => (
              <div key={s.id} style={{ background: "var(--color-background-secondary)", borderRadius: 6, padding: "8px 10px" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 2 }}>
                  <code style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "#185fa5", background: "#e6f1fb", padding: "1px 5px", borderRadius: 4 }}>{s.code}</code>
                  <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{s.grade}</span>
                </div>
                <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.5 }}>{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Version history — newest first, append-only */}
      {item.versionHistory.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 8px", fontWeight: 500 }}>Version history</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {[...item.versionHistory].reverse().map((v, i) => (
              <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 11, color: "var(--color-text-tertiary)", minWidth: 50, paddingTop: 2 }}>{v.date}</span>
                <StatusBadge status={v.status} small />
                <span style={{ fontSize: 12, color: "var(--color-text-secondary)", flex: 1 }}>{v.note}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Adoptions list */}
      {itemAdoptions.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 8px", fontWeight: 500 }}>
            Adopted by ({itemAdoptions.length})
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {itemAdoptions.map(a => {
              const teacher = TEACHERS.find(t => t.id === a.teacherId);
              const outdated = a.versionAtAdoption < item.version;
              return (
                <div key={a.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Avatar name={teacher?.name || "?"} size={22} />
                  <span style={{ fontSize: 12, color: "var(--color-text-primary)" }}>{teacher?.name}</span>
                  <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>· {a.className}</span>
                  {outdated && (
                    <span style={{ fontSize: 11, color: "#854f0b", marginLeft: "auto" }}>v{a.versionAtAdoption}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Admin / curriculum lead actions */}
      {(role === "curriculum_lead" || role === "admin") && (
        <div style={{ display: "flex", gap: 8, borderTop: "0.5px solid var(--color-border-tertiary)", paddingTop: 16 }}>
          {canTransition(role, item.status, "approved") && (
            <button onClick={onApprove} style={{ flex: 1, padding: "8px", background: "#eaf3de", color: "#3b6d11", border: "0.5px solid #c0dd97", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}>
              Review &amp; decide
            </button>
          )}
          {canTransition(role, item.status, "deprecated") && (
            <button onClick={onDeprecate} style={{ flex: 1, padding: "8px", background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>
              Deprecate
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── STANDARDS COVERAGE VIEW ──────────────────────────────────────────────────

function CoverageView({ coverageData, standards, curriculum }) {
  const { bySubject } = coverageData;
  const approvedCurr  = curriculum.filter(c => c.status === "approved");
  const coveredIds    = new Set(approvedCurr.flatMap(c => c.standards));

  return (
    <div>
      {/* Per-subject summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 24 }}>
        {Object.entries(bySubject).map(([subject, data]) => (
          <div key={subject} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>{subject}</span>
              <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{data.covered}/{data.total}</span>
            </div>
            <CoverageBar value={data.covered} total={data.total} />
          </div>
        ))}
      </div>

      {/* Per-standard detail */}
      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
          <h2 style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>All standards — coverage detail</h2>
        </div>
        {standards.map((s, i) => {
          const covered  = coveredIds.has(s.id);
          const mappedTo = curriculum.filter(c => c.standards.includes(s.id) && c.status === "approved");
          return (
            <div key={s.id} style={{ padding: "12px 16px", borderBottom: i < standards.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none", display: "flex", gap: 12, alignItems: "flex-start" }}>
              <i className={`ti ${covered ? "ti-circle-check" : "ti-circle-x"}`} style={{ fontSize: 18, color: covered ? "#639922" : "#e24b4a", flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 2 }}>
                  <code style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "#185fa5", background: "#e6f1fb", padding: "1px 5px", borderRadius: 4 }}>{s.code}</code>
                  <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{s.subject} · Grade {s.grade}</span>
                </div>
                <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 4px", lineHeight: 1.5 }}>{s.description}</p>
                {mappedTo.length > 0 && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {mappedTo.map(c => (
                      <span key={c.id} style={{ fontSize: 11, color: "#534ab7", background: "#eeedfe", padding: "2px 7px", borderRadius: 4 }}>{c.title}</span>
                    ))}
                  </div>
                )}
                {!covered && <span style={{ fontSize: 11, color: "#a32d2d" }}>Not covered by any approved curriculum</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── ADOPTION GAPS VIEW ───────────────────────────────────────────────────────

function AdoptionView({ gaps, curriculum, schools }) {
  const required = curriculum.filter(c => c.status === "approved" && c.required);

  return (
    <div>
      {gaps.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 0", color: "var(--color-text-secondary)" }}>
          <i className="ti ti-circle-check" style={{ fontSize: 32, color: "#639922", display: "block", marginBottom: 12 }} aria-hidden="true" />
          <p style={{ fontSize: 14, margin: 0 }}>All required curriculum is adopted across all schools.</p>
        </div>
      ) : (
        <div>
          {/* Warning banner */}
          <div style={{ background: "#faeeda", border: "0.5px solid #fac775", borderRadius: "var(--border-radius-md)", padding: "12px 16px", marginBottom: 20, display: "flex", gap: 10, alignItems: "center" }}>
            <i className="ti ti-alert-triangle" style={{ fontSize: 16, color: "#854f0b", flexShrink: 0 }} aria-hidden="true" />
            <span style={{ fontSize: 13, color: "#854f0b" }}>
              {gaps.length} required curriculum item{gaps.length !== 1 ? "s" : ""} not yet adopted across all schools.
            </span>
          </div>

          {/* Gap list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 }}>
            {gaps.map((g, i) => (
              <div key={i} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "14px 16px", display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: "#fcebeb", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <i className="ti ti-book-off" style={{ fontSize: 18, color: "#a32d2d" }} aria-hidden="true" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>{g.curriculum}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)" }}>{g.subject} · Not adopted at {g.school}</p>
                </div>
                <StatusBadge status="required" small />
              </div>
            ))}
          </div>

          {/* School × curriculum matrix */}
          <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
              <h2 style={{ margin: 0, fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)" }}>Required curriculum adoption by school</h2>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, tableLayout: "fixed" }}>
                <thead>
                  <tr style={{ background: "var(--color-background-secondary)" }}>
                    <th style={{ padding: "10px 16px", textAlign: "left", color: "var(--color-text-secondary)", fontWeight: 500, width: "40%" }}>Curriculum</th>
                    {schools.map(s => (
                      <th key={s.id} style={{ padding: "10px 12px", textAlign: "center", color: "var(--color-text-secondary)", fontWeight: 500 }}>{s.name.split(" ")[0]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {required.map((req, i) => (
                    <tr key={req.id} style={{ borderTop: i > 0 ? "0.5px solid var(--color-border-tertiary)" : "none" }}>
                      <td style={{ padding: "10px 16px", color: "var(--color-text-primary)" }}>{req.title}</td>
                      {schools.map(s => {
                        const adopted = req.adoptedBy.includes(s.id);
                        return (
                          <td key={s.id} style={{ padding: "10px 12px", textAlign: "center" }}>
                            <i
                              className={`ti ${adopted ? "ti-circle-check" : "ti-circle-x"}`}
                              style={{ fontSize: 16, color: adopted ? "#639922" : "#e24b4a" }}
                              aria-hidden="true"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function AlmaaCurriculumGovernance() {
  const [curriculum,      setCurriculum]      = useState(INITIAL_CURRICULUM);
  const [adoptions,       setAdoptions]       = useState(INITIAL_ADOPTIONS);
  const [activeTab,       setActiveTab]       = useState("library");
  const [selectedItem,    setSelectedItem]    = useState(null);
  const [role,            setRole]            = useState("curriculum_lead");
  const [filterStatus,    setFilterStatus]    = useState("all");
  const [filterSubject,   setFilterSubject]   = useState("all");
  const [filterType,      setFilterType]      = useState("all");
  const [toast,           setToast]           = useState(null);
  const [showApproveModal,setShowApproveModal]= useState(null);
  const [showAdoptModal,  setShowAdoptModal]  = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(null);
  const [showNewModal,    setShowNewModal]    = useState(false);

  // In production: resolved from session token (Almaa EDU auth)
  const [currentTeacher] = useState("t-3");

  // ── Toast helper ──
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Approval / rejection ──
  // BUG FIX: version increments on approval (was c.version : c.version before)
  const handleApprove = (id, decision, note) => {
    setCurriculum(prev => prev.map(c => {
      if (c.id !== id) return c;
      const newVersion = decision === "approved" ? c.version + 1 : c.version;
      const newHistory = [
        ...c.versionHistory,
        { version: newVersion, date: today(), status: decision, note },
      ];
      return {
        ...c,
        status:    decision,
        version:   newVersion,
        approvedAt: decision === "approved" ? today() : null,
        versionHistory: newHistory,
      };
    }));
    setShowApproveModal(null);
    setSelectedItem(null);
    showToast(decision === "approved"
      ? "Curriculum approved and published to library."
      : "Curriculum rejected with feedback sent to author.");
  };

  // ── Teacher adoption ──
  const handleAdopt = (curriculumId, className) => {
    const teacher     = TEACHERS.find(t => t.id === currentTeacher);
    const item        = curriculum.find(c => c.id === curriculumId);
    const newAdoption = {
      id: `adp-${Date.now()}`,
      curriculumId,
      teacherId:  currentTeacher,
      schoolId:   teacher.school,
      className,
      adoptedAt:  today(),
      versionAtAdoption: item.version,
    };
    setAdoptions(prev => [...prev, newAdoption]);
    setCurriculum(prev => prev.map(c =>
      c.id === curriculumId
        ? { ...c, adoptedBy: [...new Set([...c.adoptedBy, teacher.school])] }
        : c
    ));
    setShowAdoptModal(null);
    showToast(`Curriculum copied to "${className}" successfully.`);
  };

  // ── Submit for review ──
  const handleSubmit = (id, note) => {
    setCurriculum(prev => prev.map(c => {
      if (c.id !== id) return c;
      return {
        ...c,
        status:      "submitted",
        submittedAt: today(),
        versionHistory: [
          ...c.versionHistory,
          { version: c.version, date: today(), status: "submitted", note: note || "Submitted for review" },
        ],
      };
    }));
    setShowSubmitModal(null);
    showToast("Lesson submitted for district approval.");
  };

  // ── Deprecate ──
  const handleDeprecate = (id) => {
    setCurriculum(prev => prev.map(c => {
      if (c.id !== id) return c;
      return {
        ...c,
        status: "deprecated",
        versionHistory: [
          ...c.versionHistory,
          { version: c.version, date: today(), status: "deprecated", note: "Marked deprecated by curriculum lead" },
        ],
      };
    }));
    setSelectedItem(null);
    showToast("Curriculum deprecated. Teachers will see a newer-version indicator.");
  };

  // ── Create new draft ──
  const handleNew = (form) => {
    const teacher = TEACHERS.find(t => t.id === currentTeacher);
    const newItem = {
      id: `cur-${Date.now()}`,
      ...form,
      version:        1,
      author:         currentTeacher,
      authorName:     teacher?.name,
      status:         "draft",
      submittedAt:    null,
      approvedAt:     null,
      versionHistory: [],
      adoptedBy:      [],
      standards:      form.standards || [],
    };
    setCurriculum(prev => [...prev, newItem]);
    setShowNewModal(false);
    showToast("New curriculum item created as draft.");
  };

  // ── Filtered library ──
  const filtered = useMemo(() => curriculum.filter(c => {
    if (role === "teacher" && c.status !== "approved") return false;
    if (filterStatus  !== "all" && c.status  !== filterStatus)  return false;
    if (filterSubject !== "all" && c.subject !== filterSubject)  return false;
    if (filterType    !== "all" && c.type    !== filterType)     return false;
    return true;
  }), [curriculum, filterStatus, filterSubject, filterType, role]);

  // ── Coverage calculation ──
  const coverageData = useMemo(() => {
    const approvedCurr = curriculum.filter(c => c.status === "approved");
    const coveredStdIds = new Set(approvedCurr.flatMap(c => c.standards));
    const bySubject = {};
    STANDARDS.forEach(s => {
      if (!bySubject[s.subject]) bySubject[s.subject] = { total: 0, covered: 0 };
      bySubject[s.subject].total++;
      if (coveredStdIds.has(s.id)) bySubject[s.subject].covered++;
    });
    return { bySubject, totalStds: STANDARDS.length, coveredStds: coveredStdIds.size };
  }, [curriculum]);

  // ── Adoption gap calculation ──
  const adoptionGaps = useMemo(() => {
    const required = curriculum.filter(c => c.status === "approved" && c.required);
    const gaps = [];
    SCHOOLS.forEach(school => {
      required.forEach(req => {
        if (!req.adoptedBy.includes(school.id)) {
          gaps.push({ school: school.name, curriculum: req.title, subject: req.subject });
        }
      });
    });
    return gaps;
  }, [curriculum]);

  // ── Tabs — hide coverage/gaps from teachers ──
  const tabs = [
    { id: "library",  label: "Curriculum Library", icon: "ti-books" },
    ...(role !== "teacher" ? [
      { id: "coverage", label: "Standards Coverage", icon: "ti-chart-bar" },
      { id: "adoption", label: "Adoption Gaps",      icon: "ti-alert-triangle" },
    ] : []),
  ];

  return (
    <div style={{ fontFamily: "var(--font-sans)", minHeight: "100vh", background: "var(--color-background-tertiary)" }}>

      {/* ── Header ── */}
      <div style={{ background: "var(--color-background-primary)", borderBottom: "0.5px solid var(--color-border-tertiary)", padding: "0 24px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", gap: 16, height: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#eaf3de", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <i className="ti ti-school" style={{ fontSize: 16, color: "#3b6d11" }} aria-hidden="true" />
            </div>
            <span style={{ fontWeight: 500, fontSize: 15, color: "var(--color-text-primary)" }}>Almaa EDU</span>
            <span style={{ color: "var(--color-border-secondary)", margin: "0 4px" }}>/</span>
            <span style={{ fontSize: 14, color: "var(--color-text-secondary)" }}>Curriculum Governance</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>View as:</span>
            <select
              value={role}
              onChange={e => { setRole(e.target.value); setActiveTab("library"); setSelectedItem(null); }}
              style={{ fontSize: 13, padding: "4px 8px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}
            >
              <option value="curriculum_lead">Curriculum Lead</option>
              <option value="admin">District Admin</option>
              <option value="teacher">Teacher</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px" }}>

        {/* ── Stat cards ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Approved items",    value: curriculum.filter(c => c.status === "approved").length, icon: "ti-circle-check" },
            { label: "Pending review",    value: curriculum.filter(c => c.status === "submitted").length, icon: "ti-clock" },
            { label: "Standards covered", value: `${coverageData.coveredStds}/${coverageData.totalStds}`, icon: "ti-list-check" },
            { label: "Adoption gaps",     value: adoptionGaps.length, icon: "ti-alert-triangle" },
          ].map(s => (
            <div key={s.label} style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "14px 16px" }}>
              <p style={{ fontSize: 12, color: "var(--color-text-secondary)", margin: "0 0 6px" }}>{s.label}</p>
              <p style={{ fontSize: 22, fontWeight: 500, margin: 0, color: "var(--color-text-primary)" }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div style={{ display: "flex", gap: 2, marginBottom: 20 }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => { setActiveTab(t.id); setSelectedItem(null); }}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "8px 16px",
                borderRadius: "var(--border-radius-md)", border: "none", cursor: "pointer", fontSize: 13,
                background: activeTab === t.id ? "var(--color-background-primary)" : "transparent",
                color:      activeTab === t.id ? "var(--color-text-primary)"       : "var(--color-text-secondary)",
                fontWeight: activeTab === t.id ? 500 : 400,
                boxShadow:  activeTab === t.id ? "0 0 0 0.5px var(--color-border-tertiary)" : "none",
              }}
            >
              <i className={`ti ${t.icon}`} style={{ fontSize: 15 }} aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Library Tab ── */}
        {activeTab === "library" && (
          <div style={{ display: "grid", gridTemplateColumns: selectedItem ? "1fr 380px" : "1fr", gap: 16 }}>
            <div>
              {/* Filters row */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
                {role !== "teacher" && (
                  <select
                    value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    style={{ fontSize: 13, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}
                  >
                    <option value="all">All statuses</option>
                    {Object.entries(STATUS_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                )}
                <select
                  value={filterSubject} onChange={e => setFilterSubject(e.target.value)}
                  style={{ fontSize: 13, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}
                >
                  <option value="all">All subjects</option>
                  {["Science", "Biology", "Math", "ELA"].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select
                  value={filterType} onChange={e => setFilterType(e.target.value)}
                  style={{ fontSize: 13, padding: "6px 10px", borderRadius: 6, border: "0.5px solid var(--color-border-tertiary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)" }}
                >
                  <option value="all">All types</option>
                  <option value="unit">Units</option>
                  <option value="lesson">Lessons</option>
                </select>
                <div style={{ flex: 1 }} />
                {role === "teacher" && (
                  <button
                    onClick={() => setShowNewModal(true)}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", background: "#eaf3de", color: "#3b6d11", border: "0.5px solid #c0dd97", borderRadius: 6, cursor: "pointer", fontSize: 13, fontWeight: 500 }}
                  >
                    <i className="ti ti-plus" style={{ fontSize: 14 }} aria-hidden="true" /> New draft
                  </button>
                )}
              </div>

              {/* Curriculum list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {filtered.length === 0 && (
                  <div style={{ padding: "40px 0", textAlign: "center", color: "var(--color-text-secondary)", fontSize: 14 }}>
                    No curriculum items match the current filters.
                  </div>
                )}
                {filtered.map(item => (
                  <CurriculumCard
                    key={item.id}
                    item={item}
                    role={role}
                    adoptions={adoptions}
                    currentTeacher={currentTeacher}
                    selected={selectedItem?.id === item.id}
                    onClick={() => setSelectedItem(selectedItem?.id === item.id ? null : item)}
                    onAdopt={() => setShowAdoptModal(item)}
                    onSubmit={() => setShowSubmitModal(item)}
                  />
                ))}
              </div>
            </div>

            {/* Detail panel */}
            {selectedItem && (
              <DetailPanel
                item={curriculum.find(c => c.id === selectedItem.id) || selectedItem}
                role={role}
                standards={STANDARDS}
                adoptions={adoptions}
                onApprove={() => setShowApproveModal(selectedItem)}
                onDeprecate={() => handleDeprecate(selectedItem.id)}
                onClose={() => setSelectedItem(null)}
              />
            )}
          </div>
        )}

        {/* ── Coverage Tab ── */}
        {activeTab === "coverage" && (
          <CoverageView
            coverageData={coverageData}
            standards={STANDARDS}
            curriculum={curriculum}
          />
        )}

        {/* ── Adoption Gaps Tab ── */}
        {activeTab === "adoption" && (
          <AdoptionView
            gaps={adoptionGaps}
            curriculum={curriculum}
            schools={SCHOOLS}
            adoptions={adoptions}
          />
        )}
      </div>

      {/* ── Modals ── */}
      {showApproveModal && (
        <ApproveModal
          item={showApproveModal}
          onClose={() => setShowApproveModal(null)}
          onDecide={handleApprove}
        />
      )}
      {showAdoptModal && (
        <AdoptModal
          item={showAdoptModal}
          onClose={() => setShowAdoptModal(null)}
          onAdopt={handleAdopt}
        />
      )}
      {showSubmitModal && (
        <SubmitModal
          item={showSubmitModal}
          onClose={() => setShowSubmitModal(null)}
          onSubmit={handleSubmit}
        />
      )}
      {showNewModal && (
        <NewCurriculumModal
          onClose={() => setShowNewModal(false)}
          onSave={handleNew}
        />
      )}

      {/* ── Toast notification ── */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
          background: toast.type === "success" ? "#1a1a18" : "#a32d2d",
          color: "#fff", padding: "10px 16px", borderRadius: 8,
          fontSize: 13, display: "flex", alignItems: "center", gap: 8,
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)", zIndex: 2000,
          animation: "fadeIn 0.2s ease",
        }}>
          <i className={`ti ${toast.type === "success" ? "ti-circle-check" : "ti-alert-circle"}`} style={{ fontSize: 15 }} aria-hidden="true" />
          {toast.msg}
        </div>
      )}
    </div>
  );
}
