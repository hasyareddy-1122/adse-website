import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getApiUrl } from "../lib/api";

const CATEGORY_META = {
  caads: {
    title: "CAADS – Centre for AI & Data Science Student Association",
    subtitle:
      "Peer-to-peer developer bootcamps, technical sessions, brand-marketing AI workshops, and student-led innovation initiatives.",
  },
  "industrial-visit": {
    title: "Industrial Visits & Curriculum Immersion",
    subtitle:
      "Industry exposure visits to technology enterprises, semiconductor labs, and manufacturing plants bridging classroom concepts with production workflows.",
  },
  "workshops-seminars": {
    title: "Workshops, Seminars & Guest Talks",
    subtitle:
      "Hands-on workshops, international webinars, alumni tech talks, and expert sessions on emerging AI and Data Science technologies.",
  },
  hackathons: {
    title: "Hackathons & Coding Competitions",
    subtitle:
      "Departmental, national, and startup-build hackathons fostering rapid prototyping, teamwork, and real-world engineering.",
  },
  clubs: {
    title: "Student Technical Clubs & Chapters",
    subtitle:
      "IBM Z Student Club, AWS Student Builder Club, and CUK Kengeri ACM Student Chapter activities and inductions.",
  },
};

export default function ActivityCategoryDetail({ fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug || "caads";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetch(getApiUrl("/api/content"), { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        if (!active) return;
        const grouped = payload?.content?.["department.activityItems"] || {};
        setItems(Array.isArray(grouped[slug]) ? grouped[slug] : []);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [slug]);

  const meta = CATEGORY_META[slug] || {
    title: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    subtitle:
      "Departmental activities, sessions, and student initiatives under this category.",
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
            maxWidth: 1020,
            margin: "0 auto",
            padding: "110px 20px 72px",
            color: "#0f172a",
          }}>
          <Link
            to="/"
            style={{
              display: "inline-block",
              marginBottom: 16,
              color: "#0077cc",
              fontWeight: 600,
              textDecoration: "none",
            }}>
            ← Back to Home
          </Link>

          <h1
            style={{
              fontSize: "2.2rem",
              marginBottom: 8,
              color: "#071936",
            }}>
            {meta.title}
          </h1>
          <p
            style={{
              color: "#475569",
              maxWidth: 760,
              marginBottom: 32,
              lineHeight: 1.65,
            }}>
            {meta.subtitle}
          </p>

          {loading ? (
            <p style={{ color: "#475569" }}>Loading activities…</p>
          ) : items.length === 0 ? (
            <p style={{ color: "#475569" }}>
              No activities recorded under this category yet.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 18 }}>
              {items.map((item, idx) => (
                <article
                  key={item.id ?? idx}
                  style={{
                    background: "#ffffff",
                    border: "1px solid rgba(15, 23, 42, 0.09)",
                    borderRadius: 14,
                    padding: 22,
                    boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
                    color: "#0f172a",
                  }}>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 8,
                    }}>
                    <h2
                      style={{
                        fontSize: "1.2rem",
                        margin: 0,
                        color: "#071936",
                      }}>
                      {item.title}
                    </h2>
                    {item.date && (
                      <span
                        style={{
                          fontSize: "0.78rem",
                          fontWeight: 600,
                          padding: "3px 10px",
                          borderRadius: 999,
                          background: "#e0f2fe",
                          color: "#0369a1",
                        }}>
                        {item.date}
                      </span>
                    )}
                  </div>

                  {item.venue && (
                    <p
                      style={{
                        fontSize: "0.86rem",
                        color: "#64748b",
                        marginBottom: 8,
                      }}>
                      <strong>Venue / Partner:</strong> {item.venue}
                    </p>
                  )}

                  <p style={{ color: "#334155", lineHeight: 1.6, margin: 0 }}>
                    {item.description}
                  </p>

                  {Array.isArray(item.highlights) &&
                    item.highlights.length > 0 && (
                      <ul
                        style={{
                          marginTop: 10,
                          paddingLeft: 20,
                          color: "#475569",
                          lineHeight: 1.6,
                        }}>
                        {item.highlights.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    )}
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </>
  );
}
