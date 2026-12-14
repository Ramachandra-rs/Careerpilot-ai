
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import AIButton from "@/components/resume/ai-button";

import {
  FileText,
  Save,
  Download,
  User,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Award,
  FolderKanban,
  Loader2,
  CheckCircle2,
  Sparkles,
  X,
} from "lucide-react";

type Resume = {
  full_name: string;
  job_title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  education: string;
  skills: string;
  experience: string;
  projects: string;
  certifications: string;
};

type AIAction =
  | "generate_summary"
  | "improve_summary"
  | "recommend_skills"
  | "improve_experience"
  | "improve_projects";

const initialResume: Resume = {
  full_name: "",
  job_title: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  summary: "",
  education: "",
  skills: "",
  experience: "",
  projects: "",
  certifications: "",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500";

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const personalFields = [
  {
    key: "full_name",
    label: "Full Name",
    placeholder: "Your full name",
  },
  {
    key: "job_title",
    label: "Professional Title",
    placeholder: "Software Developer",
  },
  {
    key: "email",
    label: "Email Address",
    placeholder: "you@example.com",
  },
  {
    key: "phone",
    label: "Phone Number",
    placeholder: "+91 XXXXX XXXXX",
  },
  {
    key: "location",
    label: "Location",
    placeholder: "Hyderabad, India",
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    placeholder: "https://linkedin.com/in/...",
  },
  {
    key: "github",
    label: "GitHub",
    placeholder: "https://github.com/...",
  },
] as const;

const sections = [
  {
    key: "summary",
    title: "Professional Summary",
    icon: FileText,
    placeholder:
      "Write a short professional introduction or generate one using AI...",
  },
  {
    key: "education",
    title: "Education",
    icon: GraduationCap,
    placeholder:
      "Degree, university, graduation year and CGPA...",
  },
  {
    key: "skills",
    title: "Technical Skills",
    icon: Code2,
    placeholder:
      "Python, Java, SQL, React, Git...",
  },
  {
    key: "experience",
    title: "Work Experience",
    icon: BriefcaseBusiness,
    placeholder:
      "Company, job title, duration and achievements...",
  },
  {
    key: "projects",
    title: "Projects",
    icon: FolderKanban,
    placeholder:
      "Project name, technologies and description...",
  },
  {
    key: "certifications",
    title: "Certifications",
    icon: Award,
    placeholder:
      "Certification name, provider and year...",
  },
] as const;

export default function ResumePage() {
  const router = useRouter();

  const [resume, setResume] =
    useState<Resume>(initialResume);

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [aiLoading, setAiLoading] =
    useState<AIAction | null>(null);

  const [suggestedSkills, setSuggestedSkills] =
    useState("");

  // Load existing resume from Neon

  useEffect(() => {
    async function loadResume() {
      try {
        const response = await fetch("/api/resume", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load resume.");
        }

        const data = await response.json();

        setResume({
          ...initialResume,
          ...data,
        });
      } catch (error) {
        setLoadFailed(true);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load resume."
        );
      } finally {
        setLoading(false);
      }
    }

    loadResume();
  }, [router]);

  // Update resume fields

  function updateField(
    key: keyof Resume,
    value: string
  ) {
    setResume((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
  }

  // Save resume to Neon database

  async function saveResume() {
    setError("");
    setMessage("");

    if (loadFailed) {
      setError(
        "Reload the page before saving your resume."
      );
      return;
    }

    if (!resume.full_name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/resume", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(resume),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save resume."
        );
      }

      setMessage("Resume saved successfully!");

      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save resume."
      );
    } finally {
      setSaving(false);
    }
  }

  // Gemini AI generation

  async function generateAI(action: AIAction) {
    if (aiLoading !== null || saving || loadFailed) {
      return;
    }

    setAiLoading(action);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/ai/resume", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          action,
          job_title: resume.job_title,
          summary: resume.summary,
          education: resume.education,
          skills: resume.skills,
          experience: resume.experience,
          projects: resume.projects,
          certifications: resume.certifications,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "AI generation failed."
        );
      }

      if (
        typeof data.content !== "string" ||
        !data.content.trim()
      ) {
        throw new Error(
          "AI returned an empty response."
        );
      }

      const content = data.content.trim();

      switch (action) {
        case "generate_summary":
        case "improve_summary":
          updateField("summary", content);
          break;

        case "recommend_skills":
          setSuggestedSkills(content);
          break;

        case "improve_experience":
          updateField("experience", content);
          break;

        case "improve_projects":
          updateField("projects", content);
          break;
      }

      setMessage(
        "AI generation successful! Review the content before saving."
      );

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "AI generation failed."
      );
    } finally {
      setAiLoading(null);
    }
  }

  // Download resume as PDF

  function downloadPDF() {
    setError("");

    if (!resume.full_name.trim()) {
      setError(
        "Enter your full name before downloading."
      );
      return;
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = 210;
    const margin = 18;
    const contentWidth = pageWidth - margin * 2;

    let y = 20;

    function ensureSpace(height: number) {
      if (y + height > 279) {
        doc.addPage();
        y = 18;
      }
    }

    function writeText(
      text: string,
      size = 10,
      bold = false
    ) {
      doc.setFont(
        "helvetica",
        bold ? "bold" : "normal"
      );

      doc.setFontSize(size);

      const lines: string[] = doc.splitTextToSize(
        text,
        contentWidth
      );

      const lineHeight = size * 0.45;

      for (const line of lines) {
        ensureSpace(lineHeight);

        doc.text(line, margin, y);

        y += lineHeight;
      }
    }

    // Resume heading

    doc.setTextColor(25, 40, 80);

    writeText(
      resume.full_name.toUpperCase(),
      20,
      true
    );

    y += 2;

    doc.setTextColor(80, 80, 80);

    if (resume.job_title) {
      writeText(resume.job_title, 12);
    }

    y += 3;

    const contact = [
      resume.email,
      resume.phone,
      resume.location,
    ]
      .filter(Boolean)
      .join(" | ");

    if (contact) {
      writeText(contact, 9);
    }

    if (resume.linkedin) {
      writeText(resume.linkedin, 9);
    }

    if (resume.github) {
      writeText(resume.github, 9);
    }

    y += 4;

    ensureSpace(12);

    doc.setDrawColor(35, 55, 100);

    doc.line(
      margin,
      y,
      pageWidth - margin,
      y
    );

    y += 8;

    // Resume content

    for (const section of sections) {
      const content = resume[section.key];

      if (!content.trim()) continue;

      ensureSpace(18);

      doc.setTextColor(25, 40, 80);

      writeText(
        section.title.toUpperCase(),
        12,
        true
      );

      y += 2;

      doc.setTextColor(45, 45, 45);

      writeText(content, 10);

      y += 6;
    }

    const fileName = resume.full_name
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "_");

    doc.save(`${fileName || "My"}_Resume.pdf`);

    setMessage("Resume PDF downloaded successfully!");
  }

  // Loading screen

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">

        <Loader2
          size={40}
          className="animate-spin text-indigo-400"
        />

        <p className="text-sm text-gray-400">
          Loading your resume...
        </p>

      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300">

            <Sparkles size={14} />

            Powered by Gemini AI

          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            AI Resume Builder
          </h1>

          <p className="mt-2 text-gray-400">
            Create a professional resume for your dream job.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={saveResume}
            disabled={
              saving ||
              aiLoading !== null ||
              loadFailed
            }
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {saving ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <Save size={18} />
            )}

            {saving ? "Saving..." : "Save Resume"}

          </button>

          <button
            type="button"
            onClick={downloadPDF}
            disabled={
              aiLoading !== null || loadFailed
            }
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
          >

            <Download size={18} />

            Download PDF

          </button>

        </div>

      </section>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-400"
        >

          <CheckCircle2
            size={21}
            className="shrink-0"
          />

          <p className="flex-1 text-sm">
            {message}
          </p>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400"
        >

          <p className="text-sm">
            {error}
          </p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* AI Information Banner */}

      <section className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 to-purple-950 p-6">

        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative flex items-start gap-4">

          <div className="rounded-xl bg-indigo-500/20 p-3">

            <Sparkles
              size={28}
              className="text-indigo-300"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Your AI Resume Assistant
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-300">
              Generate professional summaries, improve
              project descriptions, enhance your work
              experience and discover relevant technical
              skills for your target career.
            </p>

            <p className="mt-3 text-xs text-indigo-300">
              AI requests send your career-related
              resume content to Google Gemini.
              Avoid including confidential information.
              Always review generated content before saving.
            </p>

          </div>

        </div>

      </section>

      <div className="grid items-start gap-6 xl:grid-cols-2">

        {/* Resume Editor */}

        <div className="space-y-6">

          {/* Personal Information */}

          <section className={cardClass}>

            <div className="mb-6 flex items-center gap-3">

              <div className="rounded-xl bg-indigo-500/10 p-3">

                <User
                  size={22}
                  className="text-indigo-400"
                />

              </div>

              <h2 className="text-xl font-semibold">
                Personal Information
              </h2>

            </div>

            <div className="grid gap-4 sm:grid-cols-2">

              {personalFields.map((field) => (

                <label
                  key={field.key}
                  className="block space-y-2 text-sm"
                >

                  <span className="text-gray-300">
                    {field.label}
                  </span>

                  <input
                    value={resume[field.key]}
                    placeholder={field.placeholder}
                    disabled={
                      loadFailed ||
                      saving ||
                      aiLoading !== null
                    }
                    onChange={(e) =>
                      updateField(
                        field.key,
                        e.target.value
                      )
                    }
                    className={inputClass}
                  />

                </label>

              ))}

            </div>

          </section>

          {/* Resume Sections */}

          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <section
                key={section.key}
                className={cardClass}
              >

                <div className="mb-5 flex items-center gap-3">

                  <div className="rounded-xl bg-indigo-500/10 p-3">

                    <Icon
                      size={22}
                      className="text-indigo-400"
                    />

                  </div>

                  <h2 className="text-lg font-semibold">
                    {section.title}
                  </h2>

                </div>

                <textarea
                  aria-label={section.title}
                  rows={
                    section.key === "skills" ? 3 : 5
                  }
                  value={resume[section.key]}
                  placeholder={section.placeholder}
                  disabled={
                    loadFailed ||
                    saving ||
                    aiLoading !== null
                  }
                  onChange={(e) =>
                    updateField(
                      section.key,
                      e.target.value
                    )
                  }
                  className={`${inputClass} resize-y`}
                />

                {/* AI Action Buttons */}

                <div className="mt-4 flex flex-wrap gap-3">

                  {/* Professional Summary AI */}

                  {section.key === "summary" && (
                    <>

                      <AIButton
                        label="Generate with AI"
                        loading={
                          aiLoading ===
                          "generate_summary"
                        }
                        disabled={
                          aiLoading !== null ||
                          saving ||
                          loadFailed
                        }
                        onClick={() =>
                          generateAI("generate_summary")
                        }
                      />

                      <AIButton
                        label="Improve Summary"
                        loading={
                          aiLoading ===
                          "improve_summary"
                        }
                        disabled={
                          aiLoading !== null ||
                          saving ||
                          loadFailed ||
                          !resume.summary.trim()
                        }
                        onClick={() =>
                          generateAI("improve_summary")
                        }
                      />

                    </>
                  )}

                  {/* Technical Skills AI */}

                  {section.key === "skills" && (

                    <AIButton
                      label="Recommend Skills"
                      loading={
                        aiLoading ===
                        "recommend_skills"
                      }
                      disabled={
                        aiLoading !== null ||
                        saving ||
                        loadFailed ||
                        !resume.job_title.trim()
                      }
                      onClick={() =>
                        generateAI("recommend_skills")
                      }
                    />

                  )}

                  {/* Work Experience AI */}

                  {section.key === "experience" && (

                    <AIButton
                      label="Improve Experience"
                      loading={
                        aiLoading ===
                        "improve_experience"
                      }
                      disabled={
                        aiLoading !== null ||
                        saving ||
                        loadFailed ||
                        !resume.experience.trim()
                      }
                      onClick={() =>
                        generateAI("improve_experience")
                      }
                    />

                  )}

                  {/* Projects AI */}

                  {section.key === "projects" && (

                    <AIButton
                      label="Improve Projects"
                      loading={
                        aiLoading ===
                        "improve_projects"
                      }
                      disabled={
                        aiLoading !== null ||
                        saving ||
                        loadFailed ||
                        !resume.projects.trim()
                      }
                      onClick={() =>
                        generateAI("improve_projects")
                      }
                    />

                  )}

                </div>

                {/* AI Recommended Skills */}

                {section.key === "skills" &&
                  suggestedSkills && (

                  <div className="mt-5 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">

                    <div className="flex items-center justify-between">

                      <h3 className="flex items-center gap-2 font-semibold text-indigo-300">

                        <Sparkles size={18} />

                        AI Recommended Skills

                      </h3>

                      <button
                        type="button"
                        aria-label="Dismiss recommendations"
                        onClick={() =>
                          setSuggestedSkills("")
                        }
                        className="text-gray-400 hover:text-white"
                      >
                        <X size={18} />
                      </button>

                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-300">

                      {suggestedSkills}

                    </p>

                    <p className="mt-4 text-xs text-amber-400">

                      Add only skills you actually possess
                      to your resume. Use the remaining
                      suggestions as learning goals.

                    </p>

                  </div>

                )}

              </section>
            );
          })}

        </div>

        {/* Live Resume Preview */}

        <div className="xl:sticky xl:top-28">

          <div className="mb-4 flex items-center justify-between">

            <div>

              <h2 className="text-xl font-semibold">
                Live Preview
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Changes appear here automatically.
              </p>

            </div>

            <span className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400">

              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

              Live

            </span>

          </div>

          <div className="min-h-[850px] break-words rounded-lg bg-white p-7 text-gray-800 shadow-2xl md:p-10">

            {/* Resume Heading */}

            <header className="border-b-2 border-slate-800 pb-5 text-center">

              <h1 className="text-2xl font-bold uppercase tracking-wide text-slate-900">

                {resume.full_name || "YOUR NAME"}

              </h1>

              <p className="mt-2 font-medium text-slate-600">

                {resume.job_title ||
                  "Professional Title"}

              </p>

              <p className="mt-3 text-xs leading-relaxed text-gray-600">

                {[
                  resume.email,
                  resume.phone,
                  resume.location,
                ]
                  .filter(Boolean)
                  .join(" | ")}

              </p>

              {resume.linkedin && (

                <p className="mt-1 text-xs text-blue-700">

                  {resume.linkedin}

                </p>

              )}

              {resume.github && (

                <p className="mt-1 text-xs text-blue-700">

                  {resume.github}

                </p>

              )}

            </header>

            {/* Resume Content */}

            <div className="mt-6 space-y-6">

              {sections.map((section) => (

                <section key={section.key}>

                  <h2 className="border-b border-slate-300 pb-2 text-sm font-bold uppercase tracking-wide text-slate-900">

                    {section.title}

                  </h2>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-700">

                    {resume[section.key] || (

                      <span className="italic text-gray-400">

                        Your{" "}
                        {section.title.toLowerCase()}{" "}
                        will appear here.

                      </span>

                    )}

                  </p>

                </section>

              ))}

            </div>

          </div>

          <p className="mt-4 text-center text-xs text-gray-500">

            Professional single-column resume template

          </p>

          <button
            type="button"
            onClick={downloadPDF}
            disabled={
              aiLoading !== null || loadFailed
            }
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 font-semibold text-emerald-400 transition hover:bg-emerald-500/20 disabled:opacity-50"
          >

            <Download size={18} />

            Download Resume PDF

          </button>

        </div>

      </div>

      {/* Footer */}

      <footer className="border-t border-white/10 py-5 text-center text-xs text-gray-600">

        © {new Date().getFullYear()} CareerPilot AI.
        All rights reserved.

      </footer>

    </div>
  );
}
