
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Brain,
  Sparkles,
  Target,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Clock,
  History,
  Loader2,
  FileText,
  Trash2,
  ArrowRight,
  TrendingUp,
  Code2,
  RotateCcw,
  GraduationCap,
  X,
} from "lucide-react";

type MissingSkill = {
  skill: string;
  priority: "High" | "Medium" | "Low";
  reason: string;
};

type Recommendation = {
  skill: string;
  description: string;
  duration: string;
  resources: string[];
};

type Analysis = {
  id: string;
  job_role: string;
  experience_level: string;
  current_skills: string;
  job_description: string;
  matching_skills: string[];
  missing_skills: MissingSkill[];
  recommendations: Recommendation[];
  readiness_score: number;
  summary: string;
  created_at: string;
};

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500";

const buttonClass =
  "flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50";

const priorityColors = {
  High: "bg-red-500/10 text-red-400",
  Medium: "bg-amber-500/10 text-amber-400",
  Low: "bg-emerald-500/10 text-emerald-400",
};

export default function SkillsPage() {
  const router = useRouter();

  const [jobRole, setJobRole] = useState("");

  const [experience, setExperience] =
    useState("Fresher");

  const [skills, setSkills] = useState("");

  const [jobDescription, setJobDescription] =
    useState("");

  const [analysis, setAnalysis] =
    useState<Analysis | null>(null);

  const [history, setHistory] =
    useState<Analysis[]>([]);

  const [loading, setLoading] = useState(true);

  const [analyzing, setAnalyzing] =
    useState(false);

  const [importing, setImporting] =
    useState(false);

  const [deleting, setDeleting] =
    useState<string | null>(null);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  const busy =
    analyzing || importing || deleting !== null;

  // Load saved analysis history

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch(
          "/api/skills",
          { cache: "no-store" }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(
            "Unable to load skill analysis history."
          );
        }

        const data: Analysis[] =
          await response.json();

        setHistory(data);

        if (data.length > 0) {
          setAnalysis(data[0]);
        }

      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load history."
        );
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, [router]);

  // Import skills from saved resume

  async function importResumeSkills() {
    setError("");
    setMessage("");
    setImporting(true);

    try {
      const response = await fetch(
        "/api/resume",
        { cache: "no-store" }
      );

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          "Unable to load your resume."
        );
      }

      const data = await response.json();

      if (
        typeof data.skills !== "string" ||
        !data.skills.trim()
      ) {
        throw new Error(
          "No saved resume skills found. Add skills in Resume Builder first."
        );
      }

      setSkills((previous) => {
        const combined = [
          ...previous.split(/[,;\n]+/),
          ...data.skills.split(/[,;\n]+/),
        ]
          .map((skill: string) => skill.trim())
          .filter(Boolean);

        const unique = new Map<string, string>();

        for (const skill of combined) {
          unique.set(skill.toLowerCase(), skill);
        }

        return Array.from(unique.values())
          .join(", ");
      });

      if (
        !jobRole.trim() &&
        typeof data.job_title === "string"
      ) {
        setJobRole(data.job_title);
      }

      setMessage(
        "Skills imported from your saved resume."
      );

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to import skills."
      );
    } finally {
      setImporting(false);
    }
  }

  // Generate skill gap analysis

  async function analyzeSkills() {
    if (busy) return;

    setError("");
    setMessage("");

    if (jobRole.trim().length < 2) {
      setError("Please enter your target job role.");
      return;
    }

    if (!skills.trim()) {
      setError("Please enter your current skills.");
      return;
    }

    setAnalyzing(true);

    try {
      const response = await fetch("/api/skills", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          job_role: jobRole,
          experience_level: experience,
          current_skills: skills,
          job_description: jobDescription,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Skill analysis failed."
        );
      }

      setAnalysis(data.analysis);

      setHistory((previous) => [
        data.analysis,
        ...previous,
      ]);

      setMessage(
        "Skill gap analysis completed successfully!"
      );

      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to analyze skills."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  // Delete saved analysis

  async function deleteAnalysis(id: string) {
    if (busy) return;

    const confirmed = window.confirm(
      "Delete this skill analysis permanently?"
    );

    if (!confirmed) return;

    setDeleting(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/skills?id=${encodeURIComponent(id)}`,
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
          : "Unable to delete analysis."
      );
    } finally {
      setDeleting(null);
    }
  }

  function resetForm() {
    setJobRole("");
    setExperience("Fresher");
    setSkills("");
    setJobDescription("");
    setError("");
    setMessage("");
  }

  // Statistics

  const totalAnalyses = history.length;

  const bestScore = Math.max(
    0,
    ...history.map(
      (item) => item.readiness_score
    )
  );

  const averageScore =
    totalAnalyses > 0
      ? Math.round(
          history.reduce(
            (sum, item) =>
              sum + item.readiness_score,
            0
          ) / totalAnalyses
        )
      : 0;

  const trackedSkills = new Set(
    history.flatMap((item) =>
      item.current_skills
        .split(/[,;\n]+/)
        .map((skill) =>
          skill.trim().toLowerCase()
        )
        .filter(Boolean)
    )
  ).size;

  const stats = [
    {
      title: "Skills Tracked",
      value: trackedSkills,
      icon: Code2,
      color: "text-indigo-400",
    },
    {
      title: "Total Analyses",
      value: totalAnalyses,
      icon: Brain,
      color: "text-purple-400",
    },
    {
      title: "Average Readiness",
      value: `${averageScore}%`,
      icon: Target,
      color: "text-emerald-400",
    },
    {
      title: "Best Readiness",
      value: `${bestScore}%`,
      icon: TrendingUp,
      color: "text-amber-400",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2
          size={40}
          className="animate-spin text-indigo-400"
        />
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
            AI Skill Gap Analysis
          </h1>

          <p className="mt-2 text-gray-400">
            Discover missing skills and prepare for
            your dream career.
          </p>

        </div>

        <button
          onClick={resetForm}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
        >

          <RotateCcw size={18} />

          Reset Form

        </button>

      </section>

      {/* Statistics */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {

          const Icon = stat.icon;

          return (

            <div
              key={stat.title}
              className={cardClass}
            >

              <div className="inline-flex rounded-xl bg-white/5 p-3">

                <Icon
                  size={24}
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

          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p className="flex-1 text-sm">
            {error}
          </p>

          <button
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

          <CheckCircle2 size={20} />

          <p className="flex-1 text-sm">
            {message}
          </p>

          <button
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>

        </div>

      )}

      {/* Skill Analysis Form */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-4">

          <div className="rounded-xl bg-indigo-500/10 p-3">

            <Brain
              size={30}
              className="text-indigo-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Analyze Your Skills
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Compare your abilities with your target role.
            </p>

          </div>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          <label className="space-y-2">

            <span className="text-sm text-gray-300">
              Target Job Role
            </span>

            <input
              value={jobRole}
              maxLength={200}
              disabled={busy}
              onChange={(e) =>
                setJobRole(e.target.value)
              }
              placeholder="Full Stack Developer"
              className={inputClass}
            />

          </label>

          <label className="space-y-2">

            <span className="text-sm text-gray-300">
              Experience Level
            </span>

            <select
              value={experience}
              disabled={busy}
              onChange={(e) =>
                setExperience(e.target.value)
              }
              className={inputClass}
            >

              <option>Fresher</option>
              <option>Intermediate</option>
              <option>Experienced</option>

            </select>

          </label>

        </div>

        {/* Current Skills */}

        <div className="mt-6">

          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">

            <label
              htmlFor="current-skills"
              className="text-sm text-gray-300"
            >
              Current Skills
            </label>

            <button
              onClick={importResumeSkills}
              disabled={busy}
              className="flex items-center gap-2 rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-xs font-medium text-purple-300 hover:bg-purple-500/20 disabled:opacity-50"
            >

              {importing ? (

                <Loader2
                  size={15}
                  className="animate-spin"
                />

              ) : (

                <FileText size={15} />

              )}

              Import from Resume

            </button>

          </div>

          <textarea
            id="current-skills"
            rows={5}
            maxLength={5000}
            value={skills}
            disabled={busy}
            onChange={(e) =>
              setSkills(e.target.value)
            }
            placeholder="Python, Java, SQL, HTML, CSS, React, Git..."
            className={`${inputClass} resize-y`}
          />

          <p className="mt-2 text-xs text-gray-500">
            Separate your skills using commas.
          </p>

        </div>

        {/* Optional Job Description */}

        <label className="mt-6 block space-y-2">

          <span className="text-sm text-gray-300">
            Job Description (Optional)
          </span>

          <textarea
            rows={5}
            maxLength={10000}
            value={jobDescription}
            disabled={busy}
            onChange={(e) =>
              setJobDescription(e.target.value)
            }
            placeholder="Paste a job description for more targeted recommendations..."
            className={`${inputClass} resize-y`}
          />

        </label>

        <p className="mt-4 text-xs text-gray-500">
          Your skills and job description are processed
          by Google Gemini. Avoid confidential information.
        </p>

        <button
          onClick={analyzeSkills}
          disabled={busy}
          className={`${buttonClass} mt-6 w-full`}
        >

          {analyzing ? (

            <Loader2
              size={20}
              className="animate-spin"
            />

          ) : (

            <Sparkles size={20} />

          )}

          {analyzing
            ? "Analyzing Your Skills..."
            : "Analyze Skill Gap"}

        </button>

      </section>

      {/* Analysis Results */}

      {analysis && (

        <div className="space-y-6">

          {/* Career Readiness */}

          <section className={cardClass}>

            <div className="mb-6">

              <h2 className="text-2xl font-bold">
                Career Readiness Report
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                {analysis.job_role}
                {" · "}
                {analysis.experience_level}
              </p>

            </div>

            <div className="grid items-center gap-8 md:grid-cols-2">

              {/* Circular Score */}

              <div className="flex flex-col items-center">

                <div className="relative h-44 w-44">

                  <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                  >

                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#293244"
                      strokeWidth="10"
                    />

                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${
                        (analysis.readiness_score /
                          100) *
                        2 *
                        Math.PI *
                        50
                      } ${2 * Math.PI * 50}`}
                    />

                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">

                    <h3 className="text-4xl font-bold">
                      {analysis.readiness_score}%
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      Career Readiness
                    </p>

                  </div>

                </div>

                <p className="mt-4 font-semibold text-indigo-300">

                  {analysis.readiness_score >= 85
                    ? "Strong Skill Alignment"
                    : analysis.readiness_score >= 70
                    ? "Good Skill Alignment"
                    : analysis.readiness_score >= 50
                    ? "Developing Your Skills"
                    : "More Learning Recommended"}

                </p>

              </div>

              {/* Score Details */}

              <div className="space-y-4">

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-emerald-400">
                      Matching Skills
                    </span>

                    <CheckCircle2
                      size={22}
                      className="text-emerald-400"
                    />

                  </div>

                  <h3 className="mt-2 text-3xl font-bold">
                    {analysis.matching_skills.length}
                  </h3>

                </div>

                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-red-400">
                      Missing Skills
                    </span>

                    <AlertCircle
                      size={22}
                      className="text-red-400"
                    />

                  </div>

                  <h3 className="mt-2 text-3xl font-bold">
                    {analysis.missing_skills.length}
                  </h3>

                </div>

              </div>

            </div>

            {/* AI Summary */}

            <div className="mt-7 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5">

              <h3 className="flex items-center gap-2 font-semibold text-indigo-300">

                <Sparkles size={18} />

                AI Career Assessment

              </h3>

              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                {analysis.summary}
              </p>

              <p className="mt-4 text-xs text-gray-500">
                This AI-generated score is an approximate
                learning indicator, not a hiring prediction
                or verified industry assessment.
              </p>

            </div>

          </section>

          {/* Matching and Missing Skills */}

          <div className="grid items-start gap-6 lg:grid-cols-2">

            {/* Matching Skills */}

            <section className={cardClass}>

              <h2 className="flex items-center gap-3 text-xl font-bold">

                <CheckCircle2
                  size={24}
                  className="text-emerald-400"
                />

                Matching Skills

              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Skills you listed that align with the role.
              </p>

              <div className="mt-6 space-y-3">

                {analysis.matching_skills.length === 0 && (

                  <p className="text-sm text-gray-500">
                    No matching skills identified.
                  </p>

                )}

                {analysis.matching_skills.map(
                  (skill, index) => (

                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4"
                    >

                      <CheckCircle2
                        size={19}
                        className="shrink-0 text-emerald-400"
                      />

                      <span className="text-sm font-medium">
                        {skill}
                      </span>

                    </div>

                  )
                )}

              </div>

            </section>

            {/* Missing Skills */}

            <section className={cardClass}>

              <h2 className="flex items-center gap-3 text-xl font-bold">

                <AlertCircle
                  size={24}
                  className="text-red-400"
                />

                Missing Skills

              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Recommended areas for improvement.
              </p>

              <div className="mt-6 space-y-4">

                {analysis.missing_skills.length === 0 && (

                  <p className="text-sm text-emerald-400">
                    No major skill gaps identified.
                  </p>

                )}

                {[...analysis.missing_skills]
                  .sort((a, b) => {
                    const order = {
                      High: 0,
                      Medium: 1,
                      Low: 2,
                    };

                    return (
                      order[a.priority] -
                      order[b.priority]
                    );
                  })
                  .map((item, index) => (

                    <div
                      key={index}
                      className="rounded-xl border border-white/5 bg-[#080b14] p-4"
                    >

                      <div className="flex flex-wrap items-center justify-between gap-2">

                        <h3 className="font-semibold">
                          {item.skill}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${priorityColors[item.priority]}`}
                        >

                          {item.priority} Priority

                        </span>

                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-gray-400">
                        {item.reason}
                      </p>

                    </div>

                  ))}

              </div>

            </section>

          </div>

          {/* Learning Recommendations */}

          <section className={cardClass}>

            <div className="mb-6 flex items-center gap-3">

              <div className="rounded-xl bg-purple-500/10 p-3">

                <GraduationCap
                  size={28}
                  className="text-purple-400"
                />

              </div>

              <div>

                <h2 className="text-xl font-bold">
                  Personalized Learning Plan
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Recommended steps to close your skill gaps.
                </p>

              </div>

            </div>

            {analysis.recommendations.length === 0 && (

              <p className="text-sm text-gray-500">
                No additional learning recommendations.
              </p>

            )}

            <div className="grid gap-5 lg:grid-cols-2">

              {analysis.recommendations.map(
                (item, index) => (

                  <div
                    key={index}
                    className="rounded-xl border border-white/10 bg-[#080b14] p-5"
                  >

                    <div className="flex items-center gap-3">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 font-bold text-indigo-400">
                        {index + 1}
                      </div>

                      <h3 className="text-lg font-semibold">
                        {item.skill}
                      </h3>

                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-gray-400">
                      {item.description}
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-sm text-amber-400">

                      <Clock size={17} />

                      Estimated: {item.duration}

                    </div>

                    <div className="mt-5 border-t border-white/5 pt-4">

                      <h4 className="flex items-center gap-2 text-sm font-semibold text-indigo-300">

                        <BookOpen size={17} />

                        Learning Resources

                      </h4>

                      <div className="mt-3 space-y-2">

                        {item.resources.map(
                          (resource, resourceIndex) => (

                            <div
                              key={resourceIndex}
                              className="flex items-start gap-2 text-sm text-gray-400"
                            >

                              <ArrowRight
                                size={15}
                                className="mt-0.5 shrink-0 text-indigo-400"
                              />

                              {resource}

                            </div>

                          )
                        )}

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          </section>

        </div>

      )}

      {/* Analysis History */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <History
            size={24}
            className="text-indigo-400"
          />

          <div>

            <h2 className="text-xl font-bold">
              Analysis History
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Review your previous skill assessments.
            </p>

          </div>

        </div>

        {history.length === 0 ? (

          <div className="py-12 text-center">

            <Brain
              size={42}
              className="mx-auto text-gray-600"
            />

            <h3 className="mt-4 font-semibold">
              No skill analyses yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Generate your first AI skill analysis.
            </p>

          </div>

        ) : (

          <div className="space-y-4">

            {history.map((item) => (

              <div
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-white/5 bg-[#080b14] p-4"
              >

                <div className="rounded-xl bg-indigo-500/10 p-3">

                  <Brain
                    size={23}
                    className="text-indigo-400"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="break-words font-semibold">
                    {item.job_role}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    {item.experience_level}
                    {" · "}
                    {item.matching_skills.length} matching
                    {" · "}
                    {item.missing_skills.length} missing
                  </p>

                  <p className="mt-1 text-xs text-gray-500">

                    {new Date(
                      item.created_at
                    ).toLocaleDateString("en-IN")}

                  </p>

                </div>

                <div className="text-right">

                  <h3 className="text-xl font-bold text-indigo-400">
                    {item.readiness_score}%
                  </h3>

                  <p className="text-xs text-gray-500">
                    Readiness
                  </p>

                </div>

                <button
                  disabled={busy}
                  onClick={() => {
                    setAnalysis(item);
                    setError("");
                    setMessage(
                      "Previous analysis loaded."
                    );
                  }}
                  className="rounded-lg bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-50"
                >

                  View

                </button>

                <button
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
