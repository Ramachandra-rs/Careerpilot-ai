
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Rocket,
  BriefcaseBusiness,
  FileText,
  Bot,
  ChartNoAxesCombined,
  CalendarDays,
  Target,
  ArrowRight,
  Sparkles,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Job Application Tracker",
    description:
      "Organize your job applications and track your progress in one place.",
  },
  {
    icon: FileText,
    title: "AI Resume Analyzer",
    description:
      "Improve your resume with intelligent feedback and personalized suggestions.",
  },
  {
    icon: Bot,
    title: "AI Career Assistant",
    description:
      "Get personalized career guidance from your AI-powered assistant.",
  },
  {
    icon: CalendarDays,
    title: "Interview Preparation",
    description:
      "Prepare for interviews with practice questions and AI feedback.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Career Analytics",
    description:
      "Visualize your job search performance and career progress.",
  },
  {
    icon: Target,
    title: "Skill Recommendations",
    description:
      "Identify skill gaps and discover opportunities to grow your career.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#080b14] text-white">

      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080b14]/90 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2">
              <Rocket size={24} />
            </div>
            <span className="text-xl font-bold">
              CareerPilot
              <span className="text-indigo-400"> AI</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <Link href="/" className="text-gray-300 hover:text-white">
              Home
            </Link>
            <a href="#features" className="text-gray-300 hover:text-white">
              Features
            </a>
            <a href="#about" className="text-gray-300 hover:text-white">
              About
            </a>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <Link href="/login" className="text-gray-300 hover:text-white">
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium transition hover:bg-indigo-500"
            >
              Get Started
            </Link>
          </div>

          <button
            className="md:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>

        {menuOpen && (
          <div className="flex flex-col gap-5 border-t border-white/10 px-6 py-5 md:hidden">
            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <Link href="/login">Login</Link>
            <Link href="/register">Get Started</Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 py-28 text-center md:py-36">

        <div className="pointer-events-none absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
            <Sparkles size={16} />
            Your AI-Powered Career Companion
          </div>

          <h1 className="mx-auto max-w-5xl text-5xl font-extrabold leading-tight tracking-tight md:text-7xl">
            Navigate Your Career
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              With Intelligence
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-gray-400">
            Track job applications, optimize your resume, prepare for
            interviews, and unlock your career potential with the power
            of artificial intelligence.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-semibold transition hover:bg-indigo-500"
            >
              Get Started Free
              <ArrowRight size={20} />
            </Link>

            <a
              href="#features"
              className="rounded-xl border border-white/20 px-7 py-4 font-semibold transition hover:bg-white/10"
            >
              Explore Features
            </a>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20">

        <div className="mb-14 text-center">
          <p className="mb-3 font-semibold uppercase tracking-widest text-indigo-400">
            Powerful Features
          </p>

          <h2 className="text-3xl font-bold md:text-5xl">
            Everything You Need to Succeed
          </h2>

          <p className="mt-4 text-gray-400">
            Intelligent tools designed to simplify your career journey.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="rounded-2xl border border-white/10 bg-[#111625] p-8 transition-colors hover:border-indigo-500/50"
            >
              <div className="mb-5 inline-flex rounded-xl bg-indigo-500/15 p-4 text-indigo-400">
                <feature.icon size={28} />
              </div>

              <h3 className="mb-3 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="leading-relaxed text-gray-400">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About and Call to Action */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-20">
        <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950 via-[#111625] to-purple-950 px-6 py-20 text-center">

          <Rocket size={48} className="mx-auto mb-6 text-indigo-400" />

          <h2 className="text-3xl font-bold md:text-5xl">
            Ready to Transform Your Career?
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-gray-300">
            Take control of your professional journey with intelligent
            tools that help you plan, prepare, and succeed.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 font-semibold hover:bg-indigo-500"
          >
            Start Your Journey
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">

          <div className="flex items-center gap-2">
            <Rocket size={22} className="text-indigo-400" />
            <span className="font-bold">CareerPilot AI</span>
          </div>

          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} CareerPilot AI. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
