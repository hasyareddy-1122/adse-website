import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";

const HERO_EASE = [0.22, 1, 0.36, 1];

const HERO_BUBBLES = [
  { text: "76 LPA Highest Package", top: "8%", left: "4%" },
  { text: "170 Students Placed", top: "10%", left: "34%" },
  { text: "Siemens Healthineers", top: "9%", left: "66%" },
  { text: "KPMG · Deloitte · EY", top: "14%", left: "84%" },
  { text: "110 Full-Time Offers", top: "24%", left: "14%" },
  { text: "43 Visiting Companies", top: "22%", left: "50%" },
  { text: "Capgemini & LTIMindtree", top: "26%", left: "76%" },
  { text: "60 Industry Internships", top: "36%", left: "3%" },
  { text: "AI & ML Engineers", top: "35%", left: "28%" },
  { text: "Accenture & Cognizant", top: "38%", left: "62%" },
  { text: "IBM · SAP · Dell", top: "37%", left: "86%" },
  { text: "Data Scientists", top: "49%", left: "10%" },
  { text: "Mu Sigma & Epsilon", top: "50%", left: "40%" },
  { text: "CISCO & Red Hat", top: "48%", left: "72%" },
  { text: "5 LPA Median Package", top: "61%", left: "5%" },
  { text: "Cloud & MLOps Roles", top: "62%", left: "30%" },
  { text: "MongoDB & Oracle", top: "60%", left: "58%" },
  { text: "Samsung R&D PRISM", top: "63%", left: "82%" },
  { text: "Amagi Labs & Anko", top: "74%", left: "14%" },
  { text: "HCLTech & Tech Mahindra", top: "75%", left: "44%" },
  { text: "IISc Research Fellowships", top: "73%", left: "74%" },
  { text: "Cybersecurity Analysts", top: "86%", left: "6%" },
  { text: "Festo Automation", top: "87%", left: "36%" },
  { text: "98% Placement Momentum", top: "85%", left: "66%" },
];

const PLACEMENT_STATS = [
  { label: "Total Students Placed", value: "170", note: "AY 2025–2026" },
  { label: "Full-Time Offers", value: "110", note: "Core & Software Roles" },
  { label: "Internships", value: "60", note: "Industry & R&D Tracks" },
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

const PLACEMENT_HIGHLIGHTS = [
  {
    badge: "76 LPA · Highest Package",
    name: "George Bobby",
    className: "8TCS AIML B",
    role: "Top Placement Achiever (AY 2025–2026)",
  },
  {
    badge: "110 Full-Time Offers",
    name: "Full-Time Placement Cohort",
    className: "BTech AIML · CSE (DS) · CSE (AIML)",
    role: "AI Engineers, Data Scientists & Software Developers",
  },
  {
    badge: "60 Internships Secured",
    name: "Industry Internship Cohort",
    className: "Pre-Final & Final Year Batches",
    role: "Enterprise Analytics, Cloud & R&D Internships",
  },
];

const RECRUITER_DIRECTORY = [
  { name: "Siemens Healthineers", sector: "Healthcare AI & MedTech" },
  { name: "KPMG", sector: "AI Consulting & Cybersecurity" },
  { name: "Deloitte", sector: "Enterprise Data & Analytics" },
  { name: "EY", sector: "AI Strategy & Digital Transformation" },
  { name: "Capgemini", sector: "Cloud & Software Engineering" },
  { name: "LTIMindtree", sector: "Enterprise AI & Platform Engineering" },
  { name: "Accenture", sector: "Applied Intelligence & Cloud" },
  { name: "Cognizant", sector: "Data Engineering & AI Solutions" },
  { name: "IBM", sector: "Hybrid Cloud & Watson AI" },
  { name: "SAP", sector: "Enterprise Software & Analytics" },
  { name: "Dell Technologies", sector: "Infrastructure & AI Systems" },
  { name: "Mu Sigma", sector: "Decision Sciences & Big Data" },
  { name: "Epsilon", sector: "Data-Driven Marketing & Cloud" },
  { name: "Amagi Labs", sector: "Cloud Broadcast & Media AI" },
  { name: "Anko", sector: "Retail Data Science & Analytics" },
  { name: "CISCO", sector: "Networking & Security Engineering" },
  { name: "Red Hat", sector: "Open Source & Cloud Platforms" },
  { name: "MongoDB", sector: "Modern Data Platforms" },
  { name: "Oracle", sector: "Cloud Infrastructure & Database" },
  { name: "Festo", sector: "Industrial Automation & Robotics" },
  { name: "Samsung R&D", sector: "PRISM & Innovation Campus" },
  { name: "HCLTech", sector: "Digital & Engineering Services" },
  { name: "Tech Mahindra", sector: "Next-Gen AI & Telecom" },
  { name: "IISc (Research)", sector: "Data Science Research Fellowships" },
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

export default function Placements() {
  const [records, setRecords] = useState([]);
  const [visibleBubbleCount, setVisibleBubbleCount] = useState(6);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleBubbleCount((prev) =>
        prev >= HERO_BUBBLES.length ? 6 : prev + 2,
      );
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(getApiUrl("/api/content"), { cache: "no-store" })
      .then((r) => r.json())
      .then((payload) => {
        if (!active) return;
        const saved = payload?.content?.["department.placements"];
        if (Array.isArray(saved)) setRecords(saved);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Navbar />
      <main
        style={{ background: "#f8f9fb", color: "#0f172a", minHeight: "100vh" }}>
        {/* Blue Banner with Full-Bleed Yellow-to-Golden Bubbling Word Cloud */}
        <section
          style={{
            position: "relative",
            overflow: "hidden",
            background: "linear-gradient(135deg, #071936 0%, #0f294a 100%)",
            color: "#ffffff",
            padding: "144px 8% 92px",
            textAlign: "center",
          }}>
          {/* Full-Background Yellow-to-Golden Keyword Bubbles */}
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
                    animate={{ opacity: 0.34, scale: 1 }}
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
                      padding: "7px 16px",
                      borderRadius: "999px",
                      background: isDeepGold
                        ? "linear-gradient(135deg, rgba(245, 158, 11, 0.24), rgba(217, 119, 6, 0.16))"
                        : "linear-gradient(135deg, rgba(253, 224, 71, 0.24), rgba(251, 191, 36, 0.16))",
                      border: isDeepGold
                        ? "1px solid rgba(245, 158, 11, 0.48)"
                        : "1px solid rgba(253, 224, 71, 0.48)",
                      color: isDeepGold ? "#fbbf24" : "#fef08a",
                      boxShadow: "0 4px 18px rgba(245, 158, 11, 0.14)",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      letterSpacing: "0.02em",
                      whiteSpace: "nowrap",
                      backdropFilter: "blur(2px)",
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
              maxWidth: "840px",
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
              high-impact placements across 43 leading recruiters.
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
              {PLACEMENT_STATS.map((stat) => (
                <article
                  key={stat.label}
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

          {/* Placement Highlights & Achievers (Clean Cards, No Placeholders) */}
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
                Celebrating top offers, full-time career launches, and industry
                internships across graduating cohorts.
              </p>
            </ScrollReveal>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "22px",
              }}>
              {PLACEMENT_HIGHLIGHTS.map((item) => (
                <article
                  key={item.name}
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    padding: "26px",
                    border: "1px solid rgba(15, 23, 42, 0.08)",
                    borderLeft: "5px solid #071936",
                    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                  }}>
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
                  <h3
                    style={{
                      fontSize: "1.25rem",
                      color: "#071936",
                      marginBottom: "4px",
                    }}>
                    {item.name}
                  </h3>
                  <div
                    style={{
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      color: "#0077cc",
                      marginBottom: "8px",
                    }}>
                    {item.className}
                  </div>
                  <p
                    style={{
                      color: "#475569",
                      margin: 0,
                      fontSize: "0.94rem",
                      lineHeight: 1.55,
                    }}>
                    {item.role}
                  </p>
                </article>
              ))}
            </div>
          </div>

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

          {/* Structured Recruiter Cards Grid */}
          <ScrollReveal>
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
                  marginBottom: "20px",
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
                    Part of the 43 companies visiting the department for
                    full-time and internship recruitment.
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
                  43 Total Companies Visited
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
                  gap: "14px",
                }}>
                {RECRUITER_DIRECTORY.map((recruiter) => (
                  <div
                    key={recruiter.name}
                    style={{
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderLeft: "4px solid #071936",
                      borderRadius: "12px",
                      padding: "14px 16px",
                    }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: "0.98rem",
                        color: "#071936",
                        marginBottom: "3px",
                      }}>
                      {recruiter.name}
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                      {recruiter.sector}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {records.length > 0 && (
            <ScrollReveal>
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
            </ScrollReveal>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
