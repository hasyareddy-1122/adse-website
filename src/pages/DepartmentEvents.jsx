import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";

export default function DepartmentEvents() {
  const [events, setEvents] = useState([]);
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
        if (!cancelled) {
          setEvents(Array.isArray(payload?.events) ? payload.events : []);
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

      <main
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "110px 20px 72px",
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
          <h1 style={{ fontSize: "2.3rem", marginBottom: 10 }}>
            Department Events
          </h1>
          <p style={{ color: "#5a6577", maxWidth: 720, marginBottom: 36 }}>
            Workshops, international conferences, industry guest talks,
            hackathons, and student upskilling drives conducted by ADSE.
          </p>
        </ScrollReveal>

        {loading ? (
          <p>Loading events…</p>
        ) : events.length === 0 ? (
          <p>No department events published yet.</p>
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
                        justifyContent: "space-between",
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
                      {ev.isFeatured && (
                        <span
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            padding: "3px 9px",
                            borderRadius: 999,
                            background: "#002147",
                            color: "#fff",
                          }}>
                          Featured
                        </span>
                      )}
                    </div>

                    <h3 style={{ fontSize: "1.2rem", marginBottom: 8 }}>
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
                background: "#002147",
                color: "#fff",
                marginBottom: 10,
              }}>
              {formatDate(selectedEvent.eventDate)}
            </span>

            <h2 style={{ marginTop: 0 }}>{selectedEvent.title}</h2>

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
