import OptimizedImage from "../components/OptimizedImage.jsx";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import "./ServiceLearning.css";
import { getApiUrl } from "../lib/api.js";

import service1Img from "../assets/service1.png";
import service2Img from "../assets/service2.png";
import service3Img from "../assets/service3.png";
import service4Img from "../assets/service4.png";
import service5Img from "../assets/service5.png";
import service6Img from "../assets/service6.png";
import service7Img from "../assets/service7.png";
import serviceBannerImg from "../assets/servicebanner.png";
import serviceBanner1Img from "../assets/servicebanner1.jpg";
import serviceBanner2Img from "../assets/servicebanner2.jpg";

const HERO_EASE = [0.22, 1, 0.36, 1];

const JOURNAL_PAGES = [
  {
    id: "service-1",
    image: service1Img,
    title: "Rural Digital Literacy & AI Awareness",
    tag: "Page 01 · Community Outreach",
  },
  {
    id: "service-2",
    image: service2Img,
    title: "Collaborative Student Field Immersion",
    tag: "Page 02 · Civic Engagement",
  },
  {
    id: "service-3",
    image: service3Img,
    title: "Hands-On Coding & Computational Thinking",
    tag: "Page 03 · STEM Mentorship",
  },
  {
    id: "service-4",
    image: service4Img,
    title: "Interactive School Workshops",
    tag: "Page 04 · Inclusive Education",
  },
  {
    id: "service-5",
    image: service5Img,
    title: "Data-Driven Community Problem Solving",
    tag: "Page 05 · Social Impact",
  },
  {
    id: "service-6",
    image: service6Img,
    title: "Environmental & Civic Sensitization",
    tag: "Page 06 · Sustainability",
  },
  {
    id: "service-7",
    image: service7Img,
    title: "Participatory Needs Assessment",
    tag: "Page 07 · Field Documentation",
  },
  {
    id: "service-banner",
    image: serviceBannerImg,
    title: "Community AI & Digital Literacy Initiative",
    tag: "Page 08 · Departmental Showcase",
  },
  {
    id: "service-banner-1",
    image: serviceBanner1Img,
    title: "Bridging Technology & Society",
    tag: "Page 09 · Youth Empowerment",
  },
  {
    id: "service-banner-2",
    image: serviceBanner2Img,
    title: "Technology Solutions for Local Nonprofits",
    tag: "Page 10 · Impact & Innovation",
  },
];

function ServiceLearningJournalFlipbook({ spreads }) {
  const pages = spreads && spreads.length > 0 ? spreads : JOURNAL_PAGES;
  const [[currentIndex, direction], setPageState] = useState([0, 1]);
  const [isPaused, setIsPaused] = useState(false);

  const total = pages.length;
  const safeIndex = ((currentIndex % total) + total) % total;
  const leftPage = pages[safeIndex];
  const rightPage = pages[(safeIndex + 1) % total];

  const handleNext = useCallback(() => {
    setPageState(([prev]) => [(prev + 1) % total, 1]);
  }, [total]);

  const handlePrev = useCallback(() => {
    setPageState(([prev]) => [(prev - 1 + total) % total, -1]);
  }, [total]);

  const handleSelect = (idx) => {
    if (idx === safeIndex) return;
    setPageState([idx, idx > safeIndex ? 1 : -1]);
  };

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(() => {
      handleNext();
    }, 2800);
    return () => clearInterval(timer);
  }, [isPaused, total, handleNext]);

  const leftFanLayers = [4, 3, 2, 1];
  const rightFanLayers = [4, 3, 2, 1];

  return (
    <div
      className="sl-journal-book"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}>
      {/* Journal Header */}
      <div className="sl-journal-meta-top">
        <span className="sl-journal-label">Service Learning Journal</span>
        <span className="sl-journal-pages-badge">{total} Pages</span>
      </div>

      {/* Notebook Stage with Fanned Left/Right Page Edges + Open Two-Page Spread */}
      <div className="sl-journal-stage">
        {/* Left Fanned Stack of Pages */}
        {leftFanLayers.map((depth) => {
          const stackItem = pages[(safeIndex - depth + total) % total];
          return (
            <div
              key={`fan-left-${depth}`}
              aria-hidden="true"
              className="sl-journal-fan sl-journal-fan--left"
              style={{
                transform: `translateX(${-depth * 9}px) scaleY(${1 - depth * 0.032})`,
                zIndex: 10 - depth,
              }}>
              <img src={stackItem.image} alt="" />
            </div>
          );
        })}

        {/* Right Fanned Stack of Pages */}
        {rightFanLayers.map((depth) => {
          const stackItem = pages[(safeIndex + 1 + depth) % total];
          return (
            <div
              key={`fan-right-${depth}`}
              aria-hidden="true"
              className="sl-journal-fan sl-journal-fan--right"
              style={{
                transform: `translateX(${depth * 9}px) scaleY(${1 - depth * 0.032})`,
                zIndex: 10 - depth,
              }}>
              <img src={stackItem.image} alt="" />
            </div>
          );
        })}

        {/* Open Two-Page Notebook Spread */}
        <div className="sl-journal-spread">
          {/* Left Notebook Leaf */}
          <div className="sl-journal-leaf sl-journal-leaf--left">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={`left-leaf-${leftPage.id ?? safeIndex}`}
                className="sl-journal-leaf-inner"
                initial={{
                  rotateY: direction < 0 ? -82 : 0,
                  opacity: direction < 0 ? 0.35 : 1,
                }}
                animate={{
                  rotateY: 0,
                  opacity: 1,
                }}
                exit={{
                  rotateY: direction < 0 ? -82 : 0,
                  opacity: direction < 0 ? 0.35 : 1,
                }}
                transition={{
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "right center" }}>
                <img
                  src={leftPage.image}
                  alt={leftPage.title}
                  className="sl-journal-leaf-img"
                />
                <div className="sl-journal-leaf-caption">
                  <span className="sl-journal-leaf-tag">
                    {leftPage.tag || `Page 0${safeIndex + 1}`}
                  </span>
                  <div className="sl-journal-leaf-title">{leftPage.title}</div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Center Spine Fold Shadow */}
          <div className="sl-journal-spine" aria-hidden="true" />

          {/* Right Notebook Leaf (Turns over the spine like a real notebook page) */}
          <div className="sl-journal-leaf sl-journal-leaf--right">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={`right-leaf-${rightPage.id ?? (safeIndex + 1) % total}`}
                className="sl-journal-leaf-inner"
                initial={{
                  rotateY: direction > 0 ? 85 : -12,
                  opacity: 0.35,
                }}
                animate={{
                  rotateY: 0,
                  opacity: 1,
                }}
                exit={{
                  rotateY: direction > 0 ? -85 : 80,
                  opacity: 0.25,
                }}
                transition={{
                  duration: 0.54,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "left center" }}>
                <img
                  src={rightPage.image}
                  alt={rightPage.title}
                  className="sl-journal-leaf-img"
                />
                <div className="sl-journal-leaf-caption sl-journal-leaf-caption--right">
                  <span className="sl-journal-counter">
                    {safeIndex + 1} / {total}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Controls: Previous, Indicator Dots, Next */}
      <div className="sl-journal-controls">
        <button
          type="button"
          className="sl-journal-btn"
          onClick={handlePrev}
          aria-label="Previous journal page">
          ← Previous
        </button>

        <div className="sl-journal-dots">
          {pages.map((p, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={p.id ?? idx}
                type="button"
                aria-label={`Go to page ${idx + 1}`}
                onClick={() => handleSelect(idx)}
                className={`sl-journal-dot${active ? " active" : ""}`}
              />
            );
          })}
        </div>

        <button
          type="button"
          className="sl-journal-btn"
          onClick={handleNext}
          aria-label="Next journal page">
          Next →
        </button>
      </div>
    </div>
  );
}

export default function ServiceLearning() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [savedProjects, setSavedProjects] = useState(null);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const itemsPerPage = 16;

  useEffect(() => {
    let cancelled = false;

    async function loadProjects() {
      try {
        const response = await fetch(getApiUrl("/api/content"));

        if (!response.ok) {
          throw new Error(
            `Failed to load Service Learning content: ${response.status}`,
          );
        }

        const data = await response.json();
        const projects = data?.content?.["service-learning.projects"];

        if (!cancelled && Array.isArray(projects)) {
          setSavedProjects(projects);
        }
      } catch (error) {
        console.error("Failed to load Service Learning projects:", error);
      } finally {
        if (!cancelled) {
          setProjectsLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setSelectedProject(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  const displayProjects = savedProjects ?? [];

  const filteredList = displayProjects.filter((project) =>
    (project.title || "")
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );

  const totalPages = Math.ceil(filteredList.length / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;
  const paginatedList = filteredList.slice(start, start + itemsPerPage);

  return (
    <div className="sl-page">
      <Navbar />

      {/* Hero Section */}
      <section className="sl-hero-section">
        <div className="sl-hero-inner">
          <div className="sl-hero-content">
            <motion.div
              className="sl-hero-text"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: HERO_EASE }}>
              <h1>SERVICE LEARNING</h1>
            </motion.div>
          </div>
          <div className="sl-hero-spline-wrapper">
            <div className="sl-hero-spline">
              <ServiceLearningJournalFlipbook spreads={JOURNAL_PAGES} />
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="sl-filter-section">
        <div className="search-box sl-search-box">
          <OptimizedImage
            src="https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/2cef4ee11033eecb4a19ef2637573b4246bf4c9b"
            alt="Search icon"
          />
          <input
            type="text"
            placeholder="Search projects…"
            aria-label="Search projects"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      </section>

      {/* About Section */}
      <section className="sl-section">
        <ScrollReveal>
          <h2>About Service Learning</h2>
        </ScrollReveal>

        <ScrollReveal className="sl-row">
          <div className="sl-text">
            <p>
              Students apply classroom knowledge to solve practical problems in
              the community, such as developing apps, building websites, or
              automating processes for nonprofits.
            </p>
          </div>
          <div className="sl-image">
            <OptimizedImage src={serviceBannerImg} alt="Service Learning 1" />
          </div>
        </ScrollReveal>

        <ScrollReveal className="sl-row reverse" delay={0.05}>
          <div className="sl-text">
            <p>
              Working on service projects encourages teamwork, communication,
              and creative problem-solving in real-world, multidisciplinary
              contexts.
            </p>
          </div>
          <div className="sl-image">
            <OptimizedImage src={serviceBanner1Img} alt="Service Learning 2" />
          </div>
        </ScrollReveal>

        <ScrollReveal className="sl-row" delay={0.05}>
          <div className="sl-text">
            <p>
              Students gain awareness of societal challenges while developing
              ethical, civic-minded perspectives and professional skills valued
              in their careers.
            </p>
          </div>
          <div className="sl-image">
            <OptimizedImage src={serviceBanner2Img} alt="Service Learning 3" />
          </div>
        </ScrollReveal>
      </section>

      {/* Partners Section */}
      <main className="sl-container">
        <ScrollReveal>
          <h1 className="sl-page-title">Our Service Learning Partners</h1>
        </ScrollReveal>

        <section className="sl-newsletter-wrapper">
          {projectsLoading ? (
            <div className="sl-newsletter-grid">
              <p>Loading Service Learning projects...</p>
            </div>
          ) : paginatedList.length === 0 ? (
            <div className="sl-newsletter-grid">
              <p>No Service Learning projects found.</p>
            </div>
          ) : (
            <StaggerGrid
              key={`${currentPage}-${searchQuery}`}
              className="sl-newsletter-grid"
              stagger={0.05}>
              {paginatedList.map((project, idx) => (
                <StaggerItem
                  key={project.id ?? `${project.title ?? "project"}-${idx}`}>
                  <article
                    className="sl-newsletter-card sl-card-clickable"
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}>
                    {project.image && (
                      <div className="sl-card-image">
                        <OptimizedImage
                          src={project.image}
                          alt={project.title || "Service Learning project"}
                        />
                      </div>
                    )}

                    <div className="sl-card-body">
                      <h3 className="sl-card-title">
                        {project.title || "Untitled project"}
                      </h3>

                      {project.subtitle && (
                        <h4 className="sl-card-subtitle">{project.subtitle}</h4>
                      )}

                      <span className="sl-card-cta">View Details →</span>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </section>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}>
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={currentPage === page ? "active" : ""}
                onClick={() => setCurrentPage(page)}>
                {page}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}>
              Next
            </button>
          </div>
        )}
      </main>

      {/* Project Details Popup */}
      {selectedProject && (
        <div
          className="modal open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sl-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedProject(null);
            }
          }}>
          <div className="modal-content sl-project-modal">
            <button
              type="button"
              className="close-btn"
              aria-label="Close project details"
              onClick={() => setSelectedProject(null)}>
              &times;
            </button>

            <h2 id="sl-modal-title">
              {selectedProject.title || "Untitled project"}
            </h2>

            {selectedProject.subtitle && (
              <p className="sl-modal-subtitle">{selectedProject.subtitle}</p>
            )}

            <p className="sl-modal-desc">
              {selectedProject.description || "No description provided."}
            </p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
