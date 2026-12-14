import { useEffect, useState } from "react";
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
    src: service1Img,
    caption: "Page 01 · Community Outreach — Rural Digital Literacy & AI Awareness",
  },
  {
    id: "service-2",
    src: service2Img,
    caption: "Page 02 · Civic Engagement — Collaborative Student Field Immersion",
  },
  {
    id: "service-3",
    src: service3Img,
    caption: "Page 03 · STEM Mentorship — Hands-On Coding & Computational Thinking",
  },
  {
    id: "service-4",
    src: service4Img,
    caption: "Page 04 · Inclusive Education — Interactive School Workshops",
  },
  {
    id: "service-5",
    src: service5Img,
    caption: "Page 05 · Social Impact — Data-Driven Community Problem Solving",
  },
  {
    id: "service-6",
    src: service6Img,
    caption: "Page 06 · Sustainability — Environmental & Civic Sensitization",
  },
  {
    id: "service-7",
    src: service7Img,
    caption: "Page 07 · Field Documentation — Participatory Needs Assessment",
  },
  {
    id: "service-banner",
    src: serviceBannerImg,
    caption: "Page 08 · Departmental Showcase — Community AI & Digital Literacy Initiative",
  },
  {
    id: "service-banner-1",
    src: serviceBanner1Img,
    caption: "Page 09 · Youth Empowerment — Bridging Technology & Society",
  },
  {
    id: "service-banner-2",
    src: serviceBanner2Img,
    caption: "Page 10 · Impact & Innovation — Technology Solutions for Local Nonprofits",
  },
];

const DEFAULT_SERVICE_PROJECTS = [
  {
    id: "sl-proj-1",
    title: "Ecocare – Smart E-Waste Management and Intelligent System",
    subtitle: "Ecoparadigm · Vijaya Bank Layout, Bilekahalli, Bengaluru",
    image: service1Img,
    description:
      "An intelligent e-waste tracking, sorting, and recycling management system developed in collaboration with Ecoparadigm to streamline electronic waste collection and awareness in Bengaluru.",
  },
  {
    id: "sl-proj-2",
    title: "DFI Center Management System",
    subtitle: "Debora Foundation India · Kothnur Narayanapura / Doddaballapur",
    image: service2Img,
    description:
      "A centralized center operations, beneficiary record tracking, and resource coordination platform engineered for Debora Foundation India.",
  },
  {
    id: "sl-proj-3",
    title: "Digital Product Catalog & E-Commerce Platform",
    subtitle: "Kusuri Mane (Laghu Udyog Bharati) · J.P. Nagar 1st Phase, Bengaluru",
    image: service3Img,
    description:
      "An online product catalog and e-commerce storefront empowering women entrepreneurs and local artisans associated with Kusuri Mane.",
  },
  {
    id: "sl-proj-4",
    title: "E-Library Management System",
    subtitle: "Janapada Loka · Doddamannugudde Forest, Ramanagara",
    image: service4Img,
    description:
      "A digital archival and library catalog management system preserving folk heritage literature and research collections at Janapada Loka.",
  },
  {
    id: "sl-proj-5",
    title: "Rural Digital Literacy & AI Awareness Portal",
    subtitle: "Government Higher Primary Schools · Kengeri & Ramanagara",
    image: service5Img,
    description:
      "Interactive learning modules and hands-on computer literacy workshops introducing rural school students to foundational computing and safe AI tools.",
  },
  {
    id: "sl-proj-6",
    title: "Community Health & Wellness Outreach Tracker",
    subtitle: "Primary Health & Civic NGO Partners · South Bengaluru",
    image: service6Img,
    description:
      "A lightweight field data-collection and follow-up scheduling dashboard supporting community health drives and maternal wellness camps.",
  },
  {
    id: "sl-proj-7",
    title: "NGO Volunteer & Donor Coordination Platform",
    subtitle: "Local Social Welfare Trusts · Bengaluru",
    image: service7Img,
    description:
      "A web-based volunteer shift scheduler, inventory tracker, and impact reporting system designed for grassroots nonprofit organizations.",
  },
];

export default function ServiceLearning() {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [savedProjects, setSavedProjects] = useState(null);
  const [flipbookSlides, setFlipbookSlides] = useState(JOURNAL_PAGES);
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

        if (
          Array.isArray(content["service-learning.projects"]) &&
          content["service-learning.projects"].length > 0
        ) {
          setSavedProjects(content["service-learning.projects"]);
        }

        const savedSlides =
          content["service-learning.flipbook"] || content["gallery.flipbook"];
        if (Array.isArray(savedSlides) && savedSlides.length > 0) {
          setFlipbookSlides(
            savedSlides.map((s, idx) => ({
              id: s.id ?? `sl-slide-${idx}`,
              src: s.src || s.image,
              caption: s.caption || s.title || `Service Learning · ${idx + 1}`,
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

  const displayProjects =
    Array.isArray(savedProjects) && savedProjects.length > 0
      ? savedProjects
      : DEFAULT_SERVICE_PROJECTS;

  const filteredList = displayProjects.filter((project) => {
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

      {/* Hero Section with 3D Stacked Journal Flipbook */}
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
          {projectsLoading && !savedProjects ? (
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