import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";

const HERO_EASE = [0.22, 1, 0.36, 1];

const DEFAULT_RECRUITERS = [
  "Siemens Healthineers",
  "CISCO",
  "Red Hat",
  "MongoDB",
  "Oracle",
  "Festo",
  "Deloitte",
  "EY",
];

const DEFAULT_HIGHLIGHTS = [
  {
    title: "Dedicated Placement & Career Mentorship",
    detail:
      "Structured resume-building clinics, mock technical interviews, coding assessments, and one-on-one career counselling sessions tailored for AI, ML, and Data Science roles.",
  },
  {
    title: "Industry-Ready Roles & Internships",
    detail:
      "Graduates secure roles as Machine Learning Engineers, Data Scientists, AI Solutions Developers, Cloud Data Engineers, and Graduate Engineer Trainees across healthcare, finance, and enterprise tech.",
  },
  {
    title: "Pre-Placement Training & Certifications",
    detail:
      "Integrated certification tracks with CISCO, Red Hat, MongoDB, Festo, and Oracle Academy alongside hackathons and real-time industry capstone projects.",
  },
];

export default function Placements() {
  const [records, setRecords] = useState([]);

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
        <section
          style={{
            background: "linear-gradient(135deg, #071936 0%, #0f294a 100%)",
            color: "#ffffff",
            padding: "130px 8% 72px",
            textAlign: "center",
          }}>
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: HERO_EASE }}
            style={{ maxWidth: "820px", margin: "0 auto" }}>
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
              Career Development &amp; Outcomes
            </span>
            <h1 style={{ fontSize: "2.75rem", marginBottom: "14px" }}>
              Placements &amp; Career Outcomes
            </h1>
            <p
              style={{
                color: "#cbd5e1",
                fontSize: "1.05rem",
                lineHeight: 1.7,
              }}>
              Empowering graduates of the Department of AI and Data Science
              Engineering with industry-aligned skills, internships, and
              high-impact placements across global technology leaders.
            </p>
          </motion.div>
        </section>

        <section
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "64px 20px",
          }}>
          <StaggerGrid
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "24px",
              marginBottom: "56px",
            }}>
            {DEFAULT_HIGHLIGHTS.map((item) => (
              <StaggerItem
                key={item.title}
                style={{
                  background: "#ffffff",
                  padding: "28px",
                  borderRadius: "18px",
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                }}>
                <h3 style={{ fontSize: "1.22rem", marginBottom: "10px" }}>
                  {item.title}
                </h3>
                <p style={{ color: "#475569", lineHeight: 1.65 }}>
                  {item.detail}
                </p>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <ScrollReveal>
            <div
              style={{
                background: "#ffffff",
                padding: "32px",
                borderRadius: "18px",
                border: "1px solid rgba(15, 23, 42, 0.08)",
                marginBottom: "40px",
              }}>
              <h2 style={{ fontSize: "1.6rem", marginBottom: "16px" }}>
                Key Recruiters &amp; Industry Partners
              </h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                {DEFAULT_RECRUITERS.map((org) => (
                  <span
                    key={org}
                    style={{
                      padding: "8px 16px",
                      borderRadius: "999px",
                      background: "#071936",
                      color: "#ffffff",
                      fontSize: "0.88rem",
                      fontWeight: 600,
                    }}>
                    {org}
                  </span>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {records.length > 0 && (
            <ScrollReveal>
              <h2 style={{ fontSize: "1.6rem", marginBottom: "18px" }}>
                Placement Records &amp; Milestones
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
                    <h3 style={{ marginBottom: "6px" }}>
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
