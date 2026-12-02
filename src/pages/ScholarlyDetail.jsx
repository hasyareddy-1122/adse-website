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
      "Merit list of top-performing students across BTech AIML, BTech CSE (Data Science), BTech CSE (AIML), and MTech Data Science.",
    contentKey: "department.toppers",
    highlights: [
      {
        title: "Academic Merit Recognition",
        description:
          "Recognizing semester-wise and batch-wise rank holders demonstrating outstanding academic performance across core AI, Machine Learning, and Data Science courses.",
      },
      {
        title: "Holistic Excellence",
        description:
          "Honouring students who combine top CGPA standing with research publications, national hackathon wins, and leadership in student chapters.",
      },
    ],
  },
  research: {
    tag: "Infrastructure & GPU Computing Labs",
    title: "Research Facilities & Labs",
    subtitle:
      "High-performance GPU computing laboratories, cloud ecosystems, and active research in Explainable AI, Generative Models, and Ethical AI.",
    contentKey: "department.research",
    highlights: [
      {
        title: "GPU Computing Labs & Cloud Ecosystem",
        description:
          "High-performance computing laboratories equipped with dedicated GPUs and enterprise access to AWS, Azure, Google Cloud, Python, TensorFlow, PyTorch, R, and Spark.",
        image: "/assets/GPU-Labs.png",
      },
      {
        title: "Explainable AI, Generative Models & Ethical AI",
        description:
          "Active faculty-student research groups investigating Explainable AI (XAI), Generative AI, Computer Vision, Natural Language Processing, and socially responsible data science.",
        image: "/assets/denery-banner1.jpg",
      },
    ],
  },
  patents: {
    tag: "Innovation & Intellectual Property",
    title: "Patents & Publications",
    subtitle:
      "Scopus-indexed journal publications (including the 100+ publications milestone) and intellectual property filed by ADSE researchers.",
    contentKey: "department.patents",
    highlights: [
      {
        title: "100+ Scopus-Indexed Publications Milestone",
        description:
          "Faculty and student researchers actively publish peer-reviewed articles in high-impact Scopus-indexed journals and premier international AI/Data Science conferences.",
      },
      {
        title: "Patents & Applied Prototypes",
        description:
          "Translating lab research in healthcare AI, intelligent automation, and predictive analytics into utility and design patent filings.",
      },
    ],
  },
  industry: {
    tag: "Industry Interface & Global Certifications",
    title: "Industry Collaboration",
    subtitle:
      "Intense academia-industry partnerships with CISCO, Red Hat, MongoDB, Festo, and Oracle Academy offering specialized AIML & Data Science certifications.",
    contentKey: "department.industry",
    highlights: [
      {
        title: "Global Certification Academies",
        description:
          "Direct integration with CISCO, Red Hat, MongoDB, Festo, and Oracle Academy enabling students to earn globally recognized certifications alongside their degree.",
        image: "/assets/Table-discussion.png",
      },
      {
        title: "Collaborative R&D & Industry Mentorship",
        description:
          "Joint workshops, real-time industry problem statements, industrial visits, and expert guest lectures bridging classroom theory with production engineering.",
      },
    ],
  },
  pedagogy: {
    tag: "Pedagogy & Experiential Learning",
    title: "Best Practices & Methods of Teaching",
    subtitle:
      "Project-based learning, hackathons, ethical AI case studies, and experiential learning methodologies.",
    contentKey: "department.pedagogy",
    highlights: [
      {
        title: "Project-Based & Experiential Learning",
        description:
          "Every core course integrates hands-on lab implementations, real-world datasets, hackathons, and continuous internal assessments (CIA) focused on practical problem-solving.",
      },
      {
        title: "Ethical AI & Interdisciplinary Case Studies",
        description:
          "Embedding fairness, transparency, and societal impact analysis into AI/ML model development alongside Service Learning community projects.",
      },
    ],
  },
};

export default function ScholarlyDetail({ fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug || "toppers";
  const page = SCHOLARLY_PAGES[slug] || SCHOLARLY_PAGES.toppers;

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetch(getApiUrl("/api/content"), { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        if (!active) return;
        const saved = payload?.content?.[page.contentKey];
        setRecords(Array.isArray(saved) ? saved : []);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [page.contentKey]);

  return (
    <>
      <Navbar />
      <main
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          padding: "116px 20px 80px",
          color: "#0f172a",
        }}>
        <Link
          to="/#scholarly-engagements"
          style={{
            display: "inline-block",
            marginBottom: 18,
            color: "#0077cc",
            fontWeight: 600,
          }}>
          ← Back to Scholarly &amp; Cultural Engagements
        </Link>

        <span
          style={{
            display: "inline-block",
            fontSize: "0.78rem",
            fontWeight: 700,
            padding: "4px 12px",
            borderRadius: 999,
            background: "#002147",
            color: "#ffffff",
            marginBottom: 12,
            marginLeft: 12,
          }}>
          {page.tag}
        </span>

        <h1 style={{ fontSize: "2.35rem", marginBottom: 10 }}>{page.title}</h1>
        <p
          style={{
            color: "#5a6577",
            maxWidth: 780,
            marginBottom: 36,
            lineHeight: 1.65,
          }}>
          {page.subtitle}
        </p>

        {/* Core Highlights */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 24,
            marginBottom: 40,
          }}>
          {page.highlights.map((item, idx) => (
            <article
              key={idx}
              style={{
                background: "#ffffff",
                border: "1px solid rgba(15, 23, 42, 0.08)",
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
              }}>
              {item.image && (
                <OptimizedImage
                  src={item.image}
                  alt={item.title}
                  style={{ width: "100%", height: 210, objectFit: "cover" }}
                />
              )}
              <div style={{ padding: 24 }}>
                <h2 style={{ fontSize: "1.25rem", marginBottom: 10 }}>
                  {item.title}
                </h2>
                <p style={{ color: "#475569", lineHeight: 1.65, margin: 0 }}>
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Dynamic Database Records */}
        {loading ? (
          <p>Loading records…</p>
        ) : records.length > 0 ? (
          <section>
            <h2 style={{ fontSize: "1.55rem", marginBottom: 16 }}>
              Published Records
            </h2>
            <div style={{ display: "grid", gap: 16 }}>
              {records.map((entry, idx) => (
                <article
                  key={entry.id ?? idx}
                  style={{
                    background: "#ffffff",
                    border: "1px solid rgba(15, 23, 42, 0.09)",
                    borderRadius: 14,
                    padding: 20,
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
                  }}>
                  <h3 style={{ margin: "0 0 6px" }}>
                    {typeof entry === "string"
                      ? entry
                      : entry.name || entry.title}
                  </h3>
                  {typeof entry !== "string" && (
                    <p style={{ color: "#475569", margin: 0 }}>
                      {entry.programme || entry.subtitle || ""}
                      {entry.batch || entry.year
                        ? ` (${entry.batch || entry.year})`
                        : ""}
                      {entry.description ? ` — ${entry.description}` : ""}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
