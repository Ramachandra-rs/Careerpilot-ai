
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Map as MapIcon,
  Sparkles,
  Target,
  CalendarDays,
  Clock,
  CheckCircle2,
  Circle,
  BookOpen,
  Code2,
  Trophy,
  TrendingUp,
  Loader2,
  AlertCircle,
  History,
  Trash2,
  FileText,
  ArrowUpRight,
  RotateCcw,
  GraduationCap,
  ExternalLink,
  X,
} from "lucide-react";

// Types

type Task = {
  id: string;
  title: string;
};

type Milestone = {
  id: string;
  title: string;
  description: string;
  start_week: number;
  end_week: number;
  tasks: Task[];
  resources: string[];
};

type Project = {
  title: string;
  description: string;
  technologies: string[];
  difficulty: "Beginner" | "Intermediate" | "Advanced";
};

type Roadmap = {
  id: string;
  job_role: string;
  experience_level: string;
  current_skills: string;
  duration: number;
  hours_per_week: number;
  title: string;
  summary: string;
  milestones: Milestone[];
  completed_tasks: string[];
  projects: Project[];
  progress: number;
  status: string;
  created_at: string;
  updated_at: string;
};

// Styling

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500 disabled:opacity-50";

const difficultyColors = {
  Beginner: "bg-emerald-500/10 text-emerald-400",
  Intermediate: "bg-amber-500/10 text-amber-400",
  Advanced: "bg-red-500/10 text-red-400",
};

// Learning Resource URL Generator

function getResourceUrl(resource: string): string {
  const name = resource.toLowerCase().trim();

  // YouTube resources

  if (name.includes("youtube")) {
    return (
      "https://www.youtube.com/results?search_query=" +
      encodeURIComponent(resource)
    );
  }

  // Known learning websites

  const websites: Record<string, string> = {
    "mdn": "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    "freecodecamp": "https://www.freecodecamp.org/learn/",
    "w3schools": "https://www.w3schools.com/",
    "leetcode": "https://leetcode.com/problemset/",
    "geeksforgeeks": "https://www.geeksforgeeks.org/",
    "coursera": "https://www.coursera.org/",
    "udemy": "https://www.udemy.com/",
    "next.js": "https://nextjs.org/learn",
    "nextjs": "https://nextjs.org/learn",
    "react": "https://react.dev/learn",
    "typescript": "https://www.typescriptlang.org/docs/",
    "javascript": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    "python": "https://docs.python.org/3/tutorial/",
    "node.js": "https://nodejs.org/en/learn",
    "nodejs": "https://nodejs.org/en/learn",
    "postgresql": "https://www.postgresql.org/docs/",
    "mongodb": "https://www.mongodb.com/docs/",
    "mysql": "https://dev.mysql.com/doc/",
    "tailwind": "https://tailwindcss.com/docs",
    "docker": "https://docs.docker.com/get-started/",
    "kubernetes": "https://kubernetes.io/docs/tutorials/",
    "github": "https://skills.github.com/",
    "git": "https://git-scm.com/book/en/v2",
    "kaggle": "https://www.kaggle.com/learn",
    "roadmap.sh": "https://roadmap.sh/",
    "aws": "https://skillbuilder.aws/",
    "azure": "https://learn.microsoft.com/en-us/training/azure/",
    "microsoft learn": "https://learn.microsoft.com/en-us/training/",
    "google cloud": "https://cloud.google.com/learn",
    "tensorflow": "https://www.tensorflow.org/tutorials",
    "pytorch": "https://pytorch.org/tutorials/",
    "pandas": "https://pandas.pydata.org/docs/",
    "numpy": "https://numpy.org/learn/",
    "django": "https://docs.djangoproject.com/",
    "flask": "https://flask.palletsprojects.com/",
    "fastapi": "https://fastapi.tiangolo.com/",
    "spring boot": "https://spring.io/guides",
    "java": "https://dev.java/learn/",
    "rust": "https://doc.rust-lang.org/book/",
    "angular": "https://angular.dev/tutorials",
    "vue": "https://vuejs.org/guide/",
    "figma": "https://help.figma.com/",
    "sql": "https://www.w3schools.com/sql/",
    "html": "https://developer.mozilla.org/en-US/docs/Web/HTML",
    "css": "https://developer.mozilla.org/en-US/docs/Web/CSS",
  };

  const matchedWebsite = Object.keys(websites).find(
    (website) => name.includes(website)
  );

  if (matchedWebsite) {
    return websites[matchedWebsite];
  }

  // Search fallback for unknown resources

  return (
    "https://www.google.com/search?q=" +
    encodeURIComponent(resource)
  );
}

// Main Page

export default function RoadmapPage() {
  const router = useRouter();

  const [jobRole, setJobRole] = useState("");
  const [experience, setExperience] = useState("Fresher");
  const [skills, setSkills] = useState("");
  const [duration, setDuration] = useState(3);
  const [hours, setHours] = useState(10);

  const [roadmap, setRoadmap] =
    useState<Roadmap | null>(null);

  const [history, setHistory] =
    useState<Roadmap[]>([]);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [deleting, setDeleting] =
    useState<string | null>(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const busy =
    generating ||
    importing ||
    updating ||
    deleting !== null;

  // Load saved roadmaps

  useEffect(() => {
    async function loadRoadmaps() {
      try {
        const response = await fetch("/api/roadmap", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(
            "Unable to load career roadmaps."
          );
        }

        const data: Roadmap[] = await response.json();

        setHistory(data);

        if (data.length > 0) {
          setRoadmap(data[0]);
        }
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load roadmaps."
        );
      } finally {
        setLoading(false);
      }
    }

    loadRoadmaps();
  }, [router]);

  // Import skills from Resume Builder

  async function importResumeSkills() {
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
        throw new Error("Unable to load your resume.");
      }

      const data = await response.json();

      if (
        typeof data.skills !== "string" ||
        !data.skills.trim()
      ) {
        throw new Error(
          "No saved resume skills found."
        );
      }

      const resumeSkills: string = data.skills;

      setSkills((previous) => {
        const combined = [
          ...previous.split(/[,;\n]+/),
          ...resumeSkills.split(/[,;\n]+/),
        ]
          .map((skill) => skill.trim())
          .filter(Boolean);

        const unique = new Map<string, string>();

        for (const skill of combined) {
          unique.set(skill.toLowerCase(), skill);
        }

        return Array.from(unique.values()).join(", ");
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

  // Generate AI Roadmap

  async function generateRoadmap() {
    if (busy) return;

    setError("");
    setMessage("");

    if (jobRole.trim().length < 2) {
      setError("Please enter your target job role.");
      return;
    }

    if (
      !Number.isInteger(hours) ||
      hours < 1 ||
      hours > 40
    ) {
      setError(
        "Learning hours must be between 1 and 40."
      );
      return;
    }

    if (skills.length > 5000) {
      setError("Current skills must be under 5000 characters.");
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch("/api/roadmap", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          job_role: jobRole.trim(),
          experience_level: experience,
          current_skills: skills,
          duration,
          hours_per_week: hours,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Roadmap generation failed."
        );
      }

      setRoadmap(data.roadmap);

      setHistory((previous) => [
        data.roadmap,
        ...previous,
      ]);

      setMessage(
        "Your personalized career roadmap is ready!"
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to generate roadmap."
      );
    } finally {
      setGenerating(false);
    }
  }

  // Update Task Completion

  async function toggleTask(taskId: string) {
    if (!roadmap || busy) return;

    setUpdating(true);
    setError("");
    setMessage("");

    const completed = roadmap.completed_tasks.includes(
      taskId
    )
      ? roadmap.completed_tasks.filter(
          (id) => id !== taskId
        )
      : [...roadmap.completed_tasks, taskId];

    try {
      const response = await fetch("/api/roadmap", {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          id: roadmap.id,
          completed_tasks: completed,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to update progress."
        );
      }

      setRoadmap(data.roadmap);

      setHistory((previous) =>
        previous.map((item) =>
          item.id === data.roadmap.id
            ? data.roadmap
            : item
        )
      );

      if (data.roadmap.status === "Completed") {
        setMessage(
          "Congratulations! You completed your career roadmap!"
        );
      }

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to update task."
      );
    } finally {
      setUpdating(false);
    }
  }

  // Delete Roadmap

  async function deleteRoadmap(id: string) {
    if (busy) return;

    if (
      !window.confirm(
        "Delete this career roadmap permanently?"
      )
    ) {
      return;
    }

    setDeleting(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/roadmap?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to delete roadmap."
        );
      }

      const remaining = history.filter(
        (item) => item.id !== id
      );

      setHistory(remaining);

      if (roadmap?.id === id) {
        setRoadmap(remaining[0] ?? null);
      }

      setMessage("Roadmap deleted successfully.");

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete roadmap."
      );
    } finally {
      setDeleting(null);
    }
  }

  // Reset Form

  function resetForm() {
    setJobRole("");
    setExperience("Fresher");
    setSkills("");
    setDuration(3);
    setHours(10);
    setError("");
    setMessage("");
  }

  // Statistics

  const totalRoadmaps = history.length;

  const completedRoadmaps = history.filter(
    (item) => item.status === "Completed"
  ).length;

  const activeRoadmaps =
    totalRoadmaps - completedRoadmaps;

  const averageProgress =
    totalRoadmaps > 0
      ? Math.round(
          history.reduce(
            (sum, item) => sum + item.progress,
            0
          ) / totalRoadmaps
        )
      : 0;

  const stats = [
    {
      title: "Total Roadmaps",
      value: totalRoadmaps,
      icon: MapIcon,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
    },
    {
      title: "Active Roadmaps",
      value: activeRoadmaps,
      icon: Target,
      color: "text-cyan-400",
      background: "bg-cyan-500/10",
    },
    {
      title: "Completed",
      value: completedRoadmaps,
      icon: Trophy,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      title: "Average Progress",
      value: `${averageProgress}%`,
      icon: TrendingUp,
      color: "text-amber-400",
      background: "bg-amber-500/10",
    },
  ];

  const totalTasks =
    roadmap?.milestones.reduce(
      (sum, milestone) =>
        sum + milestone.tasks.length,
      0
    ) ?? 0;

  const completedTasks =
    roadmap?.completed_tasks.length ?? 0;

  // Loading Screen

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <Loader2
          size={40}
          className="animate-spin text-indigo-400"
        />

        <p className="text-sm text-gray-400">
          Loading your career roadmaps...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300">
            <Sparkles size={15} />
            Powered by Gemini AI
          </div>

          <h1 className="text-3xl font-bold md:text-4xl">
            AI Career Roadmap
          </h1>

          <p className="mt-2 text-gray-400">
            Build a personalized learning path toward
            your dream career.
          </p>
        </div>

        <button
          type="button"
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
              <div
                className={`inline-flex rounded-xl p-3 ${stat.background}`}
              >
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
          <CheckCircle2
            size={20}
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

      {/* Roadmap Generator */}

      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-4">
          <div className="rounded-xl bg-cyan-500/10 p-3">
            <MapIcon
              size={30}
              className="text-cyan-400"
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Generate Your Roadmap
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Tell us about your career goals.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {/* Job Role */}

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

          {/* Experience Level */}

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

          {/* Learning Duration */}

          <label className="space-y-2">
            <span className="text-sm text-gray-300">
              Learning Duration
            </span>

            <select
              value={duration}
              disabled={busy}
              onChange={(e) =>
                setDuration(Number(e.target.value))
              }
              className={inputClass}
            >
              <option value={1}>1 Month</option>
              <option value={3}>3 Months</option>
              <option value={6}>6 Months</option>
              <option value={12}>12 Months</option>
            </select>
          </label>

          {/* Learning Hours */}

          <label className="space-y-2">
            <span className="text-sm text-gray-300">
              Learning Hours Per Week
            </span>

            <input
              type="number"
              min={1}
              max={40}
              value={hours}
              disabled={busy}
              onChange={(e) =>
                setHours(Number(e.target.value))
              }
              className={inputClass}
            />
          </label>
        </div>

        {/* Current Skills */}

        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="roadmap-skills"
              className="text-sm text-gray-300"
            >
              Current Skills (Optional)
            </label>

            <button
              type="button"
              onClick={importResumeSkills}
              disabled={busy}
              className="flex items-center gap-2 rounded-lg border border-purple-500/20 bg-purple-500/10 px-3 py-2 text-xs text-purple-300 hover:bg-purple-500/20 disabled:opacity-50"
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
            id="roadmap-skills"
            rows={4}
            maxLength={5000}
            value={skills}
            disabled={busy}
            onChange={(e) =>
              setSkills(e.target.value)
            }
            placeholder="Python, Java, HTML, CSS, SQL, React..."
            className={`${inputClass} resize-y`}
          />
        </div>

        {/* Learning Time Summary */}

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-white/5 bg-[#080b14] p-4">
            <CalendarDays
              size={20}
              className="text-indigo-400"
            />

            <p className="mt-2 text-xs text-gray-400">
              Learning Weeks
            </p>

            <p className="mt-1 text-xl font-bold">
              {duration * 4}
            </p>
          </div>

          <div className="rounded-xl border border-white/5 bg-[#080b14] p-4">
            <Clock
              size={20}
              className="text-cyan-400"
            />

            <p className="mt-2 text-xs text-gray-400">
              Hours Per Week
            </p>

            <p className="mt-1 text-xl font-bold">
              {hours}
            </p>
          </div>

          <div className="rounded-xl border border-white/5 bg-[#080b14] p-4">
            <Target
              size={20}
              className="text-emerald-400"
            />

            <p className="mt-2 text-xs text-gray-400">
              Total Planned Hours
            </p>

            <p className="mt-1 text-xl font-bold">
              {duration * 4 * hours}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-gray-500">
          Your career goals and skills are processed
          by Google Gemini. Avoid confidential information.
        </p>

        <button
          type="button"
          onClick={generateRoadmap}
          disabled={busy}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {generating ? (
            <Loader2
              size={20}
              className="animate-spin"
            />
          ) : (
            <Sparkles size={20} />
          )}

          {generating
            ? "Generating Your Career Roadmap..."
            : "Generate AI Roadmap"}
        </button>
      </section>

      {/* Generated Roadmap */}

      {roadmap && (
        <div className="space-y-6">

          {/* Roadmap Overview */}

          <section className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 via-[#201c45] to-purple-950 p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs text-indigo-300">
                  <Sparkles size={14} />
                  Personalized Learning Plan
                </div>

                <h2 className="text-2xl font-bold md:text-3xl">
                  {roadmap.title}
                </h2>

                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-300">
                  {roadmap.summary}
                </p>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-xs font-medium ${
                  roadmap.status === "Completed"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-cyan-500/15 text-cyan-300"
                }`}
              >
                {roadmap.status}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-5 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <CalendarDays size={18} />
                {roadmap.duration} Month(s)
              </div>

              <div className="flex items-center gap-2">
                <Clock size={18} />
                {roadmap.hours_per_week} Hours / Week
              </div>

              <div className="flex items-center gap-2">
                <GraduationCap size={18} />
                {roadmap.experience_level}
              </div>

              <div className="flex items-center gap-2">
                <Target size={18} />
                {roadmap.milestones.length} Milestones
              </div>
            </div>

            {/* Overall Progress */}

            <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">
                  Overall Progress
                </h3>

                <span className="text-2xl font-bold text-emerald-400">
                  {roadmap.progress}%
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Roadmap progress"
                aria-valuenow={roadmap.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-4 h-3 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                  style={{
                    width: `${roadmap.progress}%`,
                  }}
                />
              </div>

              <p className="mt-3 text-sm text-gray-400">
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </div>
          </section>

          {/* Completion Banner */}

          {roadmap.status === "Completed" && (
            <section className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6 text-center">
              <Trophy
                size={48}
                className="mx-auto text-amber-400"
              />

              <h2 className="mt-4 text-2xl font-bold text-emerald-400">
                Roadmap Completed!
              </h2>

              <p className="mt-2 text-sm text-gray-300">
                Congratulations on completing all
                your planned learning tasks.
              </p>
            </section>
          )}

          {/* Learning Timeline */}

          <section className={cardClass}>
            <div className="mb-8 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-500/10 p-3">
                <CalendarDays
                  size={26}
                  className="text-indigo-400"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Learning Timeline
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Complete tasks to track your progress.
                </p>
              </div>
            </div>

            <div className="relative space-y-8 border-l border-indigo-500/20 pl-6 md:ml-4 md:pl-10">
              {roadmap.milestones.map(
                (milestone, index) => {
                  const finished =
                    milestone.tasks.filter((task) =>
                      roadmap.completed_tasks.includes(
                        task.id
                      )
                    ).length;

                  const milestoneProgress =
                    milestone.tasks.length > 0
                      ? Math.round(
                          (finished /
                            milestone.tasks.length) *
                            100
                        )
                      : 0;

                  const isComplete =
                    milestone.tasks.length > 0 &&
                    finished === milestone.tasks.length;

                  return (
                    <div
                      key={milestone.id}
                      className="relative"
                    >

                      {/* Timeline Marker */}

                      <div
                        className={`absolute -left-[39px] top-4 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold md:-left-[55px] ${
                          isComplete
                            ? "bg-emerald-600 text-white"
                            : "bg-indigo-600 text-white"
                        }`}
                      >
                        {isComplete ? (
                          <CheckCircle2 size={17} />
                        ) : (
                          index + 1
                        )}
                      </div>

                      <div className="rounded-2xl border border-white/10 bg-[#080b14] p-5 md:p-6">

                        {/* Milestone Header */}

                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-indigo-400">
                              {milestone.start_week ===
                              milestone.end_week
                                ? `Week ${milestone.start_week}`
                                : `Weeks ${milestone.start_week} - ${milestone.end_week}`}
                            </p>

                            <h3 className="mt-2 text-xl font-bold">
                              {milestone.title}
                            </h3>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs ${
                              isComplete
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-indigo-500/10 text-indigo-400"
                            }`}
                          >
                            {isComplete
                              ? "Completed"
                              : `${milestoneProgress}% Complete`}
                          </span>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-gray-400">
                          {milestone.description}
                        </p>

                        {/* Milestone Progress */}

                        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/5">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                            style={{
                              width: `${milestoneProgress}%`,
                            }}
                          />
                        </div>

                        {/* Learning Tasks */}

                        <div className="mt-6">
                          <h4 className="mb-3 text-sm font-semibold text-gray-300">
                            Learning Tasks
                          </h4>

                          <div className="space-y-3">
                            {milestone.tasks.map((task) => {
                              const checked =
                                roadmap.completed_tasks.includes(
                                  task.id
                                );

                              return (
                                <button
                                  type="button"
                                  key={task.id}
                                  disabled={busy}
                                  aria-pressed={checked}
                                  onClick={() =>
                                    toggleTask(task.id)
                                  }
                                  className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition disabled:opacity-60 ${
                                    checked
                                      ? "border-emerald-500/20 bg-emerald-500/5"
                                      : "border-white/5 bg-white/5 hover:border-indigo-500/30"
                                  }`}
                                >
                                  {checked ? (
                                    <CheckCircle2
                                      size={21}
                                      className="shrink-0 text-emerald-400"
                                    />
                                  ) : (
                                    <Circle
                                      size={21}
                                      className="shrink-0 text-gray-500"
                                    />
                                  )}

                                  <span
                                    className={`text-sm ${
                                      checked
                                        ? "text-gray-500 line-through"
                                        : "text-gray-300"
                                    }`}
                                  >
                                    {task.title}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Fixed Learning Resources */}

                        {milestone.resources.length > 0 && (
                          <div className="mt-6 border-t border-white/10 pt-5">
                            <h4 className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
                              <BookOpen size={19} />
                              Learning Resources
                            </h4>

                            <p className="mt-2 text-xs text-gray-500">
                              Click a resource to open its
                              learning website in a new tab.
                            </p>

                            <div className="mt-4 space-y-3">
                              {milestone.resources.map(
                                (resource, resourceIndex) => (
                                  <a
                                    key={resourceIndex}
                                    href={getResourceUrl(resource)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between gap-3 rounded-xl border border-indigo-500/15 bg-indigo-500/5 p-4 transition hover:border-indigo-500/50 hover:bg-indigo-500/10"
                                  >
                                    <div className="flex min-w-0 items-center gap-3">
                                      <div className="shrink-0 rounded-lg bg-indigo-500/10 p-3">
                                        <BookOpen
                                          size={20}
                                          className="text-indigo-400"
                                        />
                                      </div>

                                      <div className="min-w-0">
                                        <p className="break-words text-sm font-medium text-gray-200 group-hover:text-indigo-300">
                                          {resource}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                          Open Learning Resource
                                        </p>
                                      </div>
                                    </div>

                                    <ExternalLink
                                      size={18}
                                      className="shrink-0 text-indigo-400 transition group-hover:translate-x-1"
                                    />
                                  </a>
                                )
                              )}
                            </div>
                          </div>
                        )}

                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </section>

          {/* Recommended Portfolio Projects */}

          <section className={cardClass}>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-purple-500/10 p-3">
                <Code2
                  size={28}
                  className="text-purple-400"
                />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Recommended Portfolio Projects
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Apply your skills through practical projects.
                </p>
              </div>
            </div>

            {roadmap.projects.length === 0 && (
              <p className="text-sm text-gray-500">
                No project recommendations available.
              </p>
            )}

            <div className="grid gap-5 lg:grid-cols-2">
              {roadmap.projects.map(
                (project, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-white/10 bg-[#080b14] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="rounded-xl bg-purple-500/10 p-3">
                        <Code2
                          size={24}
                          className="text-purple-400"
                        />
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs ${difficultyColors[project.difficulty]}`}
                      >
                        {project.difficulty}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg font-bold">
                      {project.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-gray-400">
                      {project.description}
                    </p>

                    <h4 className="mt-5 text-xs font-semibold text-gray-300">
                      Recommended Technologies
                    </h4>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {project.technologies.map(
                        (technology, technologyIndex) => (
                          <span
                            key={technologyIndex}
                            className="rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300"
                          >
                            {technology}
                          </span>
                        )
                      )}
                    </div>

                    {/* Project Tutorials Link */}

                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        project.title +
                          " " +
                          project.technologies.join(" ") +
                          " tutorial"
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 rounded-lg border border-purple-500/20 bg-purple-500/10 px-4 py-2.5 text-xs font-medium text-purple-300 transition hover:bg-purple-500/20"
                    >
                      Find Project Tutorials
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )
              )}
            </div>
          </section>
        </div>
      )}

      {/* Roadmap History */}

      <section className={cardClass}>
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3">
            <History
              size={25}
              className="text-indigo-400"
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Roadmap History
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Continue or review your saved career plans.
            </p>
          </div>
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center">
            <MapIcon
              size={45}
              className="mx-auto text-gray-600"
            />

            <h3 className="mt-4 font-semibold">
              No career roadmaps yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Generate your first personalized roadmap.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-5 ${
                  roadmap?.id === item.id
                    ? "border-indigo-500/30 bg-indigo-500/5"
                    : "border-white/5 bg-[#080b14]"
                }`}
              >
                <div className="flex flex-wrap items-center gap-4">
                  <div className="rounded-xl bg-cyan-500/10 p-3">
                    <MapIcon
                      size={24}
                      className="text-cyan-400"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      {item.duration} Month(s)
                      {" · "}
                      {item.experience_level}
                      {" · "}
                      {item.status}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(
                        item.created_at
                      ).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <span className="text-xl font-bold text-indigo-400">
                    {item.progress}%
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setRoadmap(item);
                      setError("");
                      setMessage("Saved roadmap loaded.");
                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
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
                    aria-label="Delete roadmap"
                    onClick={() =>
                      deleteRoadmap(item.id)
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

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                    style={{
                      width: `${item.progress}%`,
                    }}
                  />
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
