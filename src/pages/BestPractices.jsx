import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { fetchWithTimeout, getApiUrl } from "../lib/api";

function normalizeBestPractices(raw) {
  let parsed = raw;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return { overview: parsed.trim(), practices: [], certifications: [] };
    }
  }

  if (!parsed) {
    return { overview: "", practices: [], certifications: [] };
  }

  if (Array.isArray(parsed)) {
    return { overview: "", practices: parsed, certifications: [] };
  }

  if (typeof parsed === "object") {
    return {
      overview:
        typeof parsed.overview === "string"
          ? parsed.overview.trim()
          : typeof parsed.summary === "string"
            ? parsed.summary.trim()
            : "",
      practices: Array.isArray(parsed.practices)
        ? parsed.practices
        : Array.isArray(parsed.items)
          ? parsed.items
          : [],
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : [],
    };
  }

  return { overview: "", practices: [], certifications: [] };
}

export default function BestPractices() {
  const [data, setData] = useState({
    overview: "",
    practices: [],
    certifications: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBestPractices() {
      setLoading(true);
      setError("");
      try {
        const res = await fetchWithTimeout(getApiUrl("/api/content"), {
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(`Failed to load Best Practices (${res.status})`);
        }
        const json = await res.json();
        const raw =
          json?.content?.["department.bestPractices"] ??
          json?.["department.bestPractices"];
        if (active) {
          setData(normalizeBestPractices(raw));
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Unable to load Best Practices right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBestPractices();
    return () => {
      active = false;
    };
  }, []);

  const hasContent =
    Boolean(data.overview) ||
    data.practices.length > 0 ||
    data.certifications.length > 0;

  const certCardNumber = String(data.practices.length + 1).padStart(2, "0");

  return (
    <>
      <Navbar />
      <main
        style={{
          background: "#f8f9fb",
          color: "#0f172a",
          minHeight: "100vh",
          padding: "54px 20px 80px",
        }}>
        <div style={{ maxWidth: "820px", margin: "0 auto" }}>
          {/* Top Breadcrumb + Dark Navy Pill Badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "14px",
              marginBottom: "18px",
            }}>
            <Link
              to="/"
              style={{
                color: "#0077cc",
                textDecoration: "none",
                fontSize: "0.9rem",
                fontWeight: 600,
              }}>
              ← Back to Home
            </Link>
            <span
              style={{
                background: "#071936",
                color: "#ffffff",
                fontSize: "0.78rem",
                fontWeight: 700,
                padding: "5px 14px",
                borderRadius: "999px",
                letterSpacing: "0.01em",
              }}>
              Academic Excellence &amp; Skill Development
            </span>
          </div>

          {/* Page Heading & Overview Subtitle */}
          <h1
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: "clamp(2rem, 3.6vw, 2.65rem)",
              fontWeight: 700,
              color: "#071936",
              margin: "0 0 12px 0",
              lineHeight: 1.15,
            }}>
            Best Practices
          </h1>

          <p
            style={{
              color: "#475569",
              fontSize: "0.98rem",
              lineHeight: 1.65,
              margin: "0 0 34px 0",
              maxWidth: "720px",
            }}>
            {data.overview ||
              "Coding challenges, DSA mastery, learner-centric pedagogy, and certifications."}
          </p>

          {loading ? (
            <p style={{ color: "#475569", fontSize: "0.95rem" }}>
              Loading best practices…
            </p>
          ) : error ? (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                color: "#991b1b",
                border: "1px solid #fecaca",
                padding: "14px 18px",
                borderRadius: "12px",
                fontWeight: 600,
              }}>
              {error}
            </div>
          ) : !hasContent ? (
            <p style={{ color: "#475569", fontSize: "0.95rem" }}>
              No best practices published yet. Add entries from the Dashboard.
            </p>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}>
              {/* Numbered Practice Cards (01, 02, 03, ...) */}
              {data.practices.map((item, idx) => {
                const numLabel = String(idx + 1).padStart(2, "0");
                return (
                  <article
                    key={item.id ?? idx}
                    style={{
                      background: "#ffffff",
                      borderRadius: "16px",
                      padding: "26px 28px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
                    }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        marginBottom: "12px",
                      }}>
                      <span
                        style={{
                          width: "32px",
                          height: "32px",
                          minWidth: "32px",
                          borderRadius: "50%",
                          background: "#071936",
                          color: "#fbbf24",
                          fontSize: "0.78rem",
                          fontWeight: 800,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}>
                        {numLabel}
                      </span>
                      <div>
                        <h2
                          style={{
                            fontFamily: "Georgia, 'Times New Roman', serif",
                            fontSize: "1.18rem",
                            fontWeight: 700,
                            color: "#071936",
                            margin: 0,
                            lineHeight: 1.25,
                          }}>
                          {item.title || `Practice #${idx + 1}`}
                        </h2>
                        {item.subtitle && (
                          <div
                            style={{
                              fontSize: "0.78rem",
                              fontWeight: 700,
                              color: "#0077cc",
                              marginTop: "2px",
                            }}>
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>

                    {item.description && (
                      <p
                        style={{
                          color: "#334155",
                          fontSize: "0.92rem",
                          lineHeight: 1.65,
                          margin: 0,
                        }}>
                        {item.description}
                      </p>
                    )}
                  </article>
                );
              })}

              {/* Numbered Certifications Card (06) with Green Pathway Rows */}
              {data.certifications.length > 0 && (
                <article
                  style={{
                    background: "#ffffff",
                    borderRadius: "16px",
                    padding: "26px 28px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
                  }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                      marginBottom: "12px",
                    }}>
                    <span
                      style={{
                        width: "32px",
                        height: "32px",
                        minWidth: "32px",
                        borderRadius: "50%",
                        background: "#071936",
                        color: "#fbbf24",
                        fontSize: "0.78rem",
                        fontWeight: 800,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}>
                      {certCardNumber}
                    </span>
                    <div>
                      <h2
                        style={{
                          fontFamily: "Georgia, 'Times New Roman', serif",
                          fontSize: "1.18rem",
                          fontWeight: 700,
                          color: "#071936",
                          margin: 0,
                          lineHeight: 1.25,
                        }}>
                        Certifications
                      </h2>
                      <div
                        style={{
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          color: "#0077cc",
                          marginTop: "2px",
                        }}>
                        Microsoft Azure &amp; AWS Role-Based Certification
                        Pathways
                      </div>
                    </div>
                  </div>

                  <p
                    style={{
                      color: "#334155",
                      fontSize: "0.92rem",
                      lineHeight: 1.65,
                      margin: "0 0 18px 0",
                    }}>
                    Guided industry certification roadmaps preparing students
                    for globally recognized cloud, AI, data engineering,
                    analytics, and security credentials:
                  </p>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}>
                    {data.certifications.map((cert, idx) => (
                      <div
                        key={cert.id ?? idx}
                        style={{
                          background: "#eef9f1",
                          border: "1px solid #bbf7d0",
                          borderLeft: "4px solid #16a34a",
                          borderRadius: "8px",
                          padding: "11px 16px",
                          fontSize: "0.88rem",
                          fontWeight: 700,
                          color: "#0f172a",
                          lineHeight: 1.45,
                        }}>
                        {cert.name || `Certification #${idx + 1}`}
                      </div>
                    ))}
                  </div>
                </article>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
