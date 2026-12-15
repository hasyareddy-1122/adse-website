import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OptimizedImage from "../components/OptimizedImage.jsx";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api.js";
import "./Caads.css";

const HERO_EASE = [0.22, 1, 0.36, 1];

const POLAROID_PHOTOS = [
  {
    id: "caads-pol-1",
    src: "/assets/caads/inaugration1.webp",
    caption: "CAADS Inauguration",
    tilt: -9,
    x: 2,
    y: 4,
  },
  {
    id: "caads-pol-2",
    src: "/assets/caads/inaugration2.webp",
    caption: "Lamp Lighting Ceremony",
    tilt: 7,
    x: 24,
    y: 8,
  },
  {
    id: "caads-pol-3",
    src: "/assets/caads/inaugration3.webp",
    caption: "Leadership Address",
    tilt: -5,
    x: 44,
    y: 5,
  },
  {
    id: "caads-pol-4",
    src: "/assets/caads/inaugration4.webp",
    caption: "Office Bearers Investiture",
    tilt: 8,
    x: 8,
    y: 22,
  },
  {
    id: "caads-pol-5",
    src: "/assets/caads/inaugration5.webp",
    caption: "CAADS Core Committee",
    tilt: -7,
    x: 32,
    y: 20,
  },
  {
    id: "caads-pol-6",
    src: "/assets/caads/inaugration6.webp",
    caption: "Student Cohort Assembly",
    tilt: 6,
    x: 50,
    y: 24,
  },
  {
    id: "caads-pol-7",
    src: "/assets/caads/bootcamp5.webp",
    caption: "Peer Developer Bootcamp",
    tilt: -8,
    x: 4,
    y: 40,
  },
  {
    id: "caads-pol-8",
    src: "/assets/caads/nexus1.webp",
    caption: "NEXUS Flagship Launch",
    tilt: 5,
    x: 26,
    y: 38,
  },
  {
    id: "caads-pol-9",
    src: "/assets/caads/nexus2.webp",
    caption: "Technical Track Briefing",
    tilt: -6,
    x: 46,
    y: 41,
  },
  {
    id: "caads-pol-10",
    src: "/assets/caads/nexus7.webp",
    caption: "CAADS Student Innovators",
    tilt: 9,
    x: 10,
    y: 54,
  },
  {
    id: "caads-pol-11",
    src: "/assets/caads/nexus9.webp",
    caption: "Department Fellowship",
    tilt: -4,
    x: 32,
    y: 52,
  },
  {
    id: "caads-pol-12",
    src: "/assets/caads/nexus13.webp",
    caption: "CAADS AY 2026–27",
    tilt: 7,
    x: 48,
    y: 55,
  },
];

function ensureLeadingSlash(src) {
  if (!src) return "";
  const trimmed = src.trim();
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function normalizeCaadsAsset(src) {
  const withSlash = ensureLeadingSlash(src);
  if (!withSlash) return "";
  if (
    withSlash.startsWith("/assets/caads/") ||
    withSlash.startsWith("/assets/faculty/")
  ) {
    return withSlash.replace(/\.(png|jpe?g)$/i, ".webp");
  }
  return withSlash;
}

function handleMemberImageError(e, rawSrc) {
  const img = e.currentTarget;
  const original = ensureLeadingSlash(rawSrc);

  if (!img.dataset.triedOriginal && original) {
    img.dataset.triedOriginal = "true";
    const resolvedOriginal = new URL(original, window.location.origin).href;
    if (img.src !== resolvedOriginal) {
      img.src = original;
      return;
    }
  }

  if (!img.dataset.triedJpg && original) {
    img.dataset.triedJpg = "true";
    const jpgFallback = original.replace(/\.(webp|png|jpeg)$/i, ".jpg");
    const resolvedJpg = new URL(jpgFallback, window.location.origin).href;
    if (img.src !== resolvedJpg) {
      img.src = jpgFallback;
      return;
    }
  }

  img.style.display = "none";
}

function FallingPolaroidStack({ photos }) {
  const [visibleCount, setVisibleCount] = useState(2);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev < photos.length) {
          return prev + 1;
        }
        setFadingOut(true);
        setTimeout(() => {
          setVisibleCount(2);
          setFadingOut(false);
        }, 650);
        return prev;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [photos.length]);

  const displayedPhotos = photos.slice(0, visibleCount);

  return (
    <div className="caads-polaroid-stage" aria-hidden="true">
      <motion.div
        animate={{ opacity: fadingOut ? 0 : 1 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
        style={{ position: "relative", width: "100%", height: "100%" }}>
        <AnimatePresence>
          {displayedPhotos.map((photo, idx) => (
            <motion.div
              key={`${photo.id ?? idx}-${idx}`}
              initial={{
                opacity: 0,
                y: -150,
                scale: 1.12,
                rotate: (photo.tilt || 0) * 1.8,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                rotate: photo.tilt || 0,
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{
                type: "spring",
                stiffness: 170,
                damping: 18,
                mass: 0.9,
              }}
              className="caads-polaroid-card"
              style={{
                left: `${photo.x}%`,
                top: `${photo.y}%`,
                zIndex: idx + 1,
              }}>
              <div className="caads-polaroid-img-wrap">
                <img
                  src={normalizeCaadsAsset(photo.src)}
                  alt={photo.caption || "CAADS Moment"}
                  width="260"
                  height="200"
                  loading={idx < 2 ? "eager" : "lazy"}
                  fetchPriority={idx < 2 ? "high" : "low"}
                  decoding="async"
                  onError={(e) => handleMemberImageError(e, photo.src)}
                />
              </div>
              <span className="caads-polaroid-caption">
                {photo.caption || "CAADS"}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default function Caads() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeEvent, setActiveEvent] = useState(null);
  const [polaroids, setPolaroids] = useState(POLAROID_PHOTOS);
  const [coordinator, setCoordinator] = useState(null);
  const [officeBearers, setOfficeBearers] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadCaadsContent() {
      try {
        const res = await fetch(getApiUrl("/api/content"), {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        const content = data?.content ?? {};
        if (cancelled) return;

        if (
          Array.isArray(content["caads.polaroids"]) &&
          content["caads.polaroids"].length > 0
        ) {
          setPolaroids(
            content["caads.polaroids"].map((item, idx) => ({
              id: item.id ?? `caads-api-${idx}`,
              src: item.src || item.image || "",
              caption: item.caption || item.title || "CAADS",
              tilt:
                typeof item.tilt === "number"
                  ? item.tilt
                  : POLAROID_PHOTOS[idx % POLAROID_PHOTOS.length].tilt,
              x:
                typeof item.x === "number"
                  ? item.x
                  : POLAROID_PHOTOS[idx % POLAROID_PHOTOS.length].x,
              y:
                typeof item.y === "number"
                  ? item.y
                  : POLAROID_PHOTOS[idx % POLAROID_PHOTOS.length].y,
            })),
          );
        }

        if (
          content["caads.coordinator"] &&
          typeof content["caads.coordinator"] === "object" &&
          content["caads.coordinator"].name
        ) {
          setCoordinator({
            ...content["caads.coordinator"],
            rawImage: content["caads.coordinator"].image || "",
            image: normalizeCaadsAsset(content["caads.coordinator"].image),
          });
        }

        if (Array.isArray(content["caads.bearers"])) {
          setOfficeBearers(
            content["caads.bearers"].map((member) => ({
              ...member,
              rawImage: member.image || "",
              image: normalizeCaadsAsset(member.image),
            })),
          );
        }

        const activityCaads = Array.isArray(
          content["department.activityItems"]?.caads,
        )
          ? content["department.activityItems"].caads
          : [];
        const directCaadsEvents = Array.isArray(content["caads.events"])
          ? content["caads.events"]
          : [];

        const mergedEvents =
          directCaadsEvents.length > 0 ? directCaadsEvents : activityCaads;
        setEventsList(mergedEvents);
      } catch (err) {
        console.error("Failed to load CAADS content:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCaadsContent();
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = [
    "All",
    ...Array.from(new Set(eventsList.map((ev) => ev.category).filter(Boolean))),
  ];

  const filteredEvents =
    selectedCategory === "All"
      ? eventsList
      : eventsList.filter((ev) => ev.category === selectedCategory);

  return (
    <div className="caads-page">
      <Navbar />

      {/* Wide Split Hero Banner: Far-Left 12 Falling CAADS Polaroids | Clear Center Gap | Far-Right CAADS Heading */}
      <section className="caads-hero caads-hero-split">
        <div className="caads-hero-split-inner">
          <div className="caads-hero-left">
            <FallingPolaroidStack photos={polaroids} />
          </div>

          <div className="caads-hero-gap" aria-hidden="true" />

          <motion.div
            className="caads-hero-right"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: HERO_EASE }}>
            <span className="caads-hero-eyebrow">
              Department of AI &amp; Data Science Engineering
            </span>
            <h1>CAADS</h1>
            <p>
              CHRIST Association of AI and Data Science — empowering student
              innovators through hackathons, peer bootcamps, Tech Utsav, and
              NEXUS.
            </p>
          </motion.div>
        </div>
      </section>

      {/* About CAADS */}
      <section className="about-caads-section">
        <ScrollReveal>
          <h2>
            About <span>CAADS</span>
          </h2>
          <p className="caads-section-sub">
            Fostering a vibrant student-led ecosystem of Artificial
            Intelligence, Machine Learning, and Data Science innovation.
          </p>
        </ScrollReveal>

        <ScrollReveal className="caads-row">
          <div className="caads-row-text">
            <p>
              The CHRIST Association of AI and Data Science (CAADS) serves as
              the flagship student body of the Department of AI and Data Science
              Engineering at CHRIST (Deemed to be University), Bangalore Kengeri
              Campus. It bridges classroom theory with hands-on engineering
              through peer-led bootcamps, coding sprints, and industry
              colloquiums.
            </p>
          </div>
          <div className="caads-row-img">
            <OptimizedImage
              src="/assets/Table-discussion.png"
              alt="CAADS Student Committee"
            />
          </div>
        </ScrollReveal>

        <ScrollReveal className="caads-row reverse" delay={0.05}>
          <div className="caads-row-text">
            <p>
              From flagship technical festivals like Tech Utsav and NEXUS to
              grassroots developer workshops and volunteer orientation drives,
              CAADS nurtures leadership, collaborative problem-solving, and
              research culture across every undergraduate cohort.
            </p>
          </div>
          <div className="caads-row-img">
            <OptimizedImage
              src="/assets/GPU-Labs.png"
              alt="CAADS Hackathon & Labs"
            />
          </div>
        </ScrollReveal>

        <p className="caads-quote">
          &ldquo;Where curiosity meets computation — building tomorrow&apos;s
          responsible AI leaders today.&rdquo;
        </p>

        {/* Leadership & Faculty Coordinator Section (Database-Driven) */}
        <div className="caads-team-section">
          <ScrollReveal>
            <h2>
              Leadership &amp; <span>Coordinators</span>
            </h2>
            <p className="caads-section-sub">
              Guided by dedicated faculty mentorship and driven by student
              office bearers.
            </p>
          </ScrollReveal>

          {loading ? (
            <p style={{ textAlign: "center", color: "#64748b" }}>
              Loading leadership &amp; office bearers...
            </p>
          ) : (
            <>
              {coordinator && (
                <div className="caads-coordinator-wrap">
                  <article className="caads-member-card coordinator">
                    {coordinator.image && (
                      <div className="caads-member-photo caads-coordinator-photo">
                        <img
                          src={coordinator.image}
                          alt={coordinator.name}
                          loading="lazy"
                          decoding="async"
                          onError={(e) =>
                            handleMemberImageError(e, coordinator.rawImage)
                          }
                        />
                      </div>
                    )}
                    {coordinator.role && (
                      <span className="caads-role-badge">
                        {coordinator.role}
                      </span>
                    )}
                    <h3>{coordinator.name}</h3>
                    {coordinator.department && <p>{coordinator.department}</p>}
                  </article>
                </div>
              )}

              {officeBearers.length > 0 ? (
                <StaggerGrid className="caads-bearers-grid" stagger={0.05}>
                  {officeBearers.map((member, idx) => (
                    <StaggerItem key={member.id ?? `${member.name}-${idx}`}>
                      <article className="caads-member-card">
                        {member.image && (
                          <div className="caads-member-photo caads-coordinator-photo">
                            <img
                              src={member.image}
                              alt={member.name}
                              loading="lazy"
                              decoding="async"
                              onError={(e) =>
                                handleMemberImageError(e, member.rawImage)
                              }
                            />
                          </div>
                        )}
                        {member.role && (
                          <span className="caads-role-badge">
                            {member.role}
                          </span>
                        )}
                        <h3>{member.name}</h3>
                        {member.department && <p>{member.department}</p>}
                      </article>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              ) : (
                !coordinator && (
                  <p style={{ textAlign: "center", color: "#64748b" }}>
                    No office bearers published yet.
                  </p>
                )
              )}
            </>
          )}
        </div>

        {/* Events by CAADS Section (Database-Driven, Text-Only Cards — No Images) */}
        <div className="caads-events-section" id="caads-events">
          <ScrollReveal>
            <h2>
              Events by <span>CAADS</span>
            </h2>
            <p className="caads-section-sub">
              Workshops, bootcamps, hackathons, Tech Utsav, and NEXUS organized
              by CAADS.
            </p>
          </ScrollReveal>

          {loading ? (
            <p style={{ textAlign: "center", color: "#64748b" }}>
              Loading CAADS events...
            </p>
          ) : eventsList.length === 0 ? (
            <p style={{ textAlign: "center", color: "#64748b" }}>
              No CAADS events published yet.
            </p>
          ) : (
            <>
              {categories.length > 1 && (
                <div className="caads-filter-pills">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`caads-pill-btn${selectedCategory === cat ? " active" : ""}`}
                      onClick={() => setSelectedCategory(cat)}>
                      {cat}
                    </button>
                  ))}
                </div>
              )}

              <div className="caads-events-grid">
                {filteredEvents.map((ev, idx) => (
                  <article
                    key={ev.id ?? ev.sl ?? `${ev.title}-${idx}`}
                    className="caads-event-card caads-event-card--text">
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
                        <p className="caads-event-venue">Venue: {ev.venue}</p>
                      )}
                      <p>{ev.summary || ev.description}</p>
                      <button
                        type="button"
                        className="caads-event-details-btn"
                        onClick={() => setActiveEvent(ev)}>
                        View Details →
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Event Details Modal */}
      {activeEvent && (
        <div
          className="modal open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEvent(null);
          }}>
          <div className="modal-content">
            <button className="close-btn" onClick={() => setActiveEvent(null)}>
              &times;
            </button>
            {activeEvent.category && (
              <span className="caads-event-tag">{activeEvent.category}</span>
            )}
            <h2 style={{ marginTop: "10px" }}>{activeEvent.title}</h2>
            {(activeEvent.date || activeEvent.venue) && (
              <p style={{ fontWeight: 600, color: "#0077cc" }}>
                {activeEvent.date ? `Date: ${activeEvent.date}` : ""}
                {activeEvent.date && activeEvent.venue ? " | " : ""}
                {activeEvent.venue ? `Venue: ${activeEvent.venue}` : ""}
              </p>
            )}
            <p>{activeEvent.summary || activeEvent.description}</p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
