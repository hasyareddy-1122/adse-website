import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getApiUrl } from "../lib/api";

const CARD_LABELS = {
  "student-achievements": "Student Achievements",
  "faculty-publications": "Faculty Publications",
  research: "Research",
  "industry-collaboration": "Industry Collaboration",
  "department-newsletter": "Department Newsletter",
};

export default function NewsletterCardDetail() {
  const { slug } = useParams();
  const [entries, setEntries] = useState([]);
  const [cardMeta, setCardMeta] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(getApiUrl("/api/content"))
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const content = data?.content || {};
        const allEntries = content["newsletter.entries"] || {};
        setEntries(Array.isArray(allEntries[slug]) ? allEntries[slug] : []);

        const cards = Array.isArray(content["newsletter.cards"])
          ? content["newsletter.cards"]
          : [];
        const matched = cards.find(
          (c) =>
            c.slug === slug ||
            c.id === slug ||
            c.title?.toLowerCase().includes(slug.replace(/-/g, " ")),
        );
        setCardMeta(matched || null);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [slug]);

  const heading =
    cardMeta?.title ||
    CARD_LABELS[slug] ||
    slug.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase());

  return (
    <main
      style={{ maxWidth: 960, margin: "0 auto", padding: "110px 20px 64px" }}>
      <Link
        to="/newsletter"
        style={{ display: "inline-block", marginBottom: 16 }}>
        ← Back to Newsletter
      </Link>

      <h1>{heading}</h1>
      {cardMeta?.description && (
        <p style={{ opacity: 0.8 }}>{cardMeta.description}</p>
      )}

      {loading ? (
        <p>Loading entries…</p>
      ) : entries.length === 0 ? (
        <p>No updates published in this section yet.</p>
      ) : (
        <div style={{ display: "grid", gap: 20, marginTop: 24 }}>
          {entries.map((entry) => (
            <article
              key={entry.id || entry.title}
              style={{
                padding: 22,
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.14)",
              }}>
              {entry.date && (
                <small
                  style={{ opacity: 0.7, display: "block", marginBottom: 6 }}>
                  {entry.date}
                </small>
              )}
              <h2 style={{ marginTop: 0 }}>{entry.title}</h2>
              {Array.isArray(entry.points) && entry.points.length > 0 && (
                <ul style={{ lineHeight: 1.7, paddingLeft: 20 }}>
                  {entry.points.map((pt, i) => (
                    <li key={i} style={{ marginBottom: 8 }}>
                      {pt}
                    </li>
                  ))}
                </ul>
              )}
              {entry.link && (
                <a href={entry.link} target="_blank" rel="noreferrer">
                  View Reference →
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
