
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Rocket,
  LayoutDashboard,
  BriefcaseBusiness,
  FileText,
  MessagesSquare,
  Brain,
  Map,
  User,
  Settings,
  Menu,
  X,
} from "lucide-react";

const workspace = [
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
    icon: Map,
  },
];

const account = [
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

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function renderLinks(items: typeof workspace) {
    return items.map((item) => {
      const Icon = item.icon;

      const active =
        pathname === item.href ||
        (item.href !== "/dashboard" &&
          pathname.startsWith(item.href + "/"));

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
            active
              ? "bg-indigo-500/15 text-indigo-400"
              : "text-gray-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Icon size={20} />
          {item.name}
        </Link>
      );
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open navigation"
        className="fixed left-4 top-5 z-40 rounded-lg bg-[#111625] p-2 text-white lg:hidden"
      >
        <Menu size={24} />
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#101522] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-indigo-600 p-2">
              <Rocket size={23} />
            </div>

            <span className="text-lg font-bold">
              CareerPilot AI
            </span>
          </Link>

          <button
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-4 text-xs font-semibold tracking-wider text-gray-500">
            WORKSPACE
          </p>

          <div className="space-y-1">
            {renderLinks(workspace)}
          </div>

          <p className="mb-3 mt-8 px-4 text-xs font-semibold tracking-wider text-gray-500">
            ACCOUNT
          </p>

          <div className="space-y-1">
            {renderLinks(account)}
          </div>
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">
            <p className="text-sm font-semibold text-indigo-400">
              CareerPilot AI
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Your intelligent career companion.
            </p>
          </div>

          <p className="mt-4 text-center text-xs text-gray-600">
            Version 1.0.0
          </p>
        </div>
      </aside>
    </>
  );
}
