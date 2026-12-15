import OptimizedImage from "../components/OptimizedImage.jsx";
/* Role-adaptive admin dashboard.
-  ADMIN (HOD) → manage admin invites, users, directory,
-                newsletter PDFs, service-learning, toppers, flipbook & department activities
-  SUPER_ADMIN → everything above + full event management + site content editor */
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  apiRequest,
  fetchWithTimeout,
  getStoredUser,
  getToken,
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

/* ─── Reusable Cloudinary / Image & PDF Uploaders ─────────────────────────── */

function CloudinaryImageInput({
  label = "Image",
  value,
  onChange,
  folder = "adse/general",
  placeholder = "Paste image URL or upload a file",
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");
  const inputRef = useRef(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("folder", folder);
      const data = await apiRequest("/api/upload/image", {
        method: "POST",
        formData: fd,
      });
      if (data?.imageUrl) {
        onChange(data.imageUrl);
      } else {
        throw new Error("Upload succeeded but returned no URL.");
      }
    } catch (uploadErr) {
      setErr(uploadErr?.message || "Image upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
        }}>
        <input
          type="text"
          style={{ flex: "1 1 220px" }}
          placeholder={placeholder}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          disabled={uploading}
          onChange={handleFile}
          style={{ maxWidth: 220 }}
        />
      </div>
      {uploading && (
        <span className="muted" style={{ fontSize: "0.82rem" }}>
          Uploading image to Cloudinary…
        </span>
      )}
      {err && (
        <span style={{ color: "#f87171", fontSize: "0.82rem" }}>{err}</span>
      )}
      {value && (
        <div style={{ marginTop: 8 }}>
          <OptimizedImage
            src={resolvePreviewUrl(value)}
            alt="Preview"
            style={{
              maxWidth: 180,
              maxHeight: 110,
              objectFit: "cover",
              borderRadius: 6,
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          />
        </div>
      )}
    </div>
  );
}

function CloudinaryPdfInput({
  value,
  onChange,
  label = "Newsletter PDF *",
  folder = "adse/newsletters",
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");
  const inputRef = useRef(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append(
        "upload_preset",
        import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "adse_uploads",
      );
      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
      if (!cloudName) {
        throw new Error(
          "VITE_CLOUDINARY_CLOUD_NAME is not configured. Paste a direct PDF URL instead.",
        );
      }
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      if (data?.secure_url) {
        onChange(data.secure_url);
      } else {
        throw new Error(data?.error?.message || "PDF upload failed.");
      }
    } catch (uploadErr) {
      setErr(uploadErr?.message || "Failed to upload PDF.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div
        style={{
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          alignItems: "center",
        }}>
        <input
          type="text"
          style={{ flex: "1 1 240px" }}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste PDF URL (/assets/... or https://...) or upload a PDF"
        />
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={uploading}
          style={{ maxWidth: 220 }}
        />
      </div>
      {uploading && (
        <span className="muted" style={{ fontSize: "0.82rem" }}>
          Uploading PDF…
        </span>
      )}
      {err && (
        <span style={{ color: "#f87171", fontSize: "0.82rem" }}>{err}</span>
      )}
      {value && (
        <div style={{ marginTop: 6 }}>
          <a
            href={resolvePreviewUrl(value)}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: "0.84rem", textDecoration: "underline" }}>
            Preview PDF ↗
          </a>
        </div>
      )}
    </div>
  );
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
            Refresh
          </button>{" "}
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={saving || events.length === 0}
            onClick={clearAllEvents}>
            Delete All
          </button>
        </span>
      </header>

      <div className="structured-manager">
        <p className="muted">
          Create, schedule, publish, feature, and manage all department events.
          The 5 latest events automatically appear on the Home page.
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

/* ─── Key Section: department.activities (Structured Text Fields) ────────── */

function DepartmentActivitiesSection({
  value,
  onChange,
  onSaveSection,
  savingKey,
}) {
  const { items, invalidJson } = parseJsonArraySafe(value);
  const [form, setForm] = useState({
    id: null,
    title: "",
    slug: "",
    path: "",
    description: "",
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved department activities data is invalid JSON.
      </p>
    );
  }

  function resetForm() {
    setEditingIndex(null);
    setLocalError("");
    setForm({ id: null, title: "", slug: "", path: "", description: "" });
  }

  function startEdit(index) {
    const target = items[index];
    const isStr = typeof target === "string";
    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: isStr ? Date.now() + index : (target?.id ?? Date.now() + index),
      title: isStr ? target : (target?.title ?? target?.label ?? ""),
      slug: isStr ? "" : (target?.slug ?? ""),
      path: isStr ? "" : (target?.path ?? target?.link ?? ""),
      description: isStr ? "" : (target?.description ?? ""),
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      setLocalError("Activity title is required.");
      return;
    }

    const generatedSlug =
      form.slug.trim() ||
      trimmedTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const nextItem = {
      id: form.id ?? Date.now(),
      title: trimmedTitle,
      slug: generatedSlug,
      path: form.path.trim(),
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
      await onSaveSection("department.activities", serialized);
    }
  }

  async function handleDelete(index) {
    const target = items[index];
    const label =
      (typeof target === "string" ? target : target?.title || target?.label) ||
      `Activity #${index + 1}`;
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
      await onSaveSection("department.activities", serialized);
    }
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">department.activities</code>
      </header>
      <div className="structured-manager">
        <p className="muted">
          Manage the Department Activities list using structured text fields
          instead of raw JSON.
        </p>

        {localError && (
          <div className="alert error" role="alert">
            {localError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="inline">
          <h3>
            {editingIndex !== null
              ? `Edit Activity #${editingIndex + 1}`
              : "Add Department Activity"}
          </h3>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="dept-act-title">Activity Title *</label>
              <input
                id="dept-act-title"
                type="text"
                required
                placeholder="e.g. Workshops & Seminars"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="dept-act-slug">Category Slug</label>
              <input
                id="dept-act-slug"
                type="text"
                placeholder="e.g. workshops-seminars"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="dept-act-path">Route / Link (Optional)</label>
              <input
                id="dept-act-path"
                type="text"
                placeholder="e.g. /caads or leave blank for modal"
                value={form.path}
                onChange={(e) => setForm({ ...form, path: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="dept-act-desc">Description</label>
            <textarea
              id="dept-act-desc"
              rows={2}
              placeholder="Short summary for this department activity"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="submit"
              className="btn btn-sm"
              disabled={savingKey === "department.activities"}>
              {savingKey === "department.activities"
                ? "Saving…"
                : editingIndex !== null
                  ? "Update Activity"
                  : "Add Activity"}
            </button>
            {editingIndex !== null && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        {items.length > 0 && (
          <table className="data" style={{ marginTop: 12 }}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Slug / Link</th>
                <th>Description</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const isStr = typeof item === "string";
                const title = isStr ? item : item.title || item.label || "—";
                const slugOrPath = isStr
                  ? "—"
                  : [item.slug, item.path || item.link]
                      .filter(Boolean)
                      .join(" · ") || "—";
                const desc = isStr ? "—" : item.description || "—";

                return (
                  <tr key={item?.id ?? idx}>
                    <td>
                      <strong>{title}</strong>
                    </td>
                    <td className="muted">{slugOrPath}</td>
                    <td className="muted">{desc}</td>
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
          <CloudinaryImageInput
            label="Coordinator Photo"
            value={coordForm.image}
            onChange={(url) => setCoordForm({ ...coordForm, image: url })}
            folder="adse/caads"
          />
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
          <CloudinaryImageInput
            label="Office Bearer Photo"
            value={bearerForm.image}
            onChange={(url) => setBearerForm({ ...bearerForm, image: url })}
            folder="adse/caads"
          />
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

/* ─── Key Section: Department Toppers & Service Learning Flipbook ─────────── */

function ToppersAndGallerySection({
  toppersRaw,
  flipbookRaw,
  onUpdateKey,
  onSaveSection,
  savingKey,
}) {
  const { items: toppers } = parseJsonArraySafe(toppersRaw || "[]");
  const { items: slides } = parseJsonArraySafe(flipbookRaw || "[]");

  const [topperForm, setTopperForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    classGroup: "",
    year: "AY 2025–2026",
    description: "",
    image: "",
  });
  const [editTopperIdx, setEditTopperIdx] = useState(null);

  const [slideForm, setSlideForm] = useState({
    id: null,
    src: "",
  });
  const [editSlideIdx, setEditSlideIdx] = useState(null);

  async function saveTopper(e) {
    e.preventDefault();
    if (!topperForm.title.trim()) return;
    const item = {
      id: topperForm.id ?? Date.now(),
      title: topperForm.title.trim(),
      subtitle: topperForm.subtitle.trim(),
      classGroup: topperForm.classGroup.trim(),
      year: topperForm.year.trim(),
      description: topperForm.description.trim(),
      image: topperForm.image.trim(),
    };
    const next =
      editTopperIdx !== null
        ? toppers.map((t, i) => (i === editTopperIdx ? item : t))
        : [...toppers, item];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("department.toppers", serialized);
    setTopperForm({
      id: null,
      title: "",
      subtitle: "",
      classGroup: "",
      year: "AY 2025–2026",
      description: "",
      image: "",
    });
    setEditTopperIdx(null);
    await onSaveSection("department.toppers", serialized);
  }

  async function deleteTopper(idx) {
    if (!confirm("Delete this topper record?")) return;
    const next = toppers.filter((_, i) => i !== idx);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("department.toppers", serialized);
    await onSaveSection("department.toppers", serialized);
  }

  async function saveSlide(e) {
    e.preventDefault();
    if (!slideForm.src.trim()) return;
    const item = {
      id: slideForm.id ?? Date.now(),
      src: slideForm.src.trim(),
    };
    const next =
      editSlideIdx !== null
        ? slides.map((s, i) => (i === editSlideIdx ? item : s))
        : [...slides, item];
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("service-learning.flipbook", serialized);
    setSlideForm({ id: null, src: "" });
    setEditSlideIdx(null);
    await onSaveSection("service-learning.flipbook", serialized);
  }

  async function deleteSlide(idx) {
    if (!confirm("Remove this Service Learning flipbook spread?")) return;
    const next = slides.filter((_, i) => i !== idx);
    const serialized = JSON.stringify(next, null, 2);
    onUpdateKey("service-learning.flipbook", serialized);
    await onSaveSection("service-learning.flipbook", serialized);
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">
          department.toppers · service-learning.flipbook
        </code>
      </header>
      <p className="muted">
        Upload student photographs for Home Page Department Toppers and
        full-spread photos (images only, no titles) for the Service Learning 3D
        Flipbook Carousel.
      </p>

      {/* A. Department Toppers */}
      <h3 style={{ marginTop: 18 }}>
        1. Department Toppers ({toppers.length})
      </h3>
      <form onSubmit={saveTopper} className="inline">
        <div className="grid-2">
          <div className="field">
            <label>Student Name &amp; Reg. No *</label>
            <input
              type="text"
              required
              placeholder="e.g. Gudisa Vathsalya Reddy (Reg. No: 2262219)"
              value={topperForm.title}
              onChange={(e) =>
                setTopperForm({ ...topperForm, title: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Class / Percentage / CGPA *</label>
            <input
              type="text"
              required
              placeholder="e.g. 8BTCSDS · 90.71% · CGPA 9.01"
              value={topperForm.subtitle}
              onChange={(e) =>
                setTopperForm({ ...topperForm, subtitle: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Programme Group</label>
            <input
              type="text"
              placeholder="e.g. BTech CSE (Data Science)"
              value={topperForm.classGroup}
              onChange={(e) =>
                setTopperForm({ ...topperForm, classGroup: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Academic Year</label>
            <input
              type="text"
              placeholder="e.g. AY 2025–2026"
              value={topperForm.year}
              onChange={(e) =>
                setTopperForm({ ...topperForm, year: e.target.value })
              }
            />
          </div>
          <CloudinaryImageInput
            label="Topper Photograph"
            value={topperForm.image}
            onChange={(url) => setTopperForm({ ...topperForm, image: url })}
            folder="adse/toppers"
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "department.toppers"}>
            {savingKey === "department.toppers"
              ? "Saving…"
              : editTopperIdx !== null
                ? "Update Topper"
                : "Add Topper"}
          </button>
          {editTopperIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditTopperIdx(null);
                setTopperForm({
                  id: null,
                  title: "",
                  subtitle: "",
                  classGroup: "",
                  year: "AY 2025–2026",
                  description: "",
                  image: "",
                });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {toppers.length > 0 && (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Topper</th>
              <th>Score &amp; Class</th>
              <th>Year</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {toppers.map((t, idx) => (
              <tr key={t.id ?? idx}>
                <td>
                  {t.image && (
                    <OptimizedImage
                      className="thumb"
                      src={resolvePreviewUrl(t.image)}
                      alt=""
                    />
                  )}
                  <strong>{t.title}</strong>
                </td>
                <td>{t.subtitle || "—"}</td>
                <td className="muted">{t.year || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditTopperIdx(idx);
                      setTopperForm({
                        id: t.id ?? Date.now() + idx,
                        title: t.title || "",
                        subtitle: t.subtitle || "",
                        classGroup: t.classGroup || "",
                        year: t.year || "",
                        description: t.description || "",
                        image: t.image || "",
                      });
                    }}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteTopper(idx)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* B. Service Learning 3D Flipbook Spreads (Images Only — No Titles) */}
      <h3 style={{ marginTop: 28 }}>
        2. Service Learning 3D Flipbook Spreads ({slides.length})
      </h3>
      <form onSubmit={saveSlide} className="inline">
        <div className="grid-2">
          <CloudinaryImageInput
            label="Spread Photo *"
            value={slideForm.src}
            onChange={(url) => setSlideForm({ ...slideForm, src: url })}
            folder="adse/service-learning"
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "service-learning.flipbook"}>
            {savingKey === "service-learning.flipbook"
              ? "Saving…"
              : editSlideIdx !== null
                ? "Update Spread"
                : "Add Flipbook Spread"}
          </button>
          {editSlideIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditSlideIdx(null);
                setSlideForm({ id: null, src: "" });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {slides.length > 0 && (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Spread #</th>
              <th>Preview</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {slides.map((s, idx) => (
              <tr key={s.id ?? idx}>
                <td>Spread #{idx + 1}</td>
                <td>
                  <OptimizedImage
                    className="thumb"
                    src={resolvePreviewUrl(s.src || s.image)}
                    alt=""
                  />
                </td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditSlideIdx(idx);
                      setSlideForm({
                        id: s.id ?? Date.now() + idx,
                        src: s.src || s.image || "",
                      });
                    }}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteSlide(idx)}>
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

function PlacementsManagerSection({
  statsRaw,
  highlightsRaw,
  recruitersRaw,
  onUpdateKey,
  onSaveSection,
  savingKey,
}) {
  const { items: statsList } = parseJsonArraySafe(statsRaw || "[]");
  const { items: highlightsList } = parseJsonArraySafe(highlightsRaw || "[]");
  const { items: recruitersList } = parseJsonArraySafe(recruitersRaw || "[]");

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
          <CloudinaryImageInput
            label="Company Logo"
            value={recForm.logo}
            onChange={(url) => setRecForm({ ...recForm, logo: url })}
            folder="adse/recruiters"
            placeholder="/assets/recruiters/siemens-healthineers.png"
          />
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
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">service-learning.projects</code>
      </header>
      <div className="structured-manager">
        <p className="muted">
          Add, edit, and remove Service Learning partners and community
          projects.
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

            <CloudinaryImageInput
              label="Partner / Project Photo"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
              folder="adse/service-learning"
            />
          </div>

          <div className="field">
            <label htmlFor="sl-form-desc">Description</label>
            <textarea
              id="sl-form-desc"
              rows={3}
              placeholder="Describe the community initiative and student contribution"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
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
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetForm}>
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
    </div>
  );
}

/* ─── Key Section: newsletter.pdfs (Single Section — PDF Editions Only) ───── */

function NewsletterPdfsSection({ value, onChange, onSaveSection, savingKey }) {
  const { items, invalidJson } = parseJsonArraySafe(value);
  const [form, setForm] = useState({
    id: null,
    title: "",
    issueDate: "",
    pdfUrl: "",
  });
  const [editingIndex, setEditingIndex] = useState(null);
  const [localError, setLocalError] = useState("");

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved newsletter PDFs data is invalid JSON.
      </p>
    );
  }

  function resetForm() {
    setEditingIndex(null);
    setLocalError("");
    setForm({ id: null, title: "", issueDate: "", pdfUrl: "" });
  }

  function startEdit(index) {
    const target = items[index];
    setEditingIndex(index);
    setLocalError("");
    setForm({
      id: target?.id ?? Date.now() + index,
      title: target?.title ?? "",
      issueDate: target?.issueDate ?? target?.date ?? "",
      pdfUrl: target?.pdfUrl ?? target?.downloadPdf ?? "",
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");

    if (!form.title.trim()) {
      setLocalError("Newsletter title is required.");
      return;
    }
    if (!form.pdfUrl.trim()) {
      setLocalError("Please upload a PDF or paste its URL.");
      return;
    }

    const nextItem = {
      id: form.id ?? Date.now(),
      title: form.title.trim(),
      issueDate: form.issueDate.trim(),
      pdfUrl: form.pdfUrl.trim(),
    };

    const nextList =
      editingIndex !== null
        ? items.map((item, idx) => (idx === editingIndex ? nextItem : item))
        : [...items, nextItem];

    const serialized = JSON.stringify(nextList, null, 2);
    onChange(serialized);
    resetForm();
    if (onSaveSection) {
      await onSaveSection("newsletter.pdfs", serialized);
    }
  }

  async function handleDelete(index) {
    const target = items[index];
    const label = target?.title?.trim() || `Newsletter #${index + 1}`;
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
      await onSaveSection("newsletter.pdfs", serialized);
    }
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">newsletter.pdfs</code>
      </header>
      <div className="structured-manager">
        <p className="muted">
          Upload and publish PDF versions of the department newsletter. Only
          this single PDF section is displayed on the public Newsletter page.
        </p>

        {localError && (
          <div className="alert error" role="alert">
            {localError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="inline">
          <h3>
            {editingIndex !== null
              ? `Edit Newsletter PDF #${editingIndex + 1}`
              : "Add Newsletter PDF Edition"}
          </h3>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="nl-pdf-title">Newsletter Title *</label>
              <input
                id="nl-pdf-title"
                type="text"
                required
                placeholder="e.g. ADSE Chronicle — Vol. 4, Issue 1"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="nl-pdf-date">Issue / Month &amp; Year</label>
              <input
                id="nl-pdf-date"
                type="text"
                placeholder="e.g. December 2026"
                value={form.issueDate}
                onChange={(e) =>
                  setForm({ ...form, issueDate: e.target.value })
                }
              />
            </div>
          </div>

          <CloudinaryPdfInput
            label="Newsletter PDF File *"
            value={form.pdfUrl}
            onChange={(url) => setForm({ ...form, pdfUrl: url })}
            folder="adse/newsletters"
          />

          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <button
              type="submit"
              className="btn"
              disabled={savingKey === "newsletter.pdfs"}>
              {savingKey === "newsletter.pdfs"
                ? "Publishing…"
                : editingIndex !== null
                  ? "Update & Publish PDF"
                  : "Publish Newsletter PDF"}
            </button>
            {editingIndex !== null && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <h3 style={{ marginTop: 22 }}>
          Published Newsletter PDFs ({items.length})
        </h3>
        {items.length === 0 ? (
          <p className="empty">No newsletter PDFs published yet.</p>
        ) : (
          <table className="data" style={{ marginTop: 12 }}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Issue / Date</th>
                <th>PDF Link</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id ?? idx}>
                  <td>
                    <strong>{item.title || `Edition #${idx + 1}`}</strong>
                  </td>
                  <td className="muted">
                    {item.issueDate || item.date || "—"}
                  </td>
                  <td>
                    {item.pdfUrl ? (
                      <a
                        href={resolvePreviewUrl(item.pdfUrl)}
                        target="_blank"
                        rel="noopener noreferrer">
                        Open PDF ↗
                      </a>
                    ) : (
                      "—"
                    )}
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
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ─── Key Section: department.bestPractices (Structured Form Editor) ───────── */

function BestPracticesSection({ value, onChange, onSaveSection, savingKey }) {
  const { data: parsedObj, invalidJson } = parseJsonObjectSafe(value || "{}");
  const overview =
    typeof parsedObj.overview === "string" ? parsedObj.overview : "";
  const practices = Array.isArray(parsedObj.practices)
    ? parsedObj.practices
    : [];
  const certifications = Array.isArray(parsedObj.certifications)
    ? parsedObj.certifications
    : [];

  const [overviewDraft, setOverviewDraft] = useState(overview);
  const [practiceForm, setPracticeForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    description: "",
  });
  const [editPracticeIdx, setEditPracticeIdx] = useState(null);

  const [certForm, setCertForm] = useState({
    id: null,
    name: "",
    provider: "",
    semester: "",
    description: "",
  });
  const [editCertIdx, setEditCertIdx] = useState(null);

  useEffect(() => {
    setOverviewDraft(overview);
  }, [overview]);

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved Best Practices data is invalid JSON.
      </p>
    );
  }

  async function persistAll(nextOverview, nextPractices, nextCerts) {
    const serialized = JSON.stringify(
      {
        overview: nextOverview,
        practices: nextPractices,
        certifications: nextCerts,
      },
      null,
      2,
    );
    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection("department.bestPractices", serialized);
    }
  }

  async function handleSaveOverview(e) {
    e.preventDefault();
    await persistAll(overviewDraft.trim(), practices, certifications);
  }

  async function handleSavePractice(e) {
    e.preventDefault();
    if (!practiceForm.title.trim()) return;
    const item = {
      id: practiceForm.id ?? `bp-${Date.now()}`,
      title: practiceForm.title.trim(),
      subtitle: practiceForm.subtitle.trim(),
      description: practiceForm.description.trim(),
    };
    const nextPractices =
      editPracticeIdx !== null
        ? practices.map((p, i) => (i === editPracticeIdx ? item : p))
        : [...practices, item];
    setPracticeForm({ id: null, title: "", subtitle: "", description: "" });
    setEditPracticeIdx(null);
    await persistAll(overviewDraft, nextPractices, certifications);
  }

  async function handleDeletePractice(idx) {
    if (!confirm("Delete this best practice pillar?")) return;
    const nextPractices = practices.filter((_, i) => i !== idx);
    if (editPracticeIdx === idx) {
      setEditPracticeIdx(null);
      setPracticeForm({ id: null, title: "", subtitle: "", description: "" });
    }
    await persistAll(overviewDraft, nextPractices, certifications);
  }

  async function handleSaveCert(e) {
    e.preventDefault();
    if (!certForm.name.trim()) return;
    const item = {
      id: certForm.id ?? `cert-${Date.now()}`,
      name: certForm.name.trim(),
      provider: certForm.provider.trim(),
      semester: certForm.semester.trim(),
      description: certForm.description.trim(),
    };
    const nextCerts =
      editCertIdx !== null
        ? certifications.map((c, i) => (i === editCertIdx ? item : c))
        : [...certifications, item];
    setCertForm({
      id: null,
      name: "",
      provider: "",
      semester: "",
      description: "",
    });
    setEditCertIdx(null);
    await persistAll(overviewDraft, practices, nextCerts);
  }

  async function handleDeleteCert(idx) {
    if (!confirm("Delete this certification pathway?")) return;
    const nextCerts = certifications.filter((_, i) => i !== idx);
    if (editCertIdx === idx) {
      setEditCertIdx(null);
      setCertForm({
        id: null,
        name: "",
        provider: "",
        semester: "",
        description: "",
      });
    }
    await persistAll(overviewDraft, practices, nextCerts);
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">department.bestPractices</code>
      </header>
      <p className="muted">
        Manage the Department Best Practices overview, coding &amp; pedagogy
        pillars, and Microsoft Azure / AWS certification pathways.
      </p>

      {/* 1. Overview */}
      <form onSubmit={handleSaveOverview} className="inline">
        <h3>1. Overview Summary</h3>
        <div className="field">
          <textarea
            rows={2}
            value={overviewDraft}
            onChange={(e) => setOverviewDraft(e.target.value)}
            placeholder="Overall department best practices summary..."
          />
        </div>
        <button
          type="submit"
          className="btn btn-sm"
          disabled={savingKey === "department.bestPractices"}>
          {savingKey === "department.bestPractices"
            ? "Saving…"
            : "Save Overview"}
        </button>
      </form>

      {/* 2. Best Practice Pillars */}
      <form
        onSubmit={handleSavePractice}
        className="inline"
        style={{ marginTop: 22 }}>
        <h3>
          {editPracticeIdx !== null
            ? `Edit Best Practice #${editPracticeIdx + 1}`
            : `2. Best Practice Pillars (${practices.length})`}
        </h3>
        <div className="grid-2">
          <div className="field">
            <label>Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Daily Coding Challenge"
              value={practiceForm.title}
              onChange={(e) =>
                setPracticeForm({ ...practiceForm, title: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Subtitle / Tag</label>
            <input
              type="text"
              placeholder="e.g. Mandatory Daily Technical & DSA Practice"
              value={practiceForm.subtitle}
              onChange={(e) =>
                setPracticeForm({ ...practiceForm, subtitle: e.target.value })
              }
            />
          </div>
        </div>
        <div className="field">
          <label>Description</label>
          <textarea
            rows={2}
            placeholder="Describe the practice and student outcomes..."
            value={practiceForm.description}
            onChange={(e) =>
              setPracticeForm({ ...practiceForm, description: e.target.value })
            }
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "department.bestPractices"}>
            {editPracticeIdx !== null ? "Update Pillar" : "Add Pillar"}
          </button>
          {editPracticeIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditPracticeIdx(null);
                setPracticeForm({
                  id: null,
                  title: "",
                  subtitle: "",
                  description: "",
                });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {practices.length > 0 && (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Pillar</th>
              <th>Subtitle</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {practices.map((p, idx) => (
              <tr key={p.id ?? idx}>
                <td>
                  <strong>{p.title}</strong>
                </td>
                <td className="muted">{p.subtitle || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditPracticeIdx(idx);
                      setPracticeForm({
                        id: p.id ?? `bp-${Date.now() + idx}`,
                        title: p.title || "",
                        subtitle: p.subtitle || "",
                        description: p.description || "",
                      });
                    }}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeletePractice(idx)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* 3. Certifications */}
      <form
        onSubmit={handleSaveCert}
        className="inline"
        style={{ marginTop: 24 }}>
        <h3>
          {editCertIdx !== null
            ? `Edit Certification #${editCertIdx + 1}`
            : `3. Industry & Value-Added Certifications (${certifications.length})`}
        </h3>
        <div className="grid-2">
          <div className="field">
            <label>Certification Pathway Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. AI-901 Azure AI Fundamentals → AI-103..."
              value={certForm.name}
              onChange={(e) =>
                setCertForm({ ...certForm, name: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Provider</label>
            <input
              type="text"
              placeholder="e.g. Microsoft Azure / AWS"
              value={certForm.provider}
              onChange={(e) =>
                setCertForm({ ...certForm, provider: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Track / Semester</label>
            <input
              type="text"
              placeholder="e.g. Role-Based AI Pathway"
              value={certForm.semester}
              onChange={(e) =>
                setCertForm({ ...certForm, semester: e.target.value })
              }
            />
          </div>
          <div className="field">
            <label>Description</label>
            <input
              type="text"
              placeholder="Short pathway summary"
              value={certForm.description}
              onChange={(e) =>
                setCertForm({ ...certForm, description: e.target.value })
              }
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "department.bestPractices"}>
            {editCertIdx !== null
              ? "Update Certification"
              : "Add Certification"}
          </button>
          {editCertIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditCertIdx(null);
                setCertForm({
                  id: null,
                  name: "",
                  provider: "",
                  semester: "",
                  description: "",
                });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {certifications.length > 0 && (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Pathway</th>
              <th>Provider</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {certifications.map((c, idx) => (
              <tr key={c.id ?? idx}>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td className="muted">{c.provider || "—"}</td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditCertIdx(idx);
                      setCertForm({
                        id: c.id ?? `cert-${Date.now() + idx}`,
                        name: c.name || "",
                        provider: c.provider || "",
                        semester: c.semester || "",
                        description: c.description || "",
                      });
                    }}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteCert(idx)}>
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

/* ─── Key Section: department.testimonials (Structured Form Editor) ───────── */

function TestimonialsSection({ value, onChange, onSaveSection, savingKey }) {
  const { items, invalidJson } = parseJsonArraySafe(value || "[]");
  const [form, setForm] = useState({
    id: null,
    name: "",
    programme: "",
    placement: "",
    quote: "",
  });
  const [editIdx, setEditIdx] = useState(null);

  if (invalidJson) {
    return (
      <p className="alert error" role="alert">
        The saved Testimonials data is invalid JSON.
      </p>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) return;
    const item = {
      id: form.id ?? `alum-${Date.now()}`,
      name: form.name.trim(),
      programme: form.programme.trim(),
      placement: form.placement.trim(),
      quote: form.quote.trim(),
    };
    const next =
      editIdx !== null
        ? items.map((t, i) => (i === editIdx ? item : t))
        : [...items, item];
    const serialized = JSON.stringify(next, null, 2);
    onChange(serialized);
    setForm({ id: null, name: "", programme: "", placement: "", quote: "" });
    setEditIdx(null);
    if (onSaveSection) {
      await onSaveSection("department.testimonials", serialized);
    }
  }

  async function handleDelete(idx) {
    if (!confirm("Delete this alumni testimonial?")) return;
    const next = items.filter((_, i) => i !== idx);
    if (editIdx === idx) {
      setEditIdx(null);
      setForm({ id: null, name: "", programme: "", placement: "", quote: "" });
    }
    const serialized = JSON.stringify(next, null, 2);
    onChange(serialized);
    if (onSaveSection) {
      await onSaveSection("department.testimonials", serialized);
    }
  }

  return (
    <div className="content-key" style={SECTION_BOX_STYLE}>
      <header>
        <code className="keyname">department.testimonials</code>
      </header>
      <p className="muted">
        Manage Alumni &amp; Student Testimonials displayed on the Home page (
        {items.length}).
      </p>

      <form onSubmit={handleSubmit} className="inline">
        <h3>
          {editIdx !== null
            ? `Edit Testimonial #${editIdx + 1}`
            : "Add Alumni Testimonial"}
        </h3>
        <div className="grid-2">
          <div className="field">
            <label>Alumni / Student Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Anmol Singh"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Programme &amp; Batch</label>
            <input
              type="text"
              placeholder="e.g. B.Tech AIML · Batch 2022–2026"
              value={form.programme}
              onChange={(e) => setForm({ ...form, programme: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Role / Placement Company</label>
            <input
              type="text"
              placeholder="e.g. AI Analyst, KPMG"
              value={form.placement}
              onChange={(e) => setForm({ ...form, placement: e.target.value })}
            />
          </div>
        </div>
        <div className="field">
          <label>Testimonial Quote *</label>
          <textarea
            rows={3}
            required
            placeholder="Write the alumni experience and feedback..."
            value={form.quote}
            onChange={(e) => setForm({ ...form, quote: e.target.value })}
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            className="btn btn-sm"
            disabled={savingKey === "department.testimonials"}>
            {savingKey === "department.testimonials"
              ? "Saving…"
              : editIdx !== null
                ? "Update Testimonial"
                : "Add Testimonial"}
          </button>
          {editIdx !== null && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setEditIdx(null);
                setForm({
                  id: null,
                  name: "",
                  programme: "",
                  placement: "",
                  quote: "",
                });
              }}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {items.length > 0 && (
        <table className="data" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Alumni</th>
              <th>Placement</th>
              <th>Quote</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((t, idx) => (
              <tr key={t.id ?? idx}>
                <td>
                  <strong>{t.name}</strong>
                  <br />
                  <span className="muted">{t.programme || "—"}</span>
                </td>
                <td className="muted">{t.placement || "—"}</td>
                <td className="muted">
                  {t.quote?.length > 90
                    ? `${t.quote.slice(0, 90)}…`
                    : t.quote || "—"}
                </td>
                <td className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setEditIdx(idx);
                      setForm({
                        id: t.id ?? `alum-${Date.now() + idx}`,
                        name: t.name || "",
                        programme: t.programme || "",
                        placement: t.placement || "",
                        quote: t.quote || "",
                      });
                    }}>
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

/* ─── 4. Site Content Keys + "Create a New Key" at the Very End ───────────── */

function ContentEditor({ userRole }) {
  const token = getToken();
  const [content, setContent] = useState({});
  const [drafts, setDrafts] = useState({});
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("{}");
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [savingKey, setSavingKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const DEDICATED_KEYS = new Set([
    "department.activities",
    "department.activityItems",
    "caads.coordinator",
    "caads.bearers",
    "placements.stats",
    "placements.highlights",
    "placements.recruiters",
    "department.toppers",
    "service-learning.flipbook",
    "service-learning.projects",
    "newsletter.pdfs",
    "newsletter.entries",
    "newsletter.cards",
    "newsletter.featured",
  ]);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetchWithTimeout(getApiUrl("/api/content"), {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`Failed to load content (${res.status})`);
      }
      const data = await res.json();
      const loaded = data?.content ?? {};
      setContent(loaded);
      const initialDrafts = {};
      for (const [k, v] of Object.entries(loaded)) {
        initialDrafts[k] = JSON.stringify(v, null, 2);
      }
      setDrafts(initialDrafts);
    } catch (err) {
      setLoadError(err?.message || "Failed to load content keys.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  async function persistKeyValue(key, rawJson) {
    setSavingKey(key);
    setStatus({ type: "", msg: "" });
    try {
      const parsed = JSON.parse(rawJson);
      const res = await fetchWithTimeout(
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
      const res = await fetchWithTimeout(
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
    return (
      <section className="panel" style={SECTION_BOX_STYLE}>
        <p className="muted">Loading site content sections…</p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="panel" style={SECTION_BOX_STYLE}>
        <div className="alert error" role="alert">
          {loadError}
        </div>
        <button type="button" className="btn btn-sm" onClick={loadContent}>
          Retry Loading Content
        </button>
      </section>
    );
  }

  return (
    <div className="content-editor">
      {status.msg && (
        <div
          className={`alert ${status.type === "error" ? "error" : "ok"}`}
          style={{ marginTop: 18 }}>
          {status.msg}
        </div>
      )}

      {/* 1. Department Toppers & Service Learning 3D Flipbook Gallery */}
      <ToppersAndGallerySection
        toppersRaw={drafts["department.toppers"] ?? "[]"}
        flipbookRaw={drafts["service-learning.flipbook"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onUpdateKey={(k, val) => setDrafts((prev) => ({ ...prev, [k]: val }))}
      />

      {/* 2. Department Activities (Structured Text Fields) */}
      <DepartmentActivitiesSection
        value={drafts["department.activities"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onChange={(val) =>
          setDrafts((prev) => ({ ...prev, "department.activities": val }))
        }
      />

      {/* 3. Department Activity Category Items & CAADS Events */}
      <div className="content-key" style={SECTION_BOX_STYLE}>
        <header>
          <code className="keyname">department.activityItems</code>
        </header>
        <ActivityCategoryItemsSection
          value={drafts["department.activityItems"] ?? "{}"}
          savingKey={savingKey}
          onSaveSection={persistKeyValue}
          onChange={(val) =>
            setDrafts((prev) => ({ ...prev, "department.activityItems": val }))
          }
        />
      </div>

      {/* 4. CAADS Faculty Coordinator & Office Bearers */}
      <CaadsBearersSection
        coordinatorRaw={drafts["caads.coordinator"] ?? "{}"}
        bearersRaw={drafts["caads.bearers"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onUpdateKey={(k, val) => setDrafts((prev) => ({ ...prev, [k]: val }))}
      />

      {/* 5. Placements Statistics, Highlights & Recruiting Companies */}
      <PlacementsManagerSection
        statsRaw={drafts["placements.stats"] ?? "[]"}
        highlightsRaw={drafts["placements.highlights"] ?? "[]"}
        recruitersRaw={drafts["placements.recruiters"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onUpdateKey={(k, val) => setDrafts((prev) => ({ ...prev, [k]: val }))}
      />

      {/* 6. Service Learning Projects */}
      <ServiceLearningProjectsSection
        value={drafts["service-learning.projects"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onChange={(val) =>
          setDrafts((prev) => ({ ...prev, "service-learning.projects": val }))
        }
      />

      {/* 7. Newsletter PDF Editions (Single Section — PDF Only) */}
      <NewsletterPdfsSection
        value={drafts["newsletter.pdfs"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onChange={(val) =>
          setDrafts((prev) => ({ ...prev, "newsletter.pdfs": val }))
        }
      />

      {/* 8. Remaining Content Keys (Raw JSON Editors — SUPER_ADMIN) */}
      {userRole === "SUPER_ADMIN" &&
        genericKeys.map((key) => {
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

      <BestPracticesSection
        value={drafts["department.bestPractices"] ?? "{}"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onChange={(val) =>
          setDrafts((prev) => ({ ...prev, "department.bestPractices": val }))
        }
      />

      <TestimonialsSection
        value={drafts["department.testimonials"] ?? "[]"}
        savingKey={savingKey}
        onSaveSection={persistKeyValue}
        onChange={(val) =>
          setDrafts((prev) => ({ ...prev, "department.testimonials": val }))
        }
      />

      {/* 9. Add New Content Key */}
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
            ? "Full administrative control over department events, directory, users, toppers, flipbook, newsletter PDFs, and site content."
            : "Manage department faculty directory, toppers, flipbook, newsletter PDFs, service-learning, and department activities."}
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

        {/* 4. Department Events Manager (SUPER_ADMIN) */}
        {user.role === "SUPER_ADMIN" && (
          <DepartmentEventsKeySection onErr={onErr} flashFn={flashFn} />
        )}

        {/* 5. Toppers, Service Learning Flipbook, Activities, CAADS, Placements & Newsletter PDFs */}
        {isAdmin && <ContentEditor userRole={user.role} />}
      </main>
    </div>
  );
}
