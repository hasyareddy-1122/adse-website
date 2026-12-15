import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import FlipbookCarousel from "../components/FlipbookCarousel";
import OptimizedImage from "../components/OptimizedImage.jsx";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { fetchWithTimeout, getApiUrl } from "../lib/api.js";
import "./ServiceLearning.css";

import serviceBannerImg from "../assets/servicebanner.png";
import serviceBanner1Img from "../assets/servicebanner1.jpg";
import serviceBanner2Img from "../assets/servicebanner2.jpg";

const HERO_EASE = [0.22, 1, 0.36, 1];

export default function ServiceLearning() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [projects, setProjects] = useState([]);
  const [customFlipbookSlides, setCustomFlipbookSlides] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const itemsPerPage = 16;

  useEffect(() => {
    let cancelled = false;

    async function loadServiceLearningContent() {
      try {
        const response = await fetchWithTimeout(getApiUrl("/api/content"), {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Failed to load Service Learning content: ${response.status}`,
          );
        }

        const data = await response.json();
        const content = data?.content ?? {};
        if (cancelled) return;

        if (Array.isArray(content["service-learning.projects"])) {
          setProjects(content["service-learning.projects"]);
        }

        const savedSlides =
          content["service-learning.flipbook"] || content["gallery.flipbook"];
        if (Array.isArray(savedSlides)) {
          setCustomFlipbookSlides(
            savedSlides
              .filter((s) => s?.src || s?.image)
              .map((s, idx) => ({
                id: s.id ?? `sl-custom-${idx}`,
                src: s.src || s.image,
              })),
          );
        }
      } catch (error) {
        console.error("Failed to load Service Learning content:", error);
      } finally {
        if (!cancelled) {
          setProjectsLoading(false);
        }
      }
    }

    loadServiceLearningContent();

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

  // Build image-only flipbook dynamically from Dashboard flipbook uploads,
  // Service Learning project entries' images, and the 3 Service Learning banners.
  const flipbookSlides = useMemo(() => {
    const seen = new Set();
    const collected = [];

    const addSlide = (id, src) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      collected.push({ id, src });
    };

    customFlipbookSlides.forEach((s, idx) =>
      addSlide(s.id ?? `sl-fb-${idx}`, s.src),
    );

    projects.forEach((proj, idx) => {
      if (proj?.image) {
        addSlide(`sl-proj-img-${proj.id ?? idx}`, proj.image);
      }
    });

    addSlide("sl-banner-0", serviceBannerImg);
    addSlide("sl-banner-1", serviceBanner1Img);
    addSlide("sl-banner-2", serviceBanner2Img);

    return collected;
  }, [customFlipbookSlides, projects]);

  const filteredList = projects.filter((project) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (project.title || "").toLowerCase().includes(q) ||
      (project.subtitle || "").toLowerCase().includes(q) ||
      (project.description || "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredList.length / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;
  const paginatedList = filteredList.slice(start, start + itemsPerPage);

  return (
    <div className="sl-page">
      <Navbar />

      {/* Hero Section with 3D Stacked Journal Flipbook (Images Only, No Titles/Captions) */}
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
              <FlipbookCarousel slides={flipbookSlides} />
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
              <p>
                No Service Learning projects published yet. Add entries from the
                Admin Dashboard.
              </p>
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
