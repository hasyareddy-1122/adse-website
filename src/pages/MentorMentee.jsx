import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ScrollReveal } from "../components/MotionPrimitives";

const HERO_EASE = [0.22, 1, 0.36, 1];

const PILLARS = [
  {
    title: "Dedicated Faculty Mentorship",
    detail:
      "Every undergraduate and postgraduate student is paired with an experienced faculty mentor who guides academic progress, course selection, and research interests throughout their programme.",
  },
  {
    title: "Holistic Well-Being & Personal Growth",
    detail:
      "Regular one-on-one mentoring interactions foster open dialogue on campus life, time management, stress resilience, and ethical leadership in line with CHRIST's motto of Excellence and Service.",
  },
  {
    title: "Research, Hackathons & Career Guidance",
    detail:
      "Mentors support students in identifying summer internships, preparing research publications, forming hackathon teams, and planning higher studies or industry placements.",
  },
  {
    title: "Peer-to-Peer Student Mentoring",
    detail:
      "Senior student mentors collaborate with faculty advisors to help incoming cohorts transition smoothly into university academics, coding clubs, and lab workflows.",
  },
];

export default function MentorMentee() {
  return (
    <>
      <Navbar />
      <main
        style={{ background: "#f8f9fb", color: "#0f172a", minHeight: "100vh" }}>
        {/* Hero Banner with Mentor-Mentee Dashboard Screenshot Background */}
        <section
          style={{
            position: "relative",
            backgroundImage:
              "linear-gradient(135deg, rgba(7, 25, 54, 0.86) 0%, rgba(15, 41, 74, 0.84) 100%), url('/assets/mentor-mentee-dashboard.jpeg')",
            backgroundSize: "cover",
            backgroundPosition: "center top",
            color: "#ffffff",
            padding: "136px 8% 82px",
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
              Student Support &amp; Academic Guidance
            </span>
            <h1 style={{ fontSize: "2.75rem", marginBottom: "14px" }}>
              Mentor-Mentee System
            </h1>
            <p
              style={{
                color: "#e2e8f0",
                fontSize: "1.05rem",
                lineHeight: 1.7,
                marginBottom: "26px",
              }}>
              Nurturing academic excellence, personal well-being, and career
              readiness through structured faculty-student mentorship at the
              Department of AI and Data Science Engineering.
            </p>
            <a
              href="http://www.adse-mentoring.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                background: "#fbbf24",
                color: "#071936",
                fontWeight: 800,
                fontSize: "0.96rem",
                padding: "13px 26px",
                borderRadius: "999px",
                textDecoration: "none",
                boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
              }}>
              Access ADSE Mentor-Mentee Portal ↗
            </a>
          </motion.div>
        </section>

        <section
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "64px 20px",
          }}>
          {/* 4 Pillar Cards in Clean Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "24px",
              marginBottom: "40px",
            }}>
            {PILLARS.map((item) => (
              <article
                key={item.title}
                style={{
                  background: "#ffffff",
                  padding: "28px",
                  borderRadius: "18px",
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  borderTop: "4px solid #071936",
                  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                }}>
                <h3
                  style={{
                    fontSize: "1.2rem",
                    marginBottom: "10px",
                    color: "#071936",
                  }}>
                  {item.title}
                </h3>
                <p
                  style={{
                    color: "#475569",
                    lineHeight: 1.65,
                    margin: 0,
                  }}>
                  {item.detail}
                </p>
              </article>
            ))}
          </div>

          <ScrollReveal>
            <div
              style={{
                background: "#ffffff",
                padding: "32px",
                borderRadius: "18px",
                border: "1px solid rgba(15, 23, 42, 0.08)",
                boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "20px",
              }}>
              <div style={{ maxWidth: "740px" }}>
                <h2
                  style={{
                    fontSize: "1.55rem",
                    marginBottom: "10px",
                    color: "#071936",
                  }}>
                  Mentoring Schedule &amp; Digital Portal
                </h2>
                <p style={{ color: "#475569", lineHeight: 1.75, margin: 0 }}>
                  Mentoring meetings are conducted periodically across every
                  semester to review attendance, continuous internal assessment
                  (CIA) performance, co-curricular achievements, and personal
                  goals. Log in to the ADSE Mentoring Dashboard to track SGPA
                  trends, attendance, documents, and upcoming mentor reviews.
                </p>
              </div>
              <a
                href="http://www.adse-mentoring.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "#071936",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.92rem",
                  padding: "13px 22px",
                  borderRadius: "12px",
                  textDecoration: "none",
                }}>
                Go to Mentor-Mentee Portal ↗
              </a>
            </div>
          </ScrollReveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
