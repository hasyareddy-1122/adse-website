import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ScrollReveal } from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";

const HERO_EASE = [0.22, 1, 0.36, 1];

// Positioned strictly in the outer perimeter (top strip, bottom strip, left margin, right margin)
// so zero bubbles ever overlap the centered hero title and subtitle.
const HERO_BUBBLES = [
  { text: "76 LPA Highest Package", top: "9%", left: "4%" },
  { text: "170 Students Placed", top: "9%", left: "78%" },
  { text: "Siemens Healthineers", top: "24%", left: "2%" },
  { text: "KPMG · Deloitte · EY", top: "24%", left: "80%" },
  { text: "43 Visiting Companies", top: "10%", left: "38%" },
  { text: "Capgemini & LTIMindtree", top: "40%", left: "2%" },
  { text: "Accenture & Cognizant", top: "40%", left: "78%" },
  { text: "AI & ML Engineers", top: "56%", left: "3%" },
  { text: "IBM · SAP · Dell", top: "56%", left: "82%" },
  { text: "Data Scientists", top: "71%", left: "2%" },
  { text: "Mu Sigma & Epsilon", top: "71%", left: "79%" },
  { text: "5 LPA Median Package", top: "85%", left: "4%" },
  { text: "CISCO & Red Hat", top: "85%", left: "80%" },
  { text: "Cloud & MLOps Roles", top: "86%", left: "34%" },
  { text: "MongoDB & Oracle", top: "16%", left: "14%" },
  { text: "Samsung R&D PRISM", top: "16%", left: "72%" },
  { text: "Amagi Labs & Anko", top: "32%", left: "6%" },
  { text: "HCLTech & Tech Mahindra", top: "32%", left: "75%" },
  { text: "IISc Research Fellowships", top: "64%", left: "5%" },
  { text: "Festo Automation", top: "64%", left: "76%" },
  { text: "Cybersecurity Analysts", top: "86%", left: "56%" },
];

const DEFAULT_PLACEMENT_STATS = [
  { label: "Total Students Placed", value: "170", note: "AY 2025–2026" },
  {
    label: "Highest Package",
    value: "76 LPA",
    note: "George Bobby · 8TCS AIML B",
  },
  { label: "Median Package", value: "5 LPA", note: "Consistent Batch Median" },
  {
    label: "Total Companies Visited",
    value: "43",
    note: "Global & Enterprise Recruiters",
  },
];

const DEFAULT_PLACEMENT_HIGHLIGHTS = [
  {
    badge: "76 LPA · Highest Package",
    name: "George Bobby",
    className: "8TCS AIML B",
    role: "Top Placement Achiever (AY 2025–2026)",
  },
];

const DEFAULT_RECRUITER_DIRECTORY = [
  {
    name: "Siemens Healthineers",
    sector: "Healthcare AI & MedTech",
    logo: "/assets/recruiters/siemens-healthineers.png",
  },
  {
    name: "KPMG",
    sector: "AI Consulting & Cybersecurity",
    logo: "/assets/recruiters/kpmg.png",
  },
  {
    name: "Deloitte",
    sector: "Enterprise Data & Analytics",
    logo: "/assets/recruiters/Deloitte-Logo.jpg",
  },
  {
    name: "EY",
    sector: "AI Strategy & Digital Transformation",
    logo: "/assets/recruiters/ey_logo.png",
  },
  {
    name: "Capgemini",
    sector: "Cloud & Software Engineering",
    logo: "/assets/recruiters/capgemini.png",
  },
  {
    name: "LTIMindtree",
    sector: "Enterprise AI & Platform Engineering",
    logo: "/assets/recruiters/ltimindtree.png",
  },
  {
    name: "Accenture",
    sector: "Applied Intelligence & Cloud",
    logo: "/assets/recruiters/accenture.png",
  },
  {
    name: "Cognizant",
    sector: "Data Engineering & AI Solutions",
    logo: "/assets/recruiters/cognizant.png",
  },
  {
    name: "IBM",
    sector: "Hybrid Cloud & Watson AI",
    logo: "/assets/recruiters/ibm.png",
  },
  {
    name: "SAP",
    sector: "Enterprise Software & Analytics",
    logo: "/assets/recruiters/sap.png",
  },
  {
    name: "Dell Technologies",
    sector: "Infrastructure & AI Systems",
    logo: "/assets/recruiters/dell.png",
  },
  {
    name: "Mu Sigma",
    sector: "Decision Sciences & Big Data",
    logo: "/assets/recruiters/Mu-Sigma.png",
  },
  {
    name: "Epsilon",
    sector: "Data-Driven Marketing & Cloud",
    logo: "/assets/recruiters/epsilon.png",
  },
  {
    name: "Amagi Labs",
    sector: "Cloud Broadcast & Media AI",
    logo: "/assets/recruiters/amagi.png",
  },
  {
    name: "Anko",
    sector: "Retail Data Science & Analytics",
    logo: "/assets/recruiters/anko.png",
  },
  {
    name: "CISCO",
    sector: "Networking & Security Engineering",
    logo: "/assets/recruiters/cisco.png",
  },
  {
    name: "Red Hat",
    sector: "Open Source & Cloud Platforms",
    logo: "/assets/recruiters/red-hat.png",
  },
  {
    name: "MongoDB",
    sector: "Modern Data Platforms",
    logo: "/assets/recruiters/mongodb.png",
  },
  {
    name: "Oracle",
    sector: "Cloud Infrastructure & Database",
    logo: "/assets/recruiters/oracle.png",
  },
  {
    name: "Festo",
    sector: "Industrial Automation & Robotics",
    logo: "/assets/recruiters/festo.png",
  },
  {
    name: "Samsung R&D",
    sector: "PRISM & Innovation Campus",
    logo: "/assets/recruiters/samsung.png",
  },
  {
    name: "HCLTech",
    sector: "Digital & Engineering Services",
    logo: "/assets/recruiters/hcl.png",
  },
  {
    name: "Tech Mahindra",
    sector: "Next-Gen AI & Telecom",
    logo: "/assets/recruiters/tech-mahindra.png",
  },
  {
    name: "IISc (Research)",
    sector: "Data Science Research Fellowships",
    logo: "/assets/recruiters/iisc.png",
  },
];

const DEFAULT_SUPPORT_PILLARS = [
  {
    title: "Dedicated Placement & Career Mentorship",
    detail:
      "Structured resume-building clinics, mock technical interviews, daily DSA & LeetCode challenges, and one-on-one career counselling tailored for AI, ML, and Data Science roles.",
  },
  {
    title: "Industry-Ready Roles & Internships",
    detail:
      "Graduates secure roles as Machine Learning Engineers, Data Scientists, AI Solutions Developers, Cloud Data Engineers, and Graduate Engineer Trainees across healthcare, finance, and enterprise tech.",
  },
  {
    title: "Pre-Placement Training & Certifications",
    detail:
      "Integrated Microsoft Azure, AWS, CISCO, Red Hat, MongoDB, Festo, and Oracle Academy certification pathways alongside hackathons and real-time industry capstone projects.",
  },
];

function RecruiterCard({ recruiter }) {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <article
      style={{
        display: "flex",
        alignItems: "center",
        gap: "18px",
        background: "#f8fafc",
        border: "1px solid #dbe4ee",
        borderLeft: "5px solid #071936",
        borderRadius: "14px",
        padding: "16px 20px",
        boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
      }}>
      {recruiter.logo && !logoFailed && (
        <div
          style={{
            width: "144px",
            height: "68px",
            minWidth: "144px",
            borderRadius: "10px",
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "8px 12px",
            overflow: "hidden",
          }}>
          <img
            src={recruiter.logo}
            alt={`${recruiter.name} logo`}
            loading="lazy"
            decoding="async"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              width: "auto",
              height: "auto",
              objectFit: "contain",
            }}
            onError={() => setLogoFailed(true)}
          />
        </div>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontWeight: 800,
            fontSize: "1.08rem",
            color: "#071936",
            marginBottom: "4px",
          }}>
          {recruiter.name}
        </div>
        {recruiter.sector && (
          <div
            style={{
              fontSize: "0.86rem",
              color: "#475569",
              lineHeight: 1.4,
            }}>
            {recruiter.sector}
          </div>
        )}
      </div>
    </article>
  );
}

// Recursive row renderer: displays 2 recruiter cards per row until the list is exhausted
function RecursiveRecruiterRows({ items, rowIndex = 0 }) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  const pair = items.slice(0, 2);
  const remaining = items.slice(2);

  return (
    <>
      <div
        className="placements-recruiter-row"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "18px",
          marginBottom: remaining.length > 0 ? "18px" : 0,
        }}>
        {pair.map((recruiter, idx) => (
          <RecruiterCard
            key={recruiter.id ?? `${recruiter.name}-${rowIndex}-${idx}`}
            recruiter={recruiter}
          />
        ))}
      </div>
      <RecursiveRecruiterRows items={remaining} rowIndex={rowIndex + 1} />
    </>
  );
}

export default function Placements() {
  const [stats, setStats] = useState(DEFAULT_PLACEMENT_STATS);
  const [highlights, setHighlights] = useState(DEFAULT_PLACEMENT_HIGHLIGHTS);
  const [recruiters, setRecruiters] = useState(DEFAULT_RECRUITER_DIRECTORY);
  const [records, setRecords] = useState([]);
  const [visibleBubbleCount, setVisibleBubbleCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleBubbleCount((prev) =>
        prev >= HERO_BUBBLES.length ? 0 : prev + 1,
      );
    }, 650);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(getApiUrl("/api/content"), { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        if (!active) return;
        const c = payload?.content ?? {};

        if (
          Array.isArray(c["placements.stats"]) &&
          c["placements.stats"].length > 0
        ) {
          setStats(c["placements.stats"]);
        }

        if (
          Array.isArray(c["placements.highlights"]) &&
          c["placements.highlights"].length > 0
        ) {
          setHighlights(c["placements.highlights"]);
        }

        if (
          Array.isArray(c["placements.recruiters"]) &&
          c["placements.recruiters"].length > 0
        ) {
          setRecruiters(c["placements.recruiters"]);
        }

        const saved = c["department.placements"];
        if (Array.isArray(saved)) setRecords(saved);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const totalCompaniesStat = stats.find((s) =>
    /compan/i.test(s.label || ""),
  )?.value;

  return (
    <>
      <Navbar />
      <style>{`
        @media (max-width: 768px) {
          .placements-recruiter-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
      <main
        style={{ background: "#f8f9fb", color: "#0f172a", minHeight: "100vh" }}>
        {/* Blue Banner with Perimeter-Only Sequential Yellow-to-Golden Word Cloud */}
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            background: "linear-gradient(135deg, #071936 0%, #0f294a 100%)",
            color: "#ffffff",
            padding: "164px 22% 112px",
            textAlign: "center",
          }}>
          {/* Perimeter Keyword Bubbles (One-by-One Reveal, Clear Center Safe-Zone) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              zIndex: 1,
            }}>
            <AnimatePresence>
              {HERO_BUBBLES.slice(0, visibleBubbleCount).map((bubble, idx) => {
                const isDeepGold = idx % 2 === 1;
                return (
                  <motion.span
                    key={bubble.text}
                    initial={{ opacity: 0, scale: 0.45 }}
                    animate={{ opacity: 0.78, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    transition={{
                      type: "spring",
                      stiffness: 240,
                      damping: 18,
                    }}
                    style={{
                      position: "absolute",
                      top: bubble.top,
                      left: bubble.left,
                      padding: "7px 15px",
                      borderRadius: "999px",
                      background: isDeepGold
                        ? "linear-gradient(135deg, rgba(245, 158, 11, 0.36), rgba(217, 119, 6, 0.28))"
                        : "linear-gradient(135deg, rgba(253, 224, 71, 0.34), rgba(251, 191, 36, 0.26))",
                      border: isDeepGold
                        ? "1.5px solid rgba(251, 191, 36, 0.75)"
                        : "1.5px solid rgba(254, 240, 138, 0.75)",
                      color: isDeepGold ? "#fde68a" : "#fef9c3",
                      textShadow: "0 1px 6px rgba(7, 25, 54, 0.75)",
                      boxShadow: "0 4px 20px rgba(245, 158, 11, 0.24)",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      letterSpacing: "0.02em",
                      whiteSpace: "nowrap",
                      backdropFilter: "blur(3px)",
                    }}>
                    {bubble.text}
                  </motion.span>
                );
              })}
            </AnimatePresence>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: HERO_EASE }}
            style={{
              position: "relative",
              zIndex: 2,
              maxWidth: "680px",
              margin: "0 auto",
            }}>
            <span
              style={{
                display: "inline-block",
                fontSize: "0.8rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#fbbf24",
                marginBottom: "10px",
              }}>
              Career Development &amp; Outcomes · AY 2025–2026
            </span>
            <h1 style={{ fontSize: "2.75rem", marginBottom: "14px" }}>
              Placements &amp; Career Outcomes
            </h1>
            <p
              style={{
                color: "#e2e8f0",
                fontSize: "1.05rem",
                lineHeight: 1.7,
              }}>
              Empowering graduates of the Department of AI and Data Science
              Engineering with industry-aligned skills, internships, and
              high-impact placements across {totalCompaniesStat || "43"} leading
              recruiters.
            </p>
          </motion.div>
        </section>

        <section
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "56px 20px 72px",
          }}>
          {/* Placement Statistics Overview Cards */}
          <div style={{ marginBottom: "52px" }}>
            <ScrollReveal>
              <h2
                style={{
                  fontSize: "1.75rem",
                  color: "#071936",
                  marginBottom: "6px",
                }}>
                Placement Statistics Overview
              </h2>
              <p style={{ color: "#475569", marginBottom: "24px" }}>
                Verified departmental placement performance across full-time
                recruitment and industry internships.
              </p>
            </ScrollReveal>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "20px",
              }}>
              {stats.map((stat, idx) => (
                <article
                  key={stat.id ?? `${stat.label}-${idx}`}
                  style={{
                    background: "#ffffff",
                    padding: "26px 24px",
                    borderRadius: "16px",
                    border: "1px solid rgba(15, 23, 42, 0.08)",
                    borderTop: "4px solid #071936",
                    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                  }}>
                  <div
                    style={{
                      fontSize: "2.15rem",
                      fontWeight: 800,
                      color: "#071936",
                      lineHeight: 1.15,
                      marginBottom: "8px",
                    }}>
                    {stat.value}
                  </div>
                  <div
                    style={{
                      fontSize: "0.98rem",
                      fontWeight: 700,
                      color: "#0f172a",
                      marginBottom: "4px",
                    }}>
                    {stat.label}
                  </div>
                  <div
                    style={{
                      fontSize: "0.84rem",
                      color: "#0077cc",
                      fontWeight: 600,
                    }}>
                    {stat.note}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Placement Highlights & Achievers */}
          {highlights.length > 0 && (
            <div style={{ marginBottom: "52px" }}>
              <ScrollReveal>
                <h2
                  style={{
                    fontSize: "1.75rem",
                    color: "#071936",
                    marginBottom: "6px",
                  }}>
                  Placement Highlights &amp; Achievers
                </h2>
                <p style={{ color: "#475569", marginBottom: "24px" }}>
                  Celebrating top offers and standout student placement
                  achievements across graduating cohorts.
                </p>
              </ScrollReveal>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: "22px",
                }}>
                {highlights.map((item, idx) => (
                  <article
                    key={item.id ?? `${item.name}-${idx}`}
                    style={{
                      background: "#ffffff",
                      borderRadius: "18px",
                      padding: "26px",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                      borderLeft: "5px solid #071936",
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                    }}>
                    {item.badge && (
                      <span
                        style={{
                          display: "inline-block",
                          background: "#fef3c7",
                          color: "#92400e",
                          fontSize: "0.78rem",
                          fontWeight: 800,
                          padding: "4px 12px",
                          borderRadius: "999px",
                          marginBottom: "12px",
                        }}>
                        {item.badge}
                      </span>
                    )}
                    <h3
                      style={{
                        fontSize: "1.25rem",
                        color: "#071936",
                        marginBottom: "4px",
                      }}>
                      {item.name}
                    </h3>
                    {item.className && (
                      <div
                        style={{
                          fontSize: "0.86rem",
                          fontWeight: 700,
                          color: "#0077cc",
                          marginBottom: "8px",
                        }}>
                        {item.className}
                      </div>
                    )}
                    {item.role && (
                      <p
                        style={{
                          color: "#475569",
                          margin: 0,
                          fontSize: "0.94rem",
                          lineHeight: 1.55,
                        }}>
                        {item.role}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* 3 Career Support Pillars */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "24px",
              marginBottom: "52px",
            }}>
            {DEFAULT_SUPPORT_PILLARS.map((item) => (
              <article
                key={item.title}
                style={{
                  background: "#ffffff",
                  padding: "28px",
                  borderRadius: "18px",
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                }}>
                <h3
                  style={{
                    fontSize: "1.22rem",
                    marginBottom: "10px",
                    color: "#071936",
                  }}>
                  {item.title}
                </h3>
                <p style={{ color: "#475569", lineHeight: 1.65, margin: 0 }}>
                  {item.detail}
                </p>
              </article>
            ))}
          </div>

          {/* Recursive 2-Cards-Per-Row Recruiter Directory with Clear Wordmark Logos */}
          <div
            style={{
              background: "#ffffff",
              padding: "32px",
              borderRadius: "18px",
              border: "1px solid rgba(15, 23, 42, 0.08)",
              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
              marginBottom: "40px",
            }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "24px",
              }}>
              <div>
                <h2
                  style={{
                    fontSize: "1.6rem",
                    margin: "0 0 4px",
                    color: "#071936",
                  }}>
                  Key Recruiters &amp; Hiring Partners
                </h2>
                <p
                  style={{
                    color: "#475569",
                    margin: 0,
                    fontSize: "0.94rem",
                  }}>
                  Part of the {totalCompaniesStat || "43"} companies visiting
                  the department for full-time and internship recruitment.
                </p>
              </div>
              <span
                style={{
                  background: "#e0f2fe",
                  color: "#0369a1",
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  padding: "6px 14px",
                  borderRadius: "999px",
                }}>
                {totalCompaniesStat || "43"} Total Companies Visited
              </span>
            </div>

            <RecursiveRecruiterRows items={recruiters} />
          </div>

          {records.length > 0 && (
            <div>
              <h2
                style={{
                  fontSize: "1.6rem",
                  marginBottom: "18px",
                  color: "#071936",
                }}>
                Additional Placement Records &amp; Milestones
              </h2>
              <div style={{ display: "grid", gap: "16px" }}>
                {records.map((rec, idx) => (
                  <article
                    key={rec.id ?? idx}
                    style={{
                      background: "#ffffff",
                      padding: "22px",
                      borderRadius: "14px",
                      border: "1px solid rgba(15, 23, 42, 0.08)",
                    }}>
                    <h3 style={{ marginBottom: "6px", color: "#071936" }}>
                      {rec.name || rec.title}
                    </h3>
                    <p style={{ color: "#475569", margin: 0 }}>
                      {rec.description || rec.subtitle}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
