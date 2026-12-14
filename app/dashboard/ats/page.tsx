
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { extractPdfText } from "@/lib/pdf";

import {
  ScanText,
  Sparkles,
  FileText,
  UploadCloud,
  Target,
  Trophy,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
  History,
  Trash2,
  ArrowUpRight,
  X,
  RotateCcw,
} from "lucide-react";

type ResumeSource =
  | "PDF"
  | "Resume Builder"
  | "Manual";

type Analysis = {
  id: string;
  job_role: string;
  job_description: string;
  resume_source: ResumeSource;
  ats_score: number;
  keyword_score: number;
  skills_score: number;
  experience_score: number;
  structure_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  strengths: string[];
  improvements: string[];
  summary: string;
  created_at: string;
};

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500 disabled:opacity-50";

function getScoreColor(score: number) {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-amber-400";
  return "text-red-400";
}

function getScoreLabel(score: number) {
  if (score >= 90) return "Excellent Match";
  if (score >= 80) return "Strong Match";
  if (score >= 60) return "Moderate Match";
  return "Needs Improvement";
}

export default function ATSPage() {
  const router = useRouter();

  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");

  const [resumeSource, setResumeSource] =
    useState<ResumeSource>("Manual");

  const [fileName, setFileName] = useState("");

  const [analysis, setAnalysis] =
    useState<Analysis | null>(null);

  const [history, setHistory] =
    useState<Analysis[]>([]);

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [importing, setImporting] = useState(false);

  const [deleting, setDeleting] =
    useState<string | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const busy =
    analyzing ||
    extracting ||
    importing ||
    deleting !== null;

  // Load analysis history

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch("/api/ats", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load ATS history.");
        }

        const data: Analysis[] = await response.json();

        setHistory(data);

        if (data.length > 0) {
          setAnalysis(data[0]);
        }
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load analysis history."
        );
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [router]);

  // Upload and extract PDF

  async function handlePDF(file: File) {
    if (busy) return;

    setExtracting(true);
    setError("");
    setMessage("");

    try {
      const text = await extractPdfText(file);

      setResumeText(text);
      setResumeSource("PDF");
      setFileName(file.name);

      setMessage("PDF resume extracted successfully.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to read PDF."
      );
    } finally {
      setExtracting(false);
    }
  }

  // Import saved resume

  async function importResume() {
    if (busy) return;

    setImporting(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/resume", {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load saved resume.");
      }

      const data = await response.json();

      const fields = [
        ["Job Title", data.job_title],
        ["Professional Summary", data.summary],
        ["Education", data.education],
        ["Technical Skills", data.skills],
        ["Experience", data.experience],
        ["Projects", data.projects],
        ["Certifications", data.certifications],
      ];

      const text = fields
        .filter(
          ([, value]) =>
            typeof value === "string" && value.trim()
        )
        .map(
          ([label, value]) =>
            `${label}:\n${value}`
        )
        .join("\n\n");

      if (text.length < 50) {
        throw new Error(
          "Please create and save your resume first."
        );
      }

      setResumeText(text);
      setResumeSource("Resume Builder");
      setFileName("");

      if (!jobRole.trim() && data.job_title) {
        setJobRole(data.job_title);
      }

      setMessage(
        "Resume imported successfully. Contact details were excluded."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Resume import failed."
      );
    } finally {
      setImporting(false);
    }
  }

  // Analyze resume

  async function analyzeResume() {
    if (busy) return;

    setError("");
    setMessage("");

    if (jobRole.trim().length < 2) {
      setError("Please enter your target job role.");
      return;
    }

    if (jobDescription.trim().length < 30) {
      setError(
        "Please enter a detailed job description."
      );
      return;
    }

    if (resumeText.trim().length < 50) {
      setError(
        "Upload, import or paste your resume first."
      );
      return;
    }

    if (resumeText.length > 30000) {
      setError("Resume text exceeds 30000 characters.");
      return;
    }

    setAnalyzing(true);

    try {
      const response = await fetch("/api/ats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          job_role: jobRole.trim(),
          job_description: jobDescription.trim(),
          resume_text: resumeText.trim(),
          resume_source: resumeSource,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "ATS analysis failed."
        );
      }

      setAnalysis(data.analysis);

      setHistory((previous) => [
        data.analysis,
        ...previous,
      ]);

      setMessage(
        "ATS resume analysis completed successfully!"
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to analyze resume."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  // Delete saved analysis

  async function deleteAnalysis(id: string) {
    if (busy) return;

    if (!window.confirm("Delete this ATS analysis?")) {
      return;
    }

    setDeleting(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/ats?id=${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to delete analysis."
        );
      }

      const remaining = history.filter(
        (item) => item.id !== id
      );

      setHistory(remaining);

      if (analysis?.id === id) {
        setAnalysis(remaining[0] ?? null);
      }

      setMessage("Analysis deleted successfully.");

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Delete failed."
      );
    } finally {
      setDeleting(null);
    }
  }

  function resetForm() {
    setJobRole("");
    setJobDescription("");
    setResumeText("");
    setResumeSource("Manual");
    setFileName("");
    setError("");
    setMessage("");
  }

  // Statistics

  const totalAnalyses = history.length;

  const averageScore =
    totalAnalyses > 0
      ? Math.round(
          history.reduce(
            (sum, item) => sum + item.ats_score,
            0
          ) / totalAnalyses
        )
      : 0;

  const bestScore =
    totalAnalyses > 0
      ? Math.max(
          ...history.map((item) => item.ats_score)
        )
      : 0;

  const stats = [
    {
      title: "Total Analyses",
      value: totalAnalyses,
      icon: ScanText,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },
    {
      title: "Average ATS Score",
      value: `${averageScore}%`,
      icon: Target,
      color: "text-cyan-400",
      background: "bg-cyan-500/10",
    },
    {
      title: "Best ATS Score",
      value: `${bestScore}%`,
      icon: Trophy,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
  ];

  const scoreBreakdown = analysis
    ? [
        {
          title: "Keyword Match",
          score: analysis.keyword_score,
          color: "bg-indigo-500",
          weight: "35%",
        },
        {
          title: "Skills Alignment",
          score: analysis.skills_score,
          color: "bg-emerald-500",
          weight: "30%",
        },
        {
          title: "Experience Relevance",
          score: analysis.experience_score,
          color: "bg-cyan-500",
          weight: "20%",
        },
        {
          title: "Resume Structure",
          score: analysis.structure_score,
          color: "bg-amber-500",
          weight: "15%",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <Loader2
          size={40}
          className="animate-spin text-indigo-400"
        />

        <p className="text-gray-400">
          Loading ATS Resume Scoring...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300">
            <Sparkles size={15} />
            Powered by Gemini AI
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            AI ATS Resume Scoring
          </h1>

          <p className="mt-2 text-gray-400">
            Analyze your resume against job requirements
            and discover improvement opportunities.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={resetForm}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
        >
          <RotateCcw size={18} />
          Reset Form
        </button>
      </section>

      {/* Statistics */}

      <section className="grid gap-5 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className={cardClass}>
              <div
                className={`inline-flex rounded-xl p-3 ${stat.background}`}
              >
                <Icon
                  size={25}
                  className={stat.color}
                />
              </div>

              <p className="mt-4 text-sm text-gray-400">
                {stat.title}
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400"
        >
          <AlertCircle size={20} className="shrink-0" />

          <p className="flex-1 text-sm">{error}</p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-400"
        >
          <CheckCircle2 size={20} className="shrink-0" />

          <p className="flex-1 text-sm">{message}</p>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Resume Input */}

      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-4">
          <div className="rounded-xl bg-indigo-500/10 p-3">
            <ScanText
              size={30}
              className="text-indigo-400"
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Resume Analysis
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Upload, import or paste your resume.
            </p>
          </div>
        </div>

        {/* Upload PDF */}

        <label
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-500/30 bg-indigo-500/5 p-8 text-center transition ${
            busy
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer hover:bg-indigo-500/10"
          }`}
        >
          {extracting ? (
            <Loader2
              size={42}
              className="animate-spin text-indigo-400"
            />
          ) : (
            <UploadCloud
              size={42}
              className="text-indigo-400"
            />
          )}

          <span className="mt-4 font-semibold">
            {extracting
              ? "Extracting Resume Text..."
              : "Upload Resume PDF"}
          </span>

          <span className="mt-2 text-xs text-gray-500">
            PDF files only · Maximum 5 MB
          </span>

          <input
            type="file"
            accept=".pdf,application/pdf"
            disabled={busy}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                void handlePDF(file);
              }

              event.target.value = "";
            }}
          />

          {fileName && (
            <span className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
              <CheckCircle2 size={16} />
              {fileName}
            </span>
          )}
        </label>

        {/* Import Resume */}

        <button
          type="button"
          onClick={importResume}
          disabled={busy}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-purple-500/20 bg-purple-500/10 px-5 py-3 text-sm font-semibold text-purple-300 transition hover:bg-purple-500/20 disabled:opacity-50"
        >
          {importing ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <FileText size={18} />
          )}

          {importing
            ? "Importing Resume..."
            : "Import from Resume Builder"}
        </button>

        {/* Resume Text */}

        <div className="mt-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="resume-text"
              className="text-sm font-medium text-gray-300"
            >
              Resume Text
            </label>

            <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
              Source: {resumeSource}
            </span>
          </div>

          <textarea
            id="resume-text"
            rows={10}
            value={resumeText}
            maxLength={30000}
            disabled={busy}
            onChange={(event) => {
              setResumeText(event.target.value);
              setResumeSource("Manual");
              setFileName("");
            }}
            placeholder="Paste your resume here or upload a PDF..."
            className={`${inputClass} resize-y`}
          />

          <p className="mt-2 text-right text-xs text-gray-500">
            {resumeText.length} / 30000 characters
          </p>
        </div>

        {/* Job Role */}

        <label className="mt-5 block space-y-2">
          <span className="text-sm font-medium text-gray-300">
            Target Job Role
          </span>

          <input
            value={jobRole}
            maxLength={200}
            disabled={busy}
            onChange={(event) =>
              setJobRole(event.target.value)
            }
            placeholder="Python Developer"
            className={inputClass}
          />
        </label>

        {/* Job Description */}

        <label className="mt-5 block space-y-2">
          <span className="text-sm font-medium text-gray-300">
            Job Description
          </span>

          <textarea
            rows={7}
            value={jobDescription}
            maxLength={20000}
            disabled={busy}
            onChange={(event) =>
              setJobDescription(event.target.value)
            }
            placeholder="Paste the complete job description, required skills and qualifications..."
            className={`${inputClass} resize-y`}
          />
        </label>

        {/* Privacy Notice */}

        <div className="mt-5 rounded-xl border border-indigo-500/10 bg-indigo-500/5 p-4">
          <p className="text-xs leading-relaxed text-gray-400">
            Your resume text and job description will be
            processed by Google Gemini. Remove confidential
            information and unnecessary personal details
            before submitting. The original PDF is not
            stored by this feature.
          </p>
        </div>

        {/* Analyze Button */}

        <button
          type="button"
          onClick={analyzeResume}
          disabled={busy}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {analyzing ? (
            <Loader2 size={21} className="animate-spin" />
          ) : (
            <Sparkles size={21} />
          )}

          {analyzing
            ? "Analyzing Your Resume..."
            : "Analyze Resume with AI"}
        </button>
      </section>

      {/* Analysis Results */}

      {analysis && (
        <div id="ats-results" className="space-y-6">

          {/* Overall Score */}

          <section className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 via-[#201c45] to-purple-950 p-7">

            <div className="flex flex-wrap items-center gap-8">

              <div className="relative mx-auto flex h-44 w-44 shrink-0 items-center justify-center">

                <svg
                  viewBox="0 0 120 120"
                  className="absolute inset-0 h-full w-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="9"
                  />

                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke={
                      analysis.ats_score >= 80
                        ? "#34d399"
                        : analysis.ats_score >= 60
                        ? "#fbbf24"
                        : "#f87171"
                    }
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 50}`}
                    strokeDashoffset={
                      2 * Math.PI * 50 *
                      (1 - analysis.ats_score / 100)
                    }
                  />
                </svg>

                <div className="text-center">
                  <p
                    className={`text-4xl font-bold ${getScoreColor(
                      analysis.ats_score
                    )}`}
                  >
                    {analysis.ats_score}%
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    ATS Score
                  </p>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-indigo-300">
                  <Sparkles size={14} />
                  AI Resume Assessment
                </div>

                <h2 className="text-2xl font-bold">
                  {analysis.job_role}
                </h2>

                <h3
                  className={`mt-2 text-xl font-semibold ${getScoreColor(
                    analysis.ats_score
                  )}`}
                >
                  {getScoreLabel(analysis.ats_score)}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-gray-300">
                  {analysis.summary}
                </p>

                <p className="mt-4 text-xs text-gray-400">
                  Source: {analysis.resume_source}
                </p>
              </div>
            </div>
          </section>

          {/* Score Breakdown */}

          <section className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
              <TrendingUp
                size={25}
                className="text-indigo-400"
              />

              <h2 className="text-xl font-bold">
                Score Breakdown
              </h2>
            </div>

            <div className="space-y-6">
              {scoreBreakdown.map((item) => (
                <div key={item.title}>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">
                        {item.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Score weight: {item.weight}
                      </p>
                    </div>

                    <span
                      className={`font-bold ${getScoreColor(
                        item.score
                      )}`}
                    >
                      {item.score}%
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={item.title}
                    aria-valuenow={item.score}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 overflow-hidden rounded-full bg-white/5"
                  >
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width: `${item.score}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Keywords */}

          <section className="grid gap-6 lg:grid-cols-2">

            {/* Matched Keywords */}

            <div className={cardClass}>
              <div className="flex items-center gap-3">
                <CheckCircle2
                  size={24}
                  className="text-emerald-400"
                />

                <h2 className="text-lg font-bold">
                  Matched Keywords
                </h2>
              </div>

              <p className="mt-2 text-sm text-gray-400">
                Relevant keywords identified in your resume.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {analysis.matched_keywords.map(
                  (keyword, index) => (
                    <span
                      key={index}
                      className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400"
                    >
                      {keyword}
                    </span>
                  )
                )}

                {analysis.matched_keywords.length === 0 && (
                  <p className="text-sm text-gray-500">
                    No matched keywords identified.
                  </p>
                )}
              </div>
            </div>

            {/* Missing Keywords */}

            <div className={cardClass}>
              <div className="flex items-center gap-3">
                <AlertCircle
                  size={24}
                  className="text-red-400"
                />

                <h2 className="text-lg font-bold">
                  Missing Keywords
                </h2>
              </div>

              <p className="mt-2 text-sm text-gray-400">
                Relevant job requirements not identified.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {analysis.missing_keywords.map(
                  (keyword, index) => (
                    <span
                      key={index}
                      className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400"
                    >
                      {keyword}
                    </span>
                  )
                )}

                {analysis.missing_keywords.length === 0 && (
                  <p className="text-sm text-gray-500">
                    No missing keywords identified.
                  </p>
                )}
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Only add keywords that accurately reflect
                your actual skills and experience.
              </p>
            </div>
          </section>

          {/* Strengths */}

          <section className={cardClass}>
            <div className="mb-5 flex items-center gap-3">
              <Trophy
                size={25}
                className="text-emerald-400"
              />

              <h2 className="text-xl font-bold">
                Resume Strengths
              </h2>
            </div>

            <div className="space-y-3">
              {analysis.strengths.map(
                (strength, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4"
                  >
                    <CheckCircle2
                      size={19}
                      className="mt-0.5 shrink-0 text-emerald-400"
                    />

                    <p className="text-sm leading-relaxed text-gray-300">
                      {strength}
                    </p>
                  </div>
                )
              )}
            </div>
          </section>

          {/* Improvement Suggestions */}

          <section className={cardClass}>
            <div className="mb-5 flex items-center gap-3">
              <Sparkles
                size={25}
                className="text-purple-400"
              />

              <h2 className="text-xl font-bold">
                AI Improvement Suggestions
              </h2>
            </div>

            <div className="space-y-4">
              {analysis.improvements.map(
                (improvement, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 rounded-xl border border-purple-500/10 bg-purple-500/5 p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-sm font-bold text-purple-400">
                      {index + 1}
                    </span>

                    <p className="text-sm leading-relaxed text-gray-300">
                      {improvement}
                    </p>
                  </div>
                )
              )}
            </div>

            <a
              href="/dashboard/resume"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold transition hover:bg-purple-500"
            >
              Improve My Resume
              <ArrowUpRight size={17} />
            </a>
          </section>

          {/* Disclaimer */}

          <p className="text-xs leading-relaxed text-gray-500">
            ATS scores are AI-generated estimates based on
            resume text and the supplied job description.
            They do not represent a specific employer's ATS,
            guarantee interviews or assess visual PDF layout.
          </p>
        </div>
      )}

      {/* Score History Chart */}

      {history.length > 0 && (
        <section className={cardClass}>
          <div className="mb-6 flex items-center gap-3">
            <TrendingUp
              size={25}
              className="text-cyan-400"
            />

            <h2 className="text-xl font-bold">
              Recent ATS Scores
            </h2>
          </div>

          <div className="space-y-5">
            {history.slice(0, 8).reverse().map((item) => (
              <div key={item.id}>
                <div className="mb-2 flex justify-between gap-3">
                  <span className="text-sm text-gray-300">
                    {item.job_role}
                  </span>

                  <span
                    className={`text-sm font-bold ${getScoreColor(
                      item.ats_score
                    )}`}
                  >
                    {item.ats_score}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                    style={{
                      width: `${item.ats_score}%`,
                    }}
                  />
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  {new Date(
                    item.created_at
                  ).toLocaleDateString("en-IN")}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-gray-500">
            Scores for different job descriptions may not
            be directly comparable.
          </p>
        </section>
      )}

      {/* Analysis History */}

      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-3">
          <History
            size={25}
            className="text-indigo-400"
          />

          <div>
            <h2 className="text-xl font-bold">
              Analysis History
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Review your previous resume assessments.
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center">
            <ScanText
              size={45}
              className="mx-auto text-gray-600"
            />

            <h3 className="mt-4 font-semibold">
              No ATS analyses yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Analyze your first resume to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-5 ${
                  analysis?.id === item.id
                    ? "border-indigo-500/30 bg-indigo-500/5"
                    : "border-white/5 bg-[#080b14]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-4">

                  <div className="rounded-xl bg-indigo-500/10 p-3">
                    <FileText
                      size={24}
                      className="text-indigo-400"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold">
                      {item.job_role}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      {item.resume_source}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(
                        item.created_at
                      ).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <span
                    className={`text-2xl font-bold ${getScoreColor(
                      item.ats_score
                    )}`}
                  >
                    {item.ats_score}%
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setAnalysis(item);
                      setError("");
                      setMessage("");

                      requestAnimationFrame(() => {
                        document
                          .getElementById("ats-results")
                          ?.scrollIntoView({
                            behavior: "smooth",
                          });
                      });
                    }}
                    className="flex items-center gap-2 rounded-lg bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-50"
                  >
                    View
                    <ArrowUpRight size={15} />
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    aria-label="Delete analysis"
                    onClick={() =>
                      deleteAnalysis(item.id)
                    }
                    className="rounded-lg bg-red-500/10 p-2.5 text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                  >
                    {deleting === item.id ? (
                      <Loader2
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}

      <footer className="border-t border-white/10 py-5 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} CareerPilot AI.
        All rights reserved.
      </footer>

    </div>
  );
}
