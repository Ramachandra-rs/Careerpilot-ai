
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  Target,
  Sparkles,
  ArrowUpRight,
  MessagesSquare,
  Brain,
  Map as MapIcon,
  Clock,
  Plus,
  Trophy,
  TrendingUp,
  Code2,
  ScanText,
  User,
  CheckCircle2,
  Settings,
} from "lucide-react";

export const dynamic = "force-dynamic";

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const tools = [
  {
    title: "Job Tracker",
    description:
      "Track and manage your job applications.",
    href: "/dashboard/jobs",
    icon: BriefcaseBusiness,
    color: "text-blue-400",
    background: "bg-blue-500/10",
  },
  {
    title: "AI Resume Builder",
    description:
      "Create professional resumes with AI assistance.",
    href: "/dashboard/resume",
    icon: FileText,
    color: "text-purple-400",
    background: "bg-purple-500/10",
  },
  {
    title: "AI Mock Interview",
    description:
      "Practice interviews and receive AI feedback.",
    href: "/dashboard/interview",
    icon: MessagesSquare,
    color: "text-emerald-400",
    background: "bg-emerald-500/10",
  },
  {
    title: "Skill Gap Analysis",
    description:
      "Identify missing skills for your target career.",
    href: "/dashboard/skills",
    icon: Brain,
    color: "text-pink-400",
    background: "bg-pink-500/10",
  },
  {
    title: "Career Roadmap",
    description:
      "Generate personalized career learning roadmaps.",
    href: "/dashboard/roadmap",
    icon: MapIcon,
    color: "text-cyan-400",
    background: "bg-cyan-500/10",
  },
  {
    title: "ATS Resume Scoring",
    description:
      "Analyze resume compatibility and missing keywords.",
    href: "/dashboard/ats",
    icon: ScanText,
    color: "text-violet-400",
    background: "bg-violet-500/10",
  },
  {
    title: "Professional Profile",
    description:
      "Manage your professional identity and career goals.",
    href: "/dashboard/profile",
    icon: User,
    color: "text-indigo-400",
    background: "bg-indigo-500/10",
  },
  {
    title: "Account Settings",
    description:
      "Manage security and account preferences.",
    href: "/dashboard/settings",
    icon: Settings,
    color: "text-amber-400",
    background: "bg-amber-500/10",
  },
];

const statusColors: Record<string, string> = {
  Applied: "bg-blue-500/10 text-blue-400",
  Interview: "bg-amber-500/10 text-amber-400",
  Offered: "bg-emerald-500/10 text-emerald-400",
  Rejected: "bg-red-500/10 text-red-400",
};

function ProgressBar({
  value,
  color = "bg-indigo-500",
}: {
  value: number;
  color?: string;
}) {
  const percentage = Math.min(
    100,
    Math.max(0, value)
  );

  return (
    <div
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2.5 overflow-hidden rounded-full bg-white/10"
    >
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export default async function DashboardPage() {
  // Authentication

  const { data: session } = await auth.getSession();

  if (!session?.user) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Load all dashboard statistics

  const [
    resumeResults,
    interviewResults,
    jobResults,
    recentJobs,
    skillsResults,
    skillAnalysisResults,
    roadmapResults,
    atsResults,
    profileResults,
  ] = await Promise.all([

    // Resume statistics

    sql`
      SELECT COUNT(*)::int AS total
      FROM public.resumes
      WHERE user_id = ${userId}
    `,

    // AI Interview statistics

    sql`
      SELECT
        COUNT(*)::int AS total,
        COALESCE(ROUND(AVG(score)), 0)::int
          AS average_score,
        COALESCE(MAX(score), 0)::int
          AS best_score
      FROM public.mock_interviews
      WHERE user_id = ${userId}
      AND status = 'Completed'
    `,

    // Job application statistics

    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (
          WHERE status = 'Applied'
        )::int AS applied,
        COUNT(*) FILTER (
          WHERE status = 'Interview'
        )::int AS interviews,
        COUNT(*) FILTER (
          WHERE status = 'Offered'
        )::int AS offered,
        COUNT(*) FILTER (
          WHERE status = 'Rejected'
        )::int AS rejected
      FROM public.job_applications
      WHERE user_id = ${userId}
    `,

    // Recent applications

    sql`
      SELECT
        id,
        company,
        role,
        status,
        applied_date,
        location
      FROM public.job_applications
      WHERE user_id = ${userId}
      ORDER BY updated_at DESC
      LIMIT 5
    `,

    // Unique skills

    sql`
      SELECT
        COUNT(
          DISTINCT LOWER(BTRIM(skill))
        )::int AS total
      FROM public.skill_analyses
      CROSS JOIN LATERAL
        regexp_split_to_table(
          current_skills,
          '[,;\n]+'
        ) AS skills(skill)
      WHERE user_id = ${userId}
      AND BTRIM(skill) <> ''
    `,

    // Skill analysis statistics

    sql`
      SELECT
        COUNT(*)::int AS total,
        COALESCE(
          ROUND(AVG(readiness_score)), 0
        )::int AS average_score,
        COALESCE(
          MAX(readiness_score), 0
        )::int AS best_score
      FROM public.skill_analyses
      WHERE user_id = ${userId}
    `,

    // Career roadmap statistics

    sql`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (
          WHERE status = 'In Progress'
        )::int AS active,
        COUNT(*) FILTER (
          WHERE status = 'Completed'
        )::int AS completed,
        COALESCE(
          ROUND(AVG(progress)), 0
        )::int AS average_progress
      FROM public.career_roadmaps
      WHERE user_id = ${userId}
    `,

    // ATS statistics

    sql`
      SELECT
        COUNT(*)::int AS total,
        COALESCE(
          ROUND(AVG(ats_score)), 0
        )::int AS average_score,
        COALESCE(
          MAX(ats_score), 0
        )::int AS best_score
      FROM public.ats_analyses
      WHERE user_id = ${userId}
    `,

    // Professional profile

    sql`
      SELECT *
      FROM public.user_profiles
      WHERE user_id = ${userId}
      LIMIT 1
    `,
  ]);

  // Resume statistics

  const totalResumes = Number(
    resumeResults[0]?.total ?? 0
  );

  // Job statistics

  const totalApplications = Number(
    jobResults[0]?.total ?? 0
  );

  const appliedJobs = Number(
    jobResults[0]?.applied ?? 0
  );

  const interviewJobs = Number(
    jobResults[0]?.interviews ?? 0
  );

  const offeredJobs = Number(
    jobResults[0]?.offered ?? 0
  );

  const rejectedJobs = Number(
    jobResults[0]?.rejected ?? 0
  );

  // Interview statistics

  const totalMockInterviews = Number(
    interviewResults[0]?.total ?? 0
  );

  const averageInterviewScore = Number(
    interviewResults[0]?.average_score ?? 0
  );

  const bestInterviewScore = Number(
    interviewResults[0]?.best_score ?? 0
  );

  // Skills statistics

  const totalSkills = Number(
    skillsResults[0]?.total ?? 0
  );

  const totalSkillAnalyses = Number(
    skillAnalysisResults[0]?.total ?? 0
  );

  const averageReadiness = Number(
    skillAnalysisResults[0]?.average_score ?? 0
  );

  const bestReadiness = Number(
    skillAnalysisResults[0]?.best_score ?? 0
  );

  // Roadmap statistics

  const totalRoadmaps = Number(
    roadmapResults[0]?.total ?? 0
  );

  const activeRoadmaps = Number(
    roadmapResults[0]?.active ?? 0
  );

  const completedRoadmaps = Number(
    roadmapResults[0]?.completed ?? 0
  );

  const averageRoadmapProgress = Number(
    roadmapResults[0]?.average_progress ?? 0
  );

  // ATS statistics

  const totalATSAnalyses = Number(
    atsResults[0]?.total ?? 0
  );

  const averageATSScore = Number(
    atsResults[0]?.average_score ?? 0
  );

  const bestATSScore = Number(
    atsResults[0]?.best_score ?? 0
  );

  // Professional profile information

  const userProfile = profileResults[0];

  const fullName =
    userProfile?.full_name?.trim() ||
    session.user.name ||
    "User";

  const firstName =
    fullName.trim().split(/\s+/)[0] || "User";

  const initials =
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name: string) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  // Profile completion

  const profileFields = [
    fullName,
    session.user.email,
    userProfile?.phone,
    userProfile?.location,
    userProfile?.job_title,
    userProfile?.bio,
    userProfile?.education,
    userProfile?.experience_level || "Fresher",
    userProfile?.skills,
    userProfile?.target_role,
    userProfile?.preferred_location,
    userProfile?.linkedin,
    userProfile?.github,
    userProfile?.portfolio,
  ];

  const completedProfileFields =
    profileFields.filter(
      (value) =>
        typeof value === "string" &&
        value.trim().length > 0
    ).length;

  const profileCompletion = Math.round(
    (completedProfileFields /
      profileFields.length) *
      100
  );

  // Dashboard statistics cards

  const stats = [
    {
      title: "Total Applications",
      value: totalApplications,
      description: "Job applications tracked",
      icon: BriefcaseBusiness,
      color: "text-blue-400",
      background: "bg-blue-500/10",
      href: "/dashboard/jobs",
    },
    {
      title: "Interviews",
      value: interviewJobs,
      description: "Applications at interview stage",
      icon: CalendarDays,
      color: "text-amber-400",
      background: "bg-amber-500/10",
      href: "/dashboard/jobs",
    },
    {
      title: "Resumes Created",
      value: totalResumes,
      description: "Saved professional resumes",
      icon: FileText,
      color: "text-purple-400",
      background: "bg-purple-500/10",
      href: "/dashboard/resume",
    },
    {
      title: "Mock Interviews",
      value: totalMockInterviews,
      description: "Completed practice sessions",
      icon: MessagesSquare,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      href: "/dashboard/interview",
    },
    {
      title: "Skills Tracked",
      value: totalSkills,
      description: "Unique skills in analyses",
      icon: Brain,
      color: "text-pink-400",
      background: "bg-pink-500/10",
      href: "/dashboard/skills",
    },
    {
      title: "Career Roadmaps",
      value: totalRoadmaps,
      description: "Personalized learning plans",
      icon: MapIcon,
      color: "text-cyan-400",
      background: "bg-cyan-500/10",
      href: "/dashboard/roadmap",
    },
    {
      title: "ATS Analyses",
      value: totalATSAnalyses,
      description: "Resume compatibility assessments",
      icon: ScanText,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      href: "/dashboard/ats",
    },
    {
      title: "Profile Completion",
      value: `${profileCompletion}%`,
      description: "Professional profile progress",
      icon: User,
      color: "text-indigo-400",
      background: "bg-indigo-500/10",
      href: "/dashboard/profile",
    },
  ];

  const applicationStatuses = [
    {
      label: "Applied",
      value: appliedJobs,
      color: "bg-blue-500",
      text: "text-blue-400",
    },
    {
      label: "Interview",
      value: interviewJobs,
      color: "bg-amber-500",
      text: "text-amber-400",
    },
    {
      label: "Offered",
      value: offeredJobs,
      color: "bg-emerald-500",
      text: "text-emerald-400",
    },
    {
      label: "Rejected",
      value: rejectedJobs,
      color: "bg-red-500",
      text: "text-red-400",
    },
  ];

  // AI performance sections

  const performanceSections = [
    {
      title: "AI Interview Preparation",
      description:
        "Practice interviews and improve your confidence.",
      icon: MessagesSquare,
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      href: "/dashboard/interview",
      button: "Practice Interview",
      metrics: [
        {
          label: "Completed",
          value: totalMockInterviews,
        },
        {
          label: "Average Score",
          value: `${averageInterviewScore}%`,
        },
        {
          label: "Best Score",
          value: `${bestInterviewScore}%`,
        },
      ],
      progress: averageInterviewScore,
      progressLabel: "Average Interview Score",
      progressColor: "bg-emerald-500",
      note: "AI-generated practice scores are estimates.",
    },
    {
      title: "AI Skill Gap Analysis",
      description:
        "Discover skills needed for your target role.",
      icon: Brain,
      color: "text-pink-400",
      background: "bg-pink-500/10",
      href: "/dashboard/skills",
      button: "Analyze Skills",
      metrics: [
        {
          label: "Total Analyses",
          value: totalSkillAnalyses,
        },
        {
          label: "Avg. Readiness",
          value: `${averageReadiness}%`,
        },
        {
          label: "Best Readiness",
          value: `${bestReadiness}%`,
        },
      ],
      progress: averageReadiness,
      progressLabel: "Average Career Readiness",
      progressColor: "bg-pink-500",
      note: "Career readiness is an AI-generated estimate.",
    },
    {
      title: "AI Career Roadmap",
      description:
        "Track your personalized learning journey.",
      icon: MapIcon,
      color: "text-cyan-400",
      background: "bg-cyan-500/10",
      href: "/dashboard/roadmap",
      button: "View Roadmaps",
      metrics: [
        {
          label: "Total Roadmaps",
          value: totalRoadmaps,
        },
        {
          label: "In Progress",
          value: activeRoadmaps,
        },
        {
          label: "Completed",
          value: completedRoadmaps,
        },
      ],
      progress: averageRoadmapProgress,
      progressLabel: "Average Learning Progress",
      progressColor: "bg-cyan-500",
      note: "Progress is based on completed roadmap tasks.",
    },
    {
      title: "AI ATS Resume Scoring",
      description:
        "Improve resume alignment with job descriptions.",
      icon: ScanText,
      color: "text-violet-400",
      background: "bg-violet-500/10",
      href: "/dashboard/ats",
      button: "Analyze Resume",
      metrics: [
        {
          label: "Total Analyses",
          value: totalATSAnalyses,
        },
        {
          label: "Average Score",
          value: `${averageATSScore}%`,
        },
        {
          label: "Best Score",
          value: `${bestATSScore}%`,
        },
      ],
      progress: averageATSScore,
      progressLabel: "Average ATS Score",
      progressColor: "bg-violet-500",
      note: "AI compatibility scores do not guarantee hiring outcomes.",
    },
  ];

  return (
    <div className="min-w-0 space-y-8">

      {/* Welcome Header */}

      <section className="flex flex-wrap items-center justify-between gap-5">

        <div className="min-w-0">

          <h1 className="break-words text-3xl font-bold md:text-4xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-2 text-gray-400">
            Here is an overview of your career journey.
          </p>

        </div>

        <Link
          href="/dashboard/jobs"
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-500"
        >
          <Plus size={19} />
          Add Application
        </Link>

      </section>

      {/* Statistics Grid */}

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {

          const Icon = stat.icon;

          return (
            <Link
              key={stat.title}
              href={stat.href}
              className="group min-w-0 rounded-2xl border border-white/10 bg-[#111625] p-5 transition hover:border-indigo-500/40 hover:bg-[#171c2d]"
            >

              <div className="flex items-center justify-between gap-3">

                <div
                  className={`rounded-xl p-3 ${stat.background}`}
                >
                  <Icon
                    size={24}
                    className={stat.color}
                  />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-gray-600 transition group-hover:text-indigo-400"
                />

              </div>

              <p className="mt-5 text-sm text-gray-400">
                {stat.title}
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-gray-500">
                {stat.description}
              </p>

            </Link>
          );

        })}

      </section>

      {/* AI Career Assistant Banner */}

      <section className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 via-[#201c45] to-purple-950 p-7 md:p-9">

        <div className="relative z-10">

          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-300">

            <Sparkles size={15} />
            Powered by Gemini AI

          </div>

          <h2 className="mt-5 text-2xl font-bold md:text-3xl">
            Accelerate Your Career with AI
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-300">

            Build professional resumes, practice interviews,
            identify skill gaps and create personalized
            learning plans to achieve your career goals.

          </p>

          <div className="mt-6 flex flex-wrap gap-3">

            <Link
              href="/dashboard/roadmap"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
            >
              <MapIcon size={18} />
              Create Roadmap
            </Link>

            <Link
              href="/dashboard/interview"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold hover:bg-white/10"
            >
              <MessagesSquare size={18} />
              Practice Interview
            </Link>

            <Link
              href="/dashboard/skills"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold hover:bg-white/10"
            >
              <Brain size={18} />
              Analyze Skills
            </Link>

          </div>

        </div>

      </section>

      {/* Professional Profile */}

      <section className="rounded-2xl border border-indigo-500/20 bg-[#111625] p-6">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex min-w-0 items-center gap-4">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xl font-bold">

              {initials}

            </div>

            <div className="min-w-0">

              <h2 className="break-words text-xl font-bold">
                {fullName}
              </h2>

              <p className="mt-1 break-words text-sm text-indigo-400">

                {userProfile?.job_title ||
                  "Add your professional title"}

              </p>

              <p className="mt-1 break-words text-xs text-gray-500">

                {userProfile?.location ||
                  "Add your location"}

              </p>

            </div>

          </div>

          <Link
            href="/dashboard/profile"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
          >

            {profileCompletion === 100
              ? "View Profile"
              : "Complete Profile"}

            <ArrowUpRight size={17} />

          </Link>

        </div>

        <div className="mt-6 rounded-xl border border-white/5 bg-[#080b14] p-5">

          <div className="mb-4 flex items-center justify-between gap-3">

            <h3 className="font-semibold">
              Profile Completion
            </h3>

            <span className="text-2xl font-bold text-indigo-400">
              {profileCompletion}%
            </span>

          </div>

          <ProgressBar
            value={profileCompletion}
            color="bg-gradient-to-r from-indigo-500 to-emerald-400"
          />

          <p className="mt-3 text-xs text-gray-400">

            {completedProfileFields} of{" "}
            {profileFields.length} fields completed.
            Optional fields may remain blank.

          </p>

          {profileCompletion === 100 && (
            <p className="mt-3 flex items-center gap-2 text-sm text-emerald-400">

              <CheckCircle2 size={18} />

              Your professional profile is complete!

            </p>
          )}

        </div>

        {userProfile?.target_role && (

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-indigo-500/5 p-4">

            <Target
              size={21}
              className="shrink-0 text-indigo-400"
            />

            <div className="min-w-0">

              <p className="text-xs text-gray-500">
                Target Career
              </p>

              <p className="mt-1 break-words text-sm font-semibold text-indigo-300">

                {userProfile.target_role}

              </p>

            </div>

          </div>

        )}

      </section>

      {/* Professional Resume */}

      <section className={cardClass}>

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-purple-500/10 p-4">

              <FileText
                size={28}
                className="text-purple-400"
              />

            </div>

            <div>

              <h2 className="text-xl font-bold">
                Professional Resume
              </h2>

              <p className="mt-2 text-sm text-gray-400">

                {totalResumes > 0
                  ? "Your professional resume is saved."
                  : "Create your first AI-powered resume."}

              </p>

            </div>

          </div>

          <Link
            href="/dashboard/resume"
            className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500"
          >

            {totalResumes > 0
              ? "Edit Resume"
              : "Create Resume"}

            <ArrowUpRight size={17} />

          </Link>

        </div>

        {totalResumes > 0 && (

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-4 text-sm text-emerald-400">

            <CheckCircle2 size={20} />

            Your saved resume is available for editing,
            downloading and ATS analysis.

          </div>

        )}

      </section>

      {/* AI Performance Sections */}

      <section className="grid min-w-0 gap-6 2xl:grid-cols-2">

        {performanceSections.map((section) => {

          const Icon = section.icon;

          return (

            <article
              key={section.title}
              className={`${cardClass} min-w-0`}
            >

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex min-w-0 items-center gap-3">

                  <div
                    className={`shrink-0 rounded-xl p-3 ${section.background}`}
                  >

                    <Icon
                      size={26}
                      className={section.color}
                    />

                  </div>

                  <div className="min-w-0">

                    <h2 className="text-lg font-bold">
                      {section.title}
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                      {section.description}
                    </p>

                  </div>

                </div>

                <Link
                  href={section.href}
                  className="flex items-center gap-2 rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20"
                >

                  {section.button}

                  <ArrowUpRight size={15} />

                </Link>

              </div>

              {/* Metrics */}

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

                {section.metrics.map((metric) => (

                  <div
                    key={metric.label}
                    className="min-w-0 rounded-xl border border-white/5 bg-[#080b14] p-4"
                  >

                    <p className="text-xs text-gray-500">
                      {metric.label}
                    </p>

                    <h3
                      className={`mt-2 text-2xl font-bold ${section.color}`}
                    >
                      {metric.value}
                    </h3>

                  </div>

                ))}

              </div>

              {/* Performance Progress */}

              <div className="mt-6">

                <div className="mb-3 flex items-center justify-between gap-3 text-sm">

                  <span className="text-gray-400">
                    {section.progressLabel}
                  </span>

                  <span className={section.color}>
                    {section.progress}%
                  </span>

                </div>

                <ProgressBar
                  value={section.progress}
                  color={section.progressColor}
                />

              </div>

              <p className="mt-4 text-xs leading-relaxed text-gray-500">
                {section.note}
              </p>

            </article>

          );

        })}

      </section>

      {/* Application Overview */}

      <section className={cardClass}>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-xl font-bold">
              Application Overview
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Monitor your job application progress.
            </p>

          </div>

          <div className="rounded-xl bg-blue-500/10 p-3">

            <TrendingUp
              size={25}
              className="text-blue-400"
            />

          </div>

        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">

          {applicationStatuses.map((status) => {

            const percentage =
              totalApplications > 0
                ? Math.round(
                    (status.value /
                      totalApplications) *
                      100
                  )
                : 0;

            return (

              <div
                key={status.label}
                className="rounded-xl border border-white/5 bg-[#080b14] p-5"
              >

                <div className="mb-4 flex items-center justify-between">

                  <span className="text-sm text-gray-300">
                    {status.label}
                  </span>

                  <span
                    className={`text-xl font-bold ${status.text}`}
                  >
                    {status.value}
                  </span>

                </div>

                <ProgressBar
                  value={percentage}
                  color={status.color}
                />

                <p className="mt-3 text-xs text-gray-500">

                  {percentage}% of total applications

                </p>

              </div>

            );

          })}

        </div>

      </section>

      {/* Career Tools */}

      <section>

        <h2 className="text-2xl font-bold">
          Career Tools
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Everything you need to accelerate your career.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

          {tools.map((tool) => {

            const Icon = tool.icon;

            return (

              <Link
                key={tool.href}
                href={tool.href}
                className="group min-w-0 rounded-2xl border border-white/10 bg-[#111625] p-6 transition hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-[#171c2d]"
              >

                <div className="flex items-center justify-between">

                  <div
                    className={`rounded-xl p-4 ${tool.background}`}
                  >

                    <Icon
                      size={26}
                      className={tool.color}
                    />

                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-gray-600 group-hover:text-indigo-400"
                  />

                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  {tool.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-gray-400">
                  {tool.description}
                </p>

              </Link>

            );

          })}

        </div>

      </section>

      {/* Recent Applications */}

      <section className={cardClass}>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>

            <h2 className="text-xl font-bold">
              Recent Applications
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Your latest job application activity.
            </p>

          </div>

          <Link
            href="/dashboard/jobs"
            className="flex items-center gap-2 text-sm font-semibold text-indigo-400 hover:text-indigo-300"
          >

            View All

            <ArrowUpRight size={17} />

          </Link>

        </div>

        {recentJobs.length > 0 ? (

          <div className="mt-6 overflow-x-auto">

            <table className="w-full min-w-[600px] text-left text-sm">

              <thead>

                <tr className="border-b border-white/10 text-gray-500">

                  <th className="px-3 py-4 font-medium">
                    Company
                  </th>

                  <th className="px-3 py-4 font-medium">
                    Job Role
                  </th>

                  <th className="px-3 py-4 font-medium">
                    Status
                  </th>

                  <th className="px-3 py-4 font-medium">
                    Applied Date
                  </th>

                </tr>

              </thead>

              <tbody>

                {recentJobs.map((job) => (

                  <tr
                    key={job.id}
                    className="border-b border-white/5 hover:bg-white/5"
                  >

                    <td className="px-3 py-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 font-bold text-indigo-400">

                          {String(job.company)
                            .charAt(0)
                            .toUpperCase()}

                        </div>

                        <div>

                          <p className="font-semibold">
                            {job.company}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {job.location || "Not specified"}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="px-3 py-4 text-gray-300">
                      {job.role}
                    </td>

                    <td className="px-3 py-4">

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusColors[job.status] ||
                          "bg-white/10 text-gray-400"
                        }`}
                      >

                        {job.status}

                      </span>

                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-gray-400">

                      {job.applied_date
                        ? new Date(
                            job.applied_date
                          ).toLocaleDateString(
                            "en-IN",
                            { timeZone: "UTC" }
                          )
                        : "—"}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        ) : (

          <div className="py-12 text-center">

            <BriefcaseBusiness
              size={42}
              className="mx-auto text-gray-600"
            />

            <h3 className="mt-4 font-semibold">
              No applications yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Start tracking your job applications.
            </p>

            <Link
              href="/dashboard/jobs"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500"
            >

              <Plus size={18} />

              Add Application

            </Link>

          </div>

        )}

      </section>

      {/* Footer */}

      <footer className="border-t border-white/10 py-6 text-center">

        <p className="text-xs text-gray-500">

          © {new Date().getFullYear()} CareerPilot AI.
          All rights reserved.

        </p>

        <p className="mt-2 text-xs text-gray-600">

          Built with Next.js, Neon PostgreSQL
          and Google Gemini AI.

        </p>

      </footer>

    </div>
  );
}
