
"use client";

import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Plus,
  Search,
  Pencil,
  Trash2,
  MapPin,
  CalendarDays,
  Trophy,
  Send,
  X,
  Loader2,
  ExternalLink,
} from "lucide-react";

type Status =
  | "Applied"
  | "Interview"
  | "Offered"
  | "Rejected";

type JobForm = {
  company: string;
  role: string;
  location: string;
  salary: string;
  status: Status;
  applied_date: string;
  interview_date: string;
  job_url: string;
  notes: string;
};

type Job = JobForm & {
  id: string;
};

function emptyForm(): JobForm {
  const now = new Date();

  const today = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);

  return {
    company: "",
    role: "",
    location: "",
    salary: "",
    status: "Applied",
    applied_date: today,
    interview_date: "",
    job_url: "",
    notes: "",
  };
}

const statusColors: Record<Status, string> = {
  Applied: "bg-blue-500/10 text-blue-400",
  Interview: "bg-amber-500/10 text-amber-400",
  Offered: "bg-emerald-500/10 text-emerald-400",
  Rejected: "bg-red-500/10 text-red-400",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<JobForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Fetch applications from Neon database

  async function fetchJobs() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/jobs", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load applications.");
      }

      const data = await response.json();

      setJobs(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchJobs();
  }, []);

  // Open Add Application modal

  function openAddModal() {
    setEditingId(null);
    setForm(emptyForm());
    setError("");
    setShowModal(true);
  }

  // Open Edit Application modal

  function openEditModal(job: Job) {
    setEditingId(job.id);

    setForm({
      company: job.company,
      role: job.role,
      location: job.location || "",
      salary: job.salary || "",
      status: job.status,
      applied_date:
        job.applied_date?.slice(0, 10) || "",
      interview_date:
        job.interview_date?.slice(0, 10) || "",
      job_url: job.job_url || "",
      notes: job.notes || "",
    });

    setError("");
    setShowModal(true);
  }

  // Add or update application

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      const response = await fetch("/api/jobs", {
        method: editingId ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...form,
          ...(editingId ? { id: editingId } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save application."
        );
      }

      setShowModal(false);
      setEditingId(null);
      setForm(emptyForm());

      await fetchJobs();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save application."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete application

  async function deleteJob(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(
        `/api/jobs?id=${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete application.");
      }

      await fetchJobs();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to delete application."
      );
    }
  }

  // Search and filter applications

  const filteredJobs = jobs.filter((job) => {
    const query = search.toLowerCase();

    const matchesSearch =
      job.company.toLowerCase().includes(query) ||
      job.role.toLowerCase().includes(query) ||
      (job.location || "").toLowerCase().includes(query);

    const matchesStatus =
      filter === "All" || job.status === filter;

    return matchesSearch && matchesStatus;
  });

  // Application statistics

  const stats = [
    {
      title: "Total Applications",
      value: jobs.length,
      icon: BriefcaseBusiness,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
    },
    {
      title: "Applied",
      value: jobs.filter(
        (job) => job.status === "Applied"
      ).length,
      icon: Send,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Interviews",
      value: jobs.filter(
        (job) => job.status === "Interview"
      ).length,
      icon: CalendarDays,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      title: "Offers",
      value: jobs.filter(
        (job) => job.status === "Offered"
      ).length,
      icon: Trophy,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  return (
    <div className="space-y-8">

      {/* Page Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Job Application Tracker
          </h1>

          <p className="mt-2 text-gray-400">
            Manage and track your job applications.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500"
        >
          <Plus size={20} />
          Add Application
        </button>
      </section>

      {/* Statistics Cards */}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/10 bg-[#111625] p-5 transition hover:border-indigo-500/40"
            >
              <div
                className={`inline-flex rounded-xl p-3 ${stat.bg}`}
              >
                <Icon
                  className={stat.color}
                  size={24}
                />
              </div>

              <p className="mt-4 text-sm text-gray-400">
                {stat.title}
              </p>

              <h2 className="mt-2 text-4xl font-bold">
                {loading ? "—" : stat.value}
              </h2>
            </div>
          );
        })}

      </section>

      {/* Search and Filter */}

      <section className="flex flex-col gap-4 sm:flex-row">

        <div className="relative flex-1">
          <Search
            size={20}
            className="absolute left-4 top-3.5 text-gray-500"
          />

          <input
            type="text"
            placeholder="Search company, role or location..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
            className={`${inputClass} pl-12`}
          />
        </div>

        <select
          value={filter}
          onChange={(e) =>
            setFilter(e.target.value)
          }
          className={`${inputClass} sm:w-48`}
        >
          <option value="All">
            All Statuses
          </option>

          <option value="Applied">
            Applied
          </option>

          <option value="Interview">
            Interview
          </option>

          <option value="Offered">
            Offered
          </option>

          <option value="Rejected">
            Rejected
          </option>
        </select>

      </section>

      {/* Error Message */}

      {error && !showModal && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400"
        >
          {error}
        </div>
      )}

      {/* Application List */}

      {loading ? (

        <div className="flex justify-center py-16">
          <Loader2
            className="animate-spin text-indigo-400"
            size={32}
          />
        </div>

      ) : filteredJobs.length === 0 ? (

        <div className="rounded-2xl border border-white/10 bg-[#111625] p-12 text-center">

          <BriefcaseBusiness
            size={48}
            className="mx-auto text-gray-600"
          />

          <h2 className="mt-5 text-xl font-semibold">
            No applications found
          </h2>

          <p className="mt-2 text-gray-400">
            Add an application or change your search filters.
          </p>

          <button
            onClick={openAddModal}
            className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500"
          >
            Add Application
          </button>

        </div>

      ) : (

        <div className="grid gap-5 lg:grid-cols-2">

          {filteredJobs.map((job) => (

            <div
              key={job.id}
              className="rounded-2xl border border-white/10 bg-[#111625] p-6 transition hover:border-indigo-500/40"
            >

              {/* Company Details */}

              <div className="flex items-start gap-4">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-2xl font-bold text-indigo-400">
                  {job.company.charAt(0).toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">

                  <h2 className="break-words text-xl font-bold">
                    {job.company}
                  </h2>

                  <p className="mt-1 text-gray-400">
                    {job.role}
                  </p>

                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[job.status]}`}
                >
                  {job.status}
                </span>

              </div>

              {/* Job Information */}

              <div className="mt-5 space-y-3 text-sm text-gray-400">

                {job.location && (
                  <p className="flex items-center gap-2">
                    <MapPin size={16} />
                    {job.location}
                  </p>
                )}

                {job.salary && (
                  <p>
                    Salary: {job.salary}
                  </p>
                )}

                <p className="flex items-center gap-2">
                  <CalendarDays size={16} />

                  Applied:{" "}
                  {job.applied_date?.slice(0, 10)}
                </p>

                {job.interview_date && (
                  <p className="text-amber-400">
                    Interview:{" "}
                    {job.interview_date.slice(0, 10)}
                  </p>
                )}

                {job.notes && (
                  <p className="whitespace-pre-wrap break-words">
                    {job.notes}
                  </p>
                )}

              </div>

              {/* Action Buttons */}

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">

                {/^https?:\/\//i.test(job.job_url || "") && (
                  <a
                    href={job.job_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300"
                  >
                    <ExternalLink size={16} />
                    Job Link
                  </a>
                )}

                <div className="ml-auto flex gap-3">

                  <button
                    onClick={() => openEditModal(job)}
                    aria-label="Edit application"
                    title="Edit application"
                    className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400 hover:bg-indigo-500/20"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => deleteJob(job.id)}
                    aria-label="Delete application"
                    title="Delete application"
                    className="rounded-lg bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

      {/* Add and Edit Application Modal */}

      {showModal && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111625] p-6"
          >

            {/* Modal Header */}

            <div className="mb-6 flex items-center justify-between">

              <h2
                id="job-modal-title"
                className="text-2xl font-bold"
              >
                {editingId
                  ? "Edit Application"
                  : "Add Application"}
              </h2>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                aria-label="Close dialog"
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>

            </div>

            {/* Application Form */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              <div className="grid gap-4 sm:grid-cols-2">

                {/* Company Name */}

                <label className="block space-y-2 text-sm">

                  <span>Company Name *</span>

                  <input
                    required
                    maxLength={200}
                    placeholder="Google"
                    value={form.company}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        company: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                {/* Job Role */}

                <label className="block space-y-2 text-sm">

                  <span>Job Role *</span>

                  <input
                    required
                    maxLength={200}
                    placeholder="Software Engineer"
                    value={form.role}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        role: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                {/* Location */}

                <label className="block space-y-2 text-sm">

                  <span>Location</span>

                  <input
                    maxLength={200}
                    placeholder="Hyderabad"
                    value={form.location}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        location: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                {/* Expected Salary */}

                <label className="block space-y-2 text-sm">

                  <span>Expected Salary</span>

                  <input
                    maxLength={100}
                    placeholder="6 LPA"
                    value={form.salary}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        salary: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                {/* Application Status */}

                <label className="block space-y-2 text-sm">

                  <span>Status</span>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as Status,
                      })
                    }
                    className={inputClass}
                  >
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Offered</option>
                    <option>Rejected</option>
                  </select>

                </label>

                {/* Applied Date */}

                <label className="block space-y-2 text-sm">

                  <span>Applied Date *</span>

                  <input
                    type="date"
                    required
                    value={form.applied_date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        applied_date: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                {/* Interview Date */}

                <label className="block space-y-2 text-sm">

                  <span>Interview Date</span>

                  <input
                    type="date"
                    value={form.interview_date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        interview_date: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

                {/* Job URL */}

                <label className="block space-y-2 text-sm">

                  <span>Job URL</span>

                  <input
                    type="url"
                    maxLength={2000}
                    placeholder="https://..."
                    value={form.job_url}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        job_url: e.target.value,
                      })
                    }
                    className={inputClass}
                  />

                </label>

              </div>

              {/* Notes */}

              <label className="block space-y-2 text-sm">

                <span>Notes</span>

                <textarea
                  rows={4}
                  maxLength={5000}
                  placeholder="Interview details, recruiter information..."
                  value={form.notes}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notes: e.target.value,
                    })
                  }
                  className={inputClass}
                />

              </label>

              {/* Form Error */}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
                >
                  {error}
                </p>
              )}

              {/* Form Buttons */}

              <div className="flex justify-end gap-3">

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-white/10 px-5 py-3 text-gray-400 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500 disabled:opacity-50"
                >

                  {saving && (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Application"
                    : "Save Application"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}
