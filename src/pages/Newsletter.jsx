import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getApiUrl } from "../lib/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ScrollReveal } from "../components/MotionPrimitives";
import "./Newsletter.css";

const HERO_EASE = [0.22, 1, 0.36, 1];

export default function Newsletter() {
  const [issuesList, setIssuesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePdfIssue, setActivePdfIssue] = useState(null);
  const [showPdfViewer, setShowPdfViewer] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadNewsletterPdfs() {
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

        if (Array.isArray(content["newsletter.pdfs"])) {
          const normalized = content["newsletter.pdfs"].map((item, idx) => ({
            id: item.id ?? `nl-pdf-${idx}`,
            issueBadge: item.issueBadge || `Edition #${idx + 1}`,
            period: item.issueDate || item.date || item.period || "",
            title: item.title || `Department Newsletter #${idx + 1}`,
            department:
              item.department ||
              "Department of AI & Data Science Engineering (ADSE)",
            highlights: item.highlights || item.description || "",
            pdfUrl: item.pdfUrl || item.downloadPdf || "",
          }));
          setIssuesList(normalized);
          if (normalized.length > 0) {
            setActivePdfIssue(normalized[0]);
          }
        }
      } catch (error) {
        console.error("Failed to load newsletter PDFs:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadNewsletterPdfs();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentIssue = activePdfIssue || issuesList[0] || null;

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

      <main className="nl-container">
        <ScrollReveal>
          <h1 className="page-title">DEPARTMENT NEWSLETTERS</h1>
        </ScrollReveal>

        <ScrollReveal className="nl-editions-section">
          <div className="nl-editions-header">
            <div>
              <span className="nl-editions-eyebrow">
                Official Publications · PDF Editions
              </span>
              <h2>Neural Nexus — Department Newsletter Editions</h2>
            </div>
            {issuesList.length > 0 && (
              <button
                type="button"
                className="nl-toggle-reader-btn"
                onClick={() => setShowPdfViewer((prev) => !prev)}>
                {showPdfViewer
                  ? "Hide Embedded Reader"
                  : "Show Embedded Reader"}
              </button>
            )}
          </div>

          {loading ? (
            <p style={{ color: "#64748b", padding: "1rem 0" }}>
              Loading newsletter editions...
            </p>
          ) : issuesList.length === 0 ? (
            <p style={{ color: "#64748b", padding: "1rem 0" }}>
              No newsletter PDF editions published yet. Upload editions from the
              Admin Dashboard.
            </p>
          ) : (
            <>
              <div className="nl-editions-grid">
                {issuesList.map((issue) => {
                  const isSelected = currentIssue?.id === issue.id;
                  return (
                    <article
                      key={issue.id}
                      className={`nl-edition-card${isSelected ? " active" : ""}`}>
                      <div className="nl-edition-meta">
                        <span className="nl-edition-badge">
                          {issue.issueBadge}
                        </span>
                        {issue.period && (
                          <span className="nl-edition-period">
                            {issue.period}
                          </span>
                        )}
                      </div>
                      <h3>{issue.title}</h3>
                      {issue.department && (
                        <p className="nl-edition-dept">{issue.department}</p>
                      )}
                      {issue.highlights && (
                        <p className="nl-edition-highlights">
                          {issue.highlights}
                        </p>
                      )}
                      <div className="nl-edition-actions">
                        {issue.pdfUrl && (
                          <>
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
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {showPdfViewer && currentIssue?.pdfUrl && (
                <div className="nl-pdf-viewer-box">
                  <div className="nl-pdf-viewer-toolbar">
                    <div>
                      <strong>{currentIssue.title}</strong>
                      <span>
                        {" "}
                        — {currentIssue.issueBadge}
                        {currentIssue.period ? ` (${currentIssue.period})` : ""}
                      </span>
                    </div>
                    <div className="nl-pdf-viewer-links">
                      <a
                        href={currentIssue.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer">
                        Fullscreen ↗
                      </a>
                      <a href={currentIssue.pdfUrl} download>
                        Download ↓
                      </a>
                    </div>
                  </div>
                  <object
                    data={`${currentIssue.pdfUrl}#view=FitH`}
                    type="application/pdf"
                    className="nl-pdf-frame"
                    aria-label={`${currentIssue.title} ${currentIssue.issueBadge}`}>
                    <iframe
                      src={currentIssue.pdfUrl}
                      title={`${currentIssue.title} ${currentIssue.issueBadge}`}
                      className="nl-pdf-frame"
                    />
                    <p style={{ padding: "1.5rem", textAlign: "center" }}>
                      Your browser does not support inline PDFs.{" "}
                      <a
                        href={currentIssue.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer">
                        Click here to view or download the PDF.
                      </a>
                    </p>
                  </object>
                </div>
              )}
            </>
          )}
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}
