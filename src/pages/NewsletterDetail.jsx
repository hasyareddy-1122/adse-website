import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OptimizedImage from "../components/OptimizedImage.jsx";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";
import { DEFAULT_NEWSLETTER_CARDS } from "./Newsletter";
import "./Newsletter.css";

export default function NewsletterDetail() {
  const { slug } = useParams();
  const [cards, setCards] = useState(DEFAULT_NEWSLETTER_CARDS);
  const [entriesMap, setEntriesMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadContent() {
      try {
        const res = await fetch(getApiUrl("/api/content"), {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();
        const content = data?.content ?? {};

        if (cancelled) return;

        if (
          Array.isArray(content["newsletter.cards"]) &&
          content["newsletter.cards"].length > 0
        ) {
          setCards(content["newsletter.cards"]);
        }

        if (
          content["newsletter.entries"] &&
          typeof content["newsletter.entries"] === "object" &&
          !Array.isArray(content["newsletter.entries"])
        ) {
          setEntriesMap(content["newsletter.entries"]);
        }
      } catch (err) {
        console.error("Failed to load newsletter section entries:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadContent();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentCard =
    cards.find((c) => c.slug === slug || String(c.id) === slug) ||
    DEFAULT_NEWSLETTER_CARDS.find((c) => c.slug === slug);

  const sectionKey = currentCard?.slug || slug;
  const rawEntries = Array.isArray(entriesMap?.[sectionKey])
    ? entriesMap[sectionKey]
    : Array.isArray(currentCard?.items)
      ? currentCard.items
      : [];

  return (
    <div className="newsletter-page">
      <Navbar />

      <main
        className="nl-container"
        style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}>
        <div style={{ marginBottom: "1.5rem" }}>
          <Link
            to="/newsletter"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#002147",
              fontWeight: 600,
              fontSize: "0.95rem",
            }}>
            ← Back to Newsletters &amp; Updates
          </Link>
        </div>

        {!currentCard && !loading ? (
          <div
            style={{
              background: "#f8fafc",
              padding: "3rem",
              borderRadius: "20px",
              textAlign: "center",
              border: "1px solid rgba(15, 23, 42, 0.08)",
            }}>
            <h2>Section Not Found</h2>
            <p style={{ color: "#64748b", marginTop: "8px" }}>
              The newsletter category you requested could not be found.
            </p>
          </div>
        ) : (
          <>
            <ScrollReveal>
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "24px",
                  overflow: "hidden",
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
                  marginBottom: "2.5rem",
                }}>
                {currentCard?.img && (
                  <OptimizedImage
                    src={currentCard.img}
                    alt={currentCard.alt || currentCard.title}
                    style={{
                      width: "100%",
                      maxHeight: "340px",
                      objectFit: "cover",
                    }}
                  />
                )}
                <div style={{ padding: "2rem 2.25rem" }}>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "12px",
                      marginBottom: "12px",
                    }}>
                    <span
                      className="category"
                      style={{ fontSize: "0.78rem", padding: "5px 14px" }}>
                      {currentCard?.category || "Department Update"}
                    </span>
                    {currentCard?.date && (
                      <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                        {currentCard.date}
                      </span>
                    )}
                  </div>

                  <h1
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "clamp(1.75rem, 3.5vw, 2.65rem)",
                      color: "#0f172a",
                      lineHeight: 1.2,
                      marginBottom: "0.75rem",
                    }}>
                    {currentCard?.title} {currentCard?.subtitle || ""}
                  </h1>

                  <p
                    style={{
                      color: "#475569",
                      fontSize: "1.02rem",
                      maxWidth: "820px",
                    }}>
                    {currentCard?.desc}
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <section>
              <h2
                style={{
                  fontSize: "1.55rem",
                  color: "#0f172a",
                  marginBottom: "1.25rem",
                }}>
                Published Highlights &amp; Entries ({rawEntries.length})
              </h2>

              {loading ? (
                <p style={{ color: "#64748b" }}>Loading entries…</p>
              ) : rawEntries.length === 0 ? (
                <div
                  style={{
                    background: "#f8fafc",
                    borderRadius: "18px",
                    padding: "2.5rem",
                    textAlign: "center",
                    border: "1px dashed #cbd5e1",
                    color: "#475569",
                  }}>
                  <p style={{ fontWeight: 600, marginBottom: "6px" }}>
                    No entries added to this section yet.
                  </p>
                  <p style={{ fontSize: "0.9rem", color: "#64748b" }}>
                    Department administrators can add bullet points and updates
                    to <strong>{currentCard?.title}</strong> from the Admin
                    Dashboard.
                  </p>
                </div>
              ) : (
                <StaggerGrid
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                  stagger={0.05}>
                  {rawEntries.map((item, idx) => {
                    const isString = typeof item === "string";
                    const title = isString ? null : item.title;
                    const date = isString ? null : item.date;
                    const points = isString
                      ? [item]
                      : Array.isArray(item.points)
                        ? item.points
                        : item.description
                          ? [item.description]
                          : [];
                    const link = isString ? null : item.link || item.url;

                    return (
                      <StaggerItem
                        key={item?.id ?? idx}
                        style={{
                          background: "#ffffff",
                          borderRadius: "18px",
                          padding: "1.5rem 1.75rem",
                          border: "1px solid rgba(15, 23, 42, 0.08)",
                          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
                        }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            flexWrap: "wrap",
                            gap: "8px",
                            marginBottom: title ? "0.65rem" : 0,
                          }}>
                          {title && (
                            <h3
                              style={{
                                fontFamily: "var(--font-body)",
                                fontSize: "1.15rem",
                                fontWeight: 700,
                                color: "#002147",
                              }}>
                              {title}
                            </h3>
                          )}
                          {date && (
                            <span
                              style={{
                                fontSize: "0.8rem",
                                fontWeight: 600,
                                color: "#64748b",
                                background: "#f1f5f9",
                                padding: "3px 10px",
                                borderRadius: "999px",
                              }}>
                              {date}
                            </span>
                          )}
                        </div>

                        {points.length > 0 && (
                          <ul
                            style={{
                              paddingLeft: "1.25rem",
                              color: "#334155",
                              fontSize: "0.96rem",
                              lineHeight: 1.65,
                              margin: 0,
                            }}>
                            {points.map((pt, pIdx) => (
                              <li key={pIdx} style={{ marginBottom: "0.4rem" }}>
                                {pt}
                              </li>
                            ))}
                          </ul>
                        )}

                        {link && (
                          <div style={{ marginTop: "0.85rem" }}>
                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="nl-read-more">
                              Open Reference / Attachment →
                            </a>
                          </div>
                        )}
                      </StaggerItem>
                    );
                  })}
                </StaggerGrid>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
