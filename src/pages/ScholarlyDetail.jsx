import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OptimizedImage from "../components/OptimizedImage";
import { getApiUrl } from "../lib/api";

const SCHOLARLY_PAGES = {
  toppers: {
    tag: "Academic Excellence",
    title: "Department Toppers",
    subtitle:
      "Merit list of top-performing students across department programmes.",
    contentKey: "department.toppers",
  },
  research: {
    tag: "Infrastructure & Labs",
    title: "Research Facilities & Labs",
    subtitle:
      "Computing laboratories, cloud ecosystems, and research infrastructure.",
    contentKey: "department.research",
  },
  patents: {
    tag: "Innovation, Grants & Publications",
    title: "Publications & Funded Research",
    subtitle:
      "Journal publications, sponsored grants, and funded research projects.",
    contentKey: "department.patents",
  },
  industry: {
    tag: "Industry Interface & Certifications",
    title: "Industry Collaboration",
    subtitle:
      "Strategic MoUs, industry mentorship, and global certification academies.",
    contentKey: "department.industry",
  },
  pedagogy: {
    tag: "Academic Excellence & Skill Development",
    title: "Best Practices",
    subtitle:
      "Coding challenges, DSA mastery, learner-centric pedagogy, and certifications.",
    contentKey: "department.pedagogy",
  },
};

export default function ScholarlyDetail({ fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug || "toppers";
  const page = SCHOLARLY_PAGES[slug] || SCHOLARLY_PAGES.toppers;
  const isBestPractices = slug === "pedagogy";
  const isToppers = slug === "toppers";

  const [records, setRecords] = useState([]);
  const [pedagogyData, setPedagogyData] = useState({
    overview: "",
    practices: [],
    certifications: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecords([]);
    setPedagogyData({ overview: "", practices: [], certifications: [] });

    fetch(getApiUrl("/api/content"), { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        if (!active) return;
        const saved = payload?.content?.[page.contentKey];

        if (isBestPractices) {
          if (Array.isArray(saved)) {
            setPedagogyData({
              overview: "",
              practices: saved,
              certifications: [],
            });
          } else if (saved && typeof saved === "object") {
            setPedagogyData({
              overview: saved.overview || "",
              practices: Array.isArray(saved.practices) ? saved.practices : [],
              certifications: Array.isArray(saved.certifications)
                ? saved.certifications
                : [],
            });
          }
        } else if (Array.isArray(saved)) {
          setRecords(saved);
        }
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [page.contentKey, isBestPractices]);

  const hasPedagogyContent =
    Boolean(pedagogyData.overview) ||
    pedagogyData.practices.length > 0 ||
    pedagogyData.certifications.length > 0;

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
            maxWidth: 1120,
            margin: "0 auto",
            padding: "116px 20px 80px",
            color: "#0f172a",
          }}>
          <Link
            to={isBestPractices ? "/" : "/#scholarly-engagements"}
            style={{
              display: "inline-block",
              marginBottom: 18,
              color: "#0077cc",
              fontWeight: 600,
              textDecoration: "none",
            }}>
            {isBestPractices
              ? "← Back to Home"
              : "← Back to Scholarly & Cultural Engagements"}
          </Link>

          <span
            style={{
              display: "inline-block",
              fontSize: "0.78rem",
              fontWeight: 700,
              padding: "4px 12px",
              borderRadius: 999,
              background: "#071936",
              color: "#ffffff",
              marginBottom: 12,
              marginLeft: 12,
            }}>
            {page.tag}
          </span>

          <h1
            style={{ fontSize: "2.35rem", marginBottom: 10, color: "#071936" }}>
            {page.title}
          </h1>
          <p
            style={{
              color: "#475569",
              maxWidth: 820,
              marginBottom: 36,
              lineHeight: 1.65,
            }}>
            {pedagogyData.overview && isBestPractices
              ? pedagogyData.overview
              : page.subtitle}
          </p>

          {loading ? (
            <p style={{ color: "#475569" }}>Loading records…</p>
          ) : isBestPractices ? (
            hasPedagogyContent ? (
              <div style={{ display: "grid", gap: 20 }}>
                {pedagogyData.practices.map((item, idx) => (
                  <article
                    key={item.id ?? idx}
                    style={{
                      background: "#ffffff",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      borderRadius: 16,
                      padding: 26,
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                    }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        marginBottom: 8,
                      }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          background: "#071936",
                          color: "#fbbf24",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          flexShrink: 0,
                        }}>
                        {item.number || String(idx + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h2
                          style={{
                            fontSize: "1.28rem",
                            margin: 0,
                            color: "#071936",
                          }}>
                          {item.title}
                        </h2>
                        {item.subtitle && (
                          <span
                            style={{
                              fontSize: "0.82rem",
                              fontWeight: 600,
                              color: "#0077cc",
                            }}>
                            {item.subtitle}
                          </span>
                        )}
                      </div>
                    </div>

                    {item.description && (
                      <p
                        style={{
                          color: "#334155",
                          lineHeight: 1.65,
                          margin: "10px 0 0",
                        }}>
                        {item.description}
                      </p>
                    )}
                  </article>
                ))}

                {pedagogyData.certifications.length > 0 && (
                  <article
                    style={{
                      background: "#ffffff",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      borderRadius: 16,
                      padding: 26,
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                    }}>
                    <h2
                      style={{
                        fontSize: "1.28rem",
                        margin: "0 0 14px",
                        color: "#071936",
                      }}>
                      Certification Pathways
                    </h2>
                    <div style={{ display: "grid", gap: 10 }}>
                      {pedagogyData.certifications.map((cert, cIdx) => (
                        <div
                          key={
                            typeof cert === "object" ? (cert.id ?? cIdx) : cIdx
                          }
                          style={{
                            background: "#f0fdf4",
                            border: "1px solid #bbf7d0",
                            borderLeft: "4px solid #15803d",
                            borderRadius: 10,
                            padding: "11px 16px",
                            color: "#0f172a",
                            fontWeight: 600,
                            fontSize: "0.94rem",
                          }}>
                          {typeof cert === "string"
                            ? cert
                            : cert.title || cert.name || ""}
                        </div>
                      ))}
                    </div>
                  </article>
                )}
              </div>
            ) : (
              <p style={{ color: "#475569" }}>
                No best practices published yet. Add entries from the Dashboard.
              </p>
            )
          ) : records.length > 0 ? (
            <section>
              <h2
                style={{
                  fontSize: "1.55rem",
                  marginBottom: 16,
                  color: "#071936",
                }}>
                Published Records ({records.length})
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isToppers
                    ? "repeat(auto-fit, minmax(280px, 1fr))"
                    : "1fr",
                  gap: 18,
                }}>
                {records.map((entry, idx) => {
                  const isObj = typeof entry === "object" && entry !== null;
                  const photoSrc = isObj ? entry.image || entry.img || "" : "";
                  return (
                    <article
                      key={isObj ? (entry.id ?? idx) : idx}
                      style={{
                        background: "#ffffff",
                        border: "1px solid rgba(15, 23, 42, 0.09)",
                        borderRadius: 14,
                        overflow: "hidden",
                        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
                        display: "flex",
                        flexDirection: "column",
                      }}>
                      {isToppers && photoSrc && (
                        <div style={{ width: "100%", height: 190 }}>
                          <OptimizedImage
                            src={photoSrc}
                            alt={entry.name || entry.title}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              objectPosition: "top center",
                            }}
                          />
                        </div>
                      )}

                      <div style={{ padding: 20 }}>
                        <h3 style={{ margin: "0 0 6px", color: "#071936" }}>
                          {isObj ? entry.name || entry.title : String(entry)}
                        </h3>
                        {isObj && (
                          <p
                            style={{
                              color: "#475569",
                              margin: 0,
                              lineHeight: 1.6,
                            }}>
                            <strong>
                              {entry.programme || entry.subtitle || ""}
                            </strong>
                            {entry.batch || entry.year
                              ? ` (${entry.batch || entry.year})`
                              : ""}
                            {entry.description ? ` — ${entry.description}` : ""}
                          </p>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : (
            <p style={{ color: "#475569" }}>
              No records published yet. Add entries from the Dashboard.
            </p>
          )}
        </main>
      </div>
      <Footer />
    </>
  );
}
