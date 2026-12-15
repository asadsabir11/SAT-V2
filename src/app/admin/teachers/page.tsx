"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { PROGRAM_CATALOG, type AccessGrant, type TeacherProgram } from "@/lib/programCatalog";

interface Teacher { id: string; name: string; email: string; created_at: string; access: AccessGrant[]; }

function grantsSummary(access: AccessGrant[]): string {
  if (access.length === 0) return "No access granted yet";
  return PROGRAM_CATALOG
    .map((p) => {
      const forProgram = access.filter((g) => g.program === p.program);
      if (forProgram.length === 0) return null;
      if (forProgram.some((g) => g.subject === null)) return p.label;
      const subjectLabels = forProgram
        .map((g) => p.subjects.find((s) => s.slug === g.subject)?.label ?? g.subject)
        .join(", ");
      return `${p.label} (${subjectLabels})`;
    })
    .filter(Boolean)
    .join(" · ");
}

/** Checkbox grid: "All subjects" per program (or a single program toggle where there are none), plus per-subject checkboxes. */
function AccessPicker({ grants, onChange }: { grants: AccessGrant[]; onChange: (g: AccessGrant[]) => void }) {
  function hasWhole(program: TeacherProgram) {
    return grants.some((g) => g.program === program && g.subject === null);
  }
  function hasSubject(program: TeacherProgram, subject: string) {
    return hasWhole(program) || grants.some((g) => g.program === program && g.subject === subject);
  }
  function toggleWhole(program: TeacherProgram) {
    if (hasWhole(program)) {
      onChange(grants.filter((g) => g.program !== program));
    } else {
      onChange([...grants.filter((g) => g.program !== program), { program, subject: null }]);
    }
  }
  function toggleSubject(program: TeacherProgram, subject: string) {
    if (hasWhole(program)) {
      // Switching from "all subjects" to one subject unchecked — expand into the rest.
      const entry = PROGRAM_CATALOG.find((p) => p.program === program)!;
      const rest = entry.subjects.filter((s) => s.slug !== subject).map((s) => ({ program, subject: s.slug }));
      onChange([...grants.filter((g) => g.program !== program), ...rest]);
      return;
    }
    const already = grants.some((g) => g.program === program && g.subject === subject);
    if (already) {
      onChange(grants.filter((g) => !(g.program === program && g.subject === subject)));
    } else {
      onChange([...grants, { program, subject }]);
    }
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {PROGRAM_CATALOG.map((p) => (
        <div key={p.program} style={{ border: "1px solid #e8eef6", borderRadius: 10, padding: "10px 14px" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, color: "#071b33", fontSize: ".9rem", cursor: "pointer" }}>
            <input type="checkbox" checked={hasWhole(p.program)} onChange={() => toggleWhole(p.program)} />
            {p.label}{p.subjects.length > 0 ? " — all subjects" : ""}
          </label>
          {p.subjects.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", marginTop: 8, marginLeft: 24 }}>
              {p.subjects.map((s) => (
                <label key={s.slug} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: ".82rem", color: "#334155", cursor: "pointer" }}>
                  <input type="checkbox" checked={hasSubject(p.program, s.slug)} onChange={() => toggleSubject(p.program, s.slug)} />
                  {s.label}
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");

  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [newGrants, setNewGrants] = useState<AccessGrant[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editGrants, setEditGrants] = useState<AccessGrant[]>([]);
  const [savingAccess, setSavingAccess] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    const d = await fetch("/api/admin/teachers").then(r => r.json());
    setTeachers(d.teachers ?? []);
    setLoading(false);
  }

  async function createTeacher() {
    if (!name || !email) { setError("All fields required."); return; }
    if (newGrants.length === 0) { setError("Grant access to at least one program/subject."); return; }
    setSaving(true); setError(""); setSuccess("");
    const r = await fetch("/api/admin/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, grants: newGrants }),
    });
    const d = await r.json();
    if (!r.ok) { setError(d.error ?? "Failed"); setSaving(false); return; }
    setSuccess("Teacher account created — they've been emailed a link to set their password.");
    setName(""); setEmail(""); setNewGrants([]);
    await load();
    setSaving(false);
  }

  async function removeTeacher(id: string, teacherName: string) {
    if (!confirm(`Delete teacher account for "${teacherName}"? This cannot be undone.`)) return;
    await fetch("/api/admin/teachers", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setTeachers(t => t.filter(x => x.id !== id));
  }

  function startEditing(t: Teacher) {
    setEditingId(t.id);
    setEditGrants(t.access);
  }

  async function saveAccess(id: string) {
    setSavingAccess(true);
    const r = await fetch(`/api/admin/teachers/${id}/access`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grants: editGrants }),
    });
    const d = await r.json();
    if (r.ok) {
      setTeachers(ts => ts.map(t => t.id === id ? { ...t, access: d.access } : t));
      setEditingId(null);
    }
    setSavingAccess(false);
  }

  return (
    <section className="section"><div className="container">
      <Link href="/admin" style={{ color: "#6b7c93", fontSize: ".82rem", textDecoration: "none" }}>← Admin</Link>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 900, color: "#071b33", margin: "8px 0 4px" }}>Teacher Accounts</h1>
      <p style={{ color: "#6b7c93", fontSize: ".88rem", margin: "0 0 28px" }}>
        Create teacher logins and choose exactly which programs and subjects each one can manage. Teachers can never see
        access requests, payment verification, parent accounts, other teacher accounts, scholarships, or the diagnostic quiz —
        and only see the programs/subjects you grant them below.
      </p>

      {/* Create form */}
      <div className="card" style={{ marginBottom: 28, border: "2px solid #e8eef6" }}>
        <h3 style={{ margin: "0 0 18px", color: "#071b33", fontSize: "1rem" }}>Add a new teacher</h3>
        <div className="form-grid" style={{ marginBottom: 14 }}>
          <div className="field">
            <label>Full name *</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Sara Ahmed" />
          </div>
          <div className="field">
            <label>Email *</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="teacher@gmail.com" />
          </div>
        </div>
        <p style={{ color: "#a0aec0", fontSize: ".8rem", margin: "-6px 0 14px" }}>
          They&apos;ll be emailed a link to set their own password — no need to share one manually.
        </p>

        <div style={{ margin: "0 0 14px" }}>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Program &amp; subject access *</div>
          <AccessPicker grants={newGrants} onChange={setNewGrants} />
        </div>

        {error   && <p style={{ color: "#dc2626", fontWeight: 600, fontSize: ".85rem", marginBottom: 10 }}>⚠ {error}</p>}
        {success && <p style={{ color: "#15803d", fontWeight: 600, fontSize: ".85rem", marginBottom: 10 }}>✓ {success}</p>}
        <button className="btn btn-primary" onClick={createTeacher} disabled={saving} style={{ padding: "10px 24px" }}>
          {saving ? "Creating…" : "Create teacher account →"}
        </button>
      </div>

      {/* Existing teachers */}
      {loading ? <p>Loading…</p> : teachers.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: 40, color: "#6b7c93" }}>
          <div style={{ fontSize: "2rem", marginBottom: 10 }}>👨‍🏫</div>
          <p style={{ fontWeight: 700 }}>No teacher accounts yet</p>
          <p style={{ fontSize: ".88rem" }}>Create one above to get started.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {teachers.map(t => (
            <div key={t.id} className="card" style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 800, color: "#071b33" }}>{t.name}</div>
                  <div style={{ fontSize: ".82rem", color: "#6b7c93" }}>{t.email}</div>
                  <div style={{ fontSize: ".75rem", color: "#a0aec0", marginTop: 2 }}>Created {new Date(t.created_at).toLocaleDateString()}</div>
                  <div style={{ fontSize: ".8rem", color: "#4338ca", marginTop: 6, fontWeight: 600 }}>{grantsSummary(t.access)}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => editingId === t.id ? setEditingId(null) : startEditing(t)} style={{ padding: "7px 14px", borderRadius: 8, background: "#eef2ff", border: "none", color: "#4338ca", fontWeight: 700, fontSize: ".78rem", cursor: "pointer" }}>
                    {editingId === t.id ? "Cancel" : "Edit access"}
                  </button>
                  <button onClick={() => removeTeacher(t.id, t.name)} style={{ padding: "7px 14px", borderRadius: 8, background: "#fee2e2", border: "none", color: "#991b1b", fontWeight: 700, fontSize: ".78rem", cursor: "pointer" }}>
                    Delete
                  </button>
                </div>
              </div>
              {editingId === t.id && (
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #e8eef6" }}>
                  <AccessPicker grants={editGrants} onChange={setEditGrants} />
                  <button className="btn btn-primary" onClick={() => saveAccess(t.id)} disabled={savingAccess} style={{ padding: "8px 20px", marginTop: 14 }}>
                    {savingAccess ? "Saving…" : "Save access →"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div></section>
  );
}
