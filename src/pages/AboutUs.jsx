import OptimizedImage from "../components/OptimizedImage.jsx";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "../components/MotionPrimitives";
import "./AboutUs.css";

import kuriakoseImg from "../assets/kuriakose_chavara.png";
import cmiImg from "../assets/cmi.jpg";
import chclgImg from "../assets/chclg.png";
import studentsStudyingImg from "../assets/students_studying.png";
import deanSpeakingImg from "../assets/dean_speaking.png";
import studentsGroupImg from "../assets/students_group.png";
import departmentImg from "../assets/department.png";
import treeImgAsset from "../assets/tree.png";
import deerImgAsset from "../assets/deer.png";

const HERO_EASE = [0.22, 1, 0.36, 1];

const HISTORY_ITEMS = [
  {
    year: "1831",
    highlight: true,
    dataImg: kuriakoseImg,
    description: (
      <>
        St Kuriakose Elias Chavara founded the
        <strong> Carmelites of Mary Immaculate (CMI)</strong>, laying the
        foundation for the educational vision that inspired CHRIST.
      </>
    ),
  },
  {
    year: "1969",
    special: "1969",
    description: (
      <>
        Christ College was established on 15 July 1969, beginning its journey
        with the vision of
        <strong> Excellence and Service.</strong>
      </>
    ),
  },
  {
    year: "1998",
    dataImg: cmiImg,
    isCmi: true,
    description: (
      <>
        Christ College became the first educational institution in Karnataka to
        receive accreditation from the National Assessment and Accreditation
        Council (NAAC).
      </>
    ),
  },
  {
    year: "2004",
    dataImg: chclgImg,
    isChclg: true,
    description: (
      <>
        The University Grants Commission (UGC) granted autonomous status to
        Christ College.
      </>
    ),
  },
  {
    year: "2006",
    description: (
      <>
        Christ College was recognised by the UGC as an
        <strong> Institution with Potential for Excellence.</strong>
      </>
    ),
  },
  {
    year: "2008",
    description: (
      <>
        Christ College was declared a<strong> Deemed to be University</strong>{" "}
        under Section 3 of the UGC Act, 1956.
      </>
    ),
  },
];

const ADMISSION_STEPS = [
  "1. Register: Register with your Email ID and login to the Admission Portal.",
  "2. Apply Online: Fill the Application Form and pay the Application Fee.",
  "3. Entrance Test & Selection: Entrance Test (90 mins, if applicable), Skill Assessment (SA), Micro Presentation (MP), and Personal Interview (PI).",
  "4. Result: Check login page for result; if selected, Offer Letter is attached.",
  "5. Fee Payment: Pay Course Fee Online and complete the Admission Process.",
];

const PROGRAMMES_CATALOG = [
  {
    id: "btech-aiml",
    level: "Undergraduate · 4 Years (8 Semesters)",
    title: "B.Tech in Artificial Intelligence and Machine Learning",
    shortDesc:
      "Problem-based and project-based 4-year programme developing professional engineers across AI, Deep Learning, Robotics, Computer Vision, NLP, and Intelligent Automation.",
    overview:
      "B.Tech. in Artificial Intelligence and Machine Learning encompasses domains ranging from Agriculture, healthcare, consumer electronics, transportation, construction, and e-commerce. Delivered through a problem-based and project-based approach with 360-degree holistic education, mandatory industry internships, open/global electives (NEP 2020), case studies, frequent field visits, and Honours/Minor programmes.",
    specialisations: [
      "Artificial Intelligence & Deep Learning: Intelligent systems, neural networks, computer vision, and natural language processing technologies.",
      "Data Science & Analytics: Data visualization, big data analytics, statistical modeling, and business intelligence techniques.",
      "Machine Intelligent Automation: Robotics, IoT integration, automation systems, and AI-powered smart devices.",
    ],
    learningOutcomes: [
      "Domain-specific and elective courses covering Optimization Techniques, VLSI, Embedded Systems, Signal Processing, Cyber & Network Security, IoT, AI and Machine Learning.",
      "Open and Global elective courses introducing interdisciplinary engineering specializations and Liberal Arts.",
      "Real-world capstone projects and mandatory internships (Internship I & II) understanding industry operations.",
      "Ability enhancement courses and Holistic Education for comprehensive ethical and leadership development.",
    ],
    curriculum: [
      "Sem 1 (Computer Programming): Mathematics I (3), Chemistry (4), Computer Programming (4), Basic Electronics (4), Basic Mechanical Engineering (3), Workshop Practice (1), English & Communication Skills (2), Holistic Education I (1), NCC/AEC1 (1).",
      "Sem 2 (Basics Electrical Engineering): Mathematics II (3), Physics for Engineers (4), Biology for Engineers (2), Basics Electrical Engineering (4), Basics of Civil Engineering & Mechanics (4), Engineering Graphics (3), Holistic Education II (1), NCC/AEC2 (1).",
      "Sem 3 (Python Programming): Digital Systems & Computer Architecture (3), Python Programming (2), Data Structures (4), Discrete Mathematics (3), Object Oriented Programming (4), Entrepreneurship & IPR (2), Front End UI/UX Development (3), Holistic Education III (1), NCC/AEC3 (1).",
      "Sem 4 (Computer Networks): Probability & Statistics (3), Operating Systems (4), DBMS (4), Computer Networks (4), Introduction to AI (3), Advanced JS Frontend Frameworks - Angular (3), Holistic Education IV (1), NCC/AEC4 (1), Cyber Security (0).",
      "Sem 5 (Cloud Computing): Machine Learning (4), Cloud Computing (4), Design & Analysis of Algorithms (3), Cryptography & Network Security (3), Advanced JS Backend Frameworks (3), Software Engineering & Project Management (2), Program Elective I (3), Internship I (1), NCC/AEC5 (1), Constitution of India (0).",
      "Sem 6 (Digital Image Processing): Natural Language Processing (4), Deep Learning (4), Digital Image Processing (3), Program Elective II (3), Professional Ethics (2), Server Integration using JSON & DB Connectivity (3), Service-Learning Project (4), Global Elective (2), NCC/AEC6 (1).",
      "Sem 7 (Internship): Reinforcement Learning (3), Internet & Web Programming / IoT with Analytics (3), Program Elective III (3), Program Elective IV (3), Internship II (1), Project Work I (4), Indian Knowledge System (1).",
      "Sem 8 (Project Work): Program Elective V (3), Project Work II (8).",
    ],
    eligibility:
      "Pass at +2 level (Karnataka PUC / ISC / CBSE / NIOS / State Boards) with Physics, Mathematics and any one of 14 approved subjects (Chemistry / CS / Electronics / IT / Biology / IP / Biotechnology / Technical Vocational / Agriculture / Engineering Graphics / Business Studies / Entrepreneurship) with minimum 50% aggregate and 50% in Mathematics. International: IB (3 HL & 3 SL with 24 credits) or GCE/Edexcel (minimum 3 A levels with grade not less than C).",
    careerPaths: [
      "AI Engineer",
      "Machine Learning Engineer",
      "Data Scientist",
      "Business Intelligence Analyst",
      "Deep Learning Engineer",
      "Robotics Engineer",
      "Computer Vision Engineer",
      "NLP Engineer",
      "Cloud AI Engineer",
      "Cybersecurity Analyst with AI Specialization",
      "Research Scientist in AI & ML",
      "AI Product Manager",
    ],
  },
  {
    id: "btech-cse-aiml",
    level: "Undergraduate · 4 Years (8 Semesters)",
    title:
      "B.Tech in Computer Science and Engineering (Artificial Intelligence and Machine Learning)",
    shortDesc:
      "4-year, 8-semester CSE specialisation uniting core computer science engineering with Neural Networks, Computer Vision, NLP, MLOps, and Intelligent Systems.",
    overview:
      "Computer Science and Engineering (AIML) is a 4-year, 8-semester undergraduate programme aimed at studying, designing, developing, implementing, supporting, and managing computer-based intelligent systems. Covers machine learning, deep learning, digital image and natural language processing, neural networks, signal processing, control, and data mining alongside strong CSE foundations.",
    specialisations: [
      "Data Science: Predictive modeling, visualization, analytics, statistics, and intelligent decision-making systems.",
      "Machine Learning: Predictive algorithms and intelligent learning models for real-world automation.",
      "Natural Language Processing: Chatbots, machine translation systems, and virtual assistants.",
    ],
    learningOutcomes: [
      "Statistical knowledge and applied mathematics in Machine Learning.",
      "Task automation, data analysis for informed decisions, medical diagnosis assistance, and autonomous vehicle systems.",
      "In-demand skills: Machine Learning, ChatGPT/LLMs, MLOps, Big Data Technologies, NLP, Deep Learning, and Neural Networks.",
      "Life skills, communication, leadership, teamwork, technical writing, and service learning.",
    ],
    curriculum: [
      "Sem 1: Mathematics I (3), Chemistry (4), Computer Programming (4), Basic Electronics (4), Basic Mechanical Engineering (3), Workshop Practice (1), English & Communication Skills (2), Holistic Education I (1), NCC/AEC1 (1).",
      "Sem 2: Mathematics II (3), Physics (4), Biology for Engineers (2), Basics Electrical Engineering (4), Basics of Civil Engineering & Mechanics (4), Engineering Graphics (3), Holistic Education II (1), NCC/AEC2 (1).",
      "Sem 3: Digital Systems & Computer Architecture (3), Introduction to AI (3), Data Structures (4), Discrete Mathematics (3), Object Oriented Programming (4), Entrepreneurship & IPR (2), Extended Realities (2), Holistic Education III (1), NCC/AEC3 (1).",
      "Sem 4: Probability & Statistics (3), Operating Systems (4), DBMS (4), Computer Networks (4), Python Programming (2), Sustainable Green Technology (2), Holistic Education IV (1), NCC/AEC4 (1), Cyber Security (0).",
      "Sem 5: Machine Learning & Deep Learning (4), Cloud Computing (4), Design & Analysis of Algorithms (3), Internet & Web Programming (3), Data Engineering & Visualization (3), Drone Technologies (2), Software Engineering & Project Management (2), Internship I (1), NCC/AEC5 (1), Constitution of India (0).",
      "Sem 6: Natural Language Processing (4), Deep Learning (4), Digital Image Processing (3), Program Elective I (3), Professional Ethics (2), Applied Industrial IoT (2), Service-Learning Project (2), Global Elective (0), NCC/AEC6 (1).",
      "Sem 7: Reinforcement Learning (3), Program Elective II (3), Program Elective III (3), Internship II (1), Project Work I (4).",
      "Sem 8: Program Elective IV (3), Program Elective V (3), Project Work II (8).",
    ],
    eligibility:
      "Pass at +2 level with Physics, Mathematics and any one of 14 approved subjects with minimum 50% aggregate and 50% in Mathematics. International: IB (3 HL & 3 SL, 24 credits) or GCE/Edexcel (3 A levels, min grade C).",
    careerPaths: [
      "AI Engineer",
      "Machine Learning Engineer",
      "Data Scientist",
      "Business Intelligence Analyst",
      "Computer Vision Engineer",
      "Natural Language Processing Engineer",
      "Database Administrator",
      "Cybersecurity Analyst",
      "Cloud AI Engineer",
      "Software Developer – AI Applications",
      "Research Scientist in AI & ML",
      "Entrepreneur / AI Startup Founder",
    ],
  },
  {
    id: "btech-cse-aiml-lateral",
    level: "Undergraduate · 3 Years (6 Semesters · Lateral Entry)",
    title: "B.Tech in Computer Science and Engineering (AIML) – Lateral Entry",
    shortDesc:
      "Direct 2nd-year (Semester 3) entry for 3-year Engineering Diploma holders to specialize in Computer Science, Artificial Intelligence, and Machine Learning.",
    overview:
      "Designed for diploma graduates entering directly into the second year (Semester 3) of the B.Tech Computer Science and Engineering (Artificial Intelligence and Machine Learning) programme. Bridges diploma foundations with advanced algorithms, AI, deep learning, NLP, cloud computing, MLOps, and capstone engineering projects.",
    specialisations: [
      "Machine Learning & Deep Neural Networks: Predictive modeling, representation learning, and scalable AI pipelines.",
      "Computer Vision & Natural Language Processing: Digital image processing, transformers, and conversational AI.",
      "Cloud & Intelligent Automation: MLOps, industrial IoT, and enterprise AI deployment.",
    ],
    learningOutcomes: [
      "Smooth transition from diploma engineering to university-level algorithms, discrete mathematics, and statistical ML.",
      "Hands-on mastery of Python, TensorFlow, PyTorch, Cloud Computing, NLP, and Reinforcement Learning.",
      "Industry readiness through mandatory Internship I & II, Service-Learning Project, and final-year Project Work I & II.",
    ],
    curriculum: [
      "Direct Entry at Sem 3: Digital Systems & Computer Architecture (3), Introduction to AI (3), Data Structures (4), Discrete Mathematics (3), Object Oriented Programming (4), Entrepreneurship & IPR (2), Extended Realities (2), Holistic Education III (1), NCC/AEC3 (1).",
      "Sem 4: Probability & Statistics (3), Operating Systems (4), DBMS (4), Computer Networks (4), Python Programming (2), Sustainable Green Technology (2), Holistic Education IV (1), NCC/AEC4 (1), Cyber Security (0).",
      "Sem 5: Machine Learning & Deep Learning (4), Cloud Computing (4), Design & Analysis of Algorithms (3), Internet & Web Programming (3), Data Engineering & Visualization (3), Drone Technologies (2), Software Engineering & Project Management (2), Internship I (1), NCC/AEC5 (1), Constitution of India (0).",
      "Sem 6: Natural Language Processing (4), Deep Learning (4), Digital Image Processing (3), Program Elective I (3), Professional Ethics (2), Applied Industrial IoT (2), Service-Learning Project (2), Global Elective (0), NCC/AEC6 (1).",
      "Sem 7: Reinforcement Learning (3), Program Elective II (3), Program Elective III (3), Internship II (1), Project Work I (4).",
      "Sem 8: Program Elective IV (3), Program Elective V (3), Project Work II (8).",
    ],
    eligibility:
      "Candidates who have passed a 3-year Diploma in Computer Science and Engineering, Information Technology, or an equivalent approved engineering branch with a minimum aggregate of 50% (or equivalent grade) from a recognized Board of Technical Education.",
    careerPaths: [
      "AI Engineer",
      "Machine Learning Engineer",
      "Software Developer – AI Applications",
      "Computer Vision Engineer",
      "NLP Engineer",
      "Cloud AI & MLOps Engineer",
    ],
  },
  {
    id: "btech-cse-ds",
    level: "Undergraduate · 4 Years (8 Semesters)",
    title: "B.Tech in Computer Science and Engineering (Data Science)",
    shortDesc:
      "4-year, 8-semester interdisciplinary programme blending mathematical expertise, data inference, Hadoop/Spark big data platforms, and business strategy.",
    overview:
      "Computer Science and Engineering (Data Science) is a 4-year, 8-semester undergraduate programme combining data inference, algorithm development, statistical analysis, and distributed computing to extract actionable insights from structured and unstructured datasets.",
    specialisations: [
      "Data Analytics: Understanding data, identifying patterns, and generating insights for business and research decisions.",
      "Machine Learning: Intelligent systems that learn from data and make predictions without explicit programming.",
      "Big Data Engineering: Managing and processing large-scale datasets using distributed systems and cloud technologies.",
    ],
    learningOutcomes: [
      "Programming in Python and R, data structures, and algorithm design for data science.",
      "SQL, NoSQL, and enterprise database management.",
      "Distributed computing ecosystems including Hadoop and Apache Spark.",
      "Statistical analysis and data visualization using IBM SPSS and Tableau, plus full-stack web technologies (HTML, CSS, JavaScript, server-side scripting).",
    ],
    curriculum: [
      "Sem 1 (Computer Programming): Mathematics I (3), Physics (4), Basic Electrical Engineering (4), Computer Programming (3), Engineering Graphics (3), Basics of Civil Engineering & Mechanics (4), Holistic Education I (1), AEC I (1).",
      "Sem 2 (Python Programming): Mathematics II (3), Chemistry (4), Basic Electronics (4), Python Programming (3), Basic Mechanical Engineering (3), English & Communication Skills (2), Workshop Practice Lab (1), Holistic Education II (1), AEC II (1).",
      "Sem 3 (Data Structures): Digital Systems & Computer Architecture (3), Introduction to Data Science (4), Data Structures (3), Discrete Mathematics (3), DBMS (3), Design Thinking (2), Extended Reality (1), Data Structures Lab (1), DBMS Lab (1), Holistic Education III (1), AEC III (1), Environmental Science/NCC (2).",
      "Sem 4 (Computer Networks): Statistical Data Engineering & Visualization (4), Operating Systems (3), OOP (4), Computer Networks (3), Entrepreneurship (2), Software Engineering & Project Management (2), OS/OOP/Networks Labs (3), Capstone Project I (1), Holistic Education IV (1), AEC IV (1), NCC (2).",
      "Sem 5 (Cloud Computing): Machine Learning (3), Cloud Computing (3), Design & Analysis of Algorithms (4), Internet & Web Programming (3), Research Ethics & IPR (2), Cloud & Web Labs (2), Internship I (1), Program Elective I (3), Open Elective I (3), AEC V (1), NCC (2).",
      "Sem 6 (Deep Learning): Natural Language Processing & Generative AI (3), Deep Learning (3), Big Data Analytics (3), Program Elective II (3), Open Elective II (3), NLP & Big Data Labs (2), Service-Learning Project (2), Capstone Project II (1), AEC VI (1), Global Elective II (2).",
      "Sem 7 (Internship): Business Intelligence (3), Program Elective III (3), Program Elective IV (3), Internship II (1), Project Work I (3), Indian Knowledge System (1).",
      "Sem 8 (Project): Program Elective V (3), Project Work II (6).",
    ],
    eligibility:
      "Pass at +2 level with Physics, Mathematics and any one of 14 approved subjects with minimum 50% aggregate and 50% in Mathematics. International: IB (3 HL & 3 SL, 24 credits) or GCE/Edexcel (3 A levels, min grade C).",
    careerPaths: [
      "Data Scientist",
      "Data Analyst",
      "Machine Learning Engineer",
      "Business Intelligence (BI) Analyst",
      "Data Engineer",
      "Big Data Engineer",
      "AI Engineer",
      "Statistician",
      "Cloud Data Engineer",
      "Data Architect",
      "Research Scientist (Data Science & AI)",
      "Data Specialist",
    ],
  },
  {
    id: "btech-cse-ds-lateral",
    level: "Undergraduate · 3 Years (6 Semesters · Lateral Entry)",
    title:
      "B.Tech in Computer Science and Engineering (Data Science) – Lateral Entry",
    shortDesc:
      "Direct 2nd-year (Semester 3) entry for 3-year Engineering Diploma holders to pursue CSE with specialisation in Data Science, Big Data, and Business Intelligence.",
    overview:
      "Provides 3-year engineering diploma holders direct admission into Semester 3 of the B.Tech Computer Science and Engineering (Data Science) programme. Integrates core computer science engineering with statistical data modeling, Hadoop/Spark big data processing, generative AI, and business intelligence.",
    specialisations: [
      "Big Data & Distributed Systems: High-volume data pipelines with Apache Hadoop, Spark, and Cloud platforms.",
      "Statistical Data Engineering & Visualization: Predictive analytics, IBM SPSS, and Tableau storytelling.",
      "Applied Machine Learning & Generative AI: End-to-end ML, NLP, and enterprise decision support.",
    ],
    learningOutcomes: [
      "Mastery of Python, R, SQL/NoSQL, Data Structures, Algorithms, and Statistical Data Engineering.",
      "Hands-on experience building big data analytics pipelines, full-stack web data apps, and capstone projects.",
      "Industry exposure through two mandatory internships, service learning, and final-year research/project work.",
    ],
    curriculum: [
      "Direct Entry at Sem 3: Digital Systems & Computer Architecture (3), Introduction to Data Science (4), Data Structures (3), Discrete Mathematics (3), DBMS (3), Design Thinking (2), Extended Reality (1), Data Structures Lab (1), DBMS Lab (1), Holistic Education III (1), AEC III (1), Environmental Science/NCC (2).",
      "Sem 4: Statistical Data Engineering & Visualization (4), Operating Systems (3), OOP (4), Computer Networks (3), Entrepreneurship (2), Software Engineering & Project Management (2), OS/OOP/Networks Labs (3), Capstone Project I (1), Holistic Education IV (1), AEC IV (1), NCC (2).",
      "Sem 5: Machine Learning (3), Cloud Computing (3), Design & Analysis of Algorithms (4), Internet & Web Programming (3), Research Ethics & IPR (2), Cloud & Web Labs (2), Internship I (1), Program Elective I (3), Open Elective I (3), AEC V (1), NCC (2).",
      "Sem 6: Natural Language Processing & Generative AI (3), Deep Learning (3), Big Data Analytics (3), Program Elective II (3), Open Elective II (3), NLP & Big Data Labs (2), Service-Learning Project (2), Capstone Project II (1), AEC VI (1), Global Elective II (2).",
      "Sem 7: Business Intelligence (3), Program Elective III (3), Program Elective IV (3), Internship II (1), Project Work I (3), Indian Knowledge System (1).",
      "Sem 8: Program Elective V (3), Project Work II (6).",
    ],
    eligibility:
      "Candidates who have passed a 3-year Diploma in Computer Science and Engineering, Information Technology, or an equivalent approved engineering branch with a minimum aggregate of 50% (or equivalent grade) from a recognized Board of Technical Education.",
    careerPaths: [
      "Data Scientist",
      "Data Engineer",
      "Big Data Engineer",
      "Business Intelligence (BI) Analyst",
      "Data Analyst",
      "Cloud Data Architect",
    ],
  },
  {
    id: "mtech-ds",
    level: "Postgraduate · 2 Years (4 Semesters)",
    title: "Master of Technology (M.Tech) in Data Science",
    shortDesc:
      "2-year, 4-semester postgraduate programme focusing on advanced mathematics, statistics, data mining, machine learning, NLP, Big Data, and supervised research dissertation.",
    overview:
      "M.Tech in Data Science is a two-year, four-semester postgraduate programme imparting advanced methodologies and concepts in mathematics, statistics, data warehousing, data mining, machine learning, NLP, and visualization techniques. Includes dedicated research labs and a multidisciplinary dissertation under faculty supervision.",
    specialisations: [
      "Natural Language Processing & Artificial Intelligence",
      "Big Data Engineering & Real-Time Heterogeneous Data Analytics",
      "Applied Statistical Modeling, Data Warehousing & Visualization",
    ],
    learningOutcomes: [
      "Deep working knowledge of mathematics, statistics, and Data Science techniques for complex problem solving.",
      "Data manipulation, statistical analysis, and visualization using IBM SPSS and Tableau.",
      "Full-stack web technologies (HTML, CSS, JavaScript, server-side scripting) for dynamic data applications.",
      "Scientific research article writing through a dedicated professional practice course and supervised dissertation.",
    ],
    curriculum: [
      "4 Semesters (2 Years) combining advanced core courses in Statistical Inference, Data Mining & Warehousing, Machine Learning, Deep Learning, Natural Language Processing, Big Data Analytics, Research Methodology, and a full-scale Dissertation.",
    ],
    eligibility:
      "Passed B.Tech / B.E degree in any discipline (circuit or non-circuit branch) or M.Sc in Computer Science [for M.Sc in Mathematics or Statistics, minimum 1 year of work experience] with a minimum of 55% aggregate. Final-year degree students (March–June 2026) with 55%+ aggregate in all conducted semesters are also eligible.",
    careerPaths: [
      "Senior Data Scientist",
      "AI / NLP Research Engineer",
      "Lead Data Architect",
      "Big Data Solutions Specialist",
      "Quantitative & Business Analytics Consultant",
      "Doctoral Research (Ph.D.) & Academic Fellow",
    ],
  },
];

const FACULTY_ACHIEVEMENTS = [
  {
    name: "Dr. Michael Moses T",
    badge: "Chief Minister's Commendation",
    detail:
      "Honoured with the Chief Minister's Commendation for leadership and contributions to engineering and AI education.",
  },
  {
    name: "Top Scopus Publishers (AY 2025–26)",
    badge: "100+ Publications Milestone",
    detail:
      "Led by Dr. Sandeep Kumar (19), Dr. Vinodha D (14), Dr. Mary Anita E A (13; 100+ total Scopus milestone), Dr. Sujatha A K (11), and Dr. Kukatlapalli Pradeep Kumar (10).",
  },
  {
    name: "Global Faculty Exchange & NVIDIA Ambassador",
    badge: "France, Germany & Philippines",
    detail:
      "Dr. Bijeesh TV (NVIDIA University Ambassador; Junia College, France), Dr. Manikandakumar M (THWS, Germany), and Dr. Jeno Lovesum SP (De La Salle University, Philippines).",
  },
  {
    name: "Sponsored Research & State Recognition",
    badge: "IIT Guwahati Grant & KSCST",
    detail:
      "₹53,500 E&ICT Academy IIT Guwahati FDP grant (Mr. Vigneshwaran T & Dr. Janani V S) and KSCST 49th Series State Selection (Dr. Manjunatha Swamy C & team).",
  },
];

export default function AboutUs() {
  const { hash } = useLocation();
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const itemsRef = useRef([]);
  const defaultImgRef = useRef(null);
  const treeImgRef = useRef(null);
  const deerImgRef = useRef(null);

  const [currentImgSrc, setCurrentImgSrc] = useState(kuriakoseImg);
  const [imgVariantClass, setImgVariantClass] = useState("");
  const [showTree, setShowTree] = useState(false);
  const [showDeer, setShowDeer] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [lineHeight, setLineHeight] = useState(0);
  const [deanModalOpen, setDeanModalOpen] = useState(false);
  const [selectedProgramme, setSelectedProgramme] = useState(null);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace("#", ""));
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    }
  }, [hash]);

  useEffect(() => {
    const section = sectionRef.current;
    const timelineEl = section?.querySelector(".timeline");

    if (!section || !timelineEl) return;

    const updateSectionHeight = () => {
      section.style.height = `${window.innerHeight + timelineEl.scrollHeight}px`;
    };

    function onScroll() {
      const rect = section.getBoundingClientRect();
      const maxScroll = rect.height - window.innerHeight;

      if (maxScroll <= 0) return;

      const scrollProgress = Math.min(Math.max(-rect.top / maxScroll, 0), 1);
      const firstItemTop = itemsRef.current[0]?.offsetTop || 0;
      const scrollDistance = scrollProgress * timelineEl.scrollHeight;

      setLineHeight(scrollDistance);

      let step = 0;
      itemsRef.current.forEach((item, index) => {
        if (!item) return;
        const itemPosition = item.offsetTop - firstItemTop;
        if (scrollDistance >= itemPosition) {
          step = index;
        }
      });

      setActiveStep(step);

      const activeItem = HISTORY_ITEMS[step];

      if (activeItem.special === "1969") {
        setShowTree(true);
        setShowDeer(true);
      } else {
        setShowTree(false);
        setShowDeer(false);

        if (activeItem.dataImg) {
          setCurrentImgSrc(activeItem.dataImg);
          setImgVariantClass(
            activeItem.isCmi ? " cmi" : activeItem.isChclg ? " chclg" : "",
          );
        }
      }
    }

    updateSectionHeight();
    onScroll();

    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", updateSectionHeight);

    const resizeObserver = new ResizeObserver(() => {
      updateSectionHeight();
      onScroll();
    });

    resizeObserver.observe(timelineEl);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateSectionHeight);
      resizeObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const cards = document.querySelectorAll(".about-anim-card");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in-view");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Navbar />

      {/* About Hero */}
      <section className="about-section">
        <OptimizedImage
          className="about-img top-left"
          src={kuriakoseImg}
          alt="St. Kuriakose"
        />
        <OptimizedImage
          className="about-img top-center"
          src={studentsStudyingImg}
          alt="Students reading"
        />
        <div className="vision-box-abs about-anim-card">
          <h2>VISION</h2>
          <p>
            Christ (Deemed to be University), a premier educational institution,
            is an academic fraternity of individuals dedicated to the motto of
            &quot;EXCELLENCE AND SERVICE.&quot;
          </p>
        </div>
        <motion.h1
          className="about-title"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: HERO_EASE }}>
          ABOUT US
        </motion.h1>
        <OptimizedImage
          className="about-img mid-right"
          src={deanSpeakingImg}
          alt="Speaker at podium"
        />
        <div className="mission-box-abs about-anim-card">
          <h2>MISSION</h2>
          <p>
            CHRIST (Deemed to be University) is a nurturing ground for an
            individual&apos;s holistic development to make effective
            contribution to the society in a dynamic environment.
          </p>
        </div>
        <OptimizedImage
          className="about-img bottom-center"
          src={studentsGroupImg}
          alt="Students working"
        />
        <OptimizedImage
          className="about-img bottom-right"
          src={departmentImg}
          alt="Smiling students"
        />
      </section>

      {/* History */}
      <section className="history-section" ref={sectionRef}>
        <h1 className="history-title">History</h1>
        <div className="history-content">
          <div className="history-image">
            <OptimizedImage
              src={currentImgSrc}
              className={`default-img active${imgVariantClass}`}
              alt="History step"
              ref={defaultImgRef}
            />

            <OptimizedImage
              src={treeImgAsset}
              className={`special-img tree${showTree ? " show" : ""}`}
              alt="Tree"
              ref={treeImgRef}
            />

            <OptimizedImage
              src={deerImgAsset}
              className={`special-img deer${showDeer ? " show" : ""}`}
              alt="Deer"
              ref={deerImgRef}
            />
          </div>

          <div className="timeline">
            <div
              className="timeline-line"
              style={{ height: lineHeight + "px" }}
              ref={lineRef}></div>

            {HISTORY_ITEMS.map((item, idx) => (
              <div
                key={item.year}
                className={`timeline-item${idx <= activeStep ? " active" : ""}`}
                ref={(el) => (itemsRef.current[idx] = el)}>
                <div className="year">{item.year}</div>

                <div
                  className={`dot${item.highlight ? " highlight" : ""}`}></div>

                <div className="description">{item.description}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Department Section */}
      <section className="dept-section">
        <ScrollReveal className="dept-content">
          <div className="dept-text">
            <h2>Department of AI and Data Science Engineering</h2>
            <p className="dept-established-callout">
              Inaugurated in 2025 as a dedicated hub for next-generation
              intelligence, the Department of AI and Data Science Engineering
              carries forward CHRIST&apos;s timeless legacy of excellence into
              the frontier of intelligent systems.
            </p>
            <p>
              Located at the Bangalore Kengeri Campus under the School of
              Engineering and Technology, the Department offers B.Tech in
              Artificial Intelligence and Machine Learning, B.Tech CSE
              Specialisation in Data Science, B.Tech CSE Specialisation in
              Artificial Intelligence and Machine Learning (including Lateral
              Entry tracks), and M.Tech in Data Science.
            </p>
            <p style={{ marginTop: "12px" }}>
              Our vision is to excel in human-centred AI and data-driven
              innovation through ethical research, societal well-being, and
              transformative collaborations—supported by GPU computing labs,
              AWS/Azure/Google Cloud access, and industry certifications from
              CISCO, Red Hat, MongoDB, Festo, and Oracle Academy.
            </p>
          </div>
          <div className="dept-img">
            <OptimizedImage src={departmentImg} alt="Department Photo" />
          </div>
        </ScrollReveal>
      </section>

      {/* Programmes Offered (Complete Catalog from Programs_Offered_2.docx) */}
      <section
        id="programs"
        style={{
          background: "#071936",
          padding: "80px 8%",
          display: "block",
        }}>
        <div style={{ maxWidth: "1220px", margin: "0 auto" }}>
          <div
            style={{
              textAlign: "center",
              color: "#ffffff",
              maxWidth: "780px",
              margin: "0 auto 44px",
            }}>
            <span
              style={{
                display: "inline-block",
                fontSize: "0.8rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#fbbf24",
                marginBottom: "8px",
              }}>
              Academic Programmes · Bangalore Kengeri Campus
            </span>
            <h2 style={{ fontSize: "2.35rem", marginBottom: "10px" }}>
              Programmes Offered
            </h2>
            <p style={{ color: "#cbd5e1", fontSize: "1rem", lineHeight: 1.65 }}>
              Explore full programme overviews, specialisations, semester-wise
              curriculum structures, eligibility criteria, career roadmaps, and
              admission steps.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(275px, 1fr))",
              gap: "24px",
            }}>
            {PROGRAMMES_CATALOG.map((prog) => (
              <article
                key={prog.id}
                style={{
                  background: "#ffffff",
                  color: "#0f172a",
                  borderRadius: "18px",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "18px",
                  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.22)",
                }}>
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      padding: "4px 12px",
                      borderRadius: "999px",
                      background: "#e0f2fe",
                      color: "#0369a1",
                      marginBottom: "12px",
                    }}>
                    {prog.level}
                  </span>
                  <h3
                    style={{
                      fontSize: "1.22rem",
                      color: "#071936",
                      marginBottom: "10px",
                      lineHeight: 1.35,
                    }}>
                    {prog.title}
                  </h3>
                  <p
                    style={{
                      color: "#475569",
                      fontSize: "0.93rem",
                      lineHeight: 1.6,
                      margin: 0,
                    }}>
                    {prog.shortDesc}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedProgramme(prog)}
                    style={{
                      width: "100%",
                      padding: "11px 16px",
                      borderRadius: "10px",
                      border: "none",
                      background: "#071936",
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      cursor: "pointer",
                    }}>
                    View Curriculum, Eligibility &amp; Details →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Scholarly Engagements & Faculty Achievements */}
      <section
        style={{
          background: "#f8f9fb",
          color: "#0f172a",
          padding: "72px 8%",
        }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <ScrollReveal>
            <h2
              style={{
                fontSize: "2.2rem",
                marginBottom: "10px",
                textAlign: "center",
                color: "#071936",
              }}>
              Scholarly Engagements &amp; Faculty Achievements
            </h2>
            <p
              style={{
                textAlign: "center",
                color: "#5a6577",
                maxWidth: "740px",
                margin: "0 auto 40px",
              }}>
              Advancing research facilities, patents, industry collaborations,
              best teaching practices, and Scopus-indexed publications.
            </p>
          </ScrollReveal>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "24px",
            }}>
            {FACULTY_ACHIEVEMENTS.map((item) => (
              <article
                key={item.name}
                style={{
                  background: "#ffffff",
                  padding: "26px",
                  borderRadius: "18px",
                  border: "1px solid rgba(15, 23, 42, 0.08)",
                  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
                }}>
                <span
                  style={{
                    display: "inline-block",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    padding: "4px 12px",
                    borderRadius: "999px",
                    background: "#002147",
                    color: "#fff",
                    marginBottom: "12px",
                  }}>
                  {item.badge}
                </span>
                <h3
                  style={{
                    fontSize: "1.2rem",
                    marginBottom: "8px",
                    color: "#071936",
                  }}>
                  {item.name}
                </h3>
                <p
                  style={{
                    color: "#475569",
                    fontSize: "0.94rem",
                    lineHeight: 1.6,
                    margin: 0,
                  }}>
                  {item.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dean Section */}
      <section className="dean-section">
        <ScrollReveal className="dean-container">
          <div className="dean-card">
            <OptimizedImage src={deanSpeakingImg} alt="Dr. Raghunandan Kumar" />
            <div className="dean-name">
              <h3>
                DR. RAGHUNANDAN KUMAR
                <br />
                BE, ME, MBA, PhD
              </h3>
            </div>
          </div>
          <div className="dean-text">
            <h1>Meet Our Dean</h1>
            <p>
              Dr. Raghunandan Kumar embodies the ideal academic leader: a
              seasoned educator, accomplished researcher, and visionary
              administrator.
            </p>
            <p>
              His strong credentials (BE, ME, MBA, PhD), significant scholarly
              output, active mentorship, and leadership in engineering education
              make him a tremendous asset to Christ University and an inspiring
              role model for students and faculty alike.
            </p>
            <button
              id="readMoreBtn"
              className="read-more-btn"
              onClick={() => setDeanModalOpen(true)}>
              Read More
            </button>
          </div>
        </ScrollReveal>
      </section>

      {/* Detailed Programme Modal (All sections from Programs_Offered_2.docx) */}
      {selectedProgramme && (
        <div
          className="modal open"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedProgramme(null);
            }
          }}>
          <div
            className="modal-content program-modal"
            style={{ maxWidth: "820px", maxHeight: "88vh", overflowY: "auto" }}>
            <button
              className="close-btn"
              onClick={() => setSelectedProgramme(null)}>
              &times;
            </button>

            <span
              style={{
                display: "inline-block",
                fontSize: "0.78rem",
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: "999px",
                background: "#071936",
                color: "#ffffff",
                marginBottom: "10px",
              }}>
              {selectedProgramme.level}
            </span>

            <h2 style={{ color: "#071936", marginTop: 0 }}>
              {selectedProgramme.title}
            </h2>

            <h3>Programme Overview</h3>
            <p>{selectedProgramme.overview}</p>

            <h3>Areas of Specialisation / Focus Tracks</h3>
            <ul>
              {selectedProgramme.specialisations.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>

            <h3>Learning Outcomes (What You Will Learn)</h3>
            <ul>
              {selectedProgramme.learningOutcomes.map((lo, i) => (
                <li key={i}>{lo}</li>
              ))}
            </ul>

            <h3>Academic Curriculum &amp; Programme Structure</h3>
            <ul>
              {selectedProgramme.curriculum.map((sem, i) => (
                <li key={i} style={{ marginBottom: "8px" }}>
                  {sem}
                </li>
              ))}
            </ul>

            <h3>Eligibility Criteria (Including Lateral Entry)</h3>
            <p>{selectedProgramme.eligibility}</p>

            <h3>Career Paths After Graduation</h3>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                margin: "10px 0 18px",
              }}>
              {selectedProgramme.careerPaths.map((role, i) => (
                <span
                  key={i}
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    padding: "5px 12px",
                    borderRadius: "999px",
                    background: "#e0f2fe",
                    color: "#0369a1",
                  }}>
                  {role}
                </span>
              ))}
            </div>

            <h3>How to Join (5-Step Admission Process)</h3>
            <ul>
              {ADMISSION_STEPS.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Dean Modal */}
      <div
        className={`modal${deanModalOpen ? " open" : ""}`}
        id="deanModal"
        onClick={(e) => {
          if (e.target.classList.contains("modal")) setDeanModalOpen(false);
        }}>
        <div className="modal-content">
          <button className="close-btn" onClick={() => setDeanModalOpen(false)}>
            &times;
          </button>
          <h2>Message from the Dean</h2>
          <p>
            Welcome to the School of Engineering and Technology (SoET) at CHRIST
            (Deemed to be University). Established in 2009, SoET is a unique and
            fastest-growing school that equips students and scholars with the
            skills and competencies necessary to navigate the complexities of
            today&apos;s dynamic world.
          </p>
          <p>
            Spread across 78.5 acres, Kengeri Campus located off Mysore Road is
            lush green with several amenities, Centres of Excellence in
            E-Mobility and Frontier Materials, and multidisciplinary Honours and
            Minors in AI&amp;ML, Psychology, CIMA, Management, Geomatics, and
            Architecture.
          </p>
          <p>
            <strong>DR. RAGHUNANDAN KUMAR</strong>
            <br />
            BE, ME, MBA, PhD
            <br />
            Email: dean.engineering@christuniversity.in
          </p>
        </div>
      </div>

      <Footer />
    </>
  );
}
