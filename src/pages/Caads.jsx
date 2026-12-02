import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import OptimizedImage from "../components/OptimizedImage.jsx";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api.js";
import "./Caads.css";

const HERO_EASE = [0.22, 1, 0.36, 1];

const CAADS_FACULTY_COORDINATOR = {
  name: "Dr. Santrupth B C",
  role: "Faculty Coordinator — CAADS",
  department: "Department of AI, ML & Data Science",
  image: "/assets/faculty/santrupth.jpg",
};

const CAADS_OFFICE_BEARERS = [
  {
    position: "President",
    name: "Stacy Anna Dsouza",
    image: "/assets/caads/stacy-anna-dsouza.png",
  },
  {
    position: "Vice President",
    name: "Harshdeep Sharma",
    image: "/assets/caads/harshdeep-sharma.png",
  },
  {
    position: "Secretary",
    name: "Sanjana Sudhir Ullal",
    image: "/assets/caads/sanjana-sudhir-ullal.png",
  },
  {
    position: "Club Coordinator",
    name: "Mertwin Pinto",
    image: "/assets/caads/mertwin-pinto.png",
  },
  {
    position: "Club Coordinator",
    name: "Prajwal S Hangaragi",
    image: "/assets/caads/prajwal-s-hangaragi.png",
  },
  {
    position: "Event Head",
    name: "Vedant Joshi",
    image: "/assets/caads/vedant-joshi.png",
  },
  {
    position: "AI Club Head",
    name: "Prajwal V L",
    image: "/assets/caads/prajwal-v-l.png",
  },
  {
    position: "AI Club Head",
    name: "Joel J George",
    image: "/assets/caads/joel-j-george.png",
  },
  {
    position: "Data Science Club Head",
    name: "Joel Anthony D’silva",
    image: "/assets/caads/joel-anthony-d-silva.png",
  },
  {
    position: "Data Science Club Head",
    name: "Turimella Lakshmi Swetha",
    image: "/assets/caads/turimella-lakshmi-swetha.png",
  },
  {
    position: "Media Head",
    name: "Jason Cyrus",
    image: "/assets/caads/jason-cyrus.png",
  },
  {
    position: "Media Head",
    name: "Jemimah Anna Anil",
    image: "/assets/caads/jemimah-anna-anil.png",
  },
];

const DEFAULT_CAADS = {
  title: "CAADS",
  subtitle:
    "Christ Association of AIML & DS Students – where innovation meets collaboration.",
  rows: [
    {
      text: "The Centre for AIML & Data Science (CAADS) at CHRIST (Deemed to be University) is a hub for innovation, research, and academic excellence in the fields of Artificial Intelligence and Data Science. It serves as a bridge between theory and practice, enabling students and faculty to work on cutting-edge projects, workshops, and industry collaborations.",
      image: "/assets/caads1.jpg",
      alt: "CAADS Overview",
    },
    {
      text: "CAADS regularly organizes seminars, industrial visits, hackathons, and hands-on training sessions where students gain exposure to real-world applications of AI and DS. The center actively encourages participation in research publications, competitions, and interdisciplinary projects that shape the future of intelligent systems.",
      image: "/assets/caads2.jpg",
      alt: "CAADS Workshop",
    },
    {
      text: "Through its dedicated team of faculty mentors and student committees, CAADS nurtures creativity, problem-solving, and leadership. It also establishes strong connections with leading industries, research organizations, and academic institutions, providing students with invaluable exposure and opportunities.",
      image: "/assets/caads3.jpg",
      alt: "CAADS Students",
    },
  ],
  quote:
    '"CAADS is more than just a center – it is a vision for empowering students with knowledge, innovation, and the spirit of discovery."',
};

function resolveMediaUrl(url) {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return getApiUrl(url.startsWith("/") ? url : `/${url}`);
}

function getEventStartTime(dateStr) {
  if (!dateStr) return 0;
  const startPart = String(dateStr)
    .split(/\s*(?:-|–)\s*/)[0]
    .trim();
  const parsed = Date.parse(startPart);
  if (!Number.isNaN(parsed)) return parsed;
  const withYear = Date.parse(`${startPart} 2026`);
  return Number.isNaN(withYear) ? 0 : withYear;
}

export default function Caads() {
  const [data, setData] = useState(DEFAULT_CAADS);
  const [seminars, setSeminars] = useState([]);
  const [caadsEvents, setCaadsEvents] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadCaadsContent() {
      try {
        const res = await fetch(getApiUrl("/api/content"), {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = await res.json();
        const content = json?.content ?? {};
        if (cancelled) return;

        const saved = content["caads.content"];
        if (saved && typeof saved === "object" && !Array.isArray(saved)) {
          setData({
            title: saved.title || DEFAULT_CAADS.title,
            subtitle: saved.subtitle || DEFAULT_CAADS.subtitle,
            rows:
              Array.isArray(saved.rows) && saved.rows.length > 0
                ? saved.rows
                : DEFAULT_CAADS.rows,
            quote: saved.quote || DEFAULT_CAADS.quote,
          });
        }

        if (Array.isArray(content["seminars.items"])) {
          setSeminars(content["seminars.items"]);
        }

        const groupedActivities = content["department.activityItems"]?.caads;
        if (Array.isArray(groupedActivities)) {
          const sortedNewestFirst = [...groupedActivities].sort(
            (a, b) => getEventStartTime(b.date) - getEventStartTime(a.date),
          );
          setCaadsEvents(sortedNewestFirst);
        }
      } catch (err) {
        console.error("Failed to load CAADS dynamic content:", err);
      }
    }

    loadCaadsContent();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="caads-page">
      <Navbar />

      {/* Hero */}
      <section className="caads-hero">
        <motion.div
          className="caads-hero-content"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: HERO_EASE }}>
          <h1>{data.title}</h1>
          <p>{data.subtitle}</p>
        </motion.div>
      </section>

      {/* About CAADS */}
      <section className="about-caads-section">
        <ScrollReveal>
          <h2>
            About <span>{data.title}</span>
          </h2>
        </ScrollReveal>

        {data.rows.map((row, idx) => (
          <ScrollReveal
            key={idx}
            className={`caads-row${idx % 2 === 1 ? " reverse" : ""}`}
            delay={idx === 0 ? 0 : 0.05}>
            <div className="caads-row-text">
              <p>{row.text}</p>
            </div>
            {row.image && (
              <div className="caads-row-img">
                <OptimizedImage
                  src={resolveMediaUrl(row.image)}
                  alt={row.alt || `${data.title} highlight ${idx + 1}`}
                />
              </div>
            )}
          </ScrollReveal>
        ))}

        {/* Leadership & Office Bearers (2026–2027) */}
        <section className="caads-team-section">
          <ScrollReveal>
            <h2>
              Leadership &amp; <span>Office Bearers</span>
            </h2>
            <p className="caads-section-sub">Academic Year 2026–2027</p>
          </ScrollReveal>

          <ScrollReveal className="caads-coordinator-wrap">
            <article className="caads-member-card coordinator">
              <div className="caads-member-photo">
                <OptimizedImage
                  src={CAADS_FACULTY_COORDINATOR.image}
                  alt={CAADS_FACULTY_COORDINATOR.name}
                />
              </div>
              <span className="caads-role-badge">
                {CAADS_FACULTY_COORDINATOR.role}
              </span>
              <h3>{CAADS_FACULTY_COORDINATOR.name}</h3>
              <p>{CAADS_FACULTY_COORDINATOR.department}</p>
            </article>
          </ScrollReveal>

          <StaggerGrid className="caads-bearers-grid" stagger={0.05}>
            {CAADS_OFFICE_BEARERS.map((member, idx) => (
              <StaggerItem key={`${member.position}-${member.name}-${idx}`}>
                <article className="caads-member-card">
                  <div className="caads-member-photo">
                    <OptimizedImage src={member.image} alt={member.name} />
                  </div>
                  <span className="caads-role-badge">{member.position}</span>
                  <h3>{member.name}</h3>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* Events by CAADS (Newest First, Managed via Dashboard -> department.activityItems -> caads) */}
        {caadsEvents.length > 0 && (
          <section className="caads-events-section">
            <ScrollReveal>
              <h2>
                Events by <span>{data.title}</span>
              </h2>
              <p className="caads-section-sub">
                Academic Year 2026–2027 Calendar &amp; Initiatives
              </p>
            </ScrollReveal>
            <StaggerGrid className="caads-events-grid" stagger={0.05}>
              {caadsEvents.map((ev, idx) => (
                <StaggerItem key={ev.id ?? idx}>
                  <article className="caads-event-card">
                    {ev.image && (
                      <div className="caads-event-img">
                        <OptimizedImage
                          src={resolveMediaUrl(ev.image)}
                          alt={ev.title || "CAADS Event"}
                        />
                      </div>
                    )}
                    <div className="caads-event-body">
                      <div className="caads-event-meta">
                        {ev.category && (
                          <span className="caads-event-tag">{ev.category}</span>
                        )}
                        {ev.date && (
                          <span className="caads-event-date">{ev.date}</span>
                        )}
                      </div>
                      <h3>{ev.title}</h3>
                      {ev.venue && (
                        <p className="caads-event-venue">
                          <strong>Venue:</strong> {ev.venue}
                        </p>
                      )}
                      {ev.description && <p>{ev.description}</p>}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {seminars.length > 0 && (
          <section style={{ marginTop: "48px" }}>
            <ScrollReveal>
              <h2>Seminars &amp; Technical Sessions</h2>
            </ScrollReveal>
            <StaggerGrid className="events-list" stagger={0.06}>
              {seminars.map((item, idx) => (
                <StaggerItem key={item.id ?? idx}>
                  <article className="event">
                    <div className="event-details">
                      {item.image && (
                        <OptimizedImage
                          src={resolveMediaUrl(item.image)}
                          alt={item.title || "Seminar"}
                          style={{
                            width: "100%",
                            maxHeight: "240px",
                            objectFit: "cover",
                            borderRadius: "8px",
                            marginBottom: "12px",
                          }}
                        />
                      )}
                      <h3>{item.title || "Untitled Seminar"}</h3>
                      {item.speakerOrDate && (
                        <p>
                          <strong>Schedule / Speaker:</strong>{" "}
                          {item.speakerOrDate}
                        </p>
                      )}
                      {item.venue && (
                        <p>
                          <strong>Venue:</strong> {item.venue}
                        </p>
                      )}
                      {item.description && <p>{item.description}</p>}
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {data.quote && (
          <ScrollReveal>
            <p className="caads-quote">{data.quote}</p>
          </ScrollReveal>
        )}
      </section>

      <Footer />
    </div>
  );
}
