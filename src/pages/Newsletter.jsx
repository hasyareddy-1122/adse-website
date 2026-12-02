import OptimizedImage from "../components/OptimizedImage.jsx";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getApiUrl } from "../lib/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import "./Newsletter.css";

const HERO_EASE = [0.22, 1, 0.36, 1];

export const OFFICIAL_NEWSLETTER_ISSUES = [
  {
    id: "neural-nexus-v1-i2",
    issueBadge: "Volume 1 · Issue 2",
    period: "December 2025 – May 2026",
    title: "Neural Nexus — Official Department Newsletter",
    department: "Department of AI & Data Science Engineering (ADSE)",
    highlights:
      "Academic Toppers (AY 2025–26), KSCST 49th Series State Selection, International Faculty Visits (France, Germany, Philippines), Samsung Innovation Campus, IBM Design Thinking Workshop & Batch 2022–2026 Alumni Voices.",
    pdfUrl: "/assets/newsletters/neural-nexus-vol1-issue2.pdf",
  },
  {
    id: "neural-nexus-v1-i1",
    issueBadge: "Volume 1 · Issue 1",
    period: "June – November 2025",
    title: "Neural Nexus — Inaugural Department Newsletter",
    department: "Department of AI, ML and Data Science",
    highlights:
      "First-Ever Sigma Xi Society Chapter in India, CAADS Inauguration, MoUs with HCLTech, Tech Mahindra, QNu Labs & BSNL Mysore, ₹53,500 IIT Guwahati Grant, and Batch 2021–2025 Alumni Reflections.",
    pdfUrl: "/assets/newsletters/neural-nexus-vol1-issue1.pdf",
  },
];

export const DEFAULT_NEWSLETTER_CARDS = [
  {
    id: 1,
    slug: "ai-research-breakthroughs",
    category: "Research",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/8d6239f675ff88f6a04a34d363fbfa1a06f737b8?placeholderIfAbsent=true",
    alt: "AI Research Breakthroughs",
    date: "Academic Year 2025–2026",
    title: "AI Research Breakthroughs",
    subtitle: "Explainable AI, ViT & Generative Models",
    desc: "Highlights of the latest AI research from our department, including KSCST state-selected multispectral crop stress detection using ViT, explainable AI, and ethical AI.",
  },
  {
    id: 2,
    slug: "student-achievements",
    category: "Student",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/365f470526f20a4af61accb8c07af8e5387edccc?placeholderIfAbsent=true",
    alt: "Student Achievements",
    date: "Academic Year 2025–2026",
    title: "Student Achievements",
    subtitle: "Academic Toppers, Hackathons & Placements",
    desc: "Celebrating our AY 2025–2026 academic toppers across BTCS AIML, BTCS DS, and BT AIML, national hackathons, JETIR publications, and placements at KPMG, Capgemini, LTIM, and Siemens Healthineers.",
  },
  {
    id: 3,
    slug: "faculty-publications",
    category: "Faculty",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/b3c70e0150c3e5e77394135366e552797054c054?placeholderIfAbsent=true",
    alt: "Faculty Publications",
    date: "Academic Year 2025–2026",
    title: "Faculty Publications",
    subtitle: "Scopus Journals, Grants & Global Visits",
    desc: "Scopus-indexed publications led by Dr. Sandeep Kumar (19), Dr. Vinodha D (14), Dr. Mary Anita E A (100+ milestone), IIT Guwahati grant, and international teaching weeks in France and Germany.",
  },
  {
    id: 4,
    slug: "industry-collaboration",
    category: "Industry",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/4f1d0054e0177d1078c1494346c8b523128dc66c?placeholderIfAbsent=true",
    alt: "Industry Collaboration",
    date: "Academic Year 2025–2026",
    title: "Industry Collaboration",
    subtitle: "Samsung SIC, MoUs & Global Certifications",
    desc: "Updates on the Samsung Innovation Campus Lab, signed MoUs with HCLTech, Tech Mahindra, QNu Labs & BSNL Mysore, and certifications with CISCO, Red Hat, MongoDB, Festo, and Oracle Academy.",
  },
  {
    id: 5,
    slug: "department-newsletter",
    category: "General",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/9beb73f0f9a970a7fd444113caa465cead0d9e15?placeholderIfAbsent=true",
    alt: "Department Newsletter",
    date: "Academic Year 2025–2026",
    title: "Department Newsletter",
    subtitle: "Sigma Xi, CAADS & AWS Cloud Club",
    desc: "Key departmental milestones including India's first Sigma Xi Society Chapter inauguration, CAADS activities, AWS Cloud Club launch, and community outreach initiatives.",
  },
  {
    id: 6,
    slug: "research-seminar-series",
    category: "Research",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/74b003c47069f3e425c0bd122f403590cdcfb5a6?placeholderIfAbsent=true",
    alt: "Research Seminar Series",
    date: "Academic Year 2025–2026",
    title: "Research Seminar Series",
    subtitle: "IEEE Symposium, FDPs & Guest Talks",
    desc: "Summary of the IEEE DeepTech AI–2025 Symposium, ATAL & National FDPs on GenAI and Healthcare AI, IBM Design Thinking workshop, and industry expert talks.",
  },
];

const SIDEBAR_FALLBACK = [
  {
    id: 7,
    category: "Student",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/1d4a5a72744a5ddccc7293644026b1dc051fd928?placeholderIfAbsent=true",
    alt: "Graduation Experiences",
    date: "Batch of 2025–2026",
    title: "Graduation & Placement Experiences",
    desc: "Graduates from KPMG, Capgemini, LTIM, Siemens Healthineers, IISc, Epsilon, and Anko share their reflections.",
  },
  {
    id: 8,
    category: "Research",
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/df0266deb3c86c44a7a76e0385a1df201f576798?placeholderIfAbsent=true",
    alt: "IEEE DeepTech AI Symposium",
    date: "Department Series",
    title: "IEEE DeepTech AI & GenAI Colloquium",
    desc: "Overview of talks and demonstrations given in the latest department symposium and national FDP series.",
  },
];

const FILTERS = [
  "All",
  "Research",
  "Student",
  "Faculty",
  "Industry",
  "General",
];

const DATE_ICON =
  "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/0a98619b487a17d682c1f56e2821a305d27bc50c?placeholderIfAbsent=true";
const SEARCH_ICON =
  "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/2cef4ee11033eecb4a19ef2637573b4246bf4c9b?placeholderIfAbsent=true";

function toSlug(card, index) {
  if (card.slug) return card.slug;
  if (card.title) {
    return card.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  return String(card.id ?? index);
}

export default function Newsletter() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedCards, setSavedCards] = useState(null);
  const [savedSidebar, setSavedSidebar] = useState(null);
  const [savedFeatured, setSavedFeatured] = useState(null);
  const [entriesMap, setEntriesMap] = useState({});
  const [activePdfIssue, setActivePdfIssue] = useState(
    OFFICIAL_NEWSLETTER_ISSUES[0],
  );
  const [showPdfViewer, setShowPdfViewer] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadNewsletterContent() {
      try {
        const response = await fetch(getApiUrl("/api/content"), {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(
            `Newsletter content request failed (${response.status}).`,
          );
        }

        const data = await response.json();
        const content = data?.content ?? {};

        if (cancelled) return;

        if (
          Array.isArray(content["newsletter.cards"]) &&
          content["newsletter.cards"].length > 0
        ) {
          setSavedCards(content["newsletter.cards"]);
        }

        if (Array.isArray(content["newsletter.sidebar"])) {
          setSavedSidebar(content["newsletter.sidebar"]);
        }

        if (
          content["newsletter.featured"] &&
          typeof content["newsletter.featured"] === "object" &&
          !Array.isArray(content["newsletter.featured"])
        ) {
          setSavedFeatured(content["newsletter.featured"]);
        }

        if (
          content["newsletter.entries"] &&
          typeof content["newsletter.entries"] === "object" &&
          !Array.isArray(content["newsletter.entries"])
        ) {
          setEntriesMap(content["newsletter.entries"]);
        }
      } catch (error) {
        console.error("Failed to load newsletter content:", error);
      }
    }

    loadNewsletterContent();

    return () => {
      cancelled = true;
    };
  }, []);

  const displayCards = savedCards ?? DEFAULT_NEWSLETTER_CARDS;
  const displaySidebar = savedSidebar ?? SIDEBAR_FALLBACK;
  const featured = savedFeatured ?? {
    title: "Empowering Youth through NCC and Academic Stewardship",
    paragraphs: [
      "In this photograph, we proudly see a distinguished group representing the National Cadet Corps (NCC) of CHRIST (Deemed to be University), Bangalore Kengeri Campus, captured during a formal occasion reflecting excellence and discipline.",
      "Notably, standing at the far right is Professor Dr. Michael Moses T, the Head of the Department of AI and Data Science Engineering. His presence alongside the cadets underscores his active involvement in both academic and co-curricular leadership, and his continued support for student development initiatives such as NCC.",
      "His guidance and encouragement have played a vital role in nurturing a culture of integrity, discipline, and holistic growth within the department.",
    ],
    img: "https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/3ef6e3b9be263448b4ceadbbcd0811abc01335cc?placeholderIfAbsent=true",
    alt: "NCC Group with Professor Dr. Michael Moses T",
  };

  const query = searchQuery.trim().toLowerCase();
  const filteredCards = displayCards.filter((card) => {
    const category =
      typeof card.category === "string" ? card.category : "General";
    const title = typeof card.title === "string" ? card.title : "";
    const desc = typeof card.desc === "string" ? card.desc : "";
    const matchCat = activeFilter === "All" || category === activeFilter;
    const matchSearch =
      title.toLowerCase().includes(query) || desc.toLowerCase().includes(query);
    return matchCat && matchSearch;
  });

  return (
    <div className="newsletter-page">
      <Navbar />

      {/* Hero video */}
      <section className="nl-hero">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata">
          <source src="/assets/video.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="hero-overlay"></div>
        <motion.div
          className="hero-text-nl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: HERO_EASE }}>
          Welcome Christite
        </motion.div>
      </section>

      {/* Filter */}
      <div className="nl-filter-wrap">
        <section className="nl-filter-section filter-bar">
          <div className="nl-filters">
            <span className="filter-label">Filter&nbsp;by:</span>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn${activeFilter === f ? " active" : ""}`}
                onClick={() => setActiveFilter(f)}>
                {f}
              </button>
            ))}
          </div>
          <div className="search-box nl-search-box">
            <OptimizedImage src={SEARCH_ICON} alt="Search icon" />
            <input
              type="text"
              placeholder="Search newsletters…"
              aria-label="Search newsletters"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </section>
      </div>

      <main className="nl-container">
        <ScrollReveal>
          <h1 className="page-title">EXPLORE NEWSLETTERS</h1>
        </ScrollReveal>

        {/* Official Newsletter PDF Editions (AY 2025 - 2026) */}
        <ScrollReveal className="nl-editions-section">
          <div className="nl-editions-header">
            <div>
              <span className="nl-editions-eyebrow">
                Official Publications · Academic Year 2025 – 2026
              </span>
              <h2>Neural Nexus — Department Newsletter Editions</h2>
            </div>
            <button
              type="button"
              className="nl-toggle-reader-btn"
              onClick={() => setShowPdfViewer((prev) => !prev)}>
              {showPdfViewer ? "Hide Embedded Reader" : "Show Embedded Reader"}
            </button>
          </div>

          <div className="nl-editions-grid">
            {OFFICIAL_NEWSLETTER_ISSUES.map((issue) => {
              const isSelected = activePdfIssue?.id === issue.id;
              return (
                <article
                  key={issue.id}
                  className={`nl-edition-card${isSelected ? " active" : ""}`}>
                  <div className="nl-edition-meta">
                    <span className="nl-edition-badge">{issue.issueBadge}</span>
                    <span className="nl-edition-period">{issue.period}</span>
                  </div>
                  <h3>{issue.title}</h3>
                  <p className="nl-edition-dept">{issue.department}</p>
                  <p className="nl-edition-highlights">{issue.highlights}</p>
                  <div className="nl-edition-actions">
                    <button
                      type="button"
                      className={`nl-btn-primary${isSelected && showPdfViewer ? " is-reading" : ""}`}
                      onClick={() => {
                        setActivePdfIssue(issue);
                        setShowPdfViewer(true);
                      }}>
                      {isSelected && showPdfViewer
                        ? "Currently Reading Below"
                        : "Read Embedded PDF"}
                    </button>
                    <a
                      href={issue.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nl-btn-secondary">
                      Open in New Tab ↗
                    </a>
                    <a
                      href={issue.pdfUrl}
                      download
                      className="nl-btn-secondary">
                      Download PDF
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {showPdfViewer && activePdfIssue && (
            <div className="nl-pdf-viewer-box">
              <div className="nl-pdf-viewer-toolbar">
                <div>
                  <strong>{activePdfIssue.title}</strong>
                  <span>
                    {" "}
                    — {activePdfIssue.issueBadge} ({activePdfIssue.period})
                  </span>
                </div>
                <div className="nl-pdf-viewer-links">
                  <a
                    href={activePdfIssue.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer">
                    Fullscreen ↗
                  </a>
                  <a href={activePdfIssue.pdfUrl} download>
                    Download ↓
                  </a>
                </div>
              </div>
              <object
                data={`${activePdfIssue.pdfUrl}#view=FitH`}
                type="application/pdf"
                className="nl-pdf-frame"
                aria-label={`${activePdfIssue.title} ${activePdfIssue.issueBadge}`}>
                <iframe
                  src={activePdfIssue.pdfUrl}
                  title={`${activePdfIssue.title} ${activePdfIssue.issueBadge}`}
                  className="nl-pdf-frame"
                />
                <p style={{ padding: "1.5rem", textAlign: "center" }}>
                  Your browser does not support inline PDFs.{" "}
                  <a
                    href={activePdfIssue.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer">
                    Click here to view or download the PDF.
                  </a>
                </p>
              </object>
            </div>
          )}
        </ScrollReveal>

        <section className="newsletter-wrapper">
          <StaggerGrid
            key={`${activeFilter}-${query}`}
            className="newsletter-grid"
            stagger={0.05}>
            {filteredCards.map((card, index) => {
              const cardSlug = toSlug(card, index);
              const entryList = Array.isArray(entriesMap?.[cardSlug])
                ? entriesMap[cardSlug]
                : Array.isArray(card.items)
                  ? card.items
                  : [];

              return (
                <StaggerItem key={card.id ?? cardSlug}>
                  <Link
                    to={`/newsletter/${cardSlug}`}
                    style={{
                      display: "block",
                      height: "100%",
                      color: "inherit",
                    }}>
                    <article
                      className="newsletter-card"
                      data-category={card.category}>
                      <OptimizedImage
                        src={card.img}
                        alt={card.alt || card.title}
                      />
                      <div className="card-body">
                        <div className="card-meta">
                          <span className="date">
                            <OptimizedImage src={DATE_ICON} alt="" />
                            {card.date}
                          </span>
                          <span className="category">{card.category}</span>
                        </div>
                        <h3 className="card-title">{card.title}</h3>
                        {card.subtitle && (
                          <h4 className="card-subtitle">{card.subtitle}</h4>
                        )}
                        <p className="card-desc">{card.desc}</p>
                        <div className="card-footer">
                          <span className="nl-read-more">View Updates →</span>
                          <span
                            style={{
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              color:
                                entryList.length > 0 ? "#15803d" : "#64748b",
                            }}>
                            {entryList.length > 0
                              ? `${entryList.length} ${entryList.length === 1 ? "Entry" : "Entries"}`
                              : "Open Section"}
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <StaggerGrid className="newsletter-sidebar" stagger={0.08}>
            {displaySidebar.map((card, index) => (
              <StaggerItem
                key={card.id ?? `${card.title ?? "sidebar"}-${index}`}>
                <article
                  className="newsletter-card"
                  data-category={card.category}>
                  <OptimizedImage src={card.img} alt={card.alt} />
                  <div className="card-body">
                    <div className="card-meta">
                      <span className="date">
                        <OptimizedImage src={DATE_ICON} alt="" />
                        {card.date}
                      </span>
                      <span className="category">{card.category}</span>
                    </div>
                    <h3 className="card-title">{card.title}</h3>
                    <p className="card-desc">{card.desc}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* Featured */}
        <ScrollReveal className="featured-section">
          <div className="featured-text">
            <h2>{featured.title || "Featured Newsletter"}</h2>
            {Array.isArray(featured.paragraphs) &&
              featured.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>
          <div className="featured-image">
            {featured.img && (
              <OptimizedImage
                src={featured.img}
                alt={featured.alt || featured.title || "Featured newsletter"}
              />
            )}
          </div>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}
