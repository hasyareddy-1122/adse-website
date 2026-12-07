import OptimizedImage from "../components/OptimizedImage.jsx";
/* Role-adaptive admin dashboard.
-  ADMIN (HOD) → manage admin invites, users, directory,
-                newsletter, service-learning & department activities
-  SUPER_ADMIN → everything above + full event management + site content editor */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  apiRequest,
  getStoredUser,
  isLoggedIn,
  logout,
  ROLE_LABELS,
  fmtDate,
  getApiUrl,
} from "../lib/api.js";
import Navbar from "../components/Navbar.jsx";
import "./Dashboard.css";

const ALLOWED_ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

const SECTION_BOX_STYLE = {
  marginTop: 28,
  padding: 22,
  border: "1px solid rgba(255, 255, 255, 0.14)",
  borderRadius: 10,
};

const EMPTY_FACULTY_PROFILE = {
  name: "",
  designation: "",
  qualification: "",
  image: "",
  publicEmail: "",
  researchGate: "",
  googleScholar: "",
  orcid: "",
  website: "",
  cabinLocation: "",
};

const EMPTY_EVENT_FORM = {
  title: "",
  description: "",
  details: "",
  coordinator: "",
  imageUrl: "",
  eventDate: "",
  startTime: "",
  endTime: "",
  venue: "",
  status: "PUBLISHED",
  isFeatured: false,
};

const ACTIVITY_CATEGORIES = [
  { slug: "caads", label: "CAADS" },
  { slug: "industrial-visit", label: "Industrial Visits" },
  { slug: "workshops-seminars", label: "Workshops & Seminars" },
  { slug: "hackathons", label: "Hackathons & Coding Competitions" },
  { slug: "clubs", label: "Student Technical Clubs & Chapters" },
];

const SCHOLARLY_KEY_META = {
  "department.toppers": {
    label: "Department Topper",
    titlePlaceholder: "e.g. Gudisa Vathsalya Reddy (Reg. No: 2262219)",
    subtitlePlaceholder: "e.g. 8BTCSDS · 90.71% · CGPA 9.01",
    yearPlaceholder: "e.g. AY 2025–2026",
  },
  "department.placements": {
    label: "Placement / Internship Outcome",
    titlePlaceholder: "e.g. Siemens Healthineers – Graduate Engineer",
    subtitlePlaceholder: "e.g. 12 Students Selected / 5BTCS DS",
    yearPlaceholder: "e.g. 2026",
  },
  "department.research": {
    label: "Research Facility / Lab Record",
    titlePlaceholder: "e.g. Samsung Innovation Campus (SIC) Lab",
    subtitlePlaceholder: "e.g. AI, Data Science, IoT & Coding Lab",
    yearPlaceholder: "e.g. 2025–2026",
  },
  "department.patents": {
    label: "Publication / Grant / Patent Record",
    titlePlaceholder: "e.g. KSCST 49th Series State Project Selection",
    subtitlePlaceholder: "e.g. Dr. Manjunatha Swamy C & Team",
    yearPlaceholder: "e.g. AY 2025–2026",
  },
  "department.industry": {
    label: "Industry Collaboration Record",
    titlePlaceholder: "e.g. MoU with HCLTech & Tech Mahindra",
    subtitlePlaceholder: "e.g. Joint Research & Live Industry Projects",
    yearPlaceholder: "e.g. 2025–2026",
  },
  "department.pedagogy": {
    label: "Best Practice / Teaching Method",
    titlePlaceholder: "e.g. RAG-Driven 'Un-Googlable' Assessments",
    subtitlePlaceholder: "e.g. Outcome-Based Education & 4C Framework",
    yearPlaceholder: "e.g. AY 2025–2026",
  },
  "department.testimonials": {
    label: "Alumni Testimonial",
    titlePlaceholder: "e.g. Anmol Singh",
    subtitlePlaceholder: "e.g. B.Tech AIML · Batch 2022–2026",
    yearPlaceholder: "e.g. AI Analyst, KPMG",
  },
};

const EMPTY_SCHOLARLY_ITEM = {
  id: null,
  title: "",
  subtitle: "",
  year: "",
  description: "",
};

const EMPTY_CATEGORY_ACTIVITY_ITEM = {
  id: null,
  categorySlug: "caads",
  title: "",
  date: "",
  venue: "",
  description: "",
};

const EMPTY_SERVICE_PROJECT = {
  id: null,
  title: "",
  subtitle: "",
  description: "",
  image: "",
};

const EMPTY_NEWSLETTER_ITEM = {
  id: null,
  sectionSlug: "department-newsletter",
  category: "General",
  img: "",
  alt: "",
  date: "",
  title: "",
  subtitle: "",
  desc: "",
  readMore: "",
  downloadPdf: "",
};

const EMPTY_NEWSLETTER_ENTRY = {
  id: null,
  sectionSlug: "department-newsletter",
  title: "",
  date: "",
  pointsText: "",
  link: "",
};

function toDateInputValue(rawDate) {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function resolvePreviewUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return getApiUrl(url.startsWith("/") ? url : `/${url}`);
}

function parseJsonArraySafe(raw) {
  try {
    const parsed = JSON.parse(raw || "[]");
    return {
      items: Array.isArray(parsed) ? parsed : [],
      invalidJson: false,
    };
  } catch {
    return { items: [], invalidJson: true };
  }
}

function parseJsonObjectSafe(raw) {
  try {
    const parsed = JSON.parse(raw || "{}");
    const isPlainObj =
      parsed && typeof parsed === "object" && !Array.isArray(parsed);
    return {
      data: isPlainObj ? parsed : {},
      invalidJson: false,
    };
  } catch {
    return { data: {}, invalidJson: true };
  }
}

function cardToSlug(card, index = 0) {
  if (card?.slug) return card.slug;
  if (card?.title) {
    return card.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  return String(card?.id ?? index);
}

/* ─── 1. ADMIN: Create Admin Accounts (Invitations) ───────────────────────── */

function InvitationsPanel({ user, onErr, flashFn }) {
  const [invites, setInvites] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState({ name: "", email: "", role: "ADMIN" });
  const [resultUrl, setResultUrl] = useState("");
  const [formError, setFormError] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);

  const refreshInvites = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const d = await onErr(apiRequest("/api/users/invites"));
      setInvites(d.invitations ?? []);
    } catch (err) {
      setLoadError(err?.message || "Failed to load invitations.");
    } finally {
      setLoading(false);
    }
  }, [onErr]);

  useEffect(() => {
    refreshInvites();
  }, [refreshInvites]);

  async function handleInvite(e) {
    e.preventDefault();
    if (sendingInvite) return;

    setFormError("");
    setResultUrl("");
    setSendingInvite(true);

    try {
      const data = await onErr(
        apiRequest("/api/users/invite", {
          method: "POST",
          body: form,
        }),
      );

      setResultUrl(new URL(data.inviteUrl, window.location.href).href);
      flashFn(`Invitation created for ${data.invitation.email}.`);
      setForm({ name: "", email: "", role: "ADMIN" });
      await refreshInvites();
    } catch (err) {
      setFormError(err?.message || "Failed to create invitation.");
    } finally {
      setSendingInvite(false);
    }
  }

  async function revoke(id) {
    if (!confirm("Revoke this invitation?")) return;
    try {
      await onErr(apiRequest(`/api/users/invites/${id}`, { method: "DELETE" }));
      flashFn("Invitation revoked.");
      await refreshInvites();
    } catch {
      /* handled */
    }
  }

  return (
    <section className="panel" style={SECTION_BOX_STYLE}>
      <h2>Create Admin Accounts (Invitations)</h2>
      {formError && <div className="alert error">{formError}</div>}
      {resultUrl && (
        <div className="alert ok">
          Share this invitation link:
          <br />
          <input
            type="text"
            readOnly
            value={resultUrl}
            onFocus={(e) => e.target.select()}
            style={{ marginTop: 6 }}
          />
        </div>
      )}
      <form onSubmit={handleInvite} className="inline cols-4">
        <div className="field">
          <label htmlFor="invite-name">Name</label>
          <input
            id="invite-name"
            type="text"
            required
            placeholder="Dr. Jane Doe"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="invite-email">Email</label>
          <input
            id="invite-email"
            type="email"
            required
            placeholder="admin@christuniversity.in"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="invite-role">Role</label>
          <select
            id="invite-role"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="ADMIN">Admin</option>
            {user.role === "SUPER_ADMIN" && (
              <option value="SUPER_ADMIN">Super Admin</option>
            )}
          </select>
        </div>

        <button type="submit" className="btn" disabled={sendingInvite}>
          {sendingInvite ? "Sending…" : "Send invite"}
        </button>
      </form>

      <h3 style={{ marginTop: 22, fontSize: "0.95rem" }}>
        Pending invitations
      </h3>
      {loading ? (
        <p className="empty">Loading invitations…</p>
      ) : loadError ? (
        <div>
          <div className="alert error">{loadError}</div>
          <button type="button" className="btn btn-sm" onClick={refreshInvites}>
            Retry
          </button>
        </div>
      ) : !invites || !invites.length ? (
        <p className="empty">No pending invitations.</p>
      ) : (
        <table className="data">
          <thead>
            <tr>
              <th>Email</th>
              <th>Role</th>
              <th>Expires</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {invites.map((i) => (
              <tr key={i.id}>
                <td>
                  {i.email}
                  <br />
                  <span className="muted">{i.name}</span>
                </td>
                <td>{ROLE_LABELS[i.role] || i.role}</td>
                <td className="muted">{fmtDate(i.expiresAt)}</td>
                <td className="actions">
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => revoke(i.id)}>
                    Revoke
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/* ─── 2. ADMIN: Display Administrator Accounts ────────────────────────────── */

function UsersPanel({ user, onErr, flashFn }) {
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const refreshUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const d = await onErr(apiRequest("/api/users"));
      const adminUsers = (d.users ?? []).filter((u) =>
        ALLOWED_ADMIN_ROLES.has(u.role),
      );
      setUsers(adminUsers);
    } catch (err) {
      setLoadError(err?.message || "Failed to load user accounts.");
    } finally {
      setLoading(false);
    }
  }, [onErr]);

  useEffect(() => {
    refreshUsers();
  }, [refreshUsers]);

  async function toggle(u) {
    try {
      const r = await onErr(
        apiRequest(`/api/users/${u.id}`, {
          method: "PATCH",
          body: { isActive: !u.isActive },
        }),
      );
      flashFn(r.note || "User updated.");
      await refreshUsers();
    } catch {
      /* handled */
    }
  }

  async function remove(u) {
    if (
      !confirm(
        "Remove this administrator account? If they have dependent records it will be deactivated instead of deleted.",
      )
    )
      return;
    try {
      const r = await onErr(
        apiRequest(`/api/users/${u.id}`, { method: "DELETE" }),
      );
      flashFn(r.message);
      await refreshUsers();
    } catch {
      /* handled */
    }
  }

  if (loading)
    return (
      <section className="panel" style={SECTION_BOX_STYLE}>
        <h2>Administrator Accounts</h2>
        <p className="empty">Loading…</p>
      </section>
    );

  if (loadError)
    return (
      <section className="panel" style={SECTION_BOX_STYLE}>
        <h2>Administrator Accounts</h2>
        <div className="alert error">{loadError}</div>
        <button type="button" className="btn" onClick={refreshUsers}>
          Retry
        </button>
      </section>
    );

  return (
    <section className="panel" style={SECTION_BOX_STYLE}>
      <h2>Administrator Accounts</h2>
      <table className="data">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>State</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} style={!u.isActive ? { opacity: 0.55 } : undefined}>
              <td>
                {u.name}
                {u.id === user.id && " (you)"}
              </td>
              <td className="muted">{u.email}</td>
              <td>{ROLE_LABELS[u.role] || u.role}</td>
              <td>
                {u.isActive ? (
                  <span className="pill pill-APPROVED">Active</span>
                ) : (
                  <span className="pill pill-REJECTED">Deactivated</span>
                )}
              </td>
              <td className="actions">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => toggle(u)}>
                  {u.isActive ? "Deactivate" : "Activate"}
                </button>
                {u.id !== user.id && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => remove(u)}>
                    Remove
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/* ─── 3. ADMIN: Faculty Directory Add Fields + Directory Table ────────────── */

function DirectoryPanel({ onErr, flashFn }) {
  const [faculties, setFaculties] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(EMPTY_FACULTY_PROFILE);
  const [editingFaculty, setEditingFaculty] = useState(null);

  const refreshDirectory = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const d = await onErr(apiRequest("/api/faculties"));
      setFaculties(d.faculties);
    } catch (err) {
      setLoadError(err?.message || "Failed to load directory.");
    } finally {
      setLoading(false);
    }
  }, [onErr]);

  useEffect(() => {
    refreshDirectory();
  }, [refreshDirectory]);

  async function saveFacultyEntry(e) {
    e.preventDefault();
    try {
      if (editingFaculty) {
        await onErr(
          apiRequest(`/api/faculties/${editingFaculty.id}`, {
            method: "PUT",
            body: form,
          }),
        );
        flashFn("Faculty member updated.");
      } else {
        await onErr(
          apiRequest("/api/faculties", { method: "POST", body: form }),
        );
        flashFn("Directory entry published.");
      }
      setForm(EMPTY_FACULTY_PROFILE);
      setEditingFaculty(null);
      await refreshDirectory();
    } catch {
      /* handled */
    }
  }

  function startEdit(f) {
    setEditingFaculty(f);
    setForm({ ...EMPTY_FACULTY_PROFILE, ...f });
  }

  function cancelEdit() {
    setEditingFaculty(null);
    setForm(EMPTY_FACULTY_PROFILE);
  }

  async function removeEntry(id) {
    if (!confirm("Remove this faculty from the public directory?")) return;
    try {
      await onErr(apiRequest(`/api/faculties/${id}`, { method: "DELETE" }));
      flashFn("Directory entry removed.");
      await refreshDirectory();
    } catch {
      /* handled */
    }
  }

  if (loading) {
    return (
      <section className="panel" style={SECTION_BOX_STYLE}>
        <h2>Faculty Directory (Public Page)</h2>
        <p className="empty">Loading…</p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="panel" style={SECTION_BOX_STYLE}>
        <h2>Faculty Directory (Public Page)</h2>
        <div className="alert error">{loadError}</div>
        <button type="button" className="btn" onClick={refreshDirectory}>
          Retry
        </button>
      </section>
    );
  }

  const fields = [
    ["name", "Full name"],
    ["designation", "Designation"],
    ["qualification", "Qualifications"],
    ["image", "Image URL"],
    ["publicEmail", "Public email"],
    ["cabinLocation", "Cabin location"],
    ["researchGate", "ResearchGate"],
    ["googleScholar", "Google Scholar"],
    ["orcid", "ORCID"],
    ["website", "Website"],
  ];

  return (
    <section className="panel" style={SECTION_BOX_STYLE}>
      <h2>Faculty Directory (Public Page)</h2>
      <h3>
        {editingFaculty
          ? `Edit ${editingFaculty.name}`
          : "Add new faculty member"}
      </h3>
      <form onSubmit={saveFacultyEntry} className="inline">
        <div className="grid-2">
          {fields.map(([name, label]) => (
            <div className="field" key={name}>
              <label htmlFor={`dir-field-${name}`}>{label}</label>
              <input
                id={`dir-field-${name}`}
                type={name === "publicEmail" ? "email" : "text"}
                required={name === "name"}
                value={form[name] ?? ""}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button type="submit" className="btn">
            {editingFaculty ? "Update Entry" : "Publish Entry"}
          </button>
          {editingFaculty && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <h3 style={{ marginTop: 24 }}>
        All Faculty Members ({faculties.length})
      </h3>
      <table className="data" style={{ marginTop: 12 }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Designation</th>
            <th>Cabin Location</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {faculties.map((f) => (
            <tr key={f.id}>
              <td>
                {f.image && (
                  <OptimizedImage
                    className="thumb"
                    src={getApiUrl(f.image)}
                    alt=""
                  />
                )}
                {f.name}
              </td>
              <td>{f.designation || "—"}</td>
              <td>{f.cabinLocation || "—"}</td>
              <td className="actions">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => startEdit(f)}>
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => removeEntry(f.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/* ─── Key Section: department.events (SUPER ADMIN) ────────────────────────── */

function DepartmentEventsKeySection({ onErr, flashFn }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState(EMPTY_EVENT_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  const refreshEvents = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await onErr(apiRequest("/api/events?includeDrafts=true"));
      setEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (err) {
      setLoadError(err?.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  }, [onErr]);

  useEffect(() => {
    refreshEvents();
  }, [refreshEvents]);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_EVENT_FORM);
    setFormError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function startEdit(ev) {
    setEditingId(ev.id);
    setFormError("");
    setForm({
      title: ev.title ?? "",
      description: ev.description ?? "",
      details: ev.details ?? "",
      coordinator: ev.coordinator ?? "",
      imageUrl: ev.imageUrl ?? "",
      eventDate: toDateInputValue(ev.eventDate),
      startTime: ev.startTime ?? "",
      endTime: ev.endTime ?? "",
      venue: ev.venue ?? "",
      status: ev.status ?? "PUBLISHED",
      isFeatured: Boolean(ev.isFeatured),
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleImageFileChange(e) {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFormError("");
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("image", selectedFile);
      const res = await onErr(
        apiRequest("/api/events/upload", {
          method: "POST",
          formData: fd,
        }),
      );
      if (res?.imageUrl) {
        setForm((prev) => ({ ...prev, imageUrl: res.imageUrl }));
        flashFn("Event banner image uploaded.");
      }
    } catch (err) {
      setFormError(err?.message || "Image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!form.title.trim()) {
      setFormError("Event title is required.");
      return;
    }
    if (!form.description.trim()) {
      setFormError("Event summary / description is required.");
      return;
    }
    if (!form.eventDate) {
      setFormError("Event date is required.");
      return;
    }
    if (!form.venue.trim()) {
      setFormError("Event venue is required.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        details: form.details.trim() || null,
        coordinator: form.coordinator.trim() || null,
        imageUrl: form.imageUrl.trim() || null,
        eventDate: form.eventDate,
        startTime: form.startTime.trim() || null,
        endTime: form.endTime.trim() || null,
        venue: form.venue.trim(),
        status: form.status,
        isFeatured: Boolean(form.isFeatured),
      };

      if (editingId) {
        await onErr(
          apiRequest(`/api/events/${editingId}`, {
            method: "PUT",
            body: payload,
          }),
        );
        flashFn("Event updated and published.");
      } else {
        await onErr(
          apiRequest("/api/events", {
            method: "POST",
            body: payload,
          }),
        );
        flashFn(
          payload.status === "PUBLISHED"
            ? "Event published."
            : "Event saved as draft.",
        );
      }

      resetForm();
      await refreshEvents();
    } catch (err) {
      setFormError(err?.message || "Failed to publish event.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(ev) {
    const nextStatus = ev.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await onErr(
        apiRequest(`/api/events/${ev.id}/status`, {
          method: "PATCH",
          body: { status: nextStatus },
        }),
      );
      flashFn(
        nextStatus === "PUBLISHED"
          ? `"${ev.title}" published.`
          : `"${ev.title}" moved to draft.`,
      );
      await refreshEvents();
    } catch {
      /* handled */
    }
  }

  async function toggleFeatured(ev) {
    const nextFeatured = !ev.isFeatured;
    try {
      await onErr(
        apiRequest(`/api/events/${ev.id}/featured`, {
          method: "PATCH",
          body: { isFeatured: nextFeatured },
        }),
      );
      flashFn(
        nextFeatured
          ? `"${ev.title}" marked as featured.`
          : `"${ev.title}" removed from featured.`,
      );
      await refreshEvents();
    } catch {
      /* handled */
    }
  }

  async function deleteEvent(ev) {
    if (!confirm(`Delete event "${ev.title}" permanently?`)) return;
    try {
      await onErr(apiRequest(`/api/events/${ev.id}`, { method: "DELETE" }));
      if (editingId === ev.id) {
        resetForm();
      }
      flashFn("Event deleted.");
      await refreshEvents();
    } catch {
      /* handled */
    }
  }

  async function clearAllEvents() {
    if (
      !confirm(
        'Delete all entries under "department.events"? This permanently removes every event.',
      )
    )
      return;
    try {
      for (const ev of events) {
        await onErr(apiRequest(`/api/events/${ev.id}`, { method: "DELETE" }));
      }
      resetForm();
      flashFn('Cleared "department.events".');
      await refreshEvents();
    } catch {
      /* handled */
    }
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">department.events</code>
        <span>
          <button
            type="button"
            className="btn btn-sm"
            disabled={saving}
            onClick={refreshEvents}>
            Save
          </button>{" "}
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={saving || events.length === 0}
            onClick={clearAllEvents}>
            Delete
          </button>
        </span>
      </header>

      <div className="structured-manager">
        <p className="muted">
          Create, schedule, publish, feature, and manage all department events.
          Add full speaker/session details below to display inside the
          &ldquo;View Event Details&rdquo; popup.
        </p>

        {formError && (
          <div className="alert error" role="alert">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="inline">
          <h3>{editingId ? "Edit Event" : "Create New Event"}</h3>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="ev-title">Event Title *</label>
              <input
                id="ev-title"
                type="text"
                required
                disabled={saving}
                placeholder="National Conference on Generative AI"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-venue">Venue *</label>
              <input
                id="ev-venue"
                type="text"
                required
                disabled={saving}
                placeholder="Main Auditorium, Block II, Kengeri Campus"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-date">Event Date *</label>
              <input
                id="ev-date"
                type="date"
                required
                disabled={saving}
                value={form.eventDate}
                onChange={(e) =>
                  setForm({ ...form, eventDate: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="ev-status">Publication Status</label>
              <select
                id="ev-status"
                disabled={saving}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="PUBLISHED">Published (Visible on site)</option>
                <option value="DRAFT">Draft (Hidden from public)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="ev-start-time">Start Time</label>
              <input
                id="ev-start-time"
                type="text"
                disabled={saving}
                placeholder="09:30 AM"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="ev-end-time">End Time</label>
              <input
                id="ev-end-time"
                type="text"
                disabled={saving}
                placeholder="04:30 PM"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-coordinator">Coordinator / Speaker</label>
              <input
                id="ev-coordinator"
                type="text"
                disabled={saving}
                placeholder="e.g. Dr. Santhrupth B C / Dr. Pethuru Raj"
                value={form.coordinator}
                onChange={(e) =>
                  setForm({ ...form, coordinator: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label htmlFor="ev-image-file">
                Upload Event Banner (PNG, JPEG, WEBP · max 10 MB)
              </label>
              <input
                ref={fileInputRef}
                id="ev-image-file"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                disabled={saving || uploadingImage}
                onChange={handleImageFileChange}
              />
            </div>

            <div className="field">
              <label htmlFor="ev-image-url">Or Event Image URL</label>
              <input
                id="ev-image-url"
                type="text"
                disabled={saving || uploadingImage}
                placeholder="/images/events/... or https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </div>
          </div>

          {form.imageUrl && (
            <div style={{ margin: "10px 0" }}>
              <OptimizedImage
                src={resolvePreviewUrl(form.imageUrl)}
                alt="Event banner preview"
                style={{
                  maxWidth: 260,
                  maxHeight: 150,
                  objectFit: "contain",
                  borderRadius: 6,
                  border: "1px solid #d4d4d4",
                }}
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="ev-description">Short Card Summary *</label>
            <textarea
              id="ev-description"
              rows={2}
              required
              disabled={saving}
              placeholder="Brief 1–2 line summary displayed on the event card."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          <div className="field">
            <label htmlFor="ev-details">
              Full Event Details (Displayed in &ldquo;View Event Details&rdquo;
              Modal)
            </label>
            <textarea
              id="ev-details"
              rows={4}
              disabled={saving}
              placeholder="Complete writeup, resource person profile, participant count, outcomes, and highlights shown when visitors click View Event Details."
              value={form.details}
              onChange={(e) => setForm({ ...form, details: e.target.value })}
            />
          </div>

          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              marginBottom: 12,
            }}>
            <input
              id="ev-featured"
              type="checkbox"
              checked={form.isFeatured}
              disabled={saving}
              onChange={(e) =>
                setForm({ ...form, isFeatured: e.target.checked })
              }
            />
            <label htmlFor="ev-featured">
              Feature this event on the Home page
            </label>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="submit"
              className="btn"
              disabled={saving || uploadingImage}>
              {uploadingImage
                ? "Uploading image…"
                : saving
                  ? "Publishing…"
                  : editingId
                    ? "Update & Publish Event"
                    : "Publish Event"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-ghost"
                disabled={saving}
                onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <h3 style={{ marginTop: 24 }}>All Events ({events.length})</h3>
        {loading ? (
          <p className="empty">Loading events…</p>
        ) : loadError ? (
          <div>
            <div className="alert error" role="alert">
              {loadError}
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={refreshEvents}>
              Retry
            </button>
          </div>
        ) : events.length === 0 ? (
          <p className="empty">No events created yet.</p>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date &amp; Time</th>
                <th>Venue</th>
                <th>Status</th>
                <th>Featured</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => {
                const timeStr =
                  ev.startTime && ev.endTime
                    ? `${ev.startTime} – ${ev.endTime}`
                    : ev.startTime || "—";

                return (
                  <tr key={ev.id}>
                    <td>
                      {ev.imageUrl && (
                        <OptimizedImage
                          className="thumb"
                          src={resolvePreviewUrl(ev.imageUrl)}
                          alt=""
                        />
                      )}
                      <strong>{ev.title}</strong>
                      <br />
                      <span className="muted">
                        {ev.description.length > 80
                          ? `${ev.description.slice(0, 80)}…`
                          : ev.description}
                      </span>
                    </td>
                    <td>
                      {fmtDate(ev.eventDate)}
                      <br />
                      <span className="muted">{timeStr}</span>
                    </td>
                    <td>{ev.venue}</td>
                    <td>
                      <span
                        className={`pill ${
                          ev.status === "PUBLISHED"
                            ? "pill-APPROVED"
                            : "pill-PENDING"
                        }`}>
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => toggleFeatured(ev)}>
                        {ev.isFeatured ? "★ Featured" : "☆ Standard"}
                      </button>
                    </td>
                    <td className="actions">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => togglePublish(ev)}>
                        {ev.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => startEdit(ev)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteEvent(ev)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ─── Key Section: department.activityItems (Grouped Under Fixed Cards) ──── */

function ActivityCategoryItemsSection({
  value,
  onChange,
  onSaveSection,
  savingKey,
}) {
  const { data: groupedMap, invalidJson } = parseJsonObjectSafe(value);
  const [selectedSlug, setSelectedSlug] = useState("caads");
  const [form, setForm] = useState(EMPTY_CATEGORY_ACTIVITY_ITEM);
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved activity items data is invalid JSON.
      </p>
    );
  }

  const activeList = Array.isArray(groupedMap[selectedSlug])
    ? groupedMap[selectedSlug]
    : [];

  function resetForm(nextSlug = selectedSlug) {
    setEditingIndex(null);
    setLocalError("");
    setForm({
      ...EMPTY_CATEGORY_ACTIVITY_ITEM,
      categorySlug: nextSlug,
    });
  }

  function startEdit(index) {
    const target = activeList[index];
    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: target?.id ?? Date.now() + index,
      categorySlug: selectedSlug,
      title: target?.title ?? "",
      date: target?.date ?? "",
      venue: target?.venue ?? "",
      description: target?.description ?? "",
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setLocalError("");

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setLocalError("Activity title is required.");
      return;
    }

    const targetSlug = form.categorySlug || selectedSlug;
    const targetList = Array.isArray(groupedMap[targetSlug])
      ? groupedMap[targetSlug]
      : [];

    const nextItem = {
      id: form.id ?? Date.now(),
      title: trimmedTitle,
      date: form.date.trim(),
      venue: form.venue.trim(),
      description: form.description.trim(),
    };

    const updatedCategoryList =
      editingIndex !== null && targetSlug === selectedSlug
        ? targetList.map((item, idx) =>
            idx === editingIndex ? nextItem : item,
          )
        : [...targetList, nextItem];

    const nextMap = {
      ...groupedMap,
      [targetSlug]: updatedCategoryList,
    };

    const serialized = JSON.stringify(nextMap, null, 2);
    onChange(serialized);
    setSelectedSlug(targetSlug);
    resetForm(targetSlug);

    if (onSaveSection) {
      await onSaveSection("department.activityItems", serialized);
    }
  }

  async function handleDelete(index) {
    const target = activeList[index];
    const label = target?.title?.trim() || `Activity #${index + 1}`;
    if (!confirm(`Delete "${label}"?`)) return;

    const updatedCategoryList = activeList.filter((_, idx) => idx !== index);
    if (editingIndex === index) {
      resetForm();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    const nextMap = {
      ...groupedMap,
      [selectedSlug]: updatedCategoryList,
    };

    const serialized = JSON.stringify(nextMap, null, 2);
    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection("department.activityItems", serialized);
    }
  }

  const activeCategoryMeta = ACTIVITY_CATEGORIES.find(
    (c) => c.slug === selectedSlug,
  );

  return (
    <div className="structured-manager">
      <p className="muted">
        Add activities directly inside <strong>CAADS</strong>,{" "}
        <strong>Industrial Visits</strong>,{" "}
        <strong>Workshops &amp; Seminars</strong>, <strong>Hackathons</strong>,
        or <strong>Student Clubs</strong> without creating new Home page cards.
      </p>

      {localError && (
        <div className="alert error" role="alert">
          {localError}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="inline">
        <h3>
          {editingIndex !== null
            ? `Edit Activity #${editingIndex + 1} in ${activeCategoryMeta?.label || selectedSlug}`
            : "Add Activity Under Existing Category"}
        </h3>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="act-cat-select">Activity Category *</label>
            <select
              id="act-cat-select"
              value={form.categorySlug}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedSlug(next);
                setEditingIndex(null);
                setForm((prev) => ({ ...prev, categorySlug: next }));
              }}>
              {ACTIVITY_CATEGORIES.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="act-cat-title">Activity Title *</label>
            <input
              id="act-cat-title"
              type="text"
              required
              placeholder="e.g. CAADS Beginner Developer Bootcamp"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="act-cat-date">Date</label>
            <input
              id="act-cat-date"
              type="text"
              placeholder="e.g. 24 August 2026"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="act-cat-venue">Venue / Industry Partner</label>
            <input
              id="act-cat-venue"
              type="text"
              placeholder="e.g. Amagi Media Labs Ltd., Bengaluru"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="act-cat-desc">Description</label>
          <textarea
            id="act-cat-desc"
            rows={3}
            placeholder="Describe the session, resource persons, student participants, and outcomes"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn"
            disabled={savingKey === "department.activityItems"}>
            {savingKey === "department.activityItems"
              ? "Publishing…"
              : editingIndex !== null
                ? "Update & Publish Activity"
                : "Add to Category"}
          </button>
          {editingIndex !== null && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => resetForm()}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginTop: 24,
        }}>
        <h3 style={{ margin: 0 }}>
          Items in &ldquo;{activeCategoryMeta?.label || selectedSlug}&rdquo; (
          {activeList.length})
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label
            htmlFor="act-cat-filter"
            style={{ fontSize: "0.85rem", fontWeight: 600 }}>
            View category:
          </label>
          <select
            id="act-cat-filter"
            value={selectedSlug}
            onChange={(e) => {
              const next = e.target.value;
              setSelectedSlug(next);
              resetForm(next);
            }}>
            {ACTIVITY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.label} (
                {Array.isArray(groupedMap[cat.slug])
                  ? groupedMap[cat.slug].length
                  : 0}
                )
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeList.length === 0 ? (
        <p className="empty">No activities recorded under this category yet.</p>
      ) : (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Title &amp; Date</th>
              <th>Venue / Partner</th>
              <th>Description</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {activeList.map((item, idx) => (
              <tr key={item.id ?? idx}>
                <td>
                  <strong>{item.title || "Untitled"}</strong>
                  {item.date && (
                    <>
                      <br />
                      <span className="muted">{item.date}</span>
                    </>
                  )}
                </td>
                <td className="muted">{item.venue || "—"}</td>
                <td className="muted">{item.description || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => startEdit(idx)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(idx)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─── Key Section: CAADS Leadership & Office Bearers ──────────────────────── */

function CaadsBearersSection({
  coordinatorRaw,
  bearersRaw,
  onUpdateKey,
  onSaveSection,
  savingKey,
}) {
  const { data: coordObj } = parseJsonObjectSafe(coordinatorRaw || "{}");
  const { items: bearersList } = parseJsonArraySafe(bearersRaw || "[]");

  const [coordForm, setCoordForm] = useState({
    name: coordObj.name || "",
    role: coordObj.role || "Faculty Coordinator",
    department:
      coordObj.department || "Department of AI & Data Science Engineering",
    image: coordObj.image || "",
  });

  const [bearerForm, setBearerForm] = useState({
    id: null,
    name: "",
    role: "",
    department: "",
    image: "",
  });
  const [editingIdx, setEditingIdx] = useState(null);

  useEffect(() => {
    setCoordForm({
      name: coordObj.name || "",
      role: coordObj.role || "Faculty Coordinator",
      department:
        coordObj.department || "Department of AI & Data Science Engineering",
      image: coordObj.image || "",
    });
  }, [
    coordinatorRaw,
    coordObj.name,
    coordObj.role,
    coordObj.department,
    coordObj.image,
  ]);

  async function saveCoordinator(e) {
    e.preventDefault();
    if (!coordForm.name.trim()) return;
    const serialized = JSON.stringify(
      {
        name: coordForm.name.trim(),
        role: coordForm.role.trim(),
        department: coordForm.department.trim(),
        image: coordForm.image.trim(),
      },
      null,
      2,
    );
    onUpdateKey("caads.coordinator", serialized);
    await onSaveSection("caads.coordinator", serialized);
  }

  async function saveBearer(e) {
    e.preventDefault();
    if (!bearerForm.name.trim()) return;
    const nextItem = {
      id: bearerForm.id ?? Date.now(),
      name: bearerForm.name.trim(),
      role: bearerForm.role.trim(),
      department: bearerForm.department.trim(),
      image: bearerForm.image.trim(),
    };
    const nextList =
      editingIdx !== null
        ? bearersList.map((b, i) => (i === editingIdx ? nextItem : b))
        : [...bearersList, nextItem];
    const serialized = JSON.stringify(nextList, null, 2);
    onUpdateKey("caads.bearers", serialized);
    setBearerForm({ id: null, name: "", role: "", department: "", image: "" });
    setEditingIdx(null);
    await onSaveSection("caads.bearers", serialized);
  }

  async function removeBearer(idx) {
    if (!confirm("Remove this office bearer?")) return;
    const nextList = bearersList.filter((_, i) => i !== idx);
    const serialized = JSON.stringify(nextList, null, 2);
    onUpdateKey("caads.bearers", serialized);
    await onSaveSection("caads.bearers", serialized);
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">caads.coordinator &amp; caads.bearers</code>
      </header>
      <p className="muted">
        Manage the CAADS Faculty Coordinator and Student Office Bearers shown on
        the public CAADS page.
      </p>

      <form onSubmit={saveCoordinator} className="inline">
        <h3>Faculty Coordinator</h3>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="caads-coord-name">Name *</label>
            <input
              id="caads-coord-name"
              type="text"
              required
              placeholder="e.g. Dr. Santhrupth B C"
              value={coordForm.name}
              onChange={(e) =>
                setCoordForm({ ...coordForm, name: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="caads-coord-role">Role</label>
            <input
              id="caads-coord-role"
              type="text"
              placeholder="Faculty Coordinator"
              value={coordForm.role}
              onChange={(e) =>
                setCoordForm({ ...coordForm, role: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="caads-coord-dept">Department / Subtitle</label>
            <input
              id="caads-coord-dept"
              type="text"
              value={coordForm.department}
              onChange={(e) =>
                setCoordForm({ ...coordForm, department: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="caads-coord-img">Photo URL (optional)</label>
            <input
              id="caads-coord-img"
              type="text"
              placeholder="/assets/... or https://..."
              value={coordForm.image}
              onChange={(e) =>
                setCoordForm({ ...coordForm, image: e.target.value })
              }
            />
          </div>
        </div>
        <button
          type="submit"
          className="btn btn-sm"
          disabled={savingKey === "caads.coordinator"}>
          {savingKey === "caads.coordinator" ? "Saving…" : "Save Coordinator"}
        </button>
      </form>

      <form onSubmit={saveBearer} className="inline" style={{ marginTop: 22 }}>
        <h3>
          {editingIdx !== null
            ? `Edit Office Bearer #${editingIdx + 1}`
            : "Add Student Office Bearer"}
        </h3>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="caads-bearer-name">Full Name *</label>
            <input
              id="caads-bearer-name"
              type="text"
              required
              placeholder="e.g. Gudisa Hasya Reddy"
              value={bearerForm.name}
              onChange={(e) =>
                setBearerForm({ ...bearerForm, name: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="caads-bearer-role">Position / Role *</label>
            <input
              id="caads-bearer-role"
              type="text"
              required
              placeholder="e.g. President / Technical Head"
              value={bearerForm.role}
              onChange={(e) =>
                setBearerForm({ ...bearerForm, role: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="caads-bearer-dept">Class / Programme</label>
            <input
              id="caads-bearer-dept"
              type="text"
              placeholder="e.g. 5BTCS DS"
              value={bearerForm.department}
              onChange={(e) =>
                setBearerForm({ ...bearerForm, department: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="caads-bearer-img">Photo URL (optional)</label>
            <input
              id="caads-bearer-img"
              type="text"
              placeholder="/assets/... or https://..."
              value={bearerForm.image}
              onChange={(e) =>
                setBearerForm({ ...bearerForm, image: e.target.value })
              }
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "caads.bearers"}>
            {savingKey === "caads.bearers"
              ? "Saving…"
              : editingIdx !== null
                ? "Update Office Bearer"
                : "Add Office Bearer"}
          </button>
          {editingIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditingIdx(null);
                setBearerForm({
                  id: null,
                  name: "",
                  role: "",
                  department: "",
                  image: "",
                });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {bearersList.length > 0 && (
        <table className="data" style={{ marginTop: 14 }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Class</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {bearersList.map((b, idx) => (
              <tr key={b.id ?? idx}>
                <td>
                  <strong>{b.name}</strong>
                </td>
                <td>{b.role || "—"}</td>
                <td className="muted">{b.department || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditingIdx(idx);
                      setBearerForm({
                        id: b.id ?? Date.now() + idx,
                        name: b.name || "",
                        role: b.role || "",
                        department: b.department || "",
                        image: b.image || "",
                      });
                    }}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeBearer(idx)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const INITIAL_STATS_PRESET = [
  { id: 1, label: "Total Students Placed", value: "170", note: "AY 2025–2026" },
  {
    id: 2,
    label: "Highest Package",
    value: "76 LPA",
    note: "George Bobby · 8TCS AIML B",
  },
  {
    id: 3,
    label: "Median Package",
    value: "5 LPA",
    note: "Consistent Batch Median",
  },
  {
    id: 4,
    label: "Total Companies Visited",
    value: "43",
    note: "Global & Enterprise Recruiters",
  },
];

const INITIAL_HIGHLIGHTS_PRESET = [
  {
    id: 1,
    badge: "76 LPA · Highest Package",
    name: "George Bobby",
    className: "8TCS AIML B",
    role: "Top Placement Achiever (AY 2025–2026)",
  },
];

const INITIAL_RECRUITERS_PRESET = [
  {
    id: 1,
    name: "Siemens Healthineers",
    sector: "Healthcare AI & MedTech",
    logo: "/assets/recruiters/siemens-healthineers.png",
  },
  {
    id: 2,
    name: "KPMG",
    sector: "AI Consulting & Cybersecurity",
    logo: "/assets/recruiters/kpmg.png",
  },
  {
    id: 3,
    name: "Deloitte",
    sector: "Enterprise Data & Analytics",
    logo: "/assets/recruiters/Deloitte-Logo.jpg",
  },
  {
    id: 4,
    name: "EY",
    sector: "AI Strategy & Digital Transformation",
    logo: "/assets/recruiters/ey_logo.png",
  },
  {
    id: 5,
    name: "Capgemini",
    sector: "Cloud & Software Engineering",
    logo: "/assets/recruiters/capgemini.png",
  },
  {
    id: 6,
    name: "LTIMindtree",
    sector: "Enterprise AI & Platform Engineering",
    logo: "/assets/recruiters/ltimindtree.png",
  },
  {
    id: 7,
    name: "Accenture",
    sector: "Applied Intelligence & Cloud",
    logo: "/assets/recruiters/accenture.png",
  },
  {
    id: 8,
    name: "Cognizant",
    sector: "Data Engineering & AI Solutions",
    logo: "/assets/recruiters/cognizant.png",
  },
  {
    id: 9,
    name: "IBM",
    sector: "Hybrid Cloud & Watson AI",
    logo: "/assets/recruiters/ibm.png",
  },
  {
    id: 10,
    name: "SAP",
    sector: "Enterprise Software & Analytics",
    logo: "/assets/recruiters/sap.png",
  },
  {
    id: 11,
    name: "Dell Technologies",
    sector: "Infrastructure & AI Systems",
    logo: "/assets/recruiters/dell.png",
  },
  {
    id: 12,
    name: "Mu Sigma",
    sector: "Decision Sciences & Big Data",
    logo: "/assets/recruiters/Mu-Sigma.png",
  },
  {
    id: 13,
    name: "Epsilon",
    sector: "Data-Driven Marketing & Cloud",
    logo: "/assets/recruiters/epsilon.png",
  },
  {
    id: 14,
    name: "Amagi Labs",
    sector: "Cloud Broadcast & Media AI",
    logo: "/assets/recruiters/amagi.png",
  },
  {
    id: 15,
    name: "Anko",
    sector: "Retail Data Science & Analytics",
    logo: "/assets/recruiters/anko.png",
  },
  {
    id: 16,
    name: "CISCO",
    sector: "Networking & Security Engineering",
    logo: "/assets/recruiters/cisco.png",
  },
  {
    id: 17,
    name: "Red Hat",
    sector: "Open Source & Cloud Platforms",
    logo: "/assets/recruiters/red-hat.png",
  },
  {
    id: 18,
    name: "MongoDB",
    sector: "Modern Data Platforms",
    logo: "/assets/recruiters/mongodb.png",
  },
  {
    id: 19,
    name: "Oracle",
    sector: "Cloud Infrastructure & Database",
    logo: "/assets/recruiters/oracle.png",
  },
  {
    id: 20,
    name: "Festo",
    sector: "Industrial Automation & Robotics",
    logo: "/assets/recruiters/festo.png",
  },
  {
    id: 21,
    name: "Samsung R&D",
    sector: "PRISM & Innovation Campus",
    logo: "/assets/recruiters/samsung.png",
  },
  {
    id: 22,
    name: "HCLTech",
    sector: "Digital & Engineering Services",
    logo: "/assets/recruiters/hcl.png",
  },
  {
    id: 23,
    name: "Tech Mahindra",
    sector: "Next-Gen AI & Telecom",
    logo: "/assets/recruiters/tech-mahindra.png",
  },
  {
    id: 24,
    name: "IISc (Research)",
    sector: "Data Science Research Fellowships",
    logo: "/assets/recruiters/iisc.png",
  },
];

function PlacementsManagerSection({
  statsRaw,
  highlightsRaw,
  recruitersRaw,
  onUpdateKey,
  onSaveSection,
  savingKey,
}) {
  const { items: savedStats } = parseJsonArraySafe(statsRaw || "[]");
  const { items: savedHighlights } = parseJsonArraySafe(highlightsRaw || "[]");
  const { items: savedRecruiters } = parseJsonArraySafe(recruitersRaw || "[]");

  const statsList = savedStats.length > 0 ? savedStats : INITIAL_STATS_PRESET;
  const highlightsList =
    savedHighlights.length > 0 ? savedHighlights : INITIAL_HIGHLIGHTS_PRESET;
  const recruitersList =
    savedRecruiters.length > 0 ? savedRecruiters : INITIAL_RECRUITERS_PRESET;

  const [statForm, setStatForm] = useState({
    id: null,
    label: "",
    value: "",
    note: "",
  });
  const [editStatIdx, setEditStatIdx] = useState(null);

  const [hlForm, setHlForm] = useState({
    id: null,
    badge: "",
    name: "",
    className: "",
    role: "",
  });
  const [editHlIdx, setEditHlIdx] = useState(null);

  const [recForm, setRecForm] = useState({
    id: null,
    name: "",
    sector: "",
    logo: "",
  });
  const [editRecIdx, setEditRecIdx] = useState(null);

  async function saveStat(e) {
    e.preventDefault();
    if (!statForm.label.trim() || !statForm.value.trim()) return;
    const item = {
      id: statForm.id ?? Date.now(),
      label: statForm.label.trim(),
      value: statForm.value.trim(),
      note: statForm.note.trim(),
    };
    const next =
      editStatIdx !== null
        ? statsList.map((s, i) => (i === editStatIdx ? item : s))
        : [...statsList, item];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("placements.stats", serialized);
    setStatForm({ id: null, label: "", value: "", note: "" });
    setEditStatIdx(null);
    await onSaveSection("placements.stats", serialized);
  }

  async function deleteStat(idx) {
    const next = statsList.filter((_, i) => i !== idx);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("placements.stats", serialized);
    await onSaveSection("placements.stats", serialized);
  }

  async function saveHighlight(e) {
    e.preventDefault();
    if (!hlForm.name.trim()) return;
    const item = {
      id: hlForm.id ?? Date.now(),
      badge: hlForm.badge.trim(),
      name: hlForm.name.trim(),
      className: hlForm.className.trim(),
      role: hlForm.role.trim(),
    };
    const next =
      editHlIdx !== null
        ? highlightsList.map((h, i) => (i === editHlIdx ? item : h))
        : [...highlightsList, item];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("placements.highlights", serialized);
    setHlForm({ id: null, badge: "", name: "", className: "", role: "" });
    setEditHlIdx(null);
    await onSaveSection("placements.highlights", serialized);
  }

  async function deleteHighlight(idx) {
    const next = highlightsList.filter((_, i) => i !== idx);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("placements.highlights", serialized);
    await onSaveSection("placements.highlights", serialized);
  }

  async function saveRecruiter(e) {
    e.preventDefault();
    if (!recForm.name.trim()) return;
    const item = {
      id: recForm.id ?? Date.now(),
      name: recForm.name.trim(),
      sector: recForm.sector.trim(),
      logo: recForm.logo.trim(),
    };
    const next =
      editRecIdx !== null
        ? recruitersList.map((r, i) => (i === editRecIdx ? item : r))
        : [...recruitersList, item];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("placements.recruiters", serialized);
    setRecForm({ id: null, name: "", sector: "", logo: "" });
    setEditRecIdx(null);
    await onSaveSection("placements.recruiters", serialized);
  }

  async function deleteRecruiter(idx) {
    const next = recruitersList.filter((_, i) => i !== idx);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("placements.recruiters", serialized);
    await onSaveSection("placements.recruiters", serialized);
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">
          placements.stats · placements.highlights · placements.recruiters
        </code>
      </header>
      <p className="muted">
        Manage Placement Statistics cards, Top Achiever Highlights, and
        Recruiting Partners with company logos.
      </p>

      {/* 1. Placement Statistics */}
      <h3 style={{ marginTop: 18 }}>
        1. Placement Statistics Cards ({statsList.length})
      </h3>
      <form onSubmit={saveStat} className="inline">
        <div className="grid-2">
          <div className="field">
            <label>Metric Label *</label>
            <input
              type="text"
              required
              placeholder="e.g. Total Students Placed"
              value={statForm.label}
              onChange={(e) =>
                setStatForm({ ...statForm, label: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Value *</label>
            <input
              type="text"
              required
              placeholder="e.g. 170 or 76 LPA"
              value={statForm.value}
              onChange={(e) =>
                setStatForm({ ...statForm, value: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Sub-note</label>
            <input
              type="text"
              placeholder="e.g. AY 2025–2026"
              value={statForm.note}
              onChange={(e) =>
                setStatForm({ ...statForm, note: e.target.value })
              }
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "placements.stats"}>
            {editStatIdx !== null ? "Update Stat" : "Add Stat"}
          </button>
          {editStatIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditStatIdx(null);
                setStatForm({ id: null, label: "", value: "", note: "" });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <table className="data" style={{ marginTop: 10 }}>
        <tbody>
          {statsList.map((s, idx) => (
            <tr key={s.id ?? idx}>
              <td>
                <strong>{s.value}</strong> — {s.label}
              </td>
              <td className="muted">{s.note || "—"}</td>
              <td className="actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditStatIdx(idx);
                    setStatForm({
                      id: s.id ?? Date.now() + idx,
                      label: s.label || "",
                      value: s.value || "",
                      note: s.note || "",
                    });
                  }}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteStat(idx)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 2. Placement Highlights & Achievers */}
      <h3 style={{ marginTop: 26 }}>
        2. Placement Highlights &amp; Achievers ({highlightsList.length})
      </h3>
      <form onSubmit={saveHighlight} className="inline">
        <div className="grid-2">
          <div className="field">
            <label>Badge</label>
            <input
              type="text"
              placeholder="e.g. 76 LPA · Highest Package"
              value={hlForm.badge}
              onChange={(e) => setHlForm({ ...hlForm, badge: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Student / Cohort Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. George Bobby"
              value={hlForm.name}
              onChange={(e) => setHlForm({ ...hlForm, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Class / Batch</label>
            <input
              type="text"
              placeholder="e.g. 8TCS AIML B"
              value={hlForm.className}
              onChange={(e) =>
                setHlForm({ ...hlForm, className: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Role / Company / Description</label>
            <input
              type="text"
              placeholder="e.g. Software Engineer · Siemens Healthineers"
              value={hlForm.role}
              onChange={(e) => setHlForm({ ...hlForm, role: e.target.value })}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "placements.highlights"}>
            {editHlIdx !== null ? "Update Highlight" : "Add Highlight"}
          </button>
          {editHlIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditHlIdx(null);
                setHlForm({
                  id: null,
                  badge: "",
                  name: "",
                  className: "",
                  role: "",
                });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <table className="data" style={{ marginTop: 10 }}>
        <tbody>
          {highlightsList.map((h, idx) => (
            <tr key={h.id ?? idx}>
              <td>
                <strong>{h.name}</strong>{" "}
                {h.badge ? <span className="muted">({h.badge})</span> : null}
              </td>
              <td className="muted">
                {h.className} {h.role ? `· ${h.role}` : ""}
              </td>
              <td className="actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditHlIdx(idx);
                    setHlForm({
                      id: h.id ?? Date.now() + idx,
                      badge: h.badge || "",
                      name: h.name || "",
                      className: h.className || "",
                      role: h.role || "",
                    });
                  }}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteHighlight(idx)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 3. Key Recruiters & Logos */}
      <h3 style={{ marginTop: 26 }}>
        3. Key Recruiters &amp; Logos ({recruitersList.length})
      </h3>
      <form onSubmit={saveRecruiter} className="inline">
        <div className="grid-2">
          <div className="field">
            <label>Company Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Siemens Healthineers"
              value={recForm.name}
              onChange={(e) => setRecForm({ ...recForm, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Domain / Sector</label>
            <input
              type="text"
              placeholder="e.g. Healthcare AI & MedTech"
              value={recForm.sector}
              onChange={(e) =>
                setRecForm({ ...recForm, sector: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Logo URL</label>
            <input
              type="text"
              placeholder="/assets/recruiters/siemens-healthineers.png"
              value={recForm.logo}
              onChange={(e) => setRecForm({ ...recForm, logo: e.target.value })}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "placements.recruiters"}>
            {editRecIdx !== null ? "Update Recruiter" : "Add Recruiter"}
          </button>
          {editRecIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditRecIdx(null);
                setRecForm({ id: null, name: "", sector: "", logo: "" });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <table className="data" style={{ marginTop: 10 }}>
        <tbody>
          {recruitersList.map((r, idx) => (
            <tr key={r.id ?? idx}>
              <td>
                <strong>{r.name}</strong>
              </td>
              <td className="muted">{r.sector || "—"}</td>
              <td className="muted">{r.logo || "—"}</td>
              <td className="actions">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setEditRecIdx(idx);
                    setRecForm({
                      id: r.id ?? Date.now() + idx,
                      name: r.name || "",
                      sector: r.sector || "",
                      logo: r.logo || "",
                    });
                  }}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteRecruiter(idx)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Key Section: Home Page Scholarly Cards (department.toppers, etc.) ───── */

function ScholarlyRecordsSection({
  contentKey,
  value,
  onChange,
  onSaveSection,
  savingKey,
}) {
  const { items, invalidJson } = parseJsonArraySafe(value);
  const [form, setForm] = useState(EMPTY_SCHOLARLY_ITEM);
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  const meta = SCHOLARLY_KEY_META[contentKey] || {
    label: "Record",
    titlePlaceholder: "Title or Name",
    subtitlePlaceholder: "Subtitle / Programme / Details",
    yearPlaceholder: "2026",
  };

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved records for {contentKey} are invalid JSON.
      </p>
    );
  }

  function resetForm() {
    setEditingIndex(null);
    setForm(EMPTY_SCHOLARLY_ITEM);
    setLocalError("");
  }

  function startEdit(index) {
    const target = items[index];
    const isStr = typeof target === "string";
    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: isStr ? Date.now() + index : (target?.id ?? Date.now() + index),
      title: isStr ? target : (target?.title ?? target?.name ?? ""),
      subtitle: isStr ? "" : (target?.subtitle ?? target?.programme ?? ""),
      year: isStr ? "" : (target?.year ?? target?.batch ?? ""),
      description: isStr ? "" : (target?.description ?? ""),
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setLocalError("");

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setLocalError(`${meta.label} title is required.`);
      return;
    }

    const nextItem =
      contentKey === "department.testimonials"
        ? {
            id: form.id ?? Date.now(),
            name: trimmedTitle,
            title: trimmedTitle,
            programme: form.subtitle.trim(),
            subtitle: form.subtitle.trim(),
            placement: form.year.trim(),
            year: form.year.trim(),
            quote: form.description.trim(),
            description: form.description.trim(),
          }
        : {
            id: form.id ?? Date.now(),
            title: trimmedTitle,
            subtitle: form.subtitle.trim(),
            year: form.year.trim(),
            description: form.description.trim(),
          };

    const nextList =
      editingIndex !== null
        ? items.map((item, idx) => (idx === editingIndex ? nextItem : item))
        : [...items, nextItem];

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    resetForm();
    if (onSaveSection) {
      await onSaveSection(contentKey, serialized);
    }
  }

  async function handleDelete(index) {
    const target = items[index];
    const label =
      (typeof target === "string" ? target : target?.title || target?.name) ||
      `${meta.label} #${index + 1}`;
    if (!confirm(`Delete "${label}"?`)) return;

    const nextList = items.filter((_, idx) => idx !== index);
    if (editingIndex === index) {
      resetForm();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection(contentKey, serialized);
    }
  }

  return (
    <div className="structured-manager">
      <p className="muted">
        Add, edit, and remove records displayed in the Home page card and
        &ldquo;View Details&rdquo; popup for <code>{contentKey}</code>.
      </p>

      {localError && (
        <div className="alert error" role="alert">
          {localError}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="inline">
        <h3>
          {editingIndex !== null
            ? `Edit ${meta.label} #${editingIndex + 1}`
            : `Add New ${meta.label}`}
        </h3>

        <div className="grid-2">
          <div className="field">
            <label htmlFor={`${contentKey}-title`}>Title / Name *</label>
            <input
              id={`${contentKey}-title`}
              type="text"
              required
              placeholder={meta.titlePlaceholder}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-subtitle`}>
              Subtitle / Programme / Reference
            </label>
            <input
              id={`${contentKey}-subtitle`}
              type="text"
              placeholder={meta.subtitlePlaceholder}
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-year`}>Year / Batch</label>
            <input
              id={`${contentKey}-year`}
              type="text"
              placeholder={meta.yearPlaceholder}
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor={`${contentKey}-description`}>
            Description / Details
          </label>
          <textarea
            id={`${contentKey}-description`}
            rows={3}
            placeholder="Summary, highlights, or achievement details"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn"
            disabled={savingKey === contentKey}>
            {savingKey === contentKey
              ? "Publishing…"
              : editingIndex !== null
                ? `Update & Publish ${meta.label}`
                : `Publish ${meta.label}`}
          </button>
          {editingIndex !== null && (
            <button type="button" className="btn btn-ghost" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <h3 style={{ marginTop: 24 }}>All Records ({items.length})</h3>
      {items.length === 0 ? (
        <p className="empty">No records added yet.</p>
      ) : (
        <table className="data">
          <thead>
            <tr>
              <th>Title / Name</th>
              <th>Subtitle &amp; Year</th>
              <th>Description</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const isStr = typeof item === "string";
              const title = isStr
                ? item
                : item.title || item.name || "Untitled";
              const subtitle = isStr
                ? ""
                : item.subtitle || item.programme || "";
              const year = isStr ? "" : item.year || item.batch || "";
              const desc = isStr ? "" : item.description || "";

              return (
                <tr key={item?.id ?? idx}>
                  <td>
                    <strong>{title}</strong>
                  </td>
                  <td className="muted">
                    {subtitle || "—"}
                    {year ? ` (${year})` : ""}
                  </td>
                  <td className="muted">{desc || "—"}</td>
                  <td className="actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => startEdit(idx)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(idx)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─── Key Section: service-learning.projects ──────────────────────────────── */

function ServiceLearningProjectsSection({
  value,
  onChange,
  onSaveSection,
  savingKey,
}) {
  const { items, invalidJson } = parseJsonArraySafe(value);
  const [form, setForm] = useState(EMPTY_SERVICE_PROJECT);
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved Service Learning projects data is invalid JSON.
      </p>
    );
  }

  function resetForm() {
    setEditingIndex(null);
    setForm(EMPTY_SERVICE_PROJECT);
    setLocalError("");
  }

  function startEdit(index) {
    const target = items[index];
    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: target?.id ?? Date.now() + index,
      title: target?.title ?? "",
      subtitle: target?.subtitle ?? "",
      description: target?.description ?? "",
      image: target?.image ?? "",
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setLocalError("");

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setLocalError("Partner / project title is required.");
      return;
    }

    const nextItem = {
      id: form.id ?? Date.now(),
      title: trimmedTitle,
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
    };

    const nextList =
      editingIndex !== null
        ? items.map((item, idx) => (idx === editingIndex ? nextItem : item))
        : [...items, nextItem];

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    resetForm();
    if (onSaveSection) {
      await onSaveSection("service-learning.projects", serialized);
    }
  }

  async function handleDelete(index) {
    const target = items[index];
    const label = target?.title?.trim() || `Project ${index + 1}`;
    if (!confirm(`Delete Service Learning project "${label}"?`)) return;

    const nextList = items.filter((_, idx) => idx !== index);
    if (editingIndex === index) {
      resetForm();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection("service-learning.projects", serialized);
    }
  }

  return (
    <div className="structured-manager">
      <p className="muted">
        Add, edit, and remove Service Learning partners and community projects.
      </p>

      {localError && (
        <div className="alert error" role="alert">
          {localError}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="inline">
        <h3>
          {editingIndex !== null
            ? `Edit Service Learning Project #${editingIndex + 1}`
            : "Add New Service Learning Project"}
        </h3>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="sl-form-title">Partner / Project Title *</label>
            <input
              id="sl-form-title"
              type="text"
              required
              placeholder="Organization or project title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="sl-form-subtitle">Location / Subtitle</label>
            <input
              id="sl-form-subtitle"
              type="text"
              placeholder="e.g. Bengaluru"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="sl-form-image">Image URL</label>
            <input
              id="sl-form-image"
              type="text"
              placeholder="/images/service-learning/sl-media-02.jpg or https://..."
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>
        </div>

        {form.image && (
          <div style={{ margin: "10px 0" }}>
            <OptimizedImage
              src={resolvePreviewUrl(form.image)}
              alt={form.title || "Service Learning preview"}
              style={{
                maxWidth: 240,
                maxHeight: 140,
                objectFit: "cover",
                borderRadius: 6,
                border: "1px solid #d4d4d4",
              }}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="sl-form-desc">Description</label>
          <textarea
            id="sl-form-desc"
            rows={3}
            placeholder="Describe the community initiative and student contribution"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn"
            disabled={savingKey === "service-learning.projects"}>
            {savingKey === "service-learning.projects"
              ? "Publishing…"
              : editingIndex !== null
                ? "Update & Publish Project"
                : "Publish Project"}
          </button>
          {editingIndex !== null && (
            <button type="button" className="btn btn-ghost" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <h3 style={{ marginTop: 24 }}>
        All Service Learning Projects ({items.length})
      </h3>
      {items.length === 0 ? (
        <p className="empty">No Service Learning projects added yet.</p>
      ) : (
        <table className="data">
          <thead>
            <tr>
              <th>Project / Partner</th>
              <th>Subtitle</th>
              <th>Description</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id ?? idx}>
                <td>
                  {item.image && (
                    <OptimizedImage
                      className="thumb"
                      src={resolvePreviewUrl(item.image)}
                      alt=""
                    />
                  )}
                  <strong>{item.title || "Untitled project"}</strong>
                </td>
                <td className="muted">{item.subtitle || "—"}</td>
                <td className="muted">{item.description || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => startEdit(idx)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(idx)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─── Key Section: newsletter.entries (Card Bullet-Point Entries) ────────── */

function NewsletterSectionEntriesManager({
  entriesRaw,
  cardsRaw,
  onChangeEntries,
  onSaveSection,
  savingKey,
}) {
  const { data: entriesMap, invalidJson } = parseJsonObjectSafe(entriesRaw);
  const { items: savedCards } = parseJsonArraySafe(cardsRaw);

  const sectionOptions = savedCards.map((c, idx) => ({
    slug: cardToSlug(c, idx),
    title: c.title || `Section ${idx + 1}`,
    category: c.category || "General",
  }));

  const [selectedSlug, setSelectedSlug] = useState(
    sectionOptions[0]?.slug || "department-newsletter",
  );
  const [form, setForm] = useState({
    ...EMPTY_NEWSLETTER_ENTRY,
    sectionSlug: sectionOptions[0]?.slug || "department-newsletter",
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved newsletter entries data is invalid JSON.
      </p>
    );
  }

  const activeList = Array.isArray(entriesMap[selectedSlug])
    ? entriesMap[selectedSlug]
    : [];

  function resetForm(nextSlug = selectedSlug) {
    setEditingIndex(null);
    setLocalError("");
    setForm({
      ...EMPTY_NEWSLETTER_ENTRY,
      sectionSlug: nextSlug,
    });
  }

  function startEdit(index) {
    const target = activeList[index];
    const isStr = typeof target === "string";
    const pts = isStr
      ? [target]
      : Array.isArray(target?.points)
        ? target.points
        : target?.description
          ? [target.description]
          : [];

    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: isStr ? Date.now() + index : (target?.id ?? Date.now() + index),
      sectionSlug: selectedSlug,
      title: isStr ? "" : (target?.title ?? ""),
      date: isStr ? "" : (target?.date ?? ""),
      pointsText: pts.join("\n"),
      link: isStr ? "" : (target?.link ?? target?.url ?? ""),
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");

    const points = form.pointsText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
      .filter(Boolean);

    if (!form.title.trim() && points.length === 0) {
      setLocalError("Please enter a headline or at least one bullet point.");
      return;
    }

    const targetSlug = form.sectionSlug || selectedSlug;
    const targetList = Array.isArray(entriesMap[targetSlug])
      ? entriesMap[targetSlug]
      : [];

    const nextEntry = {
      id: form.id ?? Date.now(),
      title: form.title.trim(),
      date: form.date.trim(),
      points,
      link: form.link.trim(),
    };

    const updatedSectionList =
      editingIndex !== null && targetSlug === selectedSlug
        ? targetList.map((item, idx) =>
            idx === editingIndex ? nextEntry : item,
          )
        : [...targetList, nextEntry];

    const nextMap = {
      ...entriesMap,
      [targetSlug]: updatedSectionList,
    };

    const serialized = JSON.stringify(nextMap, null, 2);
    onChangeEntries(serialized);
    setSelectedSlug(targetSlug);
    resetForm(targetSlug);

    if (onSaveSection) {
      await onSaveSection("newsletter.entries", serialized);
    }
  }

  async function handleDelete(index) {
    const target = activeList[index];
    const label =
      (typeof target === "string" ? target : target?.title) ||
      `Entry #${index + 1}`;
    if (!confirm(`Delete "${label}"?`)) return;

    const updatedSectionList = activeList.filter((_, idx) => idx !== index);
    if (editingIndex === index) {
      resetForm();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    const nextMap = {
      ...entriesMap,
      [selectedSlug]: updatedSectionList,
    };

    const serialized = JSON.stringify(nextMap, null, 2);
    onChangeEntries(serialized);
    if (onSaveSection) {
      await onSaveSection("newsletter.entries", serialized);
    }
  }

  const activeSectionMeta = sectionOptions.find((s) => s.slug === selectedSlug);

  return (
    <div className="structured-manager">
      <p className="muted">
        Add bullet-point updates inside Newsletter sections.
      </p>

      {localError && (
        <div className="alert error" role="alert">
          {localError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="inline">
        <h3>
          {editingIndex !== null
            ? `Edit Entry #${editingIndex + 1} in ${activeSectionMeta?.title || selectedSlug}`
            : "Add Bullet-Point Entry"}
        </h3>

        <div className="grid-2">
          <div className="field">
            <label htmlFor="nl-entry-section">Target Section *</label>
            <input
              id="nl-entry-section"
              type="text"
              required
              value={form.sectionSlug}
              onChange={(e) => {
                const next = e.target.value;
                setSelectedSlug(next);
                setForm((prev) => ({ ...prev, sectionSlug: next }));
              }}
            />
          </div>

          <div className="field">
            <label htmlFor="nl-entry-date">Date / Month &amp; Year</label>
            <input
              id="nl-entry-date"
              type="text"
              placeholder="e.g. November 2026"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="nl-entry-title">Headline / Sub-topic *</label>
            <input
              id="nl-entry-title"
              type="text"
              required
              placeholder="e.g. National Hackathon Winners & Research Grants"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor="nl-entry-link">Optional Reference URL</label>
            <input
              id="nl-entry-link"
              type="text"
              placeholder="https://... (leave blank if none)"
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="nl-entry-points">
            Bullet Points (enter one point per line) *
          </label>
          <textarea
            id="nl-entry-points"
            rows={5}
            required
            placeholder={
              "First highlight point...\nSecond highlight point...\nThird highlight point..."
            }
            value={form.pointsText}
            onChange={(e) => setForm({ ...form, pointsText: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn"
            disabled={savingKey === "newsletter.entries"}>
            {savingKey === "newsletter.entries"
              ? "Publishing…"
              : editingIndex !== null
                ? "Update & Publish Entry"
                : "Publish Entry"}
          </button>
          {editingIndex !== null && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => resetForm()}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {activeList.length > 0 && (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Headline &amp; Date</th>
              <th>Bullet Points</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {activeList.map((entry, idx) => {
              const isStr = typeof entry === "string";
              const title = isStr ? "Update" : entry.title || "Untitled";
              const date = isStr ? "" : entry.date;
              const pts = isStr
                ? [entry]
                : Array.isArray(entry.points)
                  ? entry.points
                  : entry.description
                    ? [entry.description]
                    : [];

              return (
                <tr key={entry?.id ?? idx}>
                  <td>
                    <strong>{title}</strong>
                    {date && (
                      <>
                        <br />
                        <span className="muted">{date}</span>
                      </>
                    )}
                  </td>
                  <td>
                    <ul style={{ margin: 0, paddingLeft: "1.1rem" }}>
                      {pts.map((p, pIdx) => (
                        <li key={pIdx}>{p}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => startEdit(idx)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(idx)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─── Key Section: newsletter.featured / newsletters.featured ─────────────── */

function NewsletterFeaturedSection({
  contentKey = "newsletter.featured",
  value,
  onChange,
  onSaveSection,
  savingKey,
}) {
  const { data: featuredObj, invalidJson } = parseJsonObjectSafe(value);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved featured newsletter data is invalid JSON.
      </p>
    );
  }

  const title = featuredObj.title ?? "";
  const img = featuredObj.img ?? "";
  const alt = featuredObj.alt ?? "";
  const paragraphsText = Array.isArray(featuredObj.paragraphs)
    ? featuredObj.paragraphs.join("\n\n")
    : typeof featuredObj.paragraphs === "string"
      ? featuredObj.paragraphs
      : "";

  function updateField(field, nextVal) {
    const updated = {
      title,
      img,
      alt,
      paragraphs: Array.isArray(featuredObj.paragraphs)
        ? featuredObj.paragraphs
        : [],
    };

    if (field === "paragraphsText") {
      updated.paragraphs = nextVal
        .split(/\r?\n\s*\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);
    } else {
      updated[field] = nextVal;
    }

    onChange(JSON.stringify(updated, null, 2));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");

    if (!title.trim()) {
      setLocalError("Featured section title is required.");
      return;
    }

    const paragraphs = paragraphsText
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const serialized = JSON.stringify(
      {
        title: title.trim(),
        img: img.trim(),
        alt: alt.trim() || title.trim(),
        paragraphs,
      },
      null,
      2,
    );

    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection(contentKey, serialized);
    }
  }

  return (
    <div className="structured-manager">
      <p className="muted">
        Edit the Featured Newsletter spotlight. Separate multiple paragraphs
        with a blank line.
      </p>

      {localError && (
        <div className="alert error" role="alert">
          {localError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="inline">
        <div className="grid-2">
          <div className="field">
            <label htmlFor={`${contentKey}-title`}>Headline / Title *</label>
            <input
              id={`${contentKey}-title`}
              type="text"
              required
              placeholder="e.g. Empowering Youth through NCC and Academic Stewardship"
              value={title}
              onChange={(e) => updateField("title", e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-img`}>Image URL</label>
            <input
              id={`${contentKey}-img`}
              type="text"
              placeholder="/assets/department.png or https://..."
              value={img}
              onChange={(e) => updateField("img", e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-alt`}>Image Alt Text</label>
            <input
              id={`${contentKey}-alt`}
              type="text"
              placeholder="Descriptive caption for the featured photo"
              value={alt}
              onChange={(e) => updateField("alt", e.target.value)}
            />
          </div>
        </div>

        {img && (
          <div style={{ margin: "10px 0" }}>
            <OptimizedImage
              src={resolvePreviewUrl(img)}
              alt={alt || title || "Featured newsletter preview"}
              style={{
                maxWidth: 260,
                maxHeight: 150,
                objectFit: "cover",
                borderRadius: 6,
                border: "1px solid #d4d4d4",
              }}
            />
          </div>
        )}

        <div className="field">
          <label htmlFor={`${contentKey}-paragraphs`}>
            Story Paragraphs (press Enter twice between paragraphs)
          </label>
          <textarea
            id={`${contentKey}-paragraphs`}
            rows={6}
            placeholder={
              "First paragraph...\n\nSecond paragraph...\n\nThird paragraph..."
            }
            value={paragraphsText}
            onChange={(e) => updateField("paragraphsText", e.target.value)}
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn"
            disabled={savingKey === contentKey}>
            {savingKey === contentKey
              ? "Publishing…"
              : "Publish Featured Newsletter"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Key Section: newsletter.cards / newsletter.sidebar ──────────────────── */

function NewsletterCollectionSection({
  contentKey,
  value,
  entriesRaw,
  onChange,
  onChangeEntries,
  onSaveSection,
  savingKey,
  itemLabel = "Newsletter Item",
}) {
  const { items, invalidJson } = parseJsonArraySafe(value);
  const { data: entriesMap } = parseJsonObjectSafe(entriesRaw || "{}");
  const [form, setForm] = useState(EMPTY_NEWSLETTER_ITEM);
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved newsletter data is invalid JSON. Correct it before editing.
      </p>
    );
  }

  const isMainCards = contentKey === "newsletter.cards";

  function resetForm() {
    setEditingIndex(null);
    setForm(EMPTY_NEWSLETTER_ITEM);
    setLocalError("");
  }

  function startEdit(index) {
    const target = items[index];
    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: target?.id ?? Date.now() + index,
      sectionSlug: target?.slug ?? "department-newsletter",
      category: target?.category ?? "General",
      img: target?.img ?? "",
      alt: target?.alt ?? "",
      date: target?.date ?? "",
      title: target?.title ?? "",
      subtitle: target?.subtitle ?? "",
      desc: target?.desc ?? "",
      readMore: target?.readMore ?? "",
      downloadPdf: target?.downloadPdf ?? "",
    });
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    setLocalError("");

    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setLocalError(`${itemLabel} title is required.`);
      return;
    }

    if (isMainCards && editingIndex === null) {
      const targetSlug = form.sectionSlug || "department-newsletter";
      const existingSectionEntries = Array.isArray(entriesMap[targetSlug])
        ? entriesMap[targetSlug]
        : [];

      const points = form.desc
        .split(/\r?\n/)
        .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
        .filter(Boolean);

      const newSectionEntry = {
        id: Date.now(),
        title: form.subtitle.trim()
          ? `${trimmedTitle} — ${form.subtitle.trim()}`
          : trimmedTitle,
        date: form.date.trim(),
        points: points.length > 0 ? points : [trimmedTitle],
        link: form.readMore.trim() || form.downloadPdf.trim(),
      };

      const nextEntriesMap = {
        ...entriesMap,
        [targetSlug]: [...existingSectionEntries, newSectionEntry],
      };

      const serializedEntries = JSON.stringify(nextEntriesMap, null, 2);
      if (onChangeEntries) {
        onChangeEntries(serializedEntries);
      }
      resetForm();
      if (onSaveSection) {
        await onSaveSection("newsletter.entries", serializedEntries);
      }
      return;
    }

    const nextItem = {
      id: form.id ?? Date.now(),
      slug:
        editingIndex !== null
          ? items[editingIndex]?.slug || cardToSlug({ title: trimmedTitle })
          : cardToSlug({ title: trimmedTitle }),
      category: (form.category || "General").trim(),
      img: form.img.trim(),
      alt: form.alt.trim() || trimmedTitle,
      date: form.date.trim(),
      title: trimmedTitle,
      subtitle: form.subtitle.trim(),
      desc: form.desc.trim(),
      readMore: form.readMore.trim(),
      downloadPdf: form.downloadPdf.trim(),
    };

    const nextList =
      editingIndex !== null
        ? items.map((item, idx) => (idx === editingIndex ? nextItem : item))
        : [...items, nextItem];

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    resetForm();
    if (onSaveSection) {
      await onSaveSection(contentKey, serialized);
    }
  }

  async function handleDelete(index) {
    const target = items[index];
    const label = target?.title?.trim() || `${itemLabel} ${index + 1}`;
    if (!confirm(`Delete "${label}"?`)) return;

    const nextList = items.filter((_, idx) => idx !== index);
    if (editingIndex === index) {
      resetForm();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection(contentKey, serialized);
    }
  }

  return (
    <div className="structured-manager">
      <p className="muted">
        Add, edit, and remove entries displayed on the Newsletter page.
      </p>

      {localError && (
        <div className="alert error" role="alert">
          {localError}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="inline">
        <h3>
          {editingIndex !== null
            ? `Edit ${itemLabel} #${editingIndex + 1}`
            : `Add New ${itemLabel}`}
        </h3>
        <div className="grid-2">
          <div className="field">
            <label htmlFor={`${contentKey}-form-title`}>Title *</label>
            <input
              id={`${contentKey}-form-title`}
              type="text"
              required
              placeholder="Newsletter headline"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-form-date`}>Month and year</label>
            <input
              id={`${contentKey}-form-date`}
              type="text"
              placeholder="e.g. November 2026"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-form-category`}>Section</label>
            <input
              id={`${contentKey}-form-category`}
              type="text"
              placeholder="Research, Student, Faculty, Industry, General"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-form-subtitle`}>Subtitle</label>
            <input
              id={`${contentKey}-form-subtitle`}
              type="text"
              placeholder="Issue or edition subtitle"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-form-img`}>Image URL</label>
            <input
              id={`${contentKey}-form-img`}
              type="text"
              placeholder="https://... or /assets/..."
              value={form.img}
              onChange={(e) => setForm({ ...form, img: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-form-alt`}>Image alt text</label>
            <input
              id={`${contentKey}-form-alt`}
              type="text"
              placeholder="Descriptive alt text"
              value={form.alt}
              onChange={(e) => setForm({ ...form, alt: e.target.value })}
            />
          </div>

          <div className="field">
            <label htmlFor={`${contentKey}-form-readmore`}>
              Optional Reference Link / PDF URL
            </label>
            <input
              id={`${contentKey}-form-readmore`}
              type="text"
              placeholder="https://..."
              value={form.readMore}
              onChange={(e) => setForm({ ...form, readMore: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor={`${contentKey}-form-desc`}>Description</label>
          <textarea
            id={`${contentKey}-form-desc`}
            rows={4}
            placeholder="Summary of the newsletter item"
            value={form.desc}
            onChange={(e) => setForm({ ...form, desc: e.target.value })}
          />
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn"
            disabled={
              savingKey === contentKey || savingKey === "newsletter.entries"
            }>
            {savingKey === contentKey || savingKey === "newsletter.entries"
              ? "Publishing…"
              : editingIndex !== null
                ? `Update & Publish ${itemLabel}`
                : `Publish ${itemLabel}`}
          </button>
          {editingIndex !== null && (
            <button type="button" className="btn btn-ghost" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <h3 style={{ marginTop: 24 }}>
        All {itemLabel}s ({items.length})
      </h3>
      {items.length === 0 ? (
        <p className="empty">No items added yet.</p>
      ) : (
        <table className="data">
          <thead>
            <tr>
              <th>Title</th>
              <th>Section &amp; Date</th>
              <th>Summary</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={item.id ?? idx}>
                <td>
                  <strong>{item.title || "Untitled item"}</strong>
                  {item.subtitle ? (
                    <>
                      <br />
                      <span className="muted">{item.subtitle}</span>
                    </>
                  ) : null}
                </td>
                <td className="muted">
                  {item.category || "General"}
                  {item.date ? ` · ${item.date}` : ""}
                </td>
                <td className="muted">{item.desc || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => startEdit(idx)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(idx)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function HeroShowcaseEditorSection({
  bgRaw,
  reelsRaw,
  tickerRaw,
  onUpdateKey,
  onSaveSection,
  savingKey,
}) {
  const { items: bgList } = parseJsonArraySafe(bgRaw || "[]");
  const { data: reelsObj } = parseJsonObjectSafe(reelsRaw || "{}");
  const { items: tickerList } = parseJsonArraySafe(tickerRaw || "[]");

  const [bgImage, setBgImage] = useState("");
  const [bgAlt, setBgAlt] = useState("");

  const [reelSide, setReelSide] = useState("reel1");
  const [reelImage, setReelImage] = useState("");
  const [reelCaption, setReelCaption] = useState("");

  const [tickerText, setTickerText] = useState("");

  const reel1Items = Array.isArray(reelsObj.reel1) ? reelsObj.reel1 : [];
  const reel2Items = Array.isArray(reelsObj.reel2) ? reelsObj.reel2 : [];

  async function addBackground(e) {
    e.preventDefault();
    if (!bgImage.trim()) return;
    const next = [
      ...bgList,
      {
        id: Date.now(),
        image: bgImage.trim(),
        alt: bgAlt.trim() || "Hero slide",
      },
    ];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("home.heroBackgrounds", serialized);
    setBgImage("");
    setBgAlt("");
    await onSaveSection("home.heroBackgrounds", serialized);
  }

  async function removeBackground(index) {
    const next = bgList.filter((_, i) => i !== index);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("home.heroBackgrounds", serialized);
    await onSaveSection("home.heroBackgrounds", serialized);
  }

  async function addReelFrame(e) {
    e.preventDefault();
    if (!reelImage.trim()) return;
    const currentSide = Array.isArray(reelsObj[reelSide])
      ? reelsObj[reelSide]
      : [];
    const nextReels = {
      reel1: reel1Items,
      reel2: reel2Items,
      [reelSide]: [
        ...currentSide,
        {
          id: Date.now(),
          image: reelImage.trim(),
          caption: reelCaption.trim(),
        },
      ],
    };
    const serialized = JSON.stringify(nextReels, null, 2);
    onUpdateKey("home.heroReels", serialized);
    setReelImage("");
    setReelCaption("");
    await onSaveSection("home.heroReels", serialized);
  }

  async function removeReelFrame(side, index) {
    const currentSide = Array.isArray(reelsObj[side]) ? reelsObj[side] : [];
    const nextReels = {
      reel1: reel1Items,
      reel2: reel2Items,
      [side]: currentSide.filter((_, i) => i !== index),
    };
    const serialized = JSON.stringify(nextReels, null, 2);
    onUpdateKey("home.heroReels", serialized);
    await onSaveSection("home.heroReels", serialized);
  }

  async function addTickerItem(e) {
    e.preventDefault();
    if (!tickerText.trim()) return;
    const next = [...tickerList, tickerText.trim()];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("home.heroTicker", serialized);
    setTickerText("");
    await onSaveSection("home.heroTicker", serialized);
  }

  async function removeTickerItem(index) {
    const next = tickerList.filter((_, i) => i !== index);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("home.heroTicker", serialized);
    await onSaveSection("home.heroTicker", serialized);
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">
          home.heroShowcase (Backgrounds, Camera Reels &amp; Ticker)
        </code>
      </header>
      <p className="muted">
        Customize the Home page scrolling background images, the 2 vertical
        camera reels, and the bottom scrolling ticker highlights.
      </p>

      {/* A. Scrolling Background Images */}
      <h3 style={{ marginTop: 18 }}>
        1. Hero Background Slideshow Images ({bgList.length})
      </h3>
      <form onSubmit={addBackground} className="inline">
        <div className="grid-2">
          <div className="field">
            <label htmlFor="hero-bg-url">Background Image URL *</label>
            <input
              id="hero-bg-url"
              type="text"
              required
              placeholder="/assets/sohini.jpg or https://..."
              value={bgImage}
              onChange={(e) => setBgImage(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="hero-bg-alt">Caption / Alt Text</label>
            <input
              id="hero-bg-alt"
              type="text"
              placeholder="e.g. AI Research Laboratory"
              value={bgAlt}
              onChange={(e) => setBgAlt(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          className="btn btn-sm"
          disabled={savingKey === "home.heroBackgrounds"}>
          Add Background Slide
        </button>
      </form>
      {bgList.length > 0 && (
        <table className="data" style={{ marginTop: 10 }}>
          <tbody>
            {bgList.map((item, idx) => (
              <tr key={item?.id ?? idx}>
                <td>{typeof item === "string" ? item : item.image}</td>
                <td className="muted">
                  {typeof item === "string" ? "" : item.alt}
                </td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeBackground(idx)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* B. Camera Reels (Reel 1 & Reel 2) */}
      <h3 style={{ marginTop: 24 }}>
        2. Camera Reels (Reel 1: {reel1Items.length} frames · Reel 2:{" "}
        {reel2Items.length} frames)
      </h3>
      <form onSubmit={addReelFrame} className="inline">
        <div className="grid-2">
          <div className="field">
            <label htmlFor="hero-reel-select">Select Camera Reel</label>
            <select
              id="hero-reel-select"
              value={reelSide}
              onChange={(e) => setReelSide(e.target.value)}>
              <option value="reel1">Left Camera Reel (Scrolls Up)</option>
              <option value="reel2">Right Camera Reel (Scrolls Down)</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="hero-reel-img">Frame Image URL *</label>
            <input
              id="hero-reel-img"
              type="text"
              required
              placeholder="/assets/... or https://..."
              value={reelImage}
              onChange={(e) => setReelImage(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="hero-reel-cap">Frame Caption</label>
            <input
              id="hero-reel-cap"
              type="text"
              placeholder="e.g. Smart India Hackathon Winners"
              value={reelCaption}
              onChange={(e) => setReelCaption(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          className="btn btn-sm"
          disabled={savingKey === "home.heroReels"}>
          Add Frame to {reelSide === "reel1" ? "Left Reel" : "Right Reel"}
        </button>
      </form>
      {(reel1Items.length > 0 || reel2Items.length > 0) && (
        <table className="data" style={{ marginTop: 10 }}>
          <thead>
            <tr>
              <th>Reel</th>
              <th>Caption</th>
              <th>Image</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {reel1Items.map((f, idx) => (
              <tr key={`r1-${f?.id ?? idx}`}>
                <td>Left Reel</td>
                <td>{f.caption || "—"}</td>
                <td className="muted">{f.image}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeReelFrame("reel1", idx)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {reel2Items.map((f, idx) => (
              <tr key={`r2-${f?.id ?? idx}`}>
                <td>Right Reel</td>
                <td>{f.caption || "—"}</td>
                <td className="muted">{f.image}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeReelFrame("reel2", idx)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* C. Bottom Scrolling Ticker */}
      <h3 style={{ marginTop: 24 }}>
        3. Bottom Scrolling Ticker Items ({tickerList.length})
      </h3>
      <form onSubmit={addTickerItem} className="inline cols">
        <div className="field">
          <label htmlFor="hero-ticker-input">Ticker Highlight Text *</label>
          <input
            id="hero-ticker-input"
            type="text"
            required
            placeholder="e.g. ★ 98% Placement Record"
            value={tickerText}
            onChange={(e) => setTickerText(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="btn btn-sm"
          disabled={savingKey === "home.heroTicker"}>
          Add Ticker Item
        </button>
      </form>
      {tickerList.length > 0 && (
        <table className="data" style={{ marginTop: 10 }}>
          <tbody>
            {tickerList.map((txt, idx) => (
              <tr key={idx}>
                <td>★ {typeof txt === "string" ? txt : txt.text}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => removeTickerItem(idx)}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ─── 4. Site Content Keys + "Create a New Key" at the Very End ───────────── */

function ContentEditor({ token }) {
  const [content, setContent] = useState({});
  const [drafts, setDrafts] = useState({});
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("{}");
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [savingKey, setSavingKey] = useState("");
  const [loading, setLoading] = useState(true);

  const DEDICATED_KEYS = new Set([
    "department.activityItems",
    "caads.coordinator",
    "caads.bearers",
    "placements.stats",
    "placements.highlights",
    "placements.recruiters",
  ]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(getApiUrl("/api/content"), {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const loaded = data?.content ?? {};
        setContent(loaded);
        const initialDrafts = {};
        for (const [k, v] of Object.entries(loaded)) {
          initialDrafts[k] = JSON.stringify(v, null, 2);
        }
        setDrafts(initialDrafts);
      })
      .catch((err) => {
        if (!active) return;
        setStatus({
          type: "error",
          msg: err.message || "Failed to load content keys.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function persistKeyValue(key, rawJson) {
    setSavingKey(key);
    setStatus({ type: "", msg: "" });
    try {
      const parsed = JSON.parse(rawJson);
      const res = await fetch(
        getApiUrl(`/api/content/${encodeURIComponent(key)}`),
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ value: parsed }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Failed to save ${key}`);
      }
      setContent((prev) => ({ ...prev, [key]: parsed }));
      setDrafts((prev) => ({
        ...prev,
        [key]: JSON.stringify(parsed, null, 2),
      }));
      setStatus({ type: "ok", msg: `Saved "${key}" successfully.` });
    } catch (err) {
      setStatus({
        type: "error",
        msg: err.message || `Invalid JSON or save error for "${key}".`,
      });
    } finally {
      setSavingKey("");
    }
  }

  async function deleteKey(key) {
    if (!window.confirm(`Delete content key "${key}"?`)) return;
    setSavingKey(key);
    setStatus({ type: "", msg: "" });
    try {
      const res = await fetch(
        getApiUrl(`/api/content/${encodeURIComponent(key)}`),
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Failed to delete ${key}`);
      }
      setContent((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      setStatus({ type: "ok", msg: `Deleted "${key}".` });
    } catch (err) {
      setStatus({
        type: "error",
        msg: err.message || `Failed to delete "${key}".`,
      });
    } finally {
      setSavingKey("");
    }
  }

  async function addKey(e) {
    e.preventDefault();
    const trimmed = newKey.trim();
    if (!trimmed) return;
    await persistKeyValue(trimmed, newValue);
    setNewKey("");
    setNewValue("{}");
  }

  const genericKeys = Object.keys(drafts)
    .filter((k) => !DEDICATED_KEYS.has(k))
    .sort();

  if (loading) {
    return <p className="muted">Loading site content sections...</p>;
  }

  return (
    <div className="content-editor">
      {status.msg && (
        <div
          className={`banner ${status.type === "error" ? "error" : "ok"}`}
          style={{ marginBottom: 18 }}>
          {status.msg}
        </div>
      )}

      {/* 1. Department Activities & CAADS Events */}
      <DepartmentActivitiesSection
        raw={drafts["department.activityItems"] ?? "{}"}
        saving={savingKey === "department.activityItems"}
        onChange={(val) =>
          setDrafts((prev) => ({ ...prev, "department.activityItems": val }))
        }
        onSave={() =>
          persistKeyValue(
            "department.activityItems",
            drafts["department.activityItems"] ?? "{}",
          )
        }
      />

      {/* 2. CAADS Faculty Coordinator & Office Bearers */}
      <CaadsBearersSection
        coordinatorRaw={drafts["caads.coordinator"] ?? "{}"}
        bearersRaw={drafts["caads.bearers"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onUpdateKey={(k, val) => setDrafts((prev) => ({ ...prev, [k]: val }))}
      />

      {/* 3. Placements Statistics, Highlights & Recruiting Companies */}
      <PlacementsManagerSection
        statsRaw={drafts["placements.stats"] ?? "[]"}
        highlightsRaw={drafts["placements.highlights"] ?? "[]"}
        recruitersRaw={drafts["placements.recruiters"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onUpdateKey={(k, val) => setDrafts((prev) => ({ ...prev, [k]: val }))}
      />

      {/* 4. Remaining Content Keys (Raw JSON Editors) */}
      {genericKeys.map((key) => {
        const isDirty =
          drafts[key] !== JSON.stringify(content[key] ?? null, null, 2);
        return (
          <div key={key} className="content-key" style={SECTION_BOX_STYLE}>
            <header
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 10,
              }}>
              <code className="keyname">{key}</code>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={savingKey === key || !isDirty}
                  onClick={() => persistKeyValue(key, drafts[key])}>
                  {savingKey === key ? "Saving..." : "Save"}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={savingKey === key}
                  onClick={() => deleteKey(key)}>
                  Delete
                </button>
              </div>
            </header>
            <textarea
              rows={8}
              style={{
                width: "100%",
                fontFamily: "monospace",
                fontSize: "0.86rem",
              }}
              value={drafts[key] ?? ""}
              onChange={(e) =>
                setDrafts((prev) => ({ ...prev, [key]: e.target.value }))
              }
            />
          </div>
        );
      })}

      {/* 5. Add New Content Key */}
      <form onSubmit={addKey} className="content-key" style={SECTION_BOX_STYLE}>
        <header style={{ marginBottom: 10 }}>
          <strong>Add New Content Key</strong>
        </header>
        <div className="grid-2">
          <div className="field">
            <label>Key Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. department.announcements"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Initial JSON Value *</label>
            <input
              type="text"
              required
              placeholder='e.g. [] or {"title": "..."}'
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          className="btn btn-sm"
          disabled={Boolean(savingKey)}>
          Create Key
        </button>
      </form>
    </div>
  );
}

/* ─── Dashboard shell ─────────────────────────────────────────────────────── */

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const [ready, setReady] = useState(false);
  const [flashMsg, setFlashMsg] = useState(null);
  const timerRef = useRef(null);

  const userId = user?.id;
  const userRole = user?.role;

  useEffect(() => {
    if (!isLoggedIn() || !userId || !ALLOWED_ADMIN_ROLES.has(userRole)) {
      logout();
      navigate("/", { replace: true });
      return;
    }
    apiRequest("/api/auth/me")
      .then((data) => {
        if (!data?.user || !ALLOWED_ADMIN_ROLES.has(data.user.role)) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setReady(true);
      })
      .catch(() => {
        logout();
        navigate("/", { replace: true });
      });
  }, [navigate, userId, userRole]);

  const flashFn = useCallback((text, ok = true) => {
    setFlashMsg({ text, ok });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFlashMsg(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const onErr = useCallback(
    async (promise) => {
      try {
        return await promise;
      } catch (err) {
        flashFn(err.message, false);
        throw err;
      }
    },
    [flashFn],
  );

  if (!ready || !user || !ALLOWED_ADMIN_ROLES.has(user.role)) return null;

  const isAdmin = ALLOWED_ADMIN_ROLES.has(user.role);

  return (
    <div className="dash-shell">
      <Navbar />
      <main className="wrap">
        <h1 className="page-title">
          {user.role === "SUPER_ADMIN"
            ? "Super Admin Workspace"
            : "Department Admin Workspace"}
        </h1>
        <p className="page-sub">
          {user.role === "SUPER_ADMIN"
            ? "Full administrative control over department events, directory, users, and site content."
            : "Manage department faculty directory, newsletter, service-learning, and department activities."}
        </p>
        {flashMsg && (
          <div className={`alert ${flashMsg.ok ? "ok" : "error"}`}>
            {flashMsg.text}
          </div>
        )}

        {/* 1. Create admin accounts */}
        {isAdmin && (
          <InvitationsPanel user={user} onErr={onErr} flashFn={flashFn} />
        )}

        {/* 2. Display administrator accounts */}
        {isAdmin && <UsersPanel user={user} onErr={onErr} flashFn={flashFn} />}

        {/* 3. Faculty directory add fields + faculty directory table */}
        {isAdmin && <DirectoryPanel onErr={onErr} flashFn={flashFn} />}

        {/* 4. All created keys + Create a New Key at the very end */}
        {isAdmin && (
          <ContentEditor onErr={onErr} flashFn={flashFn} userRole={user.role} />
        )}
      </main>
    </div>
  );
}
