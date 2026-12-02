import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OptimizedImage from "../components/OptimizedImage";
import { getApiUrl } from "../lib/api";
import { DEFAULT_SCHOLARLY_RECORDS } from "./Home";

const SCHOLARLY_PAGES = {
  toppers: {
    tag: "Academic Excellence · AY 2025–2026",
    title: "Department Toppers",
    subtitle:
      "Merit list of top-performing students across BTech CSE (Data Science), BTech AIML, and BTech CSE (AIML) for Academic Year 2025–2026.",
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
      "Samsung Innovation Campus (SIC) Lab, high-performance GPU computing laboratories, cloud ecosystems, and emerging tech labs.",
    contentKey: "department.research",
    highlights: [
      {
        title: "Samsung Innovation Campus (SIC) & GPU Labs",
        description:
          "Dedicated AI/IoT workstations and GPU computing laboratories equipped with enterprise access to AWS, Azure, Google Cloud, Python, TensorFlow, PyTorch, R, and Spark.",
        image: "/assets/GPU-Labs.png",
      },
      {
        title: "Explainable AI, Generative Models & Quantum Security",
        description:
          "Active faculty-student research groups investigating Explainable AI (XAI), Vision Transformers, Generative AI, and quantum-safe computing with CISCO, Red Hat, MongoDB, Oracle Academy, Intel Unnati, and QNu Labs.",
        image: "/assets/denery-banner1.jpg",
      },
    ],
  },
  patents: {
    tag: "Innovation, Grants & Publications",
    title: "Publications & Funded Research",
    subtitle:
      "Scopus-indexed journal publications (including the 100+ publications milestone), sponsored FDP grants, and KSCST state-selected projects.",
    contentKey: "department.patents",
    highlights: [
      {
        title: "100+ Scopus-Indexed Publications Milestone",
        description:
          "Top faculty publishers in AY 2025–2026 led by Dr. Sandeep Kumar (19), Dr. Vinodha D (14), Dr. Mary Anita E A (13; surpassing 100+ total Scopus publications), Dr. Sujatha A K (11), and Dr. Kukatlapalli Pradeep Kumar (10).",
      },
      {
        title: "Sponsored Grants & State-Level Recognition",
        description:
          "Includes the ₹53,500 E&ICT Academy IIT Guwahati FDP grant on adversarial combat AI defense and KSCST 49th Series State Selection for explainable multispectral crop stress detection.",
      },
    ],
  },
  industry: {
    tag: "Industry Interface & Global Certifications",
    title: "Industry Collaboration",
    subtitle:
      "Strategic MoUs with Samsung R&D, HCLTech, Tech Mahindra, QNu Labs & BSNL Mysore alongside CISCO, Red Hat, MongoDB, Festo, and Oracle Academy certifications.",
    contentKey: "department.industry",
    highlights: [
      {
        title: "Global Certification Academies & Samsung SIC",
        description:
          "Direct integration with Samsung Innovation Campus, CISCO, Red Hat, MongoDB, Festo, AWS Cloud Club, and Oracle Academy enabling students to earn globally recognized certifications alongside their degree.",
        image: "/assets/Table-discussion.png",
      },
      {
        title: "Joint Research MoUs & Industry Mentorship",
        description:
          "Active MoUs with HCLTech, Tech Mahindra, QNu Labs, and ZTTC BSNL Mysore supporting co-authored publications, virtual internships, live projects, and IBM Design Thinking workshops.",
      },
    ],
  },
  pedagogy: {
    tag: "OBE & 4C Experiential Pedagogy",
    title: "Best Practices & Methods of Teaching",
    subtitle:
      "Layered curriculum design, RAG-driven 'un-googlable' assessments, flipped evaluation, OBE & 4C framework, and industry co-creation.",
    contentKey: "department.pedagogy",
    highlights: [
      {
        title: "Layered Curriculum & RAG-Driven Assessments",
        description:
          "Students build core CS and ML algorithms from scratch before adopting high-level frameworks, evaluated through research-grounded, 'un-googlable' synthesis assessments and flipped evaluation.",
      },
      {
        title: "OBE, 4C Framework & Digital Micro-Credentials",
        description:
          "Integrates Critical Thinking, Collaboration, Communication, and Creativity (4Cs) with CO–PO mapping, OBS Studio digital learning modules, and 1-credit summer industry internships.",
      },
    ],
  },
};

export default function ScholarlyDetail({ fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug || "toppers";
  const page = SCHOLARLY_PAGES[slug] || SCHOLARLY_PAGES.toppers;

  const [records, setRecords] = useState(
    DEFAULT_SCHOLARLY_RECORDS[page.contentKey] || [],
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setRecords(DEFAULT_SCHOLARLY_RECORDS[page.contentKey] || []);

    fetch(getApiUrl("/api/content"), { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        if (!active) return;
        const saved = payload?.content?.[page.contentKey];
        if (Array.isArray(saved) && saved.length > 0) {
          setRecords(saved);
        }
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

        {/* Records List (Newsletter Defaults + Live Dashboard Overrides) */}
        {loading && records.length === 0 ? (
          <p>Loading records…</p>
        ) : records.length > 0 ? (
          <section>
            <h2 style={{ fontSize: "1.55rem", marginBottom: 16 }}>
              Published Records ({records.length})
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
                  <h3 style={{ margin: "0 0 6px", color: "#002147" }}>
                    {typeof entry === "string"
                      ? entry
                      : entry.name || entry.title}
                  </h3>
                  {typeof entry !== "string" && (
                    <p style={{ color: "#475569", margin: 0, lineHeight: 1.6 }}>
                      <strong>{entry.programme || entry.subtitle || ""}</strong>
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
