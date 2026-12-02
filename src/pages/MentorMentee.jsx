import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";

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
              Student Support &amp; Academic Guidance
            </span>
            <h1 style={{ fontSize: "2.75rem", marginBottom: "14px" }}>
              Mentor-Mentee System
            </h1>
            <p
              style={{
                color: "#cbd5e1",
                fontSize: "1.05rem",
                lineHeight: 1.7,
              }}>
              Nurturing academic excellence, personal well-being, and career
              readiness through structured faculty-student mentorship at the
              Department of AI and Data Science Engineering.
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
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "24px",
              marginBottom: "48px",
            }}>
            {PILLARS.map((item) => (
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
              }}>
              <h2 style={{ fontSize: "1.55rem", marginBottom: "12px" }}>
                Mentoring Schedule &amp; Process
              </h2>
              <p style={{ color: "#475569", lineHeight: 1.75, margin: 0 }}>
                Mentoring meetings are conducted periodically across every
                semester to review attendance, continuous internal assessment
                (CIA) performance, co-curricular achievements, and personal
                goals. Students may also schedule individual consultations with
                their assigned faculty mentor at Bangalore Kengeri Campus.
              </p>
            </div>
          </ScrollReveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
