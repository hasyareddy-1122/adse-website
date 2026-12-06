import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";

const DEFAULT_DEPARTMENT_EVENTS = [
  {
    id: "de-1",
    eventDate: "2026-03-14",
    title: "IEEE DeepTech AI–2025 International Symposium",
    venue: "Main Auditorium, Bangalore Kengeri Campus",
    startTime: "09:30 AM",
    endTime: "04:30 PM",
    coordinator: "Dr. Michael Moses T & Department Research Cell",
    description:
      "Flagship international symposium bringing together global AI researchers, IEEE Fellows, and industry leaders to discuss generative AI, edge intelligence, and ethical computing.",
    highlights: [
      "Keynote addresses from international academic and industry speakers",
      "Technical paper presentations and live AI prototype demonstrations",
      "Panel discussion on Responsible and Explainable AI in Healthcare & Industry",
    ],
  },
  {
    id: "de-2",
    eventDate: "2026-02-20",
    title: "IBM Design Thinking & Enterprise AI Workshop",
    venue: "ADSE Seminar Hall, Block IV",
    startTime: "10:00 AM",
    endTime: "04:00 PM",
    coordinator: "IBM Academic Initiative & ADSE Faculty",
    description:
      "Hands-on practitioner workshop introducing human-centered design thinking, agile problem framing, and enterprise AI solution architecture for undergraduate cohorts.",
    highlights: [
      "Interactive empathy mapping and rapid solution ideation sprints",
      "Real-world enterprise AI case studies led by IBM mentors",
      "Participation certificates and collaborative team pitch showcase",
    ],
  },
  {
    id: "de-3",
    eventDate: "2026-02-06",
    title: "Samsung Innovation Campus (SIC) Lab Inauguration & Bootcamp",
    venue: "SIC AI & IoT Lab, Kengeri Campus",
    startTime: "10:30 AM",
    endTime: "03:30 PM",
    coordinator: "Samsung R&D & ADSE Industry Relations",
    description:
      "Inauguration of the dedicated Samsung Innovation Campus Lab empowering students with industry-certified training in Artificial Intelligence, IoT, and Big Data.",
    highlights: [
      "Dedicated lab infrastructure for applied AI and IoT prototyping",
      "Industry mentorship aligned with Samsung PRISM R&D problem statements",
      "Certification pathway for pre-final and final-year engineering students",
    ],
  },
  {
    id: "de-4",
    eventDate: "2026-01-24",
    title: "National FDP on Generative AI & Healthcare Analytics",
    venue: "School of Engineering and Technology, Kengeri Campus",
    startTime: "09:30 AM",
    endTime: "04:30 PM",
    coordinator: "Dr. Sandeep Kumar & Dr. Vinodha D",
    description:
      "Multi-day Faculty Development Programme exploring large language models, medical imaging diagnostics, multimodal learning, and funded research grant writing.",
    highlights: [
      "Hands-on sessions on Vision Transformers and clinical decision support",
      "Research methodology and Scopus/SCI publication best practices",
      "Participation from faculty and research scholars across India",
    ],
  },
  {
    id: "de-5",
    eventDate: "2025-11-18",
    title: "Inauguration of First Sigma Xi Society Chapter in India",
    venue: "Bangalore Kengeri Campus",
    startTime: "11:00 AM",
    endTime: "01:30 PM",
    coordinator: "Department of AI & Data Science Engineering",
    description:
      "Historic inauguration of India's first Sigma Xi Scientific Research Honor Society chapter, recognizing excellence in scientific and engineering research.",
    highlights: [
      "Induction of founding faculty and student research members",
      "Fostering interdisciplinary scientific inquiry and global research networking",
    ],
  },
  {
    id: "de-6",
    eventDate: "2025-10-12",
    title: "ATAL FDP on Explainable AI & Edge Computing",
    venue: "GPU & High-Performance Computing Lab, ADSE",
    startTime: "09:30 AM",
    endTime: "04:30 PM",
    coordinator: "Dr. Bijeesh TV & Dr. Manikandakumar M",
    description:
      "AICTE Training and Learning (ATAL) Academy sponsored programme focused on interpretable deep learning models, NVIDIA GPU acceleration, and edge deployment.",
    highlights: [
      "NVIDIA DLI hands-on labs led by certified University Ambassadors",
      "Model interpretability frameworks (SHAP, LIME, Grad-CAM) in practice",
    ],
  },
  {
    id: "de-7",
    eventDate: "2025-09-15",
    title: "Tech Utsav – Annual Departmental Technical Fest & Hackathon",
    venue: "Bangalore Kengeri Campus",
    startTime: "09:00 AM",
    endTime: "05:00 PM",
    coordinator: "CAADS & ADSE Event Committee",
    description:
      "Annual flagship technical festival featuring a 24-hour AI hackathon, competitive coding battles, project expos, and expert industry talks.",
    highlights: [
      "Over 50 student teams building AI, Computer Vision, and FinTech solutions",
      "Jury evaluation by industry engineers and faculty researchers",
    ],
  },
  {
    id: "de-8",
    eventDate: "2025-08-22",
    title: "Industry Expert Talk: Quantum-Safe Security & Enterprise Cloud",
    venue: "ADSE Seminar Hall, Kengeri Campus",
    startTime: "02:00 PM",
    endTime: "04:00 PM",
    coordinator: "QNu Labs & ADSE Industry Collaboration Cell",
    description:
      "Technical guest lecture in collaboration with QNu Labs and industry partners examining post-quantum cryptography, cloud security, and AI-driven threat detection.",
    highlights: [
      "Insights into quantum key distribution and next-gen cybersecurity careers",
      "Interactive Q&A on internship and research opportunities",
    ],
  },
];

export default function DepartmentEvents() {
  const [events, setEvents] = useState(DEFAULT_DEPARTMENT_EVENTS);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadEvents() {
      try {
        const res = await fetch(getApiUrl("/api/events"), {
          cache: "no-store",
        });
        const payload = await res.json();
        if (
          !cancelled &&
          Array.isArray(payload?.events) &&
          payload.events.length > 0
        ) {
          setEvents(payload.events);
        }
      } catch (err) {
        console.error("Failed to load events:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadEvents();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") setSelectedEvent(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const formatDate = (raw) => {
    if (!raw) return "To be announced";
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return raw;
    return d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <>
      <Navbar />

      <div
        style={{
          background: "#f8f9fb",
          color: "#0f172a",
          minHeight: "100vh",
          width: "100%",
        }}>
        <main
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "110px 20px 72px",
            color: "#0f172a",
          }}>
          <ScrollReveal>
            <span
              style={{
                display: "inline-block",
                fontSize: "0.82rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#0077cc",
                marginBottom: 8,
              }}>
              Department of AI &amp; Data Science Engineering
            </span>
            <h1
              style={{
                fontSize: "2.35rem",
                marginBottom: 10,
                color: "#071936",
              }}>
              Department Events
            </h1>
            <p
              style={{
                color: "#475569",
                maxWidth: 720,
                marginBottom: 36,
                lineHeight: 1.65,
              }}>
              Workshops, international conferences, industry guest talks,
              hackathons, and student upskilling drives conducted by ADSE.
            </p>
          </ScrollReveal>

          {loading ? (
            <p style={{ color: "#475569" }}>Loading events…</p>
          ) : events.length === 0 ? (
            <p style={{ color: "#475569" }}>
              No department events published yet.
            </p>
          ) : (
            <StaggerGrid
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: 22,
              }}
              stagger={0.05}>
              {events.map((ev) => {
                const timeRange =
                  ev.startTime && ev.endTime
                    ? `${ev.startTime} – ${ev.endTime}`
                    : ev.startTime || null;

                return (
                  <StaggerItem
                    key={ev.id}
                    style={{
                      background: "#ffffff",
                      border: "1px solid rgba(15, 23, 42, 0.09)",
                      borderRadius: 16,
                      padding: 24,
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 16,
                      color: "#0f172a",
                    }}>
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 10,
                        }}>
                        <span
                          style={{
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            padding: "4px 10px",
                            borderRadius: 999,
                            background: "#e0f2fe",
                            color: "#0369a1",
                          }}>
                          {formatDate(ev.eventDate)}
                        </span>
                      </div>

                      <h3
                        style={{
                          fontSize: "1.2rem",
                          marginBottom: 8,
                          color: "#071936",
                        }}>
                        {ev.title}
                      </h3>
                      <p
                        style={{
                          color: "#475569",
                          fontSize: "0.93rem",
                          lineHeight: 1.55,
                        }}>
                        {ev.description}
                      </p>

                      <div
                        style={{
                          marginTop: 12,
                          fontSize: "0.84rem",
                          color: "#64748b",
                        }}>
                        {ev.venue && <div>📍 {ev.venue}</div>}
                        {timeRange && <div>🕒 {timeRange}</div>}
                      </div>
                    </div>

                    <div>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setSelectedEvent(ev)}
                        style={{ padding: "8px 16px", fontSize: "0.86rem" }}>
                        View Event Details →
                      </button>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          )}
        </main>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div
          className="modal open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEvent(null);
          }}>
          <div className="modal-content" style={{ maxWidth: 680 }}>
            <button
              type="button"
              className="close-btn"
              onClick={() => setSelectedEvent(null)}>
              &times;
            </button>

            <span
              style={{
                display: "inline-block",
                fontSize: "0.78rem",
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 999,
                background: "#071936",
                color: "#fff",
                marginBottom: 10,
              }}>
              {formatDate(selectedEvent.eventDate)}
            </span>

            <h2 style={{ marginTop: 0, color: "#071936" }}>
              {selectedEvent.title}
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: 10,
                padding: "12px 14px",
                borderRadius: 10,
                background: "#f1f5f9",
                color: "#1e293b",
                fontSize: "0.9rem",
                marginBottom: 16,
              }}>
              {selectedEvent.venue && (
                <div>
                  <strong>Venue:</strong> {selectedEvent.venue}
                </div>
              )}
              {(selectedEvent.startTime || selectedEvent.endTime) && (
                <div>
                  <strong>Time:</strong>{" "}
                  {selectedEvent.startTime && selectedEvent.endTime
                    ? `${selectedEvent.startTime} – ${selectedEvent.endTime}`
                    : selectedEvent.startTime}
                </div>
              )}
              {selectedEvent.coordinator && (
                <div>
                  <strong>Coordinator / Speaker:</strong>{" "}
                  {selectedEvent.coordinator}
                </div>
              )}
            </div>

            <p style={{ lineHeight: 1.65 }}>{selectedEvent.description}</p>

            {selectedEvent.details && (
              <div style={{ marginTop: 14 }}>
                <h3 style={{ fontSize: "1.05rem", marginBottom: 6 }}>
                  Event Overview &amp; Highlights
                </h3>
                <p style={{ lineHeight: 1.65, whiteSpace: "pre-line" }}>
                  {selectedEvent.details}
                </p>
              </div>
            )}

            {Array.isArray(selectedEvent.highlights) &&
              selectedEvent.highlights.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <h3 style={{ fontSize: "1.05rem", marginBottom: 6 }}>
                    Key Takeaways
                  </h3>
                  <ul style={{ paddingLeft: 20, lineHeight: 1.65 }}>
                    {selectedEvent.highlights.map((item, idx) => (
                      <li key={idx} style={{ marginBottom: 6 }}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
