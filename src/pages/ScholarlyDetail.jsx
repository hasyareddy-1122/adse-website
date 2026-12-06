import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OptimizedImage from "../components/OptimizedImage";
import { getApiUrl } from "../lib/api";
import { DEFAULT_SCHOLARLY_RECORDS } from "./Home";

const CERTIFICATION_TRACKS = [
  "AI-901 Azure AI Fundamentals → AI-103 AI App & Agent Developer Associate",
  "AIF-C01 AWS Certified AI Practitioner → MLA-C01 AWS Certified Machine Learning Engineer Associate",
  "DP-900 Azure Data Fundamentals → PL-300 Power BI Data Analyst Associate",
  "AI-901 Azure AI Fundamentals → AI-200 Azure AI Cloud Developer Associate",
  "AIF-C01 AWS Certified AI Practitioner → SAA-C03 AWS Certified Solutions Architect Associate",
  "AIF-C01 AWS Certified AI Practitioner → DEA-C01 AWS Certified Data Engineer Associate",
  "SC-900 Security, Compliance & Identity Fundamentals → SC-300 Microsoft Identity and Access Administrator",
];

const BEST_PRACTICES_ITEMS = [
  {
    number: "01",
    title: "Daily Coding Challenge",
    subtitle: "Mandatory Daily Technical & DSA Practice",
    description:
      "A mandatory challenge that involves all students in solving 2 questions related to Data Structures & Algorithms (DSA) and core technical subjects on a daily basis.",
  },
  {
    number: "02",
    title: "Solving DSA Problems",
    subtitle: "GeeksforGeeks (GfG) & HackerRank",
    description:
      "Encourages students to consistently solve structured DSA questions across GeeksforGeeks (GfG) and HackerRank platforms to build strong problem-solving fundamentals.",
  },
  {
    number: "03",
    title: "LeetCode Challenge",
    subtitle: "Weekly Faculty-Monitored Medium & Hard DSA",
    description:
      "All students mandatorily solve 2 medium and hard level DSA questions from LeetCode and submit their progress at the end of each week for faculty monitoring and feedback.",
  },
  {
    number: "04",
    title: "Industry-Level Problem Solving",
    subtitle: "Real-World Enterprise Use Cases",
    description:
      "Students tackle real-world industry problem statements and build end-to-end engineering solutions aligned with current production standards.",
  },
  {
    number: "05",
    title: "Learner-Centric Approach of Teaching",
    subtitle: "OBE, 4C Framework & Active Pedagogy",
    description:
      "Student-centered classroom delivery combining Outcome-Based Education (OBE), Critical Thinking, Collaboration, Communication, Creativity (4Cs), flipped classrooms, and RAG-grounded analytical assessments.",
  },
  {
    number: "06",
    title: "Certifications",
    subtitle: "Microsoft Azure & AWS Role-Based Certification Pathways",
    description:
      "Guided industry certification roadmaps preparing students for globally recognized cloud, AI, data engineering, analytics, and security credentials:",
    certifications: CERTIFICATION_TRACKS,
  },
];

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
    tag: "Academic Excellence & Skill Development",
    title: "Best Practices",
    subtitle:
      "Structured daily coding challenges, DSA mastery on GfG, HackerRank & LeetCode, industry-level problem solving, learner-centric teaching, and Microsoft Azure & AWS certification pathways.",
    contentKey: "department.pedagogy",
    highlights: [],
  },
};

export default function ScholarlyDetail({ fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug || "toppers";
  const page = SCHOLARLY_PAGES[slug] || SCHOLARLY_PAGES.toppers;
  const isBestPractices = slug === "pedagogy";
  const isToppers = slug === "toppers";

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
            {page.subtitle}
          </p>

          {/* Best Practices Dedicated 6-Pillar Layout */}
          {isBestPractices ? (
            <div style={{ display: "grid", gap: 20 }}>
              {BEST_PRACTICES_ITEMS.map((item) => (
                <article
                  key={item.number}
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
                      {item.number}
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
                      <span
                        style={{
                          fontSize: "0.82rem",
                          fontWeight: 600,
                          color: "#0077cc",
                        }}>
                        {item.subtitle}
                      </span>
                    </div>
                  </div>

                  <p
                    style={{
                      color: "#334155",
                      lineHeight: 1.65,
                      margin: "10px 0 0",
                    }}>
                    {item.description}
                  </p>

                  {Array.isArray(item.certifications) && (
                    <div
                      style={{
                        marginTop: 16,
                        display: "grid",
                        gap: 10,
                      }}>
                      {item.certifications.map((cert, cIdx) => (
                        <div
                          key={cIdx}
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
                          {cert}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <>
              {/* Core Highlights */}
              {page.highlights.length > 0 && (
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
                          style={{
                            width: "100%",
                            height: 210,
                            objectFit: "cover",
                          }}
                        />
                      )}
                      <div style={{ padding: 24 }}>
                        <h2
                          style={{
                            fontSize: "1.25rem",
                            marginBottom: 10,
                            color: "#071936",
                          }}>
                          {item.title}
                        </h2>
                        <p
                          style={{
                            color: "#475569",
                            lineHeight: 1.65,
                            margin: 0,
                          }}>
                          {item.description}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {/* Records List (With Photo Placeholder Template for Toppers) */}
              {loading && records.length === 0 ? (
                <p style={{ color: "#475569" }}>Loading records…</p>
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
                      const photoSrc =
                        typeof entry !== "string"
                          ? entry.image || entry.img || ""
                          : "";
                      return (
                        <article
                          key={entry.id ?? idx}
                          style={{
                            background: "#ffffff",
                            border: "1px solid rgba(15, 23, 42, 0.09)",
                            borderRadius: 14,
                            overflow: "hidden",
                            boxShadow: "0 4px 12px rgba(15, 23, 42, 0.04)",
                            display: "flex",
                            flexDirection: "column",
                          }}>
                          {isToppers && (
                            <div
                              style={{
                                width: "100%",
                                height: 190,
                                background:
                                  "linear-gradient(135deg, #071936 0%, #1e3a8a 100%)",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "#cbd5e1",
                              }}>
                              {photoSrc ? (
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
                              ) : (
                                <>
                                  <svg
                                    width="56"
                                    height="56"
                                    viewBox="0 0 64 64"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg">
                                    <circle
                                      cx="32"
                                      cy="24"
                                      r="12"
                                      fill="rgba(255,255,255,0.28)"
                                    />
                                    <path
                                      d="M12 56C12 45.5 20.9 38 32 38C43.1 38 52 45.5 52 56"
                                      fill="rgba(255,255,255,0.28)"
                                    />
                                  </svg>
                                  <span
                                    style={{
                                      fontSize: "0.75rem",
                                      fontWeight: 600,
                                      letterSpacing: "0.05em",
                                      textTransform: "uppercase",
                                      marginTop: 6,
                                    }}>
                                    Photo Placeholder
                                  </span>
                                </>
                              )}
                            </div>
                          )}

                          <div style={{ padding: 20 }}>
                            <h3 style={{ margin: "0 0 6px", color: "#071936" }}>
                              {typeof entry === "string"
                                ? entry
                                : entry.name || entry.title}
                            </h3>
                            {typeof entry !== "string" && (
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
                                {entry.description
                                  ? ` — ${entry.description}`
                                  : ""}
                              </p>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </>
          )}
        </main>
      </div>
      <Footer />
    </>
  );
}
