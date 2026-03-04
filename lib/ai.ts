import { AnalysisResult, Job, SampleTemplate } from "@/lib/types";

export const normalizeWords = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export const analyseCvAgainstJob = (cvText: string, job: Job): AnalysisResult => {
  const cvWords = new Set(normalizeWords(cvText));
  const keywords = [...job.techStack, ...job.tags, job.title, job.role]
    .map((item) => item.toLowerCase())
    .flatMap((item) => item.split(/\s+/));

  const uniqueKeywords = Array.from(new Set(keywords));
  const overlap = uniqueKeywords.filter((keyword) => cvWords.has(keyword));
  const missing = uniqueKeywords.filter((keyword) => !cvWords.has(keyword));

  const baseScore = Math.round((overlap.length / Math.max(uniqueKeywords.length, 1)) * 100);
  const score = Math.min(96, Math.max(22, baseScore));

  return {
    score,
    overlap,
    missing,
    notes: [
      "No hiring outcomes are guaranteed. This score is guidance only.",
      "Your CV content is processed in-session and not stored by default.",
      "Prioritize missing terms where they reflect real experience."
    ]
  };
};

export const buildSampleTemplate = (job: Job): SampleTemplate => ({
  heading: `Sample CV Template - ${job.title}`,
  summary: `Sample CV Template - For Guidance Only. Tailored for ${job.title} at ${job.company}. Replace every placeholder with verified experience.`,
  sections: [
    {
      title: "Professional Summary",
      content:
        "[Your Name] is a [X-year] professional focused on [job role focus]. Skilled in [top tools from role] and known for [relevant impact]."
    },
    {
      title: "Core Skills",
      content: `${job.techStack.join(", ")}, [Communication], [Collaboration], [Problem Solving]`
    },
    {
      title: "Experience Highlights",
      content:
        "- [Company], [Role], [Dates]: [Outcome metric]\n- [Company], [Role], [Dates]: [Outcome metric]\n- [Company], [Role], [Dates]: [Outcome metric]"
    },
    {
      title: "Education & Certifications",
      content: "[Degree / Qualification], [Institution], [Year]\n[Relevant certification]"
    }
  ]
});
