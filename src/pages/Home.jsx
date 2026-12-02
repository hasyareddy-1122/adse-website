import OptimizedImage from "../components/OptimizedImage.jsx";
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { getApiUrl } from "../lib/api";
import "./Home.css";

const HERO_EASE = [0.22, 1, 0.36, 1];

const DEFAULT_HERO_BACKGROUNDS = [
  { id: "bg-1", image: "/assets/sohini.jpg", alt: "AI and Data Science Lab" },
  {
    id: "bg-2",
    image: "/assets/GPU-Labs.png",
    alt: "High-Performance GPU Lab",
  },
  {
    id: "bg-3",
    image: "/assets/Table-discussion.png",
    alt: "Department Collaboration",
  },
];

const DEFAULT_HERO_REELS = {
  reel1: [
    {
      id: "r1-1",
      image: "/assets/sohini.jpg",
      caption: "Smart India Hackathon Winners",
    },
    {
      id: "r1-2",
      image: "/assets/Table-discussion.png",
      caption: "AI Symposium 2026",
    },
    {
      id: "r1-3",
      image: "/assets/denery-banner1.jpg",
      caption: "National Techfest Champions",
    },
  ],
  reel2: [
    {
      id: "r2-1",
      image: "/assets/denery-banner1.jpg",
      caption: "IEEE Best Paper Award",
    },
    {
      id: "r2-2",
      image: "/assets/GPU-Labs.png",
      caption: "Robotics & Deep Learning Lab",
    },
    {
      id: "r2-3",
      image: "/assets/college5.jpg",
      caption: "Data Science Hackathon 1st Place",
    },
  ],
};

const DEFAULT_HERO_TICKER = [
  "98% Placement Record",
  "IEEE Best Paper Award",
  "Smart India Hackathon Winners",
  "AI Symposium 2026",
  "15+ Industry Sponsored Labs",
  "Admissions Open 2027-28",
  "National AI Hackathon 1st Place",
];

const DEFAULT_DEPARTMENT_ACTIVITIES = [
  {
    id: "act-1",
    title: "Department Activities & CAADS",
    link: "/caads",
    description:
      "Student association initiatives, technical workshops, and departmental engagements.",
  },
  {
    id: "act-2",
    title: "Workshops & Seminars",
    link: "/workshops-seminars",
    description:
      "Hands-on workshops, international webinars, alumni tech talks, and expert guest lectures.",
  },
  {
    id: "act-3",
    title: "Hackathons & Coding Competitions",
    link: "/hackathons",
    description:
      "Departmental, national, and startup-build hackathons fostering rapid prototyping and innovation.",
  },
  {
    id: "act-4",
    title: "Industrial Visit",
    link: "/industrial-visit",
    description:
      "Curated industry exposure visits connecting classroom AI/ML theory with real-world enterprise deployments.",
  },
  {
    id: "act-5",
    title: "Student Technical Clubs & Chapters",
    link: "/clubs",
    description:
      "IBM Z Student Club, AWS Student Builder Club, and CUK Kengeri ACM Student Chapter.",
  },
  {
    id: "act-6",
    title: "Faculty Development Activities",
    link: "/faculty-dev",
    description:
      "Workshops, FDPs, and advanced research training programmes attended and organized by ADSE faculty.",
  },
  {
    id: "act-7",
    title: "Student Development Programme",
    modalKey: "student-dev",
    description:
      "Skill-building clinics, hackathon mentoring, and career readiness workshops for undergraduate and postgraduate students.",
  },
  {
    id: "act-8",
    title: "Memorandum of Understanding (MoU)",
    modalKey: "mou",
    description:
      "Academic and industry MoUs fostering joint research, certifications, and internship pipelines.",
  },
  {
    id: "act-9",
    title: "Extension & Service Learning Activity",
    link: "/service-learning",
    description:
      "Community outreach and socially responsible data science projects under CHRIST's Service Learning framework.",
  },
  {
    id: "act-10",
    title: "Student Publications & Patents",
    modalKey: "publications",
    description:
      "Peer-reviewed papers, conference proceedings, and patent filings authored by students and faculty mentors.",
  },
  {
    id: "act-11",
    title: "Curriculum Feedback Analysis",
    modalKey: "curriculum-feedback",
    description:
      "Structured curriculum review incorporating feedback from students, alumni, employers, and academic peers.",
  },
  {
    id: "act-12",
    title: "Awards & Recognition",
    modalKey: "awards",
    description:
      "National and institutional honours awarded to ADSE faculty and students.",
  },
];

export const DEFAULT_SCHOLARLY_RECORDS = {
  "department.toppers": [
    {
      id: "top-1",
      title: "Gudisa Vathsalya Reddy (Reg. No: 2262219)",
      subtitle: "8BTCSDS · 90.71% · CGPA 9.01",
      year: "AY 2025–2026",
      description: "Rank 1 — B.Tech CSE (Data Science).",
    },
    {
      id: "top-2",
      title: "Meghna P (Reg. No: 2262236)",
      subtitle: "8BTCSDS · 88.30% · CGPA 8.84",
      year: "AY 2025–2026",
      description: "Rank 2 — B.Tech CSE (Data Science).",
    },
    {
      id: "top-3",
      title: "Vineeth Simhadri (Reg. No: 2262264)",
      subtitle: "8BTCSDS · 87.78% · CGPA 8.78",
      year: "AY 2025–2026",
      description: "Rank 3 — B.Tech CSE (Data Science).",
    },
    {
      id: "top-4",
      title: "Dhanushree D (Reg. No: 2263012)",
      subtitle: "8BTAIML · 87.75% · CGPA 8.78",
      year: "AY 2025–2026",
      description: "Rank 1 — B.Tech AI & Machine Learning.",
    },
    {
      id: "top-5",
      title: "Suchak Pratik Bharat (Reg. No: 2262162)",
      subtitle: "8BTCSAIML C · 86.27% · CGPA 8.63",
      year: "AY 2025–2026",
      description: "Rank 1 — B.Tech CSE (AI & Machine Learning).",
    },
    {
      id: "top-6",
      title: "Joel Alex John (Reg. No: 2263040)",
      subtitle: "8BTAIML · 85.51% · CGPA 8.56",
      year: "AY 2025–2026",
      description: "Rank 2 — B.Tech AI & Machine Learning.",
    },
    {
      id: "top-7",
      title: "Ann Marry (Reg. No: 2262031)",
      subtitle: "8BTCSAIML A · 84.87% · CGPA 8.49",
      year: "AY 2025–2026",
      description: "Rank 2 — B.Tech CSE (AI & Machine Learning).",
    },
    {
      id: "top-8",
      title: "Megha Rajesh Kandangath (Reg. No: 2263059)",
      subtitle: "8BTAIML · 83.38% · CGPA 8.34",
      year: "AY 2025–2026",
      description: "Rank 3 — B.Tech AI & Machine Learning.",
    },
    {
      id: "top-9",
      title: "Rini Thomas (Reg. No: 2262137)",
      subtitle: "8BTCSAIML C · 83.11% · CGPA 8.32",
      year: "AY 2025–2026",
      description: "Rank 3 — B.Tech CSE (AI & Machine Learning).",
    },
  ],
  "department.research": [
    {
      id: "res-1",
      title: "Samsung Innovation Campus (SIC) Lab",
      subtitle: "AI, Data Science, IoT & Coding Certification Lab",
      year: "2025–2026",
      description:
        "Modern lab equipped with high-performance workstations and AI/IoT tools offering free Samsung-certified courses in Coding & Programming and Artificial Intelligence (equivalent to a 1-credit summer internship).",
    },
    {
      id: "res-2",
      title: "High-Performance GPU Computing & Cloud Infrastructure",
      subtitle: "NVIDIA GPU Workstations · AWS, Microsoft Azure & Google Cloud",
      year: "2025–2026",
      description:
        "Dedicated GPU computing laboratories supporting deep learning, computer vision, NLP, and big data workflows using Python, TensorFlow, PyTorch, R, and Apache Spark.",
    },
    {
      id: "res-3",
      title: "Enterprise & Emerging Technology Labs",
      subtitle:
        "CISCO, Red Hat Academy, MongoDB, Festo, Oracle Academy, Intel Unnati & QNu Labs",
      year: "2025–2026",
      description:
        "Specialized lab ecosystems supporting quantum-safe cybersecurity, cloud-native engineering, database architecture, and industrial automation.",
    },
  ],
  "department.patents": [
    {
      id: "pub-1",
      title: "Scopus-Indexed Faculty Research Output (AY 2025–2026)",
      subtitle:
        "Dr. Sandeep Kumar (19) · Dr. Vinodha D (14) · Dr. Mary Anita E A (13) · Dr. Sujatha A K (11) · Dr. Kukatlapalli Pradeep Kumar (10)",
      year: "AY 2025–2026",
      description:
        "Sustained research excellence across AI, healthcare analytics, computer vision, and cybersecurity, highlighted by Dr. Mary Anita E A surpassing 100+ total Scopus-indexed publications.",
    },
    {
      id: "pub-2",
      title:
        "KSCST 49th Series Student Project Programme (2025–26) State Selection",
      subtitle:
        "Dr. Manjunatha Swamy C & Student Team (Aldrin P. Thomas, Muhamed Nabhan, Nabha, Sanyu Reji Kuriakose)",
      year: "2025–2026",
      description:
        "Selected at the State Level for the project 'Effective Explainable Model to Detect Multispectral Crop Stress Using ViT'.",
    },
    {
      id: "pub-3",
      title: "E&ICT Academy, IIT Guwahati Sponsored FDP Grant (₹53,500)",
      subtitle: "Mr. Vigneshwaran T & Dr. Janani V S",
      year: "2025–2026",
      description:
        "Secured ₹53,500 funding to conduct a 5-day joint Faculty Development Programme on 'Cyber Armouring Smart Defense: Protecting Combat AI Systems from Adversarial Threats'.",
    },
    {
      id: "pub-4",
      title: "Student Research Publication in JETIR",
      subtitle: "Darren Samuel Dcruz (3BTCS DS)",
      year: "AY 2025–2026",
      description:
        "Published peer-reviewed research in the Journal of Emerging Technologies and Innovative Research (JETIR).",
    },
  ],
  "department.industry": [
    {
      id: "ind-1",
      title: "Samsung R&D Institute India (Bangalore)",
      subtitle: "Samsung PRISM, Samsung Innovation Campus (SIC) & CSR",
      year: "2025–2026",
      description:
        "Active student R&D mentorship under Samsung PRISM alongside certified SIC training in AI and Coding & Programming.",
    },
    {
      id: "ind-2",
      title:
        "Strategic Industry MoUs (HCLTech, Tech Mahindra, QNu Labs & BSNL Mysore)",
      subtitle:
        "Joint Research, Virtual Internships, Quantum Security & Optical Networks",
      year: "July – August 2025",
      description:
        "Signed MoUs with HCLTech (joint research & co-authored papers), Tech Mahindra (virtual internships & live projects), QNu Labs Bangalore (quantum cybersecurity), and ZTTC BSNL Mysore (industrial training & FDPs).",
    },
    {
      id: "ind-3",
      title: "Global Certification & Recruiting Ecosystem",
      subtitle:
        "CISCO, Red Hat, MongoDB, Festo, Oracle Academy, AWS Cloud Club & IBM Design",
      year: "2025–2026",
      description:
        "Industry-co-created certifications and recruitment pipelines with EY, Deloitte, KPMG, Accenture, Cognizant, Capgemini, LTIMindtree, IBM, SAP, Dell, Siemens Healthineers, Mu Sigma, Amagi Labs, and Anko.",
    },
  ],
  "department.pedagogy": [
    {
      id: "ped-1",
      title: "Layered Curriculum & From-Scratch Algorithm Implementation",
      subtitle:
        "Core Computer Science Foundations Before High-Level Frameworks",
      year: "AY 2025–2026",
      description:
        "Students master data structures, algorithms, automata, OS, and mathematical foundations by implementing models from scratch prior to adopting high-level AI frameworks.",
    },
    {
      id: "ped-2",
      title: "RAG-Driven 'Un-Googlable' Assessments & Flipped Evaluation",
      subtitle: "Research-Grounded Synthesis & Retrieval Evaluation",
      year: "AY 2025–2026",
      description:
        "Assessments grounded in proprietary departmental research corpora replace rote memorization with analytical synthesis, retrieval evaluation, and real-world case defense.",
    },
    {
      id: "ped-3",
      title:
        "Outcome-Based Education (OBE), 4C Framework & Industry Co-Creation",
      subtitle: "Critical Thinking, Collaboration, Communication & Creativity",
      year: "AY 2025–2026",
      description:
        "Integrates CO–PO mapping, OBS Studio digital micro-credential modules, IBM Design Thinking workshops, and 1-credit summer industry certifications.",
    },
  ],
};

const DEFAULT_SCHOLARLY_SECTIONS = [
  {
    id: "sch-toppers",
    slug: "toppers",
    title: "Department Toppers",
    tag: "Academic Excellence · AY 2025–26",
    summary:
      "Led by Gudisa Vathsalya Reddy (90.71%, CGPA 9.01), Dhanushree D (87.75%, CGPA 8.78), and Suchak Pratik Bharat (86.27%, CGPA 8.63) across BTech CSE (DS), BTech AIML, and BTech CSE (AIML).",
    contentKey: "department.toppers",
  },
  {
    id: "sch-research",
    slug: "research",
    title: "Research Facilities & Labs",
    tag: "Samsung SIC & GPU Labs",
    summary:
      "Samsung Innovation Campus (SIC) Lab, NVIDIA GPU computing workstations, cloud platforms (AWS, Azure, Google Cloud), and CISCO, Red Hat, MongoDB, Oracle Academy, Intel Unnati & QNu Labs setups.",
    contentKey: "department.research",
  },
  {
    id: "sch-patents",
    slug: "patents",
    title: "Publications & Funded Research",
    tag: "Scopus & KSCST",
    summary:
      "Top Scopus publishers led by Dr. Sandeep Kumar (19), Dr. Vinodha D (14), and Dr. Mary Anita E A (100+ milestone), ₹53,500 IIT Guwahati FDP grant, and KSCST 49th Series State Selection.",
    contentKey: "department.patents",
  },
  {
    id: "sch-industry",
    slug: "industry",
    title: "Industry Collaboration",
    tag: "MoUs & Global Certifications",
    summary:
      "Active MoUs with Samsung R&D (PRISM & SIC), HCLTech, Tech Mahindra, QNu Labs, and BSNL Mysore alongside CISCO, Red Hat, MongoDB, Festo, and Oracle Academy certifications.",
    contentKey: "department.industry",
  },
  {
    id: "sch-pedagogy",
    slug: "pedagogy",
    title: "Best Practices & Methods of Teaching",
    tag: "OBE & 4C Pedagogy",
    summary:
      "Layered curriculum design, RAG-driven 'un-googlable' assessments, flipped evaluation, OBE & 4C teaching framework, and industry co-created electives.",
    contentKey: "department.pedagogy",
  },
];

export const DEFAULT_ALUMNI_TESTIMONIALS = [
  {
    name: "Anmol Singh",
    programme: "B.Tech AIML · Batch 2022–2026",
    placement: "AI Analyst, KPMG",
    quote:
      "Balancing rigorous academics with university choir, band, and stage leadership shaped my discipline and confidence. The department's mentorship and practical curriculum prepared me thoroughly for my role as an AI Analyst at KPMG.",
  },
  {
    name: "Bill Sharon Savio",
    programme: "B.Tech AIML · Batch 2022–2026",
    placement: "Software Developer, Capgemini",
    quote:
      "Strong faculty mentorship, consistent grit, and hands-on engineering projects taught me how to balance technical rigor with personal growth and step into industry with integrity.",
  },
  {
    name: "Jerusha B",
    programme: "B.Tech AIML · Batch 2022–2026",
    placement: "Cyber Security Analyst, KPMG",
    quote:
      "The disciplined academic environment and encouraging professors fostered resilience, consistency, and initiative—giving me the foundation to launch my career in cybersecurity at KPMG.",
  },
  {
    name: "Aditya Arun Nambiar",
    programme: "B.Tech AIML · Batch 2022–2026",
    placement: "Graduate Engineer Trainee, LTIM",
    quote:
      "Learning alongside a supportive peer community and overcoming challenging coursework together helped me build a purposeful engineering mindset.",
  },
  {
    name: "Joel D Joy",
    programme: "B.Tech AIML · Batch 2021–2025",
    placement: "Data Scientist, Indian Institute of Science (IISc)",
    quote:
      "Organizing department initiatives alongside a rigorous AI & ML curriculum honed my leadership, teamwork, and analytical problem-solving skills for research at IISc.",
  },
  {
    name: "Lakshmy Balagopal",
    programme: "B.Tech AIML · Batch 2021–2025",
    placement: "Software Developer, Epsilon",
    quote:
      "The research-oriented environment and dedicated faculty at Kengeri Campus inspired me to apply AI purposefully and build scalable software solutions.",
  },
  {
    name: "Vyshnav Karun Somasundaram",
    programme: "B.Tech AIML · Batch 2021–2025",
    placement: "Technical Trainee, Siemens Healthineers",
    quote:
      "Progressing from core machine learning mathematics to modern transformer architectures with constant faculty encouragement prepared me for healthcare technology innovation.",
  },
  {
    name: "Saromika Pradeepan",
    programme: "B.Tech AIML · Batch 2021–2025",
    placement: "Associate Data Scientist, Anko",
    quote:
      "Supportive mentors helped bridge theoretical data science concepts with real-world business impact right from my undergraduate projects.",
  },
  {
    name: "Mishbah Pinto Chandy",
    programme: "B.Tech CSE (Data Science) · Class of 2025",
    placement: "Graduate Engineer Trainee, Siemens Healthineers",
    quote:
      "My journey at Christ University has been one of growth, ambition, and aspiration. Securing an opportunity with Siemens Healthineers marks a meaningful chapter contributing to global healthcare breakthroughs.",
  },
];

const ACTIVITY_MODAL_FALLBACKS = {
  "student-dev": {
    title: "Student Development Programme (SDP)",
    body: "The Department conducts hands-on workshops, coding clinics, hackathon preparation drives, and technical certification sessions in Python, TensorFlow, PyTorch, R, and Spark to keep students aligned with evolving industry standards.",
    note: "Upcoming SDP schedules and participant rosters will be published here.",
  },
  mou: {
    title: "Memorandum of Understanding (MoU)",
    body: "Through strategic academic and industry MoUs—including collaborations with CISCO, Red Hat, MongoDB, Festo, and Oracle Academy—students gain access to certified training tracks, guest lectures, and collaborative R&D.",
    note: "Signed MoU summaries and partner details will be updated here.",
  },
  publications: {
    title: "Student Publications & Patents",
    body: "Undergraduate and postgraduate students actively publish research findings alongside faculty mentors in Scopus-indexed journals and international AI/Data Science conferences, alongside filing utility and design patents.",
    note: "Year-wise student publication and patent records will be added here.",
  },
  "curriculum-feedback": {
    title: "Curriculum Feedback Analysis",
    body: "To keep the BTech and MTech curricula responsive to global technological shifts, the department systematically collects and analyzes structured feedback from students, alumni, industry experts, and faculty.",
    note: "Annual curriculum feedback action-taken reports will be uploaded here.",
  },
  awards: {
    title: "Awards & Recognition",
    body: "Celebrating academic, research, and leadership recognitions—including Dr. Michael Moses T's Chief Minister's Commendation and Dr. Mary Anita E. A.'s 100 Scopus-indexed publications milestone.",
    note: "Additional student and faculty honours will be listed here.",
  },
};

export default function Home() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [hodOpen, setHodOpen] = useState(false);
  const [activeInfoModal, setActiveInfoModal] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [facultyData, setFacultyData] = useState([]);
  const [departmentEvents, setDepartmentEvents] = useState([]);
  const [departmentActivities, setDepartmentActivities] = useState(
    DEFAULT_DEPARTMENT_ACTIVITIES,
  );
  const [siteContent, setSiteContent] = useState({});
  const [filteredData, setFilteredData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 12;
  const searchTimer = useRef(null);

  const [heroBgIndex, setHeroBgIndex] = useState(0);

  const heroBackgrounds =
    Array.isArray(siteContent?.["home.heroBackgrounds"]) &&
    siteContent["home.heroBackgrounds"].length > 0
      ? siteContent["home.heroBackgrounds"]
      : DEFAULT_HERO_BACKGROUNDS;

  const heroReelsData =
    siteContent?.["home.heroReels"] &&
    typeof siteContent["home.heroReels"] === "object"
      ? {
          reel1:
            Array.isArray(siteContent["home.heroReels"].reel1) &&
            siteContent["home.heroReels"].reel1.length > 0
              ? siteContent["home.heroReels"].reel1
              : DEFAULT_HERO_REELS.reel1,
          reel2:
            Array.isArray(siteContent["home.heroReels"].reel2) &&
            siteContent["home.heroReels"].reel2.length > 0
              ? siteContent["home.heroReels"].reel2
              : DEFAULT_HERO_REELS.reel2,
        }
      : DEFAULT_HERO_REELS;

  const heroTickerItems =
    Array.isArray(siteContent?.["home.heroTicker"]) &&
    siteContent["home.heroTicker"].length > 0
      ? siteContent["home.heroTicker"]
      : DEFAULT_HERO_TICKER;

  useEffect(() => {
    if (heroBackgrounds.length <= 1) return;
    const timer = setInterval(() => {
      setHeroBgIndex((prev) => (prev + 1) % heroBackgrounds.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroBackgrounds.length]);

  useEffect(() => {
    let cancelled = false;

    async function loadFaculty() {
      try {
        const res = await fetch(getApiUrl("/api/faculties"), {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Faculty API failed: HTTP ${res.status}`);
        }

        const payload = await res.json();

        if (!Array.isArray(payload?.faculties)) {
          throw new Error("Faculty API returned an invalid response");
        }

        if (cancelled) return;

        const data = payload.faculties;
        setFacultyData(data);
        setFilteredData(data);
      } catch (err) {
        console.error("Failed to load faculty data from the database:", err);
      }
    }

    loadFaculty();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDepartmentContent() {
      try {
        const res = await fetch(getApiUrl("/api/content"), {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Content API failed: HTTP ${res.status}`);
        }

        const payload = await res.json();
        const contentMap = payload?.content || {};
        if (!cancelled) {
          setSiteContent(contentMap);
          const activities = contentMap["department.activities"];
          if (Array.isArray(activities) && activities.length > 0) {
            const cleaned = activities.filter(
              (a) => !/caads.*bootcamp/i.test(a?.title || ""),
            );
            setDepartmentActivities(cleaned);
          }
        }
      } catch (err) {
        console.error("Failed to load Department Content:", err);
      }
    }

    loadDepartmentContent();

    const testimonialsList =
      Array.isArray(siteContent?.["department.testimonials"]) &&
      siteContent["department.testimonials"].length > 0
        ? siteContent["department.testimonials"]
        : DEFAULT_ALUMNI_TESTIMONIALS;

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDepartmentEvents() {
      try {
        const res = await fetch(getApiUrl("/api/events"), {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Events API failed: HTTP ${res.status}`);
        }

        const payload = await res.json();
        const allEvents = Array.isArray(payload?.events) ? payload.events : [];

        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const featured = allEvents.filter((e) => e.isFeatured);
        const upcoming = allEvents.filter((e) => {
          const d = e.eventDate ? new Date(e.eventDate) : null;
          return d && !Number.isNaN(d.getTime()) && d >= startOfToday;
        });

        const combined = [];
        const seenIds = new Set();

        for (const ev of [...featured, ...upcoming, ...allEvents]) {
          if (!seenIds.has(ev.id)) {
            seenIds.add(ev.id);
            combined.push(ev);
          }
          if (combined.length >= 4) break;
        }

        if (!cancelled) {
          setDepartmentEvents(combined);
        }
      } catch (err) {
        console.error("Failed to load Department Events:", err);
      }
    }

    loadDepartmentEvents();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    clearTimeout(searchTimer.current);

    searchTimer.current = setTimeout(() => {
      const q = searchQuery.toLowerCase();

      const filtered = facultyData.filter((f) =>
        (f.name || "").toLowerCase().includes(q),
      );

      setFilteredData(filtered);
      setCurrentPage(1);
    }, 120);

    return () => clearTimeout(searchTimer.current);
  }, [searchQuery, facultyData]);

  const totalPages = Math.ceil(filteredData.length / perPage);
  const pageItems = filteredData.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );

  useEffect(() => {
    function handleClick(e) {
      if (e.target.classList.contains("modal")) {
        setAboutOpen(false);
        setHodOpen(false);
        setActiveInfoModal(null);
        setSelectedEvent(null);
      }
    }
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  function openActivityModal(activity) {
    const fallback = ACTIVITY_MODAL_FALLBACKS[activity.modalKey];
    setActiveInfoModal({
      title: activity.title,
      body:
        activity.description ||
        fallback?.body ||
        "Departmental activity details will be updated soon.",
      note:
        fallback?.note ||
        "Records and updates for this section can be added via the Admin Dashboard.",
      items: null,
    });
  }

  const visibleActivities = departmentActivities.filter(
    (a) => !/caads.*bootcamp/i.test(a?.title || ""),
  );

  return (
    <>
      <Navbar />

      {/* Hero with Auto-Scrolling Background, Dual Camera Reels & Bottom Ticker */}
      <section className="hero-section">
        <div className="hero-bg-slideshow" aria-hidden="true">
          {heroBackgrounds.map((bg, idx) => {
            const imgUrl = typeof bg === "string" ? bg : bg.image;
            return (
              <div
                key={bg?.id ?? idx}
                className={`hero-bg-slide${idx === heroBgIndex % heroBackgrounds.length ? " active" : ""}`}
                style={{ backgroundImage: `url('${imgUrl}')` }}
              />
            );
          })}
          <div className="hero-bg-overlay" />
        </div>

        {/* Dual Tilted Camera Reels on the Right */}
        <div className="hero-reels-stage" aria-hidden="true">
          <div className="film-reel film-reel--left">
            <div className="film-reel-track">
              {[...heroReelsData.reel1, ...heroReelsData.reel1].map(
                (frame, idx) => (
                  <div
                    className="film-frame"
                    key={`r1-${frame?.id ?? idx}-${idx}`}>
                    <OptimizedImage
                      src={frame.image}
                      alt={frame.caption || "Department highlight"}
                    />
                    {frame.caption && (
                      <div className="film-frame-caption">{frame.caption}</div>
                    )}
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="film-reel film-reel--right">
            <div className="film-reel-track">
              {[...heroReelsData.reel2, ...heroReelsData.reel2].map(
                (frame, idx) => (
                  <div
                    className="film-frame"
                    key={`r2-${frame?.id ?? idx}-${idx}`}>
                    <OptimizedImage
                      src={frame.image}
                      alt={frame.caption || "Department achievement"}
                    />
                    {frame.caption && (
                      <div className="film-frame-caption">{frame.caption}</div>
                    )}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>

        {/* Left Hero Typography & CTA Buttons */}
        <div className="hero-inner">
          <div className="hero-content">
            <motion.div
              className="hero-text"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: HERO_EASE }}>
              <span className="hero-eyebrow">
                School of Engineering and Technology · Bangalore Kengeri Campus
              </span>
              <h1>Department of AI and Data Science Engineering</h1>
              <p>
                Equipping students with strong theoretical foundations and
                practical expertise in Artificial Intelligence, Machine
                Learning, Deep Learning, Natural Language Processing, Computer
                Vision, and Big Data Analytics.
              </p>
            </motion.div>
            <motion.div
              className="hero-buttons"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: HERO_EASE }}>
              <button
                type="button"
                className="btn btn-filled"
                onClick={() => scrollToSection("department-activities")}>
                Events &amp; Activities
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => scrollToSection("faculty")}>
                Faculty Profiles
              </button>

              <button
                type="button"
                className="btn btn-outline"
                onClick={() => scrollToSection("scholarly-engagements")}>
                Toppers &amp; Achievements
              </button>
            </motion.div>
          </div>
        </div>

        {/* Bottom Scrolling Ticker Bar */}
        <div className="hero-ticker" aria-label="Department Highlights">
          <div className="hero-ticker-track">
            {[0, 1].map((dupIdx) => (
              <div
                className="hero-ticker-group"
                key={dupIdx}
                aria-hidden={dupIdx === 1}>
                {heroTickerItems.map((item, idx) => {
                  const label = typeof item === "string" ? item : item.text;
                  return (
                    <span className="hero-ticker-item" key={`${dupIdx}-${idx}`}>
                      <span className="hero-ticker-star">★</span>
                      <span>{label}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission / Vision */}
      <section id="mission-vision" className="mission-vision-section">
        <ScrollReveal className="mission-vision-container">
          <div className="mission-vision-content">
            <div className="mission-text">
              <h2>
                EMPOWERING THE FUTURE
                <br />
                OF AI AND DATA SCIENCE
                <br />
                THROUGH INNOVATION
                <br />
                AND COLLABORATION
              </h2>
              <p>
                Dedicated to advancing cutting-edge technologies through ethical
                research, high-performance computing labs, industry-aligned
                curricula, and transformative collaborations at Bangalore
                Kengeri Campus.
              </p>
            </div>
            <div className="mission-cards">
              <article className="mission-card">
                <div className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                    <path
                      fill="white"
                      d="M256 32C132.3 32 32 132.3 32 256s100.3 224 224 224 224-100.3 224-224S379.7 32 256 32zm119.8 149.9c6.3 6.2 6.3 16.4 0 22.6l-96 96c-6.2 6.3-16.4 6.3-22.6 0l-37.3-37.4-61.3 61.3c-6.2 6.3-16.4 6.3-22.6 0s-6.3-16.4 0-22.6l72.6-72.6c6.2-6.3 16.4-6.3 22.6 0l37.4 37.3 84.7-84.7c6.2-6.3 16.4-6.3 22.6 0z"
                    />
                    <circle cx="440" cy="440" r="8" fill="white" />
                  </svg>
                </div>
                <h3>OUR MISSION</h3>
                <p>
                  Empowering individuals to ethically harness data and AI,
                  fostering a dynamic research environment for global
                  well-being, and innovating scientific knowledge and
                  entrepreneurship through academia-industry collaborations.
                </p>
              </article>
              <article className="mission-card">
                <div className="icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
                    <path
                      fill="white"
                      d="M104 208c13.3 0 24 10.7 24 24v176c0 13.3-10.7 24-24 24s-24-10.7-24-24V232c0-13.3 10.7-24 24-24zm152-80c13.3 0 24 10.7 24 24v256c0 13.3-10.7 24-24 24s-24-10.7-24-24V152c0-13.3 10.7-24 24-24zm176 64c13.3 0 24 10.7 24 24v192c0 13.3-10.7 24-24 24s-24-10.7-24-24V216c0-13.3 10.7-24 24-24z"
                    />
                  </svg>
                </div>
                <h3>OUR VISION</h3>
                <p>
                  To excel in human-centred AI and data-driven innovation
                  through ethical research, societal well-being, and
                  transformative collaborations.
                </p>
              </article>
            </div>
          </div>
          <OptimizedImage
            src="/assets/sohini.jpg"
            alt="Students working on computers"
            className="mission-image"
          />
        </ScrollReveal>
      </section>

      {/* About + HOD */}
      <section id="about">
        <ScrollReveal className="about-container">
          <div className="about-left">
            <h2>About Department</h2>
            <p>
              The Department offers BTech in Artificial Intelligence and Machine
              Learning, BTech CSE Specialization in Data Science, BTech CSE
              Specialization in Artificial Intelligence and Machine Learning,
              and MTech in Data Science at Bangalore Kengeri Campus. It equips
              students with strong theoretical foundations and practical skills
              in Artificial Intelligence, Machine Learning, Deep Learning,
              Natural Language Processing, Computer Vision, Data Analytics, and
              Intelligent Systems, while promoting ethical AI practices,
              internships, real-time projects, and hackathons. <br />
              <a
                href="#"
                id="readMoreBtn"
                onClick={(e) => {
                  e.preventDefault();
                  setAboutOpen(true);
                }}>
                Read more...
              </a>
            </p>
          </div>
          <div className="about-right">
            <div className="vision-box">
              <h3>Vision</h3>
              <p>
                To excel in human-centred AI and data-driven innovation through
                ethical research, societal well-being, and transformative
                collaborations.
              </p>
            </div>
            <div className="mission-box">
              <h3>Mission</h3>
              <ul>
                <li>
                  <strong>M1:</strong> Empowering individuals to ethically
                  harness data and AI through accessible and value-driven
                  curriculum.
                </li>
                <li>
                  <strong>M2:</strong> Foster a dynamic research environment
                  that advances innovative and impactful solutions for the
                  betterment of global well-being.
                </li>
                <li>
                  <strong>M3:</strong> Innovate scientific knowledge and
                  Entrepreneurship through academia and Industry collaborations.
                </li>
              </ul>
            </div>
          </div>
        </ScrollReveal>

        {/* HOD */}
        <ScrollReveal className="hod-section" delay={0.1}>
          <div className="hod-container">
            <div className="hod-image">
              <OptimizedImage
                src="/assets/hod-image.webp"
                alt="Dr. Michael Moses T - HOD"
              />
              <h3>Dr. Michael Moses T</h3>
              <p>
                <a href="mailto:hod.adse@christuniversity.in">
                  hod.adse@christuniversity.in
                </a>
              </p>
            </div>
            <div className="hod-message">
              <h2>
                Message from <span>the HOD</span>
              </h2>
              <p>
                We are at the vanguard of a technological revolution in which
                data-driven solutions and intelligent systems are reshaping
                every industry. At CHRIST (Deemed to be University), the
                Department of AI and Data Science Engineering is dedicated to
                fostering the next wave of researchers, innovators and moral AI
                experts who can develop significant answers to pressing
                problems. Academic rigour and experiential learning are
                integrated in our department through project-based learning,
                research, industry collaboration and internships...
              </p>
              <a
                href="#"
                id="hodReadMore"
                className="read-more"
                onClick={(e) => {
                  e.preventDefault();
                  setHodOpen(true);
                }}>
                Read more...
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* About popup */}
      <div id="popupBox" className={`modal${aboutOpen ? " open" : ""}`}>
        <div className="modal-content">
          <button className="close-btn" onClick={() => setAboutOpen(false)}>
            &times;
          </button>
          <h2>About the Department of AI and Data Science Engineering</h2>
          <p>
            The Department offers BTech in Artificial Intelligence and Machine
            Learning, BTech CSE Specialization in Data Science, BTech CSE
            Specialization in Artificial Intelligence and Machine Learning and
            MTech in Data Science at Bangalore Kengeri Campus. It focuses on
            equipping students with strong theoretical foundations and practical
            skills in areas such as Artificial Intelligence, Machine Learning,
            Deep Learning, Natural Language Processing, Computer Vision, Data
            Analytics, and Intelligent Systems.
          </p>
          <p>
            The curriculum is designed to meet industry demands and foster
            innovation, creativity, and critical thinking. With experienced
            faculty, modern laboratories, and industry collaborations, the
            department offers a rich learning environment for research and
            development. Students are encouraged to participate in internships,
            real-time projects and hackathons to gain hands-on experience, while
            promoting ethical AI practices through societal impact awareness.
          </p>
          <p>
            Graduates are well-prepared for careers in data science, AI
            research, software development, and analytics across sectors
            including healthcare, finance, education, robotics, and emerging
            technologies. The department conducts workshops and industry
            hands-on sessions regularly to equip students with the latest tools
            in AI and data science.
          </p>
          <h3>Overview</h3>
          <p>
            The Department of AI and Data Science Engineering is dedicated to
            advancing cutting-edge technologies that are shaping the future.
          </p>
          <h3>Key Features</h3>
          <ul>
            <li>
              High-performance computing labs with GPUs and access to cloud
              platforms (AWS, Azure, Google Cloud) and data science tools.
            </li>
            <li>
              Best-in-class infrastructure and faculty profile with an
              industry-aligned curriculum covering AI, ML, deep learning, NLP,
              computer vision, and big data analytics using Python, TensorFlow,
              PyTorch, R, and Spark.
            </li>
            <li>
              Active research in explainable AI, generative models, ethical AI
              and data science with faculty-student publications in reputed
              journals and conferences.
            </li>
            <li>
              Intense industry-academia interface with leading companies
              including CISCO, Red Hat, MongoDB, Festo and Oracle Academy with
              certifications in AIML/DS.
            </li>
            <li>
              Strong placement records with dedicated support on
              resume-building, interview prep and career counselling sessions.
            </li>
          </ul>
        </div>
      </div>

      {/* HOD popup */}
      <div id="hodPopup" className={`modal${hodOpen ? " open" : ""}`}>
        <div className="modal-content">
          <button className="close-btn" onClick={() => setHodOpen(false)}>
            &times;
          </button>
          <h2>Message from the HOD</h2>
          <p>
            We are at the vanguard of a technological revolution in which
            data-driven solutions and intelligent systems are reshaping every
            industry. At CHRIST (Deemed to be University), the Department of AI
            and Data Science Engineering is dedicated to fostering the next wave
            of researchers, innovators and moral AI experts who can develop
            significant answers to pressing problems.
          </p>
          <p>
            Academic rigour and experiential learning are integrated in our
            department. Our students participate in project-based learning,
            research, industry collaboration and internships as part of a
            comprehensive curriculum that is tailored to stay up with global
            advancements. We place a strong emphasis on holistic education,
            which promotes societal impact, interdisciplinary learning, and
            critical thinking.
          </p>
          <p>
            We take great pride in the lively learning environment we foster,
            our committed faculty and our active student body. As we expand, we
            want to establish ourselves as a centre for innovation and teaching
            in the fields of artificial intelligence, machine learning and data
            science. I encourage you to investigate the opportunities in our
            department and work with us to create a future.
          </p>
          <p>
            <strong>Dr. Michael Moses T</strong>
            <br />
            Head of Department, AI and Data Science Engineering
            <br />
            Email:{" "}
            <a href="mailto:hod.adse@christuniversity.in">
              hod.adse@christuniversity.in
            </a>
          </p>
        </div>
      </div>

      {/* Department Activities & Events */}
      <ScrollReveal>
        <section id="department-activities" className="department-section">
          <div className="department-activities">
            <h2>
              <span>Department</span> Activities
            </h2>

            {visibleActivities.length > 0 ? (
              visibleActivities.map((activity, index) => {
                const hasRoute =
                  activity.link &&
                  activity.link !== "#" &&
                  activity.link !== "/about";

                if (hasRoute) {
                  return (
                    <Link
                      key={activity.id ?? index}
                      to={activity.link}
                      className="activity-card">
                      {activity.title}
                      <span>→</span>
                    </Link>
                  );
                }

                return (
                  <button
                    key={activity.id ?? index}
                    type="button"
                    className="activity-card"
                    onClick={() => openActivityModal(activity)}>
                    {activity.title}
                    <span>→</span>
                  </button>
                );
              })
            ) : (
              <p>No department activities have been announced.</p>
            )}
          </div>
          <div className="department-events">
            <h2>
              <span>Department</span> Events
            </h2>
            {departmentEvents.length > 0 ? (
              departmentEvents.map((event, index) => {
                const parsedDate = event.eventDate
                  ? new Date(event.eventDate)
                  : null;

                const validDate =
                  parsedDate && !Number.isNaN(parsedDate.getTime());

                const shortDate = validDate
                  ? parsedDate.toLocaleDateString("en-US", {
                      month: "short",
                      day: "2-digit",
                    })
                  : "TBA";

                const year = validDate ? parsedDate.getFullYear() : "";

                const fullDate = validDate
                  ? parsedDate.toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "To be announced";

                const timeRange =
                  event.startTime && event.endTime
                    ? `${event.startTime} – ${event.endTime}`
                    : event.startTime || null;

                return (
                  <div className="event" key={event.id ?? index}>
                    <div className="event-date">
                      {shortDate}
                      <br />
                      <span>{year}</span>
                    </div>

                    <div className="event-details">
                      <p>
                        <b>{event.title}</b>
                        <br />
                        {event.description}
                        <br />
                        Date: {fullDate}
                        {timeRange ? ` | Time: ${timeRange}` : ""}
                        {event.venue ? ` | Venue: ${event.venue}` : ""}
                      </p>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setSelectedEvent(event)}
                        style={{
                          marginTop: 8,
                          padding: "5px 12px",
                          fontSize: "0.8rem",
                        }}>
                        View Event Details
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="event">
                <div className="event-date">
                  Nov 30
                  <br />
                  <span>2026</span>
                </div>
                <div className="event-details">
                  <p>
                    <b>
                      Guest Talk on &apos;Student to Entrepreneur: Leadership
                      and Path to Building Startups&apos;
                    </b>
                    <br />
                    Department of AI and Data Science Engineering seminar on
                    entrepreneurship and startup leadership.
                    <br />
                    Date: 30 November 2026 | Venue: Bangalore Kengeri Campus
                  </p>
                </div>
              </div>
            )}

            <Link to="/department-events" className="view-all">
              View all events →
            </Link>
          </div>
        </section>
      </ScrollReveal>

      {/* Scholarly & Cultural Engagements (Cards redirecting to dedicated pages) */}
      <section
        id="scholarly-engagements"
        style={{
          background: "#f8f9fb",
          color: "#0f172a",
          padding: "76px 8%",
          borderTop: "1px solid rgba(15, 23, 42, 0.06)",
          borderBottom: "1px solid rgba(15, 23, 42, 0.06)",
        }}>
        <div style={{ maxWidth: "1240px", margin: "0 auto" }}>
          <ScrollReveal>
            <span
              style={{
                display: "block",
                textAlign: "center",
                fontSize: "0.82rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#0077cc",
                marginBottom: "8px",
              }}>
              Scholarly &amp; Cultural Engagements
            </span>
            <h2
              style={{
                fontSize: "2.25rem",
                textAlign: "center",
                marginBottom: "12px",
                color: "#0f172a",
              }}>
              Department Toppers, Research &amp; Outcomes
            </h2>
            <p
              style={{
                textAlign: "center",
                color: "#5a6577",
                maxWidth: "740px",
                margin: "0 auto 42px",
              }}>
              Explore academic toppers, GPU computing &amp; cloud research
              facilities, Scopus-indexed publications, patents, global industry
              collaborations, and teaching methodologies.
            </p>
          </ScrollReveal>

          <StaggerGrid className="scholarly-grid" stagger={0.06}>
            {DEFAULT_SCHOLARLY_SECTIONS.map((sec) => {
              const savedEntries =
                Array.isArray(siteContent?.[sec.contentKey]) &&
                siteContent[sec.contentKey].length > 0
                  ? siteContent[sec.contentKey]
                  : DEFAULT_SCHOLARLY_RECORDS[sec.contentKey] || [];

              return (
                <StaggerItem key={sec.id} className="scholarly-card">
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "12px",
                      }}>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          padding: "4px 12px",
                          borderRadius: "999px",
                          background: "#002147",
                          color: "#fff",
                        }}>
                        {sec.tag}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color:
                            savedEntries.length > 0 ? "#15803d" : "#64748b",
                          fontWeight: 600,
                        }}>
                        {savedEntries.length > 0
                          ? `${savedEntries.length} Records`
                          : "View Highlights"}
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.25rem", marginBottom: "8px" }}>
                      {sec.title}
                    </h3>
                    <p
                      style={{
                        color: "#475569",
                        fontSize: "0.94rem",
                        lineHeight: 1.6,
                      }}>
                      {sec.summary}
                    </p>
                  </div>

                  <div>
                    <Link
                      to={`/scholarly/${sec.slug}`}
                      className="btn btn-outline"
                      style={{
                        display: "inline-block",
                        padding: "8px 18px",
                        fontSize: "0.86rem",
                      }}>
                      View Details
                    </Link>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Faculty */}
      <section id="faculty">
        <ScrollReveal>
          <h1>Meet our Faculties</h1>
          <section className="faculty-search">
            <div className="search-container">
              <OptimizedImage
                src="https://cdn.builder.io/api/v1/image/assets/5e358c269d9140e1be810ef6482a3f72/2cef4ee11033eecb4a19ef2637573b4246bf4c9b?placeholderIfAbsent=true"
                alt="Search icon"
              />
              <input
                type="text"
                id="search-input"
                placeholder="Search faculty…"
                aria-label="Search faculty"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </section>
        </ScrollReveal>

        {pageItems.length === 0 ? (
          <div id="faculty-container" className="faculty-grid">
            <p>No faculty found.</p>
          </div>
        ) : (
          <StaggerGrid
            key={`${currentPage}-${searchQuery}`}
            id="faculty-container"
            className="faculty-grid"
            stagger={0.04}>
            {pageItems.map((f) => (
              <StaggerItem className="faculty-card" key={f.id}>
                <OptimizedImage src={`/${f.image}`} alt={f.name} />
                <h3>{f.name}</h3>
                <h4>{f.department}</h4>
                <p>Specialization: {f.specialization}</p>
                <Link to={`/faculty?id=${f.id}`}>
                  <button type="button">View</button>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        {totalPages > 1 && (
          <div id="pagination" className="pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                className={n === currentPage ? "active" : ""}
                onClick={() => setCurrentPage(n)}>
                {n}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Student & Alumni Testimonials */}
      <section id="testimonials">
        <div className="testimonials-container">
          <ScrollReveal>
            <span
              style={{
                display: "block",
                textAlign: "center",
                fontSize: "0.82rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#fbbf24",
                marginBottom: "8px",
              }}>
              Alumni Voices
            </span>
            <h2
              style={{
                fontSize: "2.25rem",
                color: "#ffffff",
                marginBottom: "10px",
                textAlign: "center",
              }}>
              Student &amp; Alumni Testimonials
            </h2>
            <p
              style={{
                textAlign: "center",
                color: "#cbd5e1",
                maxWidth: "700px",
                margin: "0 auto 40px",
              }}>
              Voices from our graduates leading innovation in global technology
              and healthcare organizations.
            </p>
          </ScrollReveal>

          <StaggerGrid className="testimonials-grid" stagger={0.08}>
            {testimonialsList.map((t, idx) => (
              <StaggerItem
                key={t.id ?? `${t.name}-${idx}`}
                className="testimonial-card">
                <p
                  style={{
                    color: "#334155",
                    fontSize: "0.95rem",
                    fontStyle: "italic",
                    lineHeight: 1.65,
                    marginBottom: "20px",
                  }}>
                  &ldquo;{t.quote || t.description}&rdquo;
                </p>
                <div
                  style={{
                    borderTop: "1px solid rgba(15, 23, 42, 0.08)",
                    paddingTop: "14px",
                  }}>
                  <strong style={{ display: "block", fontSize: "1.06rem" }}>
                    {t.name || t.title}
                  </strong>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.85rem",
                      color: "#0077cc",
                      fontWeight: 600,
                      marginTop: "3px",
                    }}>
                    {t.programme || t.subtitle}
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.82rem",
                      color: "#64748b",
                      marginTop: "2px",
                    }}>
                    {t.placement || t.year}
                  </span>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div
          className="modal open"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedEvent(null);
            }
          }}>
          <div className="modal-content">
            <button
              className="close-btn"
              onClick={() => setSelectedEvent(null)}>
              &times;
            </button>
            <h2>{selectedEvent.title}</h2>
            <p style={{ fontSize: "0.9rem", color: "#475569" }}>
              {selectedEvent.eventDate
                ? new Date(selectedEvent.eventDate).toLocaleDateString(
                    "en-US",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    },
                  )
                : "TBA"}
              {selectedEvent.startTime ? ` • ${selectedEvent.startTime}` : ""}
              {selectedEvent.endTime ? ` – ${selectedEvent.endTime}` : ""}
              {selectedEvent.venue ? ` • ${selectedEvent.venue}` : ""}
            </p>
            {selectedEvent.coordinator && (
              <p style={{ fontSize: "0.9rem", color: "#334155" }}>
                <strong>Coordinator / Speaker:</strong>{" "}
                {selectedEvent.coordinator}
              </p>
            )}
            <p>{selectedEvent.description}</p>
            {selectedEvent.details && (
              <p style={{ whiteSpace: "pre-line", marginTop: 10 }}>
                {selectedEvent.details}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Activity Detail Modal */}
      {activeInfoModal && (
        <div
          className="modal open"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveInfoModal(null);
            }
          }}>
          <div className="modal-content">
            <button
              className="close-btn"
              onClick={() => setActiveInfoModal(null)}>
              &times;
            </button>
            <h2>{activeInfoModal.title}</h2>
            <p>{activeInfoModal.body}</p>

            {activeInfoModal.note && (
              <p
                style={{
                  marginTop: "16px",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  background: "#f1f5f9",
                  color: "#475569",
                  fontSize: "0.9rem",
                }}>
                {activeInfoModal.note}
              </p>
            )}
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}
