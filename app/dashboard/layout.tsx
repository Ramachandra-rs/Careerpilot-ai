
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  MessagesSquare,
  Brain,
  Map as MapIcon,
  ScanText,
  User,
  Settings,
  Sparkles,
  Bell,
  ChevronDown,
  Menu,
} from "lucide-react";

import LogoutButton from "./logout-button";

export const dynamic = "force-dynamic";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Job Tracker",
    href: "/dashboard/jobs",
    icon: BriefcaseBusiness,
  },
  {
    name: "Resume Builder",
    href: "/dashboard/resume",
    icon: FileText,
  },
  {
    name: "AI Interview",
    href: "/dashboard/interview",
    icon: MessagesSquare,
  },
  {
    name: "Skill Analysis",
    href: "/dashboard/skills",
    icon: Brain,
  },
  {
    name: "Career Roadmap",
    href: "/dashboard/roadmap",
    icon: MapIcon,
  },
  {
    name: "ATS Resume Scoring",
    href: "/dashboard/ats",
    icon: ScanText,
  },
];

const accountNavigation = [
  {
    name: "Profile",
    href: "/dashboard/profile",
    icon: User,
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Authentication protection

  const { data: session } = await auth.getSession();

  if (!session?.user) {
    redirect("/login");
  }

  const user = session.user;

  // Load saved professional profile

  let profileName = "";

  try {
    const profileResults = await sql`
      SELECT full_name
      FROM public.user_profiles
      WHERE user_id = ${user.id}
      LIMIT 1
    `;

    profileName =
      profileResults[0]?.full_name?.trim() || "";

  } catch {
    console.error("Unable to load professional profile.");
  }

  const userName =
    profileName || user.name || "User";

  const userEmail = user.email || "";

  const initials =
    userName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#080b14] text-white">

      {/* Desktop Sidebar */}

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/10 bg-[#0d111e] lg:flex">

        {/* Brand */}

        <Link
          href="/dashboard"
          className="flex items-center gap-3 border-b border-white/10 px-6 py-7"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">

            <Sparkles size={26} />

          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">
              CareerPilot
              <span className="text-indigo-400">
                {" "}AI
              </span>
            </h1>

            <p className="mt-1 text-xs text-gray-500">
              Your AI Career Companion
            </p>
          </div>
        </Link>

        {/* Navigation */}

        <div className="flex-1 overflow-y-auto px-4 py-6">

          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav
            aria-label="Workspace navigation"
            className="space-y-2"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-gray-400 transition hover:border-indigo-500/20 hover:bg-indigo-500/10 hover:text-indigo-300"
                >
                  <Icon
                    size={20}
                    className="shrink-0 group-hover:text-indigo-400"
                  />

                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Account Navigation */}

          <div className="mt-8 border-t border-white/10 pt-6">

            <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-widest text-gray-500">
              Account
            </p>

            <nav
              aria-label="Account navigation"
              className="space-y-2"
            >
              {accountNavigation.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-gray-400 transition hover:border-indigo-500/20 hover:bg-indigo-500/10 hover:text-indigo-300"
                  >
                    <Icon
                      size={20}
                      className="shrink-0 group-hover:text-indigo-400"
                    />

                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

          </div>

          {/* AI Assistant Card */}

          <div className="mt-8 rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-5">

            <div className="inline-flex rounded-xl bg-indigo-500/15 p-3">

              <Sparkles
                size={23}
                className="text-indigo-400"
              />

            </div>

            <h3 className="mt-4 text-sm font-semibold">
              AI Career Assistant
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-gray-400">
              Accelerate your career with personalized
              AI-powered tools and recommendations.
            </p>

            <Link
              href="/dashboard/roadmap"
              className="mt-4 block rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Explore AI Tools
            </Link>

          </div>

        </div>

        {/* Sidebar User Profile */}

        <div className="border-t border-white/10 p-4">

          <Link
            href="/dashboard/profile"
            className="flex items-center gap-3 rounded-xl bg-white/5 p-3 transition hover:bg-white/10"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold">

              {initials}

            </div>

            <div className="min-w-0 flex-1">

              <p className="truncate text-sm font-semibold">
                {userName}
              </p>

              <p className="mt-1 truncate text-xs text-gray-500">
                {userEmail}
              </p>

            </div>

            <ChevronDown
              size={16}
              className="shrink-0 text-gray-500"
            />

          </Link>

          <div className="mt-3">

            <LogoutButton />

          </div>

        </div>

      </aside>

      {/* Main Dashboard Area */}

      <div className="min-h-screen min-w-0 lg:ml-72">

        {/* Header */}

        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-white/10 bg-[#080b14]/95 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

          {/* Mobile Navigation */}

          <details className="relative lg:hidden">

            <summary
              aria-label="Open navigation menu"
              className="flex cursor-pointer list-none items-center justify-center rounded-xl border border-white/10 bg-white/5 p-3 text-gray-300"
            >
              <Menu size={23} />
            </summary>

            <nav className="absolute left-0 top-14 max-h-[75vh] w-64 overflow-y-auto rounded-2xl border border-white/10 bg-[#111625] p-3 shadow-2xl">

              <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Workspace
              </p>

              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-300 transition hover:bg-indigo-500/10 hover:text-indigo-300"
                  >
                    <Icon size={19} />

                    {item.name}

                  </Link>
                );
              })}

              <div className="mt-3 border-t border-white/10 pt-3">

                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Account
                </p>

                {accountNavigation.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-300 transition hover:bg-indigo-500/10 hover:text-indigo-300"
                    >
                      <Icon size={19} />

                      {item.name}

                    </Link>
                  );
                })}

              </div>

              <div className="mt-3 border-t border-white/10 pt-3">

                <LogoutButton />

              </div>

            </nav>

          </details>

          {/* Header Title */}

          <div className="min-w-0 flex-1">

            <h2 className="truncate text-lg font-semibold">
              CareerPilot AI
            </h2>

            <p className="hidden text-xs text-gray-500 sm:block">
              Manage your career journey
            </p>

          </div>

          {/* Header Right Section */}

          <div className="flex items-center gap-3 sm:gap-5">

            <div className="hidden items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 md:flex">

              <Sparkles
                size={14}
                className="text-indigo-400"
              />

              <span className="text-xs font-medium text-indigo-300">
                AI Powered
              </span>

            </div>

            {/* Notification Preferences */}

            <Link
              href="/dashboard/settings"
              title="Notification preferences"
              aria-label="Notification preferences"
              className="hidden rounded-xl border border-white/10 bg-white/5 p-3 text-gray-400 transition hover:bg-indigo-500/10 hover:text-indigo-400 sm:block"
            >
              <Bell size={20} />
            </Link>

            {/* Header Profile */}

            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-2 transition hover:bg-white/10 sm:pr-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-bold">

                {initials}

              </div>

              <div className="hidden max-w-40 text-left sm:block">

                <p className="truncate text-sm font-semibold">
                  {userName}
                </p>

                <p className="mt-0.5 text-xs text-gray-500">
                  My Account
                </p>

              </div>

              <ChevronDown
                size={16}
                className="hidden text-gray-500 sm:block"
              />

            </Link>

          </div>

        </header>

        {/* IMPORTANT: Render the selected dashboard page */}

        <main className="mx-auto w-full min-w-0 max-w-[1800px] p-4 sm:p-6 lg:p-8">

          {children}

        </main>

      </div>

    </div>
  );
}
