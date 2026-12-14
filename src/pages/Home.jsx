import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OptimizedImage from "../components/OptimizedImage.jsx";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import { fetchWithTimeout, getApiUrl } from "../lib/api";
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
];

const EXCLUDED_ACTIVITY_PATTERN =
  /student technical clubs|technical clubs|faculty development|\bfdp\b|student development|\bsdp\b|memorandum of understanding|\bmou\b|extension.*service learning|service learning activity|student publications|patents|curriculum feedback|awards.*recognition|caads.*bootcamp/i;

const DEFAULT_DEPARTMENT_EVENTS = [
  {
    id: "ev-default-1",
    title: "IEEE DeepTech AI–2025 International Symposium",
    description:
      "Flagship departmental symposium featuring keynote talks, research demonstrations, and panel discussions on Generative AI and DeepTech systems.",
    eventDate: "2025-11-14",
    venue: "Bangalore Kengeri Campus",
  },
  {
    id: "ev-default-2",
    title:
      "First-Ever Sigma Xi Scientific Research Honor Society Chapter in India",
    description:
      "Inauguration of the prestigious Sigma Xi Chapter fostering interdisciplinary scientific and AI research at CHRIST (Deemed to be University).",
    eventDate: "2025-09-18",
    venue: "Bangalore Kengeri Campus",
  },
  {
    id: "ev-default-3",
    title: "IBM Design Thinking & Enterprise AI Workshop",
    description:
      "Hands-on industry workshop conducted with IBM experts introducing agile design thinking, human-centered AI prototyping, and cloud workflows.",
    eventDate: "2026-02-12",
    venue: "ADSE Seminar Hall, Kengeri Campus",
  },
  {
    id: "ev-default-4",
    title: "ATAL & National FDP on Generative AI and Healthcare Analytics",
    description:
      "5-day Faculty Development Programme exploring trustworthy Generative AI, clinical decision support, and adversarial defense in smart systems.",
    eventDate: "2026-03-20",
    venue: "School of Engineering and Technology",
  },
  {
    id: "ev-default-5",
    title: "Samsung Innovation Campus (SIC) AI & Coding Certification Drive",
    description:
      "Industry-certified training programme in Artificial Intelligence, IoT, and Coding & Programming hosted at the Samsung Innovation Campus Lab.",
    eventDate: "2026-04-10",
    venue: "Samsung Innovation Campus Lab, Kengeri",
  },
  {
    id: "ev-default-6",
    title:
      "Guest Talk on 'Student to Entrepreneur: Leadership and Path to Building Startups'",
    description:
      "Department of AI and Data Science Engineering seminar on entrepreneurship, product validation, and startup leadership.",
    eventDate: "2026-11-30",
    venue: "Bangalore Kengeri Campus",
  },
  {
    id: "ev-default-7",
    title: "Tech Utsav – Annual Departmental Technical Fest & Hackathon",
    description:
      "Annual flagship technical festival featuring a 24-hour AI hackathon, competitive coding battles, project expos, and expert industry talks.",
    eventDate: "2025-09-15",
    venue: "Bangalore Kengeri Campus",
  },
  {
    id: "ev-default-8",
    title: "Industry Expert Talk: Quantum-Safe Security & Enterprise Cloud",
    description:
      "Technical guest lecture in collaboration with QNu Labs and industry partners examining post-quantum cryptography, cloud security, and AI-driven threat detection.",
    eventDate: "2025-08-22",
    venue: "ADSE Seminar Hall, Kengeri Campus",
  },
];

function getEventSortTimestamp(ev) {
  const rawDate = ev?.eventDate || ev?.date || ev?.createdAt;
  if (rawDate) {
    const parsed = Date.parse(rawDate);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Number(ev?.id) || 0;
}

export const DEFAULT_SCHOLARLY_RECORDS = {
  "department.toppers": [
    {
      id: "top-1",
      title: "Gudisa Vathsalya Reddy (Reg. No: 2262219)",
      subtitle: "8BTCSDS · 90.71% · CGPA 9.01",
      classGroup: "BTech CSE (Data Science)",
      year: "AY 2025–2026",
      description: "Rank 1 — B.Tech CSE (Data Science).",
      image: "",
    },
    {
      id: "top-2",
      title: "Meghna P (Reg. No: 2262236)",
      subtitle: "8BTCSDS · 88.30% · CGPA 8.84",
      classGroup: "BTech CSE (Data Science)",
      year: "AY 2025–2026",
      description: "Rank 2 — B.Tech CSE (Data Science).",
      image: "",
    },
    {
      id: "top-3",
      title: "Vineeth Simhadri (Reg. No: 2262264)",
      subtitle: "8BTCSDS · 87.78% · CGPA 8.78",
      classGroup: "BTech CSE (Data Science)",
      year: "AY 2025–2026",
      description: "Rank 3 — B.Tech CSE (Data Science).",
      image: "",
    },
    {
      id: "top-4",
      title: "Dhanushree D (Reg. No: 2263012)",
      subtitle: "8BTAIML · 87.75% · CGPA 8.78",
      classGroup: "BTech AI & Machine Learning",
      year: "AY 2025–2026",
      description: "Rank 1 — B.Tech AI & Machine Learning.",
      image: "",
    },
    {
      id: "top-5",
      title: "Joel Alex John (Reg. No: 2263040)",
      subtitle: "8BTAIML · 85.51% · CGPA 8.56",
      classGroup: "BTech AI & Machine Learning",
      year: "AY 2025–2026",
      description: "Rank 2 — B.Tech AI & Machine Learning.",
      image: "",
    },
    {
      id: "top-6",
      title: "Megha Rajesh Kandangath (Reg. No: 2263059)",
      subtitle: "8BTAIML · 83.38% · CGPA 8.34",
      classGroup: "BTech AI & Machine Learning",
      year: "AY 2025–2026",
      description: "Rank 3 — B.Tech AI & Machine Learning.",
      image: "",
    },
    {
      id: "top-7",
      title: "Suchak Pratik Bharat (Reg. No: 2262162)",
      subtitle: "8BTCSAIML C · 86.27% · CGPA 8.63",
      classGroup: "BTech CSE (AI & Machine Learning)",
      year: "AY 2025–2026",
      description: "Rank 1 — B.Tech CSE (AI & Machine Learning).",
      image: "",
    },
    {
      id: "top-8",
      title: "Ann Marry (Reg. No: 2262031)",
      subtitle: "8BTCSAIML A · 84.87% · CGPA 8.49",
      classGroup: "BTech CSE (AI & Machine Learning)",
      year: "AY 2025–2026",
      description: "Rank 2 — B.Tech CSE (AI & Machine Learning).",
      image: "",
    },
    {
      id: "top-9",
      title: "Rini Thomas (Reg. No: 2262137)",
      subtitle: "8BTCSAIML C · 83.11% · CGPA 8.32",
      classGroup: "BTech CSE (AI & Machine Learning)",
      year: "AY 2025–2026",
      description: "Rank 3 — B.Tech CSE (AI & Machine Learning).",
      image: "",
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
};

const TOPPERS_CARD_META = {
  id: "sch-toppers",
  slug: "toppers",
  title: "Department Toppers",
  tag: "Academic Excellence · AY 2025–26",
  summary:
    "Led by Gudisa Vathsalya Reddy (90.71%, CGPA 9.01), Dhanushree D (87.75%, CGPA 8.78), and Suchak Pratik Bharat (86.27%, CGPA 8.63) across BTech CSE (DS), BTech AIML, and BTech CSE (AIML).",
  contentKey: "department.toppers",
};

const RESEARCH_OUTCOMES_SECTIONS = [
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
    id: "sch-patents",
    slug: "patents",
    title: "Publications & Funded Research",
    tag: "Scopus & KSCST",
    summary:
      "Top Scopus publishers led by Dr. Sandeep Kumar (19), Dr. Vinodha D (14), and Dr. Mary Anita E A (100+ milestone), ₹53,500 IIT Guwahati FDP grant, and KSCST 49th Series State Selection.",
    contentKey: "department.patents",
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

export default function Home() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [hodOpen, setHodOpen] = useState(false);
  const [activeInfoModal, setActiveInfoModal] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [facultyData, setFacultyData] = useState([]);
  const [departmentEvents, setDepartmentEvents] = useState(() =>
    [...DEFAULT_DEPARTMENT_EVENTS]
      .sort((a, b) => getEventSortTimestamp(b) - getEventSortTimestamp(a))
      .slice(0, 5),
  );
  const [departmentActivities, setDepartmentActivities] = useState(
    DEFAULT_DEPARTMENT_ACTIVITIES,
  );
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [siteContent, setSiteContent] = useState({});
  const [filteredData, setFilteredData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 12;
  const searchTimer = useRef(null);

  const [heroBgIndex, setHeroBgIndex] = useState(0);
  const [heroBadgesVisible, setHeroBadgesVisible] = useState(true);
  const [topperGroupIndex, setTopperGroupIndex] = useState(0);
  const [toppersFading, setToppersFading] = useState(false);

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

  const toppersRecords =
    Array.isArray(siteContent?.["department.toppers"]) &&
    siteContent["department.toppers"].length > 0
      ? siteContent["department.toppers"]
      : DEFAULT_SCHOLARLY_RECORDS["department.toppers"];

  const topperSlides = [];
  for (let i = 0; i < toppersRecords.length; i += 3) {
    topperSlides.push(toppersRecords.slice(i, i + 3));
  }

  useEffect(() => {
    const pulseTimer = setInterval(() => {
      setHeroBadgesVisible((prev) => !prev);
    }, 2000);
    return () => clearInterval(pulseTimer);
  }, []);

  useEffect(() => {
    if (topperSlides.length <= 1) return;
    let fadeTimeout;
    const cycleTimer = setInterval(() => {
      setToppersFading(true);
      fadeTimeout = setTimeout(() => {
        setTopperGroupIndex((prev) => (prev + 1) % topperSlides.length);
        setToppersFading(false);
      }, 450);
    }, 4000);
    return () => {
      clearInterval(cycleTimer);
      clearTimeout(fadeTimeout);
    };
  }, [topperSlides.length]);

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
        const res = await fetchWithTimeout(getApiUrl("/api/faculties"), {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Faculty API failed: HTTP ${res.status}`);
        const payload = await res.json();
        if (!Array.isArray(payload?.faculties)) return;
        if (cancelled) return;
        setFacultyData(payload.faculties);
        setFilteredData(payload.faculties);
      } catch (err) {
        console.error("Failed to load faculty data:", err);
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
        const res = await fetchWithTimeout(getApiUrl("/api/content"), {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Content API failed: HTTP ${res.status}`);
        const payload = await res.json();
        const contentMap = payload?.content || {};
        if (!cancelled) {
          setSiteContent(contentMap);
          const activities = contentMap["department.activities"];
          if (Array.isArray(activities) && activities.length > 0) {
            const filtered = activities.filter(
              (a) => !EXCLUDED_ACTIVITY_PATTERN.test(a?.title || ""),
            );
            setDepartmentActivities(
              filtered.length > 0 ? filtered : DEFAULT_DEPARTMENT_ACTIVITIES,
            );
          } else {
            setDepartmentActivities(DEFAULT_DEPARTMENT_ACTIVITIES);
          }
        }
      } catch (err) {
        console.error("Failed to load Department Content:", err);
        if (!cancelled) {
          setDepartmentActivities(DEFAULT_DEPARTMENT_ACTIVITIES);
        }
      } finally {
        if (!cancelled) {
          setActivitiesLoading(false);
        }
      }
    }

    loadDepartmentContent();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadDepartmentEvents() {
      try {
        const res = await fetchWithTimeout(getApiUrl("/api/events"), {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Events API failed: HTTP ${res.status}`);
        const payload = await res.json();
        const allEvents = Array.isArray(payload?.events) ? payload.events : [];

        const combined = [];
        const seenTitles = new Set();

        for (const ev of [...allEvents, ...DEFAULT_DEPARTMENT_EVENTS]) {
          const key = (ev.title || "").trim().toLowerCase();
          if (key && !seenTitles.has(key)) {
            seenTitles.add(key);
            combined.push(ev);
          }
        }

        const topFiveLatest = combined
          .sort((a, b) => getEventSortTimestamp(b) - getEventSortTimestamp(a))
          .slice(0, 5);

        if (!cancelled && topFiveLatest.length > 0) {
          setDepartmentEvents(topFiveLatest);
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
    setActiveInfoModal({
      title: activity.title,
      body:
        activity.description ||
        "Departmental activity details will be updated soon.",
      note: "Records and updates for this section can be added via the Admin Dashboard.",
    });
  }

  const visibleActivities = departmentActivities
    .filter((a) => !EXCLUDED_ACTIVITY_PATTERN.test(a?.title || ""))
    .slice(0, 5);

  const testimonialsList =
    Array.isArray(siteContent?.["department.testimonials"]) &&
    siteContent["department.testimonials"].length > 0
      ? siteContent["department.testimonials"]
      : DEFAULT_ALUMNI_TESTIMONIALS;

  const activeTopperBatch =
    topperSlides[topperGroupIndex % Math.max(topperSlides.length, 1)] || [];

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
              <div
                className={`hero-pulse-buttons${heroBadgesVisible ? " is-visible" : " is-hidden"}`}>
                <Link
                  to="/best-practices"
                  className="hero-pulse-btn hero-pulse-btn--primary">
                  Best Practices
                </Link>
                <button
                  type="button"
                  className="hero-pulse-btn hero-pulse-btn--accent"
                  onClick={() => scrollToSection("scholarly-engagements")}>
                  Department Toppers
                </button>
              </div>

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
            development.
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
            advancements.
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

      {/* Department Activities & Latest 5 Events */}
      <ScrollReveal>
        <section id="department-activities" className="department-section">
          <div className="department-activities">
            <h2>
              <span>Department</span> Activities
            </h2>

            {activitiesLoading ? (
              <div
                aria-busy="true"
                aria-label="Loading department activities"
                style={{ display: "grid", gap: "12px" }}>
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    style={{
                      height: "48px",
                      borderRadius: "10px",
                      background: "#f1f5f9",
                      border: "1px solid #e2e8f0",
                    }}
                  />
                ))}
              </div>
            ) : visibleActivities.length > 0 ? (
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
            {departmentEvents.map((event, index) => {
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
            })}

            <Link to="/department-events" className="view-all">
              View all events →
            </Link>
          </div>
        </section>
      </ScrollReveal>

      {/* Scholarly & Cultural Engagements: 2 Sections (Department Toppers + Research & Outcomes) */}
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
                color: "#071936",
              }}>
              Department Toppers, Research &amp; Outcomes
            </h2>
            <p
              style={{
                textAlign: "center",
                color: "#5a6577",
                maxWidth: "740px",
                margin: "0 auto 44px",
              }}>
              Explore academic toppers across classes alongside GPU computing
              &amp; cloud research facilities, Scopus-indexed publications,
              patents, and global industry collaborations.
            </p>
          </ScrollReveal>

          {/* Subsection 1: Department Toppers */}
          <div style={{ marginBottom: "52px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "20px",
              }}>
              <h3
                style={{
                  fontSize: "1.45rem",
                  color: "#071936",
                  margin: 0,
                  fontWeight: 700,
                }}>
                1. Department Toppers
              </h3>
              {activeTopperBatch[0]?.classGroup && (
                <span
                  style={{
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    padding: "5px 14px",
                    borderRadius: "999px",
                    background: "#e0f2fe",
                    color: "#0369a1",
                  }}>
                  Showing: {activeTopperBatch[0].classGroup} (
                  {(topperGroupIndex % Math.max(topperSlides.length, 1)) + 1}/
                  {topperSlides.length})
                </span>
              )}
            </div>

            <div className="toppers-showcase-grid">
              <article className="scholarly-card">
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
                        background: "#071936",
                        color: "#fff",
                      }}>
                      {TOPPERS_CARD_META.tag}
                    </span>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "#15803d",
                        fontWeight: 600,
                      }}>
                      {toppersRecords.length} Toppers
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: "1.25rem",
                      marginBottom: "8px",
                      color: "#071936",
                    }}>
                    {TOPPERS_CARD_META.title}
                  </h3>
                  <p
                    style={{
                      color: "#475569",
                      fontSize: "0.94rem",
                      lineHeight: 1.6,
                    }}>
                    {TOPPERS_CARD_META.summary}
                  </p>
                </div>

                <div>
                  <Link
                    to="/scholarly/toppers"
                    className="btn btn-outline"
                    style={{
                      display: "inline-block",
                      padding: "8px 18px",
                      fontSize: "0.86rem",
                    }}>
                    View All Toppers
                  </Link>
                </div>
              </article>

              <div
                className={`toppers-photos-strip${toppersFading ? " is-fading" : ""}`}>
                {activeTopperBatch.map((student, sIdx) => {
                  const photoSrc = student.image || student.img || "";
                  return (
                    <div key={student.id ?? sIdx} className="topper-photo-slot">
                      <div className="topper-photo-frame">
                        {photoSrc ? (
                          <OptimizedImage
                            src={photoSrc}
                            alt={student.title || student.name}
                          />
                        ) : (
                          <div className="topper-photo-placeholder">
                            <svg
                              width="44"
                              height="44"
                              viewBox="0 0 64 64"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg">
                              <circle
                                cx="32"
                                cy="24"
                                r="12"
                                fill="rgba(255,255,255,0.35)"
                              />
                              <path
                                d="M12 56C12 45.5 20.9 38 32 38C43.1 38 52 45.5 52 56"
                                fill="rgba(255,255,255,0.35)"
                              />
                            </svg>
                            <span>Topper Photo</span>
                          </div>
                        )}
                        <span className="topper-rank-pill">
                          Rank #{sIdx + 1}
                        </span>
                      </div>
                      <div className="topper-photo-meta">
                        <strong>
                          {(student.title || student.name || "").split(" (")[0]}
                        </strong>
                        <span>{student.subtitle}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subsection 2: Research and Outcomes */}
          <div>
            <h3
              style={{
                fontSize: "1.45rem",
                color: "#071936",
                margin: "0 0 20px",
                fontWeight: 700,
              }}>
              2. Research and Outcomes
            </h3>

            <StaggerGrid className="scholarly-grid" stagger={0.06}>
              {RESEARCH_OUTCOMES_SECTIONS.map((sec) => {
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
                            background: "#071936",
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

                      <h3
                        style={{
                          fontSize: "1.25rem",
                          marginBottom: "8px",
                          color: "#071936",
                        }}>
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