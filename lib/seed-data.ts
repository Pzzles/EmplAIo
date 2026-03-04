import { Job } from "@/lib/types";

const now = new Date().toISOString();

export const seedJobs: Job[] = [
  {
    id: "frontend-techcorp-jhb",
    title: "Front-End Developer",
    company: "TechCorp",
    location: "Johannesburg",
    description:
      "Build modern React and TypeScript interfaces for customer-facing web products with a strong focus on performance and UX polish.",
    role: "Engineering",
    experienceLevel: "Mid",
    techStack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    tags: ["Modern Web Apps", "3+ years", "UI Performance"],
    featured: true,
    externalApplyUrl: "https://example.com/techcorp-frontend",
    createdAt: now
  },
  {
    id: "data-analyst-dataworks-cpt",
    title: "Data Analyst",
    company: "DataWorks",
    location: "Cape Town",
    description:
      "Use SQL and Python to turn business data into clear dashboards, insights, and monthly reporting that informs high-impact decisions.",
    role: "Data",
    experienceLevel: "Mid",
    techStack: ["SQL", "Python", "Tableau", "Power BI"],
    tags: ["Dashboards", "Business Reporting", "2+ years"],
    featured: false,
    externalApplyUrl: "https://example.com/dataworks-analyst",
    createdAt: now
  },
  {
    id: "pm-buildright-dbn",
    title: "Project Manager",
    company: "BuildRight",
    location: "Durban",
    description:
      "Coordinate technical delivery across cross-functional teams using Agile and Scrum, ensuring roadmap milestones ship on time.",
    role: "Operations",
    experienceLevel: "Senior",
    techStack: ["Agile", "Scrum", "Jira", "Stakeholder Management"],
    tags: ["Technical Coordination", "5+ years", "Delivery"],
    featured: true,
    externalApplyUrl: "https://example.com/buildright-pm",
    createdAt: now
  }
];
