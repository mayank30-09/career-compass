import React, { useState, useMemo, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import {
  User, GraduationCap, Sparkles, Brain, Building2, MapPin, ChevronRight,
  ChevronLeft, Check, Download, RefreshCw, TrendingUp, Minus,
  BookOpen, Target, Compass, Plus, X, Loader2,
  Home, Building, Laptop, AlertTriangle, Award, Rocket,
} from "lucide-react";

/* ============================================================
   DESIGN TOKENS (see <style> block in GlobalStyles)
   ink:      #161B33   deep navy
   canvas:   #EEF1F7   cool slate paper
   surface:  #FFFFFF
   gold:     #C9962C   compass brass accent
   teal:     #1F7A6C   growth / positive
   rust:     #C1543C   gap / warning
   line:     #D8DEEA   hairline border
   Fraunces  -> display serif
   Inter     -> body
   IBM Plex Mono -> data / numerals
   ============================================================ */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

/* ---------------------------- DATA ---------------------------- */

const INTEREST_OPTIONS = [
  { id: "technology", label: "Technology & Software" },
  { id: "data", label: "Data & Analytics" },
  { id: "design", label: "Design & Creativity" },
  { id: "business", label: "Business & Management" },
  { id: "marketing", label: "Marketing & Sales" },
  { id: "finance", label: "Finance & Investing" },
  { id: "healthcare", label: "Healthcare & Life Sciences" },
  { id: "science", label: "Science & Research" },
  { id: "education", label: "Education & Training" },
  { id: "writing", label: "Writing & Content" },
  { id: "engineering", label: "Engineering & Manufacturing" },
  { id: "law", label: "Law & Policy" },
  { id: "media", label: "Media & Entertainment" },
  { id: "social-impact", label: "Social Impact" },
];

const EDUCATION_LEVELS = [
  "High School", "Diploma / Vocational", "Bachelor's Degree",
  "Master's Degree", "PhD / Doctorate", "Bootcamp / Certification",
];

const RESOURCE_MAP = {
  "python": [{ name: "Python for Everybody", provider: "Coursera" }, { name: "Automate the Boring Stuff", provider: "Udemy" }],
  "sql": [{ name: "SQL for Data Analysis", provider: "Udacity" }, { name: "Mode SQL Tutorial", provider: "Mode Analytics" }],
  "statistics": [{ name: "Statistics with Python", provider: "Coursera" }],
  "machine learning": [{ name: "Machine Learning Specialization", provider: "DeepLearning.AI / Coursera" }],
  "deep learning": [{ name: "Deep Learning Specialization", provider: "DeepLearning.AI" }],
  "mlops": [{ name: "MLOps Fundamentals", provider: "Coursera" }],
  "mathematics": [{ name: "Mathematics for Machine Learning", provider: "Coursera" }],
  "data visualization": [{ name: "Data Visualization with Tableau", provider: "Coursera" }],
  "data analysis": [{ name: "Google Data Analytics Certificate", provider: "Coursera" }],
  "javascript": [{ name: "The Complete JavaScript Course", provider: "Udemy" }],
  "react": [{ name: "React - The Complete Guide", provider: "Udemy" }],
  "node.js": [{ name: "Node.js Developer Course", provider: "Udemy" }],
  "git": [{ name: "Git & GitHub Crash Course", provider: "YouTube / freeCodeCamp" }],
  "figma": [{ name: "Figma UI/UX Design Essentials", provider: "Udemy" }],
  "user research": [{ name: "UX Research at Scale", provider: "Coursera" }],
  "wireframing": [{ name: "Google UX Design Certificate", provider: "Coursera" }],
  "prototyping": [{ name: "Google UX Design Certificate", provider: "Coursera" }],
  "visual design": [{ name: "Visual Design Fundamentals", provider: "CalArts / Coursera" }],
  "product strategy": [{ name: "Digital Product Management", provider: "Coursera" }],
  "roadmapping": [{ name: "Product Management Fundamentals", provider: "Product School" }],
  "stakeholder management": [{ name: "Stakeholder Management", provider: "LinkedIn Learning" }],
  "seo": [{ name: "SEO Specialization", provider: "Coursera" }],
  "content strategy": [{ name: "Content Strategy for Professionals", provider: "Coursera / Northwestern" }],
  "google analytics": [{ name: "Google Analytics Certification", provider: "Google Skillshop" }],
  "social media marketing": [{ name: "Social Media Marketing Specialization", provider: "Coursera" }],
  "campaign management": [{ name: "Digital Marketing Certificate", provider: "HubSpot Academy" }],
  "financial modeling": [{ name: "Financial Modeling & Valuation", provider: "CFI" }],
  "excel": [{ name: "Excel Skills for Business", provider: "Coursera" }],
  "accounting": [{ name: "Introduction to Financial Accounting", provider: "Coursera / Wharton" }],
  "valuation": [{ name: "Business Valuation", provider: "CFI" }],
  "business process mapping": [{ name: "Business Process Management", provider: "Coursera" }],
  "requirements gathering": [{ name: "Business Analysis Fundamentals", provider: "IIBA" }],
  "networking": [{ name: "CCNA Certification Prep", provider: "Cisco Networking Academy" }],
  "security fundamentals": [{ name: "Google Cybersecurity Certificate", provider: "Coursera" }],
  "linux": [{ name: "Linux Command Line Basics", provider: "Udemy" }],
  "incident response": [{ name: "Incident Response & Handling", provider: "SANS" }],
  "risk assessment": [{ name: "Cybersecurity Risk Management", provider: "Coursera" }],
  "writing": [{ name: "Good with Words: Writing & Editing", provider: "Coursera / Michigan" }],
  "editing": [{ name: "Editing & Proofreading", provider: "Coursera" }],
  "storytelling": [{ name: "Storytelling for Influence", provider: "Coursera / Macquarie" }],
  "recruitment": [{ name: "Recruiting, Hiring & Onboarding", provider: "LinkedIn Learning" }],
  "employee relations": [{ name: "HR Management Certificate", provider: "SHRM" }],
  "hr analytics": [{ name: "People Analytics", provider: "Coursera / Wharton" }],
  "conflict resolution": [{ name: "Conflict Resolution Skills", provider: "Coursera" }],
  "cad (solidworks/autocad)": [{ name: "SolidWorks Essentials", provider: "Udemy" }],
  "mechanical design": [{ name: "Mechanical Engineering Design", provider: "Coursera" }],
  "manufacturing processes": [{ name: "Manufacturing Processes", provider: "edX" }],
  "thermodynamics": [{ name: "Engineering Thermodynamics", provider: "edX" }],
  "patient care": [{ name: "Fundamentals of Patient Care", provider: "Coursera" }],
  "clinical knowledge": [{ name: "Clinical Skills Foundations", provider: "Coursera" }],
  "emergency response": [{ name: "Basic Life Support (BLS) Certification", provider: "American Heart Association" }],
  "lab techniques": [{ name: "Experimental Lab Techniques", provider: "edX" }],
  "research methodology": [{ name: "Research Methods Specialization", provider: "Coursera" }],
  "scientific writing": [{ name: "Writing in the Sciences", provider: "Coursera / Stanford" }],
  "business strategy": [{ name: "Business Strategy Specialization", provider: "Coursera / Virginia" }],
  "presentation skills": [{ name: "Dynamic Public Speaking", provider: "Coursera" }],
  "deep learning frameworks": [{ name: "TensorFlow Developer Certificate", provider: "DeepLearning.AI" }],
  "adobe creative suite": [{ name: "Graphic Design Specialization", provider: "Coursera / CalArts" }],
  "typography": [{ name: "Typography Fundamentals", provider: "Skillshare" }],
  "branding": [{ name: "Brand Identity Design", provider: "Coursera" }],
  "layout design": [{ name: "Graphic Design Basics", provider: "Coursera" }],
  "curriculum design": [{ name: "Instructional Design Certificate", provider: "ATD" }],
  "classroom management": [{ name: "Classroom Management Strategies", provider: "Coursera" }],
  "assessment design": [{ name: "Designing Assessments", provider: "Coursera" }],
  "content creation": [{ name: "Content Creation & Social Media", provider: "Meta / Coursera" }],
  "copywriting": [{ name: "Copywriting Fundamentals", provider: "Coursera" }],
  "community management": [{ name: "Community Management Certificate", provider: "CMX Academy" }],
  "negotiation": [{ name: "Successful Negotiation", provider: "Coursera / Michigan" }],
  "crm tools": [{ name: "Salesforce Fundamentals", provider: "Trailhead" }],
  "relationship building": [{ name: "Sales Fundamentals", provider: "HubSpot Academy" }],
  "legal research": [{ name: "Legal Research Fundamentals", provider: "Coursera" }],
  "drafting": [{ name: "Legal Writing & Drafting", provider: "Coursera" }],
  "regulatory knowledge": [{ name: "Compliance Fundamentals", provider: "Coursera" }],
};

function resourceFor(skill) {
  const key = skill.toLowerCase();
  return RESOURCE_MAP[key] || [{ name: `Search "${skill}" courses`, provider: "Coursera / Udemy / edX" }];
}

const CAREERS = [
  { id: "data-scientist", title: "Data Scientist", category: "Technology", summary: "Extracts insight and builds predictive models from data to drive business decisions.",
    requiredSkills: ["Python", "SQL", "Statistics", "Machine Learning", "Data Visualization"], interests: ["data", "technology", "science"],
    personality: { ie: 35, tc: 25 }, workStyles: ["remote", "hybrid"], education: "Bachelor's in a quantitative field or equivalent",
    salaryUSD: { entry: 70000, mid: 110000, senior: 160000 },
    demand: { trend: "Rapid Growth", cagr: "~35% growth (2024–2034)", outlook: "Demand is accelerating as companies operationalize AI and ML across every sector." },
    companies: ["Google", "Amazon", "Microsoft", "Flipkart", "TCS", "Deloitte"], roles: ["Data Scientist", "ML Analyst", "Applied Scientist"],
    personalityDesc: "Rewards analytical, detail-oriented minds who enjoy independent deep-work punctuated by presenting findings to stakeholders." },
  { id: "fullstack-engineer", title: "Full Stack Software Engineer", category: "Technology", summary: "Designs and builds end-to-end web and mobile applications.",
    requiredSkills: ["JavaScript", "React", "Node.js", "SQL", "Git"], interests: ["technology", "engineering"],
    personality: { ie: 40, tc: 45 }, workStyles: ["remote", "hybrid", "office"], education: "Bachelor's in CS or equivalent self-taught/bootcamp portfolio",
    salaryUSD: { entry: 65000, mid: 105000, senior: 150000 },
    demand: { trend: "Steady Growth", cagr: "~17% growth (2024–2034)", outlook: "Consistently high demand as digital products scale across every industry." },
    companies: ["Microsoft", "Amazon", "Atlassian", "Infosys", "Stripe", "Freshworks"], roles: ["Software Engineer", "Full Stack Developer", "Backend Engineer"],
    personalityDesc: "Suits builders who like tangible output, systematic problem solving, and iterative teamwork." },
  { id: "ux-designer", title: "UX/UI Designer", category: "Design", summary: "Shapes how products look, feel, and function for end users.",
    requiredSkills: ["Figma", "User Research", "Wireframing", "Prototyping", "Visual Design"], interests: ["design", "technology"],
    personality: { ie: 55, tc: 75 }, workStyles: ["remote", "hybrid", "office"], education: "Design degree, bootcamp, or strong self-taught portfolio",
    salaryUSD: { entry: 55000, mid: 90000, senior: 130000 },
    demand: { trend: "Steady Growth", cagr: "~15% growth (2024–2034)", outlook: "Growing as companies invest in product experience to differentiate." },
    companies: ["Adobe", "Airbnb", "Swiggy", "Zomato", "IBM", "Razorpay"], roles: ["UX Designer", "Product Designer", "UI Designer"],
    personalityDesc: "Blends creative visual thinking with structured empathy for users — suits people who enjoy both imagination and feedback loops." },
  { id: "product-manager", title: "Product Manager", category: "Business", summary: "Owns product vision, connecting strategy, engineering, and customers.",
    requiredSkills: ["Product Strategy", "Communication", "Data Analysis", "Roadmapping", "Stakeholder Management"], interests: ["business", "technology"],
    personality: { ie: 65, tc: 50 }, workStyles: ["hybrid", "office"], education: "Bachelor's degree; MBA helpful but not required",
    salaryUSD: { entry: 75000, mid: 120000, senior: 175000 },
    demand: { trend: "Steady Growth", cagr: "~10% growth (2024–2034)", outlook: "Stable senior demand as tech and non-tech firms formalize product functions." },
    companies: ["Google", "Meta", "Flipkart", "Ola", "Paytm", "Uber"], roles: ["Product Manager", "Associate PM", "Growth PM"],
    personalityDesc: "Ideal for sociable, decisive communicators who like connecting strategy, data, and people." },
  { id: "digital-marketing-manager", title: "Digital Marketing Manager", category: "Marketing", summary: "Plans and runs campaigns that grow brand reach and revenue online.",
    requiredSkills: ["SEO", "Content Strategy", "Google Analytics", "Social Media Marketing", "Campaign Management"], interests: ["marketing", "business", "media"],
    personality: { ie: 70, tc: 65 }, workStyles: ["remote", "hybrid", "office"], education: "Bachelor's in marketing, communications, or related field",
    salaryUSD: { entry: 45000, mid: 75000, senior: 110000 },
    demand: { trend: "Steady Growth", cagr: "~12% growth (2024–2034)", outlook: "Expanding with the continued shift of ad budgets to digital and performance channels." },
    companies: ["Unilever", "Nykaa", "HUL", "Ogilvy", "Meta", "WPP"], roles: ["Digital Marketing Manager", "Growth Marketer", "Performance Marketing Lead"],
    personalityDesc: "Fits energetic, people-oriented thinkers who enjoy creative campaigns paired with data-driven optimization." },
  { id: "financial-analyst", title: "Financial Analyst", category: "Finance", summary: "Analyzes financial data to guide investment and business decisions.",
    requiredSkills: ["Financial Modeling", "Excel", "Accounting", "Valuation", "Data Analysis"], interests: ["finance", "business"],
    personality: { ie: 35, tc: 15 }, workStyles: ["office", "hybrid"], education: "Bachelor's in finance, economics, or accounting",
    salaryUSD: { entry: 60000, mid: 95000, senior: 140000 },
    demand: { trend: "Stable", cagr: "~8% growth (2024–2034)", outlook: "Steady demand tied to corporate growth and capital markets activity." },
    companies: ["Goldman Sachs", "JP Morgan", "Deloitte", "ICICI Bank", "HDFC Bank", "KPMG"], roles: ["Financial Analyst", "Equity Research Analyst", "FP&A Analyst"],
    personalityDesc: "Suited to precise, methodical thinkers who are comfortable with structured, numbers-first work." },
  { id: "business-analyst", title: "Business Analyst", category: "Business", summary: "Bridges business needs and technical solutions through structured analysis.",
    requiredSkills: ["SQL", "Business Process Mapping", "Excel", "Communication", "Requirements Gathering"], interests: ["business", "data"],
    personality: { ie: 50, tc: 30 }, workStyles: ["hybrid", "office"], education: "Bachelor's degree in any analytical discipline",
    salaryUSD: { entry: 55000, mid: 85000, senior: 120000 },
    demand: { trend: "Steady Growth", cagr: "~11% growth (2024–2034)", outlook: "Strong demand as organizations digitize workflows and need translators between business and tech." },
    companies: ["Accenture", "TCS", "Capgemini", "Cognizant", "EY", "IBM"], roles: ["Business Analyst", "Systems Analyst", "Process Consultant"],
    personalityDesc: "Good fit for balanced communicators who like structured problem-solving with cross-team dialogue." },
  { id: "cybersecurity-analyst", title: "Cybersecurity Analyst", category: "Technology", summary: "Protects systems and data from digital threats and breaches.",
    requiredSkills: ["Networking", "Security Fundamentals", "Linux", "Incident Response", "Risk Assessment"], interests: ["technology", "law"],
    personality: { ie: 30, tc: 20 }, workStyles: ["office", "hybrid"], education: "Bachelor's in CS/IT or recognized security certifications",
    salaryUSD: { entry: 70000, mid: 110000, senior: 155000 },
    demand: { trend: "Rapid Growth", cagr: "~33% growth (2024–2034)", outlook: "Escalating demand as cyber threats and regulation intensify globally." },
    companies: ["Palo Alto Networks", "Cisco", "Wipro", "IBM", "TCS", "CrowdStrike"], roles: ["Security Analyst", "SOC Analyst", "Security Engineer"],
    personalityDesc: "Suits vigilant, methodical problem-solvers who enjoy structured investigative work." },
  { id: "content-strategist", title: "Content Strategist / Writer", category: "Media", summary: "Plans and crafts written content that informs and persuades audiences.",
    requiredSkills: ["Writing", "SEO", "Content Strategy", "Editing", "Storytelling"], interests: ["writing", "media", "marketing"],
    personality: { ie: 45, tc: 80 }, workStyles: ["remote", "hybrid"], education: "Bachelor's in any field with strong writing portfolio",
    salaryUSD: { entry: 42000, mid: 70000, senior: 100000 },
    demand: { trend: "Evolving", cagr: "~6% growth, shifting toward AI-augmented roles (2024–2034)", outlook: "Core writing demand is steady; growth concentrates in strategy, editing, and AI-collaboration skills." },
    companies: ["HubSpot", "The New York Times", "Zomato", "Byju's", "Grammarly", "Contentstack"], roles: ["Content Strategist", "Content Writer", "Editorial Lead"],
    personalityDesc: "Fits imaginative, independent thinkers who enjoy crafting narratives and shaping brand voice." },
  { id: "hr-manager", title: "HR / People Operations Manager", category: "Business", summary: "Builds the systems and culture that attract and retain talent.",
    requiredSkills: ["Communication", "Recruitment", "Employee Relations", "HR Analytics", "Conflict Resolution"], interests: ["business", "social-impact"],
    personality: { ie: 70, tc: 40 }, workStyles: ["hybrid", "office"], education: "Bachelor's in HR, business, or psychology",
    salaryUSD: { entry: 48000, mid: 80000, senior: 120000 },
    demand: { trend: "Stable", cagr: "~7% growth (2024–2034)", outlook: "Consistent demand as organizations invest in talent retention and culture." },
    companies: ["Deloitte", "Infosys", "Unilever", "Google", "TCS", "Randstad"], roles: ["HR Manager", "People Ops Partner", "Talent Acquisition Lead"],
    personalityDesc: "Suits warm, people-focused communicators who enjoy mediating and building supportive systems." },
  { id: "mechanical-engineer", title: "Mechanical Design Engineer", category: "Engineering", summary: "Designs, tests, and refines mechanical systems and products.",
    requiredSkills: ["CAD (SolidWorks/AutoCAD)", "Mechanical Design", "Manufacturing Processes", "Thermodynamics", "Problem Solving"], interests: ["engineering", "science"],
    personality: { ie: 30, tc: 35 }, workStyles: ["office"], education: "Bachelor's in Mechanical Engineering",
    salaryUSD: { entry: 55000, mid: 85000, senior: 120000 },
    demand: { trend: "Stable", cagr: "~9% growth (2024–2034)", outlook: "Steady demand in manufacturing, automotive, and clean-energy hardware." },
    companies: ["Tata Motors", "Bosch", "L&T", "Siemens", "GE", "Mahindra"], roles: ["Design Engineer", "Product Development Engineer", "R&D Engineer"],
    personalityDesc: "Fits methodical, hands-on problem-solvers who enjoy translating concepts into physical products." },
  { id: "registered-nurse", title: "Registered Nurse / Healthcare Professional", category: "Healthcare", summary: "Delivers direct patient care and supports clinical outcomes.",
    requiredSkills: ["Patient Care", "Clinical Knowledge", "Communication", "Emergency Response", "Empathy"], interests: ["healthcare", "social-impact"],
    personality: { ie: 60, tc: 30 }, workStyles: ["office"], education: "Nursing degree/diploma with clinical licensure",
    salaryUSD: { entry: 45000, mid: 65000, senior: 90000 },
    demand: { trend: "Rapid Growth", cagr: "~30% growth (2024–2034)", outlook: "Persistent global shortage is driving strong long-term demand." },
    companies: ["Apollo Hospitals", "Fortis", "Mayo Clinic", "NHS", "Max Healthcare", "Cleveland Clinic"], roles: ["Registered Nurse", "Clinical Care Coordinator", "Nurse Practitioner (with further study)"],
    personalityDesc: "Suits compassionate, resilient people who thrive under pressure and value direct human impact." },
  { id: "research-scientist", title: "Research Scientist (Biotech/Life Sciences)", category: "Science", summary: "Conducts experiments and studies to advance scientific knowledge.",
    requiredSkills: ["Lab Techniques", "Research Methodology", "Data Analysis", "Scientific Writing", "Statistics"], interests: ["science", "healthcare"],
    personality: { ie: 25, tc: 40 }, workStyles: ["office"], education: "Master's or PhD in life sciences",
    salaryUSD: { entry: 55000, mid: 90000, senior: 130000 },
    demand: { trend: "Steady Growth", cagr: "~13% growth (2024–2034)", outlook: "Growing with biotech, pharma, and genomics investment worldwide." },
    companies: ["Pfizer", "Biocon", "Novartis", "Serum Institute", "Moderna", "CSIR Labs"], roles: ["Research Scientist", "Lab Manager", "R&D Associate"],
    personalityDesc: "Ideal for patient, detail-oriented investigators who enjoy sustained independent inquiry." },
  { id: "management-consultant", title: "Management Consultant", category: "Business", summary: "Advises organizations on strategy, operations, and transformation.",
    requiredSkills: ["Problem Solving", "Communication", "Data Analysis", "Business Strategy", "Presentation Skills"], interests: ["business", "finance"],
    personality: { ie: 75, tc: 45 }, workStyles: ["office", "hybrid"], education: "Bachelor's degree (top-tier); MBA common for advancement",
    salaryUSD: { entry: 80000, mid: 130000, senior: 190000 },
    demand: { trend: "Stable", cagr: "~8% growth (2024–2034)", outlook: "Resilient demand from firms navigating transformation and efficiency programs." },
    companies: ["McKinsey", "BCG", "Bain", "Deloitte", "Accenture", "EY"], roles: ["Management Consultant", "Strategy Analyst", "Associate Consultant"],
    personalityDesc: "Fits confident, sociable analytical thinkers who enjoy fast-paced, high-stakes problem solving." },
  { id: "ai-ml-engineer", title: "AI/ML Engineer", category: "Technology", summary: "Builds and deploys machine learning systems into production.",
    requiredSkills: ["Python", "Machine Learning", "Deep Learning", "MLOps", "Mathematics"], interests: ["technology", "data", "science"],
    personality: { ie: 30, tc: 35 }, workStyles: ["remote", "hybrid"], education: "Bachelor's/Master's in CS, Math, or related field",
    salaryUSD: { entry: 85000, mid: 135000, senior: 190000 },
    demand: { trend: "Rapid Growth", cagr: "~40% growth (2024–2034)", outlook: "Among the fastest-growing roles as enterprises deploy AI at scale." },
    companies: ["OpenAI", "Google DeepMind", "NVIDIA", "Microsoft", "Anthropic", "Amazon"], roles: ["ML Engineer", "AI Engineer", "Applied AI Scientist"],
    personalityDesc: "Suits deeply analytical, independent thinkers who are energized by cutting-edge technical challenges." },
  { id: "graphic-designer", title: "Graphic Designer", category: "Design", summary: "Creates visual concepts that communicate ideas and build brands.",
    requiredSkills: ["Adobe Creative Suite", "Typography", "Branding", "Layout Design", "Creativity"], interests: ["design", "media"],
    personality: { ie: 45, tc: 90 }, workStyles: ["remote", "hybrid", "office"], education: "Design degree, diploma, or strong portfolio",
    salaryUSD: { entry: 38000, mid: 60000, senior: 90000 },
    demand: { trend: "Stable", cagr: "~5% growth (2024–2034)", outlook: "Steady demand, increasingly blended with motion and digital brand design." },
    companies: ["Ogilvy", "Adobe", "Canva", "Wieden+Kennedy", "Zomato", "Publicis"], roles: ["Graphic Designer", "Brand Designer", "Visual Designer"],
    personalityDesc: "Fits imaginative, expressive individuals who enjoy visual storytelling and independent creative flow." },
  { id: "teacher-instructional-designer", title: "Teacher / Instructional Designer", category: "Education", summary: "Designs learning experiences and instructs learners of all ages.",
    requiredSkills: ["Curriculum Design", "Communication", "Classroom Management", "Assessment Design", "Subject Expertise"], interests: ["education", "social-impact"],
    personality: { ie: 65, tc: 55 }, workStyles: ["office", "hybrid"], education: "Bachelor's degree with teaching credential, or instructional design training",
    salaryUSD: { entry: 38000, mid: 58000, senior: 85000 },
    demand: { trend: "Stable", cagr: "~4% growth (2024–2034)", outlook: "Stable core demand; ed-tech and instructional design roles are growing faster than classroom teaching." },
    companies: ["Byju's", "Coursera", "Khan Academy", "Pearson", "Local school districts", "Unacademy"], roles: ["Teacher", "Instructional Designer", "Curriculum Developer"],
    personalityDesc: "Suits patient, articulate communicators who find purpose in helping others learn and grow." },
  { id: "social-media-manager", title: "Social Media Manager", category: "Marketing", summary: "Grows and manages a brand's voice and presence across social platforms.",
    requiredSkills: ["Content Creation", "Social Media Marketing", "Copywriting", "Google Analytics", "Community Management"], interests: ["marketing", "media", "design"],
    personality: { ie: 75, tc: 75 }, workStyles: ["remote", "hybrid"], education: "Bachelor's degree in any field; strong portfolio matters more",
    salaryUSD: { entry: 38000, mid: 60000, senior: 90000 },
    demand: { trend: "Steady Growth", cagr: "~10% growth (2024–2034)", outlook: "Growing as brands deepen investment in owned social channels and creators." },
    companies: ["Zomato", "Netflix", "Nike", "Meta", "Ogilvy", "Dentsu"], roles: ["Social Media Manager", "Community Manager", "Content Creator Lead"],
    personalityDesc: "Fits outgoing, culturally-tuned creatives who enjoy fast-moving, public-facing work." },
  { id: "sales-bd-executive", title: "Sales & Business Development Executive", category: "Business", summary: "Drives revenue by building relationships and closing deals.",
    requiredSkills: ["Communication", "Negotiation", "CRM Tools", "Relationship Building", "Business Strategy"], interests: ["business", "marketing"],
    personality: { ie: 85, tc: 35 }, workStyles: ["office", "hybrid"], education: "Bachelor's degree in any field",
    salaryUSD: { entry: 40000, mid: 70000, senior: 120000 },
    demand: { trend: "Steady Growth", cagr: "~9% growth (2024–2034)", outlook: "Consistently in demand as every growing company needs revenue-generation talent." },
    companies: ["Salesforce", "Oracle", "Byju's", "Zoho", "HubSpot", "Amazon"], roles: ["Business Development Executive", "Account Executive", "Sales Manager"],
    personalityDesc: "Ideal for confident, resilient extroverts who thrive on relationship-building and hitting targets." },
  { id: "legal-associate", title: "Legal Associate / Paralegal", category: "Law", summary: "Supports legal research, drafting, and compliance work.",
    requiredSkills: ["Legal Research", "Drafting", "Communication", "Regulatory Knowledge", "Attention to Detail"], interests: ["law", "business"],
    personality: { ie: 45, tc: 15 }, workStyles: ["office"], education: "Law degree, or paralegal certification",
    salaryUSD: { entry: 45000, mid: 80000, senior: 140000 },
    demand: { trend: "Stable", cagr: "~6% growth (2024–2034)", outlook: "Steady demand, with growth concentrated in compliance, tech, and IP law." },
    companies: ["AZB & Partners", "Khaitan & Co", "DLA Piper", "Baker McKenzie", "Cyril Amarchand Mangaldas", "In-house legal teams"], roles: ["Legal Associate", "Paralegal", "Compliance Analyst"],
    personalityDesc: "Suits precise, disciplined thinkers who enjoy rigorous analysis and structured argumentation." },
];

const LOCATION_MULTIPLIERS = [
  { keys: ["india", "bengaluru", "bangalore", "mumbai", "delhi", "hyderabad", "pune", "chennai", "ahmedabad", "gujarat"], symbol: "₹", code: "INR", factor: 12 },
  { keys: ["united states", "usa", "u.s.", "america", "new york", "california", "san francisco", "seattle", "texas"], symbol: "$", code: "USD", factor: 1 },
  { keys: ["united kingdom", "uk", "england", "london", "scotland"], symbol: "£", code: "GBP", factor: 0.65 },
  { keys: ["canada", "toronto", "vancouver"], symbol: "C$", code: "CAD", factor: 1.05 },
  { keys: ["australia", "sydney", "melbourne"], symbol: "A$", code: "AUD", factor: 1.15 },
  { keys: ["germany", "france", "spain", "italy", "netherlands", "europe", "berlin", "paris"], symbol: "€", code: "EUR", factor: 0.72 },
  { keys: ["uae", "dubai", "abu dhabi"], symbol: "AED", code: "AED", factor: 3.3 },
  { keys: ["singapore"], symbol: "S$", code: "SGD", factor: 1.25 },
];

function localizeSalary(usd, location) {
  const loc = (location || "").toLowerCase();
  const match = LOCATION_MULTIPLIERS.find((m) => m.keys.some((k) => loc.includes(k)));
  if (!match) return { value: usd, symbol: "$", code: "USD" };
  return { value: Math.round((usd * match.factor) / 100) * 100, symbol: match.symbol, code: match.code };
}

function formatMoney(amount, symbol) {
  return `${symbol}${Math.round(amount).toLocaleString("en-US")}`;
}

/* ------------------------- SCORING ENGINE ------------------------- */

function scoreCareer(career, profile) {
  const userSkills = profile.skills.map((s) => s.toLowerCase().trim());
  const matchedSkills = career.requiredSkills.filter((rs) =>
    userSkills.some((us) => us.length > 1 && (rs.toLowerCase().includes(us) || us.includes(rs.toLowerCase())))
  );
  const skillScore = career.requiredSkills.length ? matchedSkills.length / career.requiredSkills.length : 0;

  const interestMatches = career.interests.filter((i) => profile.interests.includes(i));
  const interestScore = Math.min(1, career.interests.length ? interestMatches.length / career.interests.length : 0);

  const ieDist = Math.abs(profile.introExtro - career.personality.ie) / 100;
  const tcDist = Math.abs(profile.analyticalCreative - career.personality.tc) / 100;
  const personalityScore = 1 - (ieDist + tcDist) / 2;

  let workStyleScore = 0.3;
  if (career.workStyles.includes(profile.workStyle)) workStyleScore = 1;
  else if (career.workStyles.includes("hybrid")) workStyleScore = 0.55;

  const total = skillScore * 0.35 + interestScore * 0.3 + personalityScore * 0.25 + workStyleScore * 0.1;

  return {
    career, total, skillScore, interestScore, personalityScore, workStyleScore,
    matchedSkills, gapSkills: career.requiredSkills.filter((rs) => !matchedSkills.includes(rs)),
  };
}

function personalityLabel(value, lowLabel, highLabel) {
  if (value <= 20) return `Strongly ${lowLabel}`;
  if (value <= 40) return `Mostly ${lowLabel}`;
  if (value <= 60) return "Balanced";
  if (value <= 80) return `Mostly ${highLabel}`;
  return `Strongly ${highLabel}`;
}

function buildNextSteps(top1, matchedSkills, gapSkills) {
  const skill = gapSkills[0] || top1.career.requiredSkills[0];
  const known = matchedSkills.slice(0, 3).join(", ") || top1.career.requiredSkills[0];
  return [
    `Build one portfolio project that applies ${top1.career.title} skills end-to-end, and document it publicly (GitHub, Behance, or a personal site).`,
    `Close your top skill gap — ${skill} — using the roadmap resource above within the next 60 days.`,
    `Earn one recognized certification related to ${skill} to strengthen your resume and signal commitment.`,
    `Pursue an internship, freelance project, or volunteer assignment in ${top1.career.category} to gain applied, referenceable experience.`,
    `Join 2–3 active communities (LinkedIn groups, Slack/Discord servers, local meetups) in ${top1.career.category} and reach out to 5 professionals for informational interviews.`,
    `Refresh your resume and LinkedIn headline to foreground ${known}, and your target role of ${top1.career.title}.`,
  ];
}

function buildHeuristicRecommendations(profile) {
  const scored = CAREERS.map((c) => scoreCareer(c, profile)).sort((a, b) => b.total - a.total);
  const top5 = scored.slice(0, 5);
  const alt = scored.slice(5, 8);

  const topCareers = top5.map((s) => {
    const local = localizeSalary(s.career.salaryUSD.mid, profile.location);
    return {
      title: s.career.title,
      category: s.career.category,
      summary: s.career.summary,
      matchPercent: Math.round(s.total * 100),
      requiredSkills: s.career.requiredSkills,
      matchedSkills: s.matchedSkills,
      gapSkills: s.gapSkills,
      roadmap: s.gapSkills.slice(0, 5).map((skill) => ({ skill, resources: resourceFor(skill) })),
      salary: {
        entryUSD: s.career.salaryUSD.entry, midUSD: s.career.salaryUSD.mid, seniorUSD: s.career.salaryUSD.senior,
        localEntry: localizeSalary(s.career.salaryUSD.entry, profile.location),
        localMid: localizeSalary(s.career.salaryUSD.mid, profile.location),
        localSenior: localizeSalary(s.career.salaryUSD.senior, profile.location),
      },
      demand: s.career.demand,
      companies: s.career.companies,
      roles: s.career.roles,
      education: s.career.education,
      personality: {
        score: Math.round(s.personalityScore * 100),
        reasoning: s.career.personalityDesc,
      },
    };
  });

  return {
    topCareers,
    alternatives: alt.map((s) => ({
      title: s.career.title, category: s.career.category, summary: s.career.summary,
      matchPercent: Math.round(s.total * 100),
    })),
    nextSteps: buildNextSteps(top5[0], top5[0].matchedSkills, top5[0].gapSkills),
    source: "engine",
  };
}

/* ------------------------- GEMINI INTEGRATION (via local backend) ------------------------- */
/* The prompt is built and the Gemini API is called server-side in /backend/server.js, so the
   API key never has to live in the browser. The frontend just POSTs the profile and gets back
   already-normalized results. */

async function generateWithGemini(profile) {
  const res = await fetch(`${API_BASE_URL}/api/recommendations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Backend request failed (${res.status})`);
  }
  return res.json();
}

/* ------------------------- GLOBAL STYLE ------------------------- */

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

      .cc-root { --ink:#161B33; --canvas:#EEF1F7; --surface:#FFFFFF; --gold:#C9962C; --goldSoft:#F3E3C3;
        --teal:#1F7A6C; --tealSoft:#DCEEEA; --rust:#C1543C; --rustSoft:#F6DED7; --line:#D8DEEA; --muted:#6B7390;
        font-family:'Inter',sans-serif; color:var(--ink); background:var(--canvas); min-height:100vh; }
      .cc-root * { box-sizing:border-box; }
      .cc-display { font-family:'Fraunces',serif; }
      .cc-mono { font-family:'IBM Plex Mono',monospace; }

      .cc-shell { max-width:1080px; margin:0 auto; padding:32px 20px 80px; }

      /* Header */
      .cc-brand { display:flex; align-items:center; gap:10px; margin-bottom:28px; }
      .cc-brand-mark { width:38px; height:38px; border-radius:50%; background:var(--ink); display:flex; align-items:center; justify-content:center; color:var(--gold); flex-shrink:0; }
      .cc-brand-text { font-size:20px; font-weight:600; letter-spacing:0.01em; }
      .cc-brand-sub { font-size:12px; color:var(--muted); letter-spacing:0.08em; text-transform:uppercase; }

      /* Stepper / trail */
      .cc-trail { display:flex; align-items:flex-start; justify-content:space-between; position:relative; margin:8px 0 40px; }
      .cc-trail::before { content:''; position:absolute; top:17px; left:18px; right:18px; height:1px; background-image:linear-gradient(to right, var(--line) 60%, transparent 0%); background-size:8px 1px; background-repeat:repeat-x; z-index:0; }
      .cc-trail-step { position:relative; z-index:1; display:flex; flex-direction:column; align-items:center; gap:8px; flex:1; }
      .cc-trail-dot { width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:var(--surface); border:1.5px solid var(--line); color:var(--muted); font-family:'IBM Plex Mono',monospace; font-size:13px; transition:all .25s ease; }
      .cc-trail-dot.done { background:var(--ink); border-color:var(--ink); color:var(--gold); }
      .cc-trail-dot.current { border-color:var(--gold); color:var(--ink); box-shadow:0 0 0 4px var(--goldSoft); }
      .cc-trail-label { font-size:11px; color:var(--muted); text-align:center; max-width:78px; letter-spacing:0.02em; }
      .cc-trail-label.active { color:var(--ink); font-weight:600; }

      /* Cards / panels */
      .cc-panel { background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:32px; box-shadow:0 1px 2px rgba(22,27,51,0.04); }
      .cc-eyebrow { font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:var(--gold); margin-bottom:8px; display:block; }
      .cc-h1 { font-family:'Fraunces',serif; font-size:30px; font-weight:600; margin:0 0 6px; line-height:1.15; }
      .cc-h2 { font-family:'Fraunces',serif; font-size:22px; font-weight:600; margin:0 0 4px; }
      .cc-p-muted { color:var(--muted); font-size:14.5px; line-height:1.5; margin:0 0 24px; }

      /* Form fields */
      .cc-field { margin-bottom:22px; }
      .cc-label { display:block; font-size:13px; font-weight:600; margin-bottom:8px; color:var(--ink); }
      .cc-label-icon { display:inline-flex; align-items:center; gap:7px; }
      .cc-input, .cc-select { width:100%; padding:12px 14px; border-radius:9px; border:1.5px solid var(--line); background:var(--surface); font-family:'Inter',sans-serif; font-size:14.5px; color:var(--ink); outline:none; transition:border-color .15s; }
      .cc-input:focus, .cc-select:focus { border-color:var(--gold); }
      .cc-hint { font-size:12px; color:var(--muted); margin-top:6px; }
      .cc-error { font-size:12px; color:var(--rust); margin-top:6px; }
      .cc-row2 { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
      @media (max-width:600px){ .cc-row2 { grid-template-columns:1fr; } }

      /* Chips */
      .cc-chip-grid { display:flex; flex-wrap:wrap; gap:9px; }
      .cc-chip { padding:9px 15px; border-radius:999px; border:1.5px solid var(--line); background:var(--surface); font-size:13.5px; cursor:pointer; transition:all .15s; user-select:none; color:var(--ink); }
      .cc-chip:hover { border-color:var(--gold); }
      .cc-chip.selected { background:var(--ink); border-color:var(--ink); color:var(--gold); }
      .cc-chip.gap { background:var(--rustSoft); border-color:var(--rustSoft); color:var(--rust); font-weight:600; }
      .cc-chip.matched { background:var(--tealSoft); border-color:var(--tealSoft); color:var(--teal); font-weight:600; }
      .cc-chip.static { cursor:default; }
      .cc-skill-chip { display:inline-flex; align-items:center; gap:6px; padding:7px 12px; border-radius:8px; background:var(--canvas); font-size:13px; }
      .cc-skill-chip button { background:none; border:none; cursor:pointer; color:var(--muted); display:flex; }

      /* Work style cards */
      .cc-style-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
      @media (max-width:600px){ .cc-style-grid { grid-template-columns:1fr; } }
      .cc-style-card { border:1.5px solid var(--line); border-radius:12px; padding:20px 16px; text-align:center; cursor:pointer; transition:all .15s; background:var(--surface); }
      .cc-style-card:hover { border-color:var(--gold); }
      .cc-style-card.selected { border-color:var(--ink); background:var(--ink); color:#fff; }
      .cc-style-card.selected .cc-style-icon { color:var(--gold); }
      .cc-style-icon { margin-bottom:8px; }

      /* Slider */
      .cc-slider-wrap { margin-bottom:26px; }
      .cc-slider-labels { display:flex; justify-content:space-between; font-size:12.5px; color:var(--muted); margin-bottom:10px; }
      .cc-slider { width:100%; accent-color:var(--gold); height:4px; }
      .cc-slider-value { text-align:center; font-family:'IBM Plex Mono',monospace; font-size:12.5px; color:var(--ink); margin-top:8px; font-weight:600; }

      /* Buttons */
      .cc-btn-row { display:flex; justify-content:space-between; align-items:center; margin-top:32px; gap:12px; }
      .cc-btn { display:inline-flex; align-items:center; gap:8px; padding:13px 24px; border-radius:9px; border:none; font-size:14.5px; font-weight:600; cursor:pointer; transition:all .15s; font-family:'Inter',sans-serif; }
      .cc-btn-primary { background:var(--ink); color:#fff; }
      .cc-btn-primary:hover:not(:disabled) { background:#232B52; }
      .cc-btn-primary:disabled { opacity:0.4; cursor:not-allowed; }
      .cc-btn-ghost { background:transparent; color:var(--ink); border:1.5px solid var(--line); }
      .cc-btn-ghost:hover { border-color:var(--ink); }
      .cc-btn-gold { background:var(--gold); color:#fff; }
      .cc-btn-gold:hover { background:#B4842A; }

      /* Toggle */
      .cc-toggle-row { display:flex; align-items:center; justify-content:space-between; padding:16px 18px; border:1.5px solid var(--line); border-radius:10px; margin-bottom:14px; background:var(--surface); }
      .cc-switch { position:relative; width:44px; height:24px; border-radius:99px; background:var(--line); cursor:pointer; transition:background .2s; flex-shrink:0; }
      .cc-switch.on { background:var(--gold); }
      .cc-switch-knob { position:absolute; top:2px; left:2px; width:20px; height:20px; border-radius:50%; background:#fff; transition:left .2s; box-shadow:0 1px 2px rgba(0,0,0,.2); }
      .cc-switch.on .cc-switch-knob { left:22px; }

      /* Loading */
      .cc-loading { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:100px 20px; text-align:center; }
      .cc-spin { animation:cc-spin 1s linear infinite; }
      @keyframes cc-spin { to { transform:rotate(360deg); } }

      /* Results hero */
      .cc-hero { background:var(--ink); border-radius:18px; padding:40px 36px; color:#fff; position:relative; overflow:hidden; margin-bottom:28px; }
      .cc-hero-compass { position:absolute; right:-40px; top:-40px; opacity:0.12; }
      .cc-hero-eyebrow { font-family:'IBM Plex Mono',monospace; color:var(--gold); font-size:12px; letter-spacing:0.14em; text-transform:uppercase; margin-bottom:10px; display:block; }
      .cc-hero h1 { font-family:'Fraunces',serif; font-size:32px; margin:0 0 10px; }
      .cc-hero p { color:#C7CCE0; font-size:15px; max-width:560px; line-height:1.55; margin:0; }
      .cc-warning-banner { display:flex; gap:10px; align-items:flex-start; background:var(--rustSoft); color:var(--rust); padding:14px 16px; border-radius:10px; font-size:13.5px; margin-bottom:24px; }

      /* Career card */
      .cc-career-card { background:var(--surface); border:1px solid var(--line); border-radius:16px; padding:0; margin-bottom:22px; overflow:hidden; }
      .cc-career-head { display:flex; gap:20px; align-items:center; padding:24px 26px; cursor:pointer; }
      .cc-career-rank { font-family:'IBM Plex Mono',monospace; font-size:12px; color:var(--gold); font-weight:700; width:22px; }
      .cc-career-title-block { flex:1; min-width:0; }
      .cc-career-title { font-family:'Fraunces',serif; font-size:20px; font-weight:600; margin:0 0 4px; }
      .cc-career-cat { font-size:12.5px; color:var(--muted); }
      .cc-career-body { padding:0 26px 28px; border-top:1px solid var(--line); }
      .cc-section-title { display:flex; align-items:center; gap:8px; font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--ink); margin:26px 0 14px; }
      .cc-section-title svg { color:var(--gold); }
      .cc-two-col { display:grid; grid-template-columns:1fr 1fr; gap:26px; }
      @media (max-width:700px){ .cc-two-col { grid-template-columns:1fr; } }
      .cc-roadmap-item { display:flex; gap:12px; padding:12px 0; border-bottom:1px solid var(--line); }
      .cc-roadmap-item:last-child { border-bottom:none; }
      .cc-roadmap-skill { font-weight:600; font-size:13.5px; margin-bottom:3px; }
      .cc-roadmap-res { font-size:12.5px; color:var(--muted); }
      .cc-salary-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-top:6px; }
      @media (max-width:600px){ .cc-salary-grid { grid-template-columns:1fr; } }
      .cc-salary-box { background:var(--canvas); border-radius:10px; padding:16px; text-align:center; }
      .cc-salary-tier { font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:var(--muted); margin-bottom:6px; }
      .cc-salary-local { font-family:'IBM Plex Mono',monospace; font-weight:700; font-size:16px; }
      .cc-salary-global { font-family:'IBM Plex Mono',monospace; font-size:11.5px; color:var(--muted); margin-top:3px; }
      .cc-demand-badge { display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border-radius:8px; font-size:12.5px; font-weight:700; }
      .cc-demand-badge.rapid { background:var(--tealSoft); color:var(--teal); }
      .cc-demand-badge.steady { background:var(--goldSoft); color:#8A6416; }
      .cc-demand-badge.stable { background:#E9ECF3; color:var(--muted); }
      .cc-demand-badge.evolving { background:var(--rustSoft); color:var(--rust); }
      .cc-tag-list { display:flex; flex-wrap:wrap; gap:8px; }
      .cc-tag { background:var(--canvas); padding:6px 12px; border-radius:7px; font-size:12.5px; }
      .cc-personality-score { display:flex; align-items:center; gap:16px; background:var(--canvas); border-radius:12px; padding:18px 20px; }

      .cc-alt-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
      @media (max-width:700px){ .cc-alt-grid { grid-template-columns:1fr; } }
      .cc-alt-card { border:1px solid var(--line); border-radius:12px; padding:18px; background:var(--surface); }
      .cc-alt-match { font-family:'IBM Plex Mono',monospace; color:var(--gold); font-weight:700; font-size:13px; }

      .cc-steps-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
      .cc-steps-list li { display:flex; gap:12px; align-items:flex-start; font-size:14px; line-height:1.5; }
      .cc-steps-list .cc-step-num { flex-shrink:0; width:26px; height:26px; border-radius:50%; background:var(--ink); color:var(--gold); font-family:'IBM Plex Mono',monospace; font-size:12px; display:flex; align-items:center; justify-content:center; font-weight:700; }

      .cc-footer-actions { display:flex; gap:12px; justify-content:center; margin-top:36px; flex-wrap:wrap; }

      /* Print styles for PDF export */
      @media print {
        .cc-no-print { display:none !important; }
        .cc-root { background:#fff; }
        .cc-shell { max-width:100%; padding:0; }
        .cc-hero { background:#161B33 !important; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
        .cc-career-card { break-inside:avoid; border:1px solid #ccc; margin-bottom:16px; }
        .cc-career-body { display:block !important; }
      }
    `}</style>
  );
}

/* ------------------------- SMALL COMPONENTS ------------------------- */

function Trail({ step, labels }) {
  return (
    <div className="cc-trail cc-no-print">
      {labels.map((label, i) => (
        <div className="cc-trail-step" key={label}>
          <div className={`cc-trail-dot ${i < step ? "done" : i === step ? "current" : ""}`}>
            {i < step ? <Check size={15} /> : i + 1}
          </div>
          <div className={`cc-trail-label ${i === step ? "active" : ""}`}>{label}</div>
        </div>
      ))}
    </div>
  );
}

function MatchDial({ percent, size = 88, label }) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  const color = percent >= 75 ? "var(--teal)" : percent >= 50 ? "var(--gold)" : "var(--rust)";
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span className="cc-mono" style={{ fontSize: size > 70 ? 18 : 14, fontWeight: 700 }}>{percent}%</span>
        {label && <span style={{ fontSize: 9.5, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</span>}
      </div>
    </div>
  );
}

function TagInput({ values, onChange, placeholder }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  return (
    <div>
      <div style={{ display: "flex", gap: 10 }}>
        <input className="cc-input" value={draft} placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <button type="button" className="cc-btn cc-btn-ghost" onClick={add}><Plus size={16} />Add</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {values.map((v) => (
          <span className="cc-skill-chip" key={v}>{v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))}><X size={13} /></button>
          </span>
        ))}
      </div>
    </div>
  );
}

function ChipSelect({ options, values, onChange, max = 6 }) {
  const toggle = (id) => {
    if (values.includes(id)) onChange(values.filter((v) => v !== id));
    else if (values.length < max) onChange([...values, id]);
  };
  return (
    <div className="cc-chip-grid">
      {options.map((o) => (
        <div key={o.id} className={`cc-chip ${values.includes(o.id) ? "selected" : ""}`} onClick={() => toggle(o.id)}>
          {o.label}
        </div>
      ))}
    </div>
  );
}

function Slider({ value, onChange, low, high }) {
  return (
    <div className="cc-slider-wrap">
      <div className="cc-slider-labels"><span>{low}</span><span>{high}</span></div>
      <input type="range" min="0" max="100" value={value} className="cc-slider" onChange={(e) => onChange(Number(e.target.value))} />
      <div className="cc-slider-value">{personalityLabel(value, low, high)}</div>
    </div>
  );
}

function demandBadgeClass(trend) {
  const t = trend.toLowerCase();
  if (t.includes("rapid")) return "rapid";
  if (t.includes("steady")) return "steady";
  if (t.includes("evolving")) return "evolving";
  return "stable";
}
function demandIcon(trend) {
  const t = trend.toLowerCase();
  if (t.includes("rapid") || t.includes("steady")) return <TrendingUp size={13} />;
  if (t.includes("evolving")) return <Minus size={13} />;
  return <Minus size={13} />;
}

/* ------------------------- CAREER CARD ------------------------- */

function CareerCard({ career, rank, expanded, onToggle }) {
  return (
    <div className="cc-career-card">
      <div className="cc-career-head" onClick={onToggle}>
        <span className="cc-career-rank cc-mono">{String(rank).padStart(2, "0")}</span>
        <MatchDial percent={career.matchPercent} size={64} />
        <div className="cc-career-title-block">
          <h3 className="cc-career-title">{career.title}</h3>
          <div className="cc-career-cat">{career.category} · {career.summary}</div>
        </div>
        <ChevronRight size={20} style={{ transform: expanded ? "rotate(90deg)" : "none", transition: "transform .2s", color: "var(--muted)", flexShrink: 0 }} />
      </div>

      {expanded && (
        <div className="cc-career-body">
          <div className="cc-two-col">
            <div>
              <div className="cc-section-title"><Target size={15} />Required Skills & Gap Analysis</div>
              <div className="cc-chip-grid">
                {career.requiredSkills.map((s) => (
                  <span key={s} className={`cc-chip static ${career.matchedSkills.includes(s) ? "matched" : "gap"}`}>{s}</span>
                ))}
              </div>
              <p className="cc-hint" style={{ marginTop: 10 }}>
                <span style={{ color: "var(--teal)", fontWeight: 600 }}>{career.matchedSkills.length} matched</span> · <span style={{ color: "var(--rust)", fontWeight: 600 }}>{career.gapSkills.length} to develop</span>
              </p>
            </div>
            <div>
              <div className="cc-section-title"><Brain size={15} />Personality Compatibility</div>
              <div className="cc-personality-score">
                <MatchDial percent={career.personality.score} size={56} />
                <p style={{ fontSize: 13.5, lineHeight: 1.5, margin: 0 }}>{career.personality.reasoning}</p>
              </div>
            </div>
          </div>

          <div className="cc-section-title"><BookOpen size={15} />Learning Roadmap</div>
          {career.roadmap.length === 0 ? (
            <p className="cc-hint">You already cover the core required skills — focus on advanced specialization and portfolio depth.</p>
          ) : career.roadmap.map((r) => (
            <div className="cc-roadmap-item" key={r.skill}>
              <BookOpen size={15} style={{ color: "var(--gold)", marginTop: 2, flexShrink: 0 }} />
              <div>
                <div className="cc-roadmap-skill">{r.skill}</div>
                <div className="cc-roadmap-res">{(r.resources || []).map((res) => `${res.name} — ${res.provider}`).join(" · ")}</div>
              </div>
            </div>
          ))}

          <div className="cc-section-title"><Award size={15} />Salary Range</div>
          <div className="cc-salary-grid">
            {[["Entry", career.salary.localEntry, career.salary.entryUSD], ["Mid", career.salary.localMid, career.salary.midUSD], ["Senior", career.salary.localSenior, career.salary.seniorUSD]].map(([tier, local, usd]) => (
              <div className="cc-salary-box" key={tier}>
                <div className="cc-salary-tier">{tier}</div>
                <div className="cc-salary-local">{formatMoney(local.value, local.symbol)}</div>
                <div className="cc-salary-global">≈ ${usd.toLocaleString("en-US")} global</div>
              </div>
            ))}
          </div>
          <p className="cc-hint">Estimates are illustrative annual figures for orientation — verify against current local job postings.</p>

          <div className="cc-two-col">
            <div>
              <div className="cc-section-title"><TrendingUp size={15} />Demand & Growth Outlook (5–10 yrs)</div>
              <span className={`cc-demand-badge ${demandBadgeClass(career.demand.trend)}`}>{demandIcon(career.demand.trend)}{career.demand.trend} · {career.demand.cagr}</span>
              <p style={{ fontSize: 13.5, marginTop: 12, lineHeight: 1.5 }}>{career.demand.outlook}</p>
            </div>
            <div>
              <div className="cc-section-title"><Building2 size={15} />Target Companies & Roles</div>
              <div className="cc-tag-list" style={{ marginBottom: 10 }}>
                {career.companies.map((c) => <span className="cc-tag" key={c}>{c}</span>)}
              </div>
              <div className="cc-tag-list">
                {career.roles.map((r) => <span className="cc-tag" key={r} style={{ background: "var(--goldSoft)", color: "#8A6416" }}>{r}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------- RESULTS DASHBOARD ------------------------- */

function ResultsDashboard({ profile, results, onRestart, aiError }) {
  const [expandedId, setExpandedId] = useState(0);
  const printRef = useRef(null);

  const chartData = results.topCareers.map((c) => ({ name: c.title.length > 16 ? c.title.slice(0, 15) + "…" : c.title, match: c.matchPercent }));
  const top1 = results.topCareers[0];

  return (
    <div ref={printRef}>
      <div className="cc-hero">
        <Compass size={220} className="cc-hero-compass" />
        <span className="cc-hero-eyebrow">Your Career Compass Report</span>
        <h1>{profile.name}, here's where your profile points.</h1>
        <p>Based on your skills, interests, personality, and preferences, we've charted your top {results.topCareers.length} best-fit careers — complete with skill gaps, learning roadmaps, salary outlook, and next steps.</p>
      </div>

      {aiError && (
        <div className="cc-warning-banner cc-no-print">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>{aiError}</div>
        </div>
      )}

      <div className="cc-panel" style={{ marginBottom: 28 }}>
        <div className="cc-eyebrow">Overview</div>
        <h2 className="cc-h2">Top 5 Career Match Scores</h2>
        <p className="cc-p-muted">A snapshot of how closely each recommended path aligns with your overall profile.</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E4E8F1" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6B7390" }} interval={0} angle={-12} textAnchor="end" height={55} />
            <YAxis tick={{ fontSize: 11, fill: "#6B7390" }} domain={[0, 100]} />
            <Tooltip formatter={(v) => [`${v}%`, "Match"]} contentStyle={{ fontFamily: "Inter", fontSize: 13, borderRadius: 8, border: "1px solid #D8DEEA" }} />
            <Bar dataKey="match" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, idx) => (
                <Cell key={idx} fill={idx === 0 ? "#C9962C" : "#1B2340"} fillOpacity={idx === 0 ? 1 : 0.75 - idx * 0.08} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginBottom: 10 }}>
        <div className="cc-eyebrow" style={{ marginLeft: 4 }}>Recommendations</div>
        <h2 className="cc-h2" style={{ marginLeft: 4, marginBottom: 18 }}>Top 5 Best-Fit Careers</h2>
      </div>
      {results.topCareers.map((c, i) => (
        <CareerCard key={c.title + i} career={c} rank={i + 1} expanded={expandedId === i} onToggle={() => setExpandedId(expandedId === i ? -1 : i)} />
      ))}

      <div className="cc-panel" style={{ marginBottom: 28 }}>
        <div className="cc-eyebrow">Keep Options Open</div>
        <h2 className="cc-h2">Alternative / Backup Careers</h2>
        <p className="cc-p-muted">Solid secondary paths aligned with your profile, worth keeping on your radar.</p>
        <div className="cc-alt-grid">
          {results.alternatives.map((a) => (
            <div className="cc-alt-card" key={a.title}>
              <div className="cc-alt-match">{a.matchPercent}% match</div>
              <div style={{ fontFamily: "Fraunces,serif", fontWeight: 600, fontSize: 16, margin: "6px 0 4px" }}>{a.title}</div>
              <div style={{ fontSize: 12.5, color: "var(--muted)" }}>{a.category}</div>
              <div style={{ fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{a.summary}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="cc-panel">
        <div className="cc-eyebrow">Action Plan</div>
        <h2 className="cc-h2"><Rocket size={20} style={{ verticalAlign: "-3px", marginRight: 8, color: "var(--gold)" }} />Actionable Next Steps</h2>
        <p className="cc-p-muted">Concrete moves to close the gap toward {top1.title} over the next 3–6 months.</p>
        <ul className="cc-steps-list">
          {results.nextSteps.map((s, i) => (
            <li key={i}><span className="cc-step-num">{i + 1}</span><span>{s}</span></li>
          ))}
        </ul>
      </div>

      <div className="cc-footer-actions cc-no-print">
        <button className="cc-btn cc-btn-gold" onClick={() => window.print()}><Download size={16} />Download PDF Report</button>
        <button className="cc-btn cc-btn-ghost" onClick={onRestart}><RefreshCw size={16} />Start Over</button>
      </div>
    </div>
  );
}

/* ------------------------- MAIN APP ------------------------- */

const STEP_LABELS = ["Personal", "Education", "Skills", "Interests", "Personality", "Work Style", "Review"];

export default function App() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [profile, setProfile] = useState({
    name: "", age: "", location: "",
    education: "Bachelor's Degree", fieldOfStudy: "",
    skills: [], interests: [],
    introExtro: 50, analyticalCreative: 50,
    workStyle: "hybrid",
    useAI: false,
  });

  const set = (patch) => setProfile((p) => ({ ...p, ...patch }));

  const canNext = useMemo(() => {
    if (step === 0) return profile.name.trim().length > 1 && String(profile.age).trim().length > 0 && profile.location.trim().length > 1;
    if (step === 1) return profile.education.length > 0;
    if (step === 2) return profile.skills.length >= 2;
    if (step === 3) return profile.interests.length >= 1;
    return true;
  }, [step, profile]);

  const handleGenerate = async () => {
    setLoading(true);
    setAiError(null);
    let res;
    try {
      if (profile.useAI) {
        res = await generateWithGemini(profile);
      } else {
        res = buildHeuristicRecommendations(profile);
      }
    } catch (e) {
      console.error(e);
      res = buildHeuristicRecommendations(profile);
      setAiError("AI-powered analysis couldn't complete (check that the backend server is running, then try again), so we've shown results from the built-in recommendation engine instead.");
    }
    setResults(res);
    setLoading(false);
    setStep(7);
  };

  const restart = () => {
    setResults(null); setAiError(null); setStep(0);
    setProfile({ name: "", age: "", location: "", education: "Bachelor's Degree", fieldOfStudy: "", skills: [], interests: [], introExtro: 50, analyticalCreative: 50, workStyle: "hybrid", useAI: false });
  };

  return (
    <div className="cc-root">
      <GlobalStyles />
      <div className="cc-shell">
        <div className="cc-brand cc-no-print">
          <div className="cc-brand-mark"><Compass size={20} /></div>
          <div>
            <div className="cc-brand-text cc-display">Career Compass</div>
            <div className="cc-brand-sub">Personalized Career Recommendation Engine</div>
          </div>
        </div>

        {step <= 6 && <Trail step={step} labels={STEP_LABELS} />}

        {loading && (
          <div className="cc-panel cc-loading">
            <Loader2 size={36} className="cc-spin" style={{ color: "var(--gold)", marginBottom: 18 }} />
            <h2 className="cc-h2">Charting your path…</h2>
            <p className="cc-p-muted">Analyzing skills, interests, and personality fit across career paths.</p>
          </div>
        )}

        {!loading && step === 0 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 1 of 7</span>
            <h1 className="cc-h1">Let's start with the basics</h1>
            <p className="cc-p-muted">Tell us a little about yourself so we can personalize your recommendations.</p>
            <div className="cc-field">
              <label className="cc-label cc-label-icon"><User size={15} />Full Name</label>
              <input className="cc-input" value={profile.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Ananya Sharma" />
            </div>
            <div className="cc-row2">
              <div className="cc-field">
                <label className="cc-label">Age</label>
                <input className="cc-input" type="number" min="14" max="80" value={profile.age} onChange={(e) => set({ age: e.target.value })} placeholder="e.g. 24" />
              </div>
              <div className="cc-field">
                <label className="cc-label cc-label-icon"><MapPin size={15} />Location (City, Country)</label>
                <input className="cc-input" value={profile.location} onChange={(e) => set({ location: e.target.value })} placeholder="e.g. Ahmedabad, India" />
              </div>
            </div>
          </div>
        )}

        {!loading && step === 1 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 2 of 7</span>
            <h1 className="cc-h1">Educational qualifications</h1>
            <p className="cc-p-muted">This helps us calibrate realistic career entry points and roadmaps.</p>
            <div className="cc-field">
              <label className="cc-label cc-label-icon"><GraduationCap size={15} />Highest Qualification</label>
              <select className="cc-select" value={profile.education} onChange={(e) => set({ education: e.target.value })}>
                {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="cc-field">
              <label className="cc-label">Field of Study (optional)</label>
              <input className="cc-input" value={profile.fieldOfStudy} onChange={(e) => set({ fieldOfStudy: e.target.value })} placeholder="e.g. Computer Science, Commerce, Biology" />
            </div>
          </div>
        )}

        {!loading && step === 2 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 3 of 7</span>
            <h1 className="cc-h1">Your current skills</h1>
            <p className="cc-p-muted">Add at least 2 skills — technical, creative, or soft skills all count. Press Enter or Add after each one.</p>
            <TagInput values={profile.skills} onChange={(skills) => set({ skills })} placeholder="e.g. Python, Public Speaking, Figma" />
            {profile.skills.length > 0 && profile.skills.length < 2 && <p className="cc-error">Add at least one more skill to continue.</p>}
          </div>
        )}

        {!loading && step === 3 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 4 of 7</span>
            <h1 className="cc-h1">Areas of interest</h1>
            <p className="cc-p-muted">Select up to 6 areas that genuinely excite you.</p>
            <ChipSelect options={INTEREST_OPTIONS} values={profile.interests} onChange={(interests) => set({ interests })} max={6} />
          </div>
        )}

        {!loading && step === 4 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 5 of 7</span>
            <h1 className="cc-h1">Personality traits</h1>
            <p className="cc-p-muted">Slide toward whichever side feels more natural to you day-to-day.</p>
            <Slider value={profile.introExtro} onChange={(v) => set({ introExtro: v })} low="Introvert" high="Extrovert" />
            <Slider value={profile.analyticalCreative} onChange={(v) => set({ analyticalCreative: v })} low="Analytical" high="Creative" />
          </div>
        )}

        {!loading && step === 5 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 6 of 7</span>
            <h1 className="cc-h1">Preferred work style</h1>
            <p className="cc-p-muted">Pick the setup you'd thrive in most.</p>
            <div className="cc-style-grid">
              {[{ id: "remote", label: "Remote", icon: <Home size={22} /> }, { id: "hybrid", label: "Hybrid", icon: <Laptop size={22} /> }, { id: "office", label: "Office", icon: <Building size={22} /> }].map((o) => (
                <div key={o.id} className={`cc-style-card ${profile.workStyle === o.id ? "selected" : ""}`} onClick={() => set({ workStyle: o.id })}>
                  <div className="cc-style-icon">{o.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{o.label}</div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 30 }}>
              <div className="cc-toggle-row">
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}><Sparkles size={14} style={{ verticalAlign: "-2px", marginRight: 6, color: "var(--gold)" }} />Use AI-powered analysis (Gemini)</div>
                  <div className="cc-hint">Off by default, you'll get results from the built-in recommendation engine. When on, this calls your local backend server, which uses the Gemini API key configured there.</div>
                </div>
                <div className={`cc-switch ${profile.useAI ? "on" : ""}`} onClick={() => set({ useAI: !profile.useAI })}><div className="cc-switch-knob" /></div>
              </div>
            </div>
          </div>
        )}

        {!loading && step === 6 && (
          <div className="cc-panel">
            <span className="cc-eyebrow">Step 7 of 7</span>
            <h1 className="cc-h1">Review your profile</h1>
            <p className="cc-p-muted">Confirm the details below, then generate your recommendations.</p>
            <div className="cc-two-col" style={{ marginBottom: 10 }}>
              <div>
                <div className="cc-section-title" style={{ marginTop: 0 }}><User size={15} />Personal</div>
                <p style={{ fontSize: 13.5 }}>{profile.name}, {profile.age} · {profile.location}</p>
                <div className="cc-section-title"><GraduationCap size={15} />Education</div>
                <p style={{ fontSize: 13.5 }}>{profile.education}{profile.fieldOfStudy ? ` in ${profile.fieldOfStudy}` : ""}</p>
                <div className="cc-section-title"><Laptop size={15} />Work Style</div>
                <p style={{ fontSize: 13.5, textTransform: "capitalize" }}>{profile.workStyle}</p>
              </div>
              <div>
                <div className="cc-section-title" style={{ marginTop: 0 }}><Target size={15} />Skills</div>
                <div className="cc-tag-list">{profile.skills.map((s) => <span className="cc-tag" key={s}>{s}</span>)}</div>
                <div className="cc-section-title"><Sparkles size={15} />Interests</div>
                <div className="cc-tag-list">{profile.interests.map((i) => <span className="cc-tag" key={i}>{INTEREST_OPTIONS.find((o) => o.id === i)?.label}</span>)}</div>
              </div>
            </div>
            <div className="cc-section-title"><Brain size={15} />Personality</div>
            <p style={{ fontSize: 13.5 }}>{personalityLabel(profile.introExtro, "Introvert", "Extrovert")} · {personalityLabel(profile.analyticalCreative, "Analytical", "Creative")}</p>
            {profile.useAI && (
              <p className="cc-hint" style={{ marginTop: 10 }}><Sparkles size={13} style={{ verticalAlign: "-2px", marginRight: 4, color: "var(--gold)" }} />AI-powered analysis via Gemini is enabled.</p>
            )}
          </div>
        )}

        {!loading && step <= 6 && (
          <div className="cc-btn-row cc-no-print">
            <button className="cc-btn cc-btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ChevronLeft size={16} />Back</button>
            {step < 6 ? (
              <button className="cc-btn cc-btn-primary" disabled={!canNext} onClick={() => setStep(step + 1)}>Next<ChevronRight size={16} /></button>
            ) : (
              <button className="cc-btn cc-btn-primary" onClick={handleGenerate}><Sparkles size={16} />Generate My Recommendations</button>
            )}
          </div>
        )}

        {!loading && step === 7 && results && (
          <ResultsDashboard profile={profile} results={results} onRestart={restart} aiError={aiError} />
        )}
      </div>
    </div>
  );
}
