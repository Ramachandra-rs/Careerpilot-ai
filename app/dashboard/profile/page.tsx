
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  User,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  GitFork,
  Link2,
  Globe,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Target,
  Code2,
  FileText,
  ExternalLink,
  X,
} from "lucide-react";

type Profile = {
  full_name: string;
  email: string;
  phone: string;
  location: string;
  job_title: string;
  bio: string;
  education: string;
  experience_level: string;
  skills: string;
  target_role: string;
  preferred_location: string;
  linkedin: string;
  github: string;
  portfolio: string;
};

const initialProfile: Profile = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  job_title: "",
  bio: "",
  education: "",
  experience_level: "Fresher",
  skills: "",
  target_role: "",
  preferred_location: "",
  linkedin: "",
  github: "",
  portfolio: "",
};

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500 disabled:opacity-50";

function safeLink(value: string) {
  try {
    const url = new URL(value);

    if (
      url.protocol === "https:" ||
      url.protocol === "http:"
    ) {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
}

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] =
    useState<Profile>(initialProfile);

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const busy = saving || importing || loadFailed;

  // Load profile

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/profile", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load profile.");
        }

        const data = await response.json();

        setProfile({
          ...initialProfile,
          ...data,
        });

      } catch (error) {
        setLoadFailed(true);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  // Update individual fields

  function updateField(
    field: keyof Profile,
    value: string
  ) {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Import Resume Builder information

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
        throw new Error("Unable to load resume.");
      }

      const data = await response.json();

      const fields = [
        "full_name",
        "phone",
        "location",
        "job_title",
        "education",
        "skills",
        "linkedin",
        "github",
      ] as const;

      const hasResumeContent = [
        data.summary,
        data.skills,
        data.education,
        data.experience,
        data.projects,
      ].some(
        (value) =>
          typeof value === "string" && value.trim()
      );

      if (!hasResumeContent) {
        throw new Error(
          "Create and save your resume first."
        );
      }

      setProfile((previous) => {
        const updated = { ...previous };

        for (const field of fields) {
          if (
            !updated[field].trim() &&
            typeof data[field] === "string" &&
            data[field].trim()
          ) {
            updated[field] = data[field];
          }
        }

        if (
          !updated.bio.trim() &&
          typeof data.summary === "string"
        ) {
          updated.bio = data.summary.slice(0, 2000);
        }

        return updated;
      });

      setMessage(
        "Resume information imported into empty fields. Review and save your profile."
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

  // Save profile

  async function saveProfile() {
    if (busy) return;

    setError("");
    setMessage("");

    if (profile.full_name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(profile),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save profile."
        );
      }

      setProfile({
        ...initialProfile,
        ...data.profile,
      });

      setMessage("Profile saved successfully!");

      router.refresh();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // Profile completion calculation

  const completionFields = [
    profile.full_name,
    profile.email,
    profile.phone,
    profile.location,
    profile.job_title,
    profile.bio,
    profile.education,
    profile.experience_level,
    profile.skills,
    profile.target_role,
    profile.preferred_location,
    profile.linkedin,
    profile.github,
    profile.portfolio,
  ];

  const completedFields = completionFields.filter(
    (value) => value.trim().length > 0
  ).length;

  const completion = Math.round(
    (completedFields / completionFields.length) * 100
  );

  const initials =
    profile.full_name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const personalFields = [
    {
      key: "full_name",
      label: "Full Name",
      placeholder: "Your full name",
      icon: User,
      maxLength: 150,
    },
    {
      key: "phone",
      label: "Phone Number",
      placeholder: "+91 XXXXX XXXXX",
      icon: Phone,
      maxLength: 30,
    },
    {
      key: "location",
      label: "Location",
      placeholder: "City, Country",
      icon: MapPin,
      maxLength: 200,
    },
    {
      key: "job_title",
      label: "Professional Title",
      placeholder: "Software Developer",
      icon: BriefcaseBusiness,
      maxLength: 200,
    },
  ] as const;

  const socialFields = [
    {
      key: "linkedin",
      label: "LinkedIn",
      placeholder: "https://linkedin.com/in/username",
      icon: Link2,
    },
    {
      key: "github",
      label: "GitHub",
      placeholder: "https://github.com/username",
      icon: GitFork,
    },
    {
      key: "portfolio",
      label: "Portfolio Website",
      placeholder: "https://yourportfolio.com",
      icon: Globe,
    },
  ] as const;

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <Loader2
          size={40}
          className="animate-spin text-indigo-400"
        />

        <p className="text-gray-400">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Header */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-gray-400">
            Manage your personal and professional
            information.
          </p>
        </div>

        <button
          type="button"
          onClick={saveProfile}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {saving ? (
            <Loader2
              size={18}
              className="animate-spin"
            />
          ) : (
            <Save size={18} />
          )}

          {saving ? "Saving..." : "Save Profile"}
        </button>
      </section>

      {/* Messages */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400"
        >
          <AlertCircle size={20} />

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

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-emerald-400"
        >
          <CheckCircle2 size={20} />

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

      {/* Profile Overview */}

      <section className="rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950 via-[#201c45] to-purple-950 p-7">

        <div className="flex flex-wrap items-center gap-6">

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white/10 bg-gradient-to-br from-indigo-500 to-purple-600 text-3xl font-bold shadow-xl">
            {initials}
          </div>

          <div className="min-w-0 flex-1">

            <h2 className="break-words text-2xl font-bold md:text-3xl">
              {profile.full_name || "Your Name"}
            </h2>

            <p className="mt-2 text-indigo-300">
              {profile.job_title ||
                "Add your professional title"}
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-400">

              <span className="flex items-center gap-2 break-all">
                <Mail size={16} />
                {profile.email}
              </span>

              {profile.location && (
                <span className="flex items-center gap-2">
                  <MapPin size={16} />
                  {profile.location}
                </span>
              )}

            </div>
          </div>

        </div>

        {/* Profile Completion */}

        <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-5">

          <div className="flex items-center justify-between">
            <h3 className="font-semibold">
              Profile Completion
            </h3>

            <span className="text-2xl font-bold text-emerald-400">
              {completion}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Profile completion"
            aria-valuenow={completion}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-4 h-3 overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
              style={{
                width: `${completion}%`,
              }}
            />
          </div>

          <p className="mt-3 text-xs text-gray-400">
            {completedFields} of {completionFields.length}
            {" "}profile fields completed.
            Optional fields may be left blank.
          </p>

        </div>
      </section>

      {/* Import Resume */}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-purple-500/20 bg-purple-500/5 p-5">

        <div className="flex items-center gap-4">

          <div className="rounded-xl bg-purple-500/10 p-3">
            <FileText
              size={25}
              className="text-purple-400"
            />
          </div>

          <div>
            <h3 className="font-semibold">
              Import from Resume Builder
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Automatically fill empty profile fields
              using your saved resume.
            </p>
          </div>

        </div>

        <button
          type="button"
          disabled={busy}
          onClick={importResume}
          className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold hover:bg-purple-500 disabled:opacity-50"
        >
          {importing ? (
            <Loader2
              size={18}
              className="animate-spin"
            />
          ) : (
            <FileText size={18} />
          )}

          {importing ? "Importing..." : "Import Resume"}
        </button>

      </section>

      {/* Personal Information */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">
          <User
            size={25}
            className="text-indigo-400"
          />

          <h2 className="text-xl font-bold">
            Personal Information
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {personalFields.map((field) => {
            const Icon = field.icon;

            return (
              <label
                key={field.key}
                className="space-y-2"
              >
                <span className="flex items-center gap-2 text-sm text-gray-300">
                  <Icon size={16} />
                  {field.label}
                </span>

                <input
                  value={profile[field.key]}
                  maxLength={field.maxLength}
                  disabled={busy}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    updateField(
                      field.key,
                      event.target.value
                    )
                  }
                  className={inputClass}
                />
              </label>
            );
          })}

          {/* Registered Email */}

          <label className="space-y-2 md:col-span-2">

            <span className="flex items-center gap-2 text-sm text-gray-300">
              <Mail size={16} />
              Registered Email Address
            </span>

            <input
              value={profile.email}
              readOnly
              className={`${inputClass} cursor-not-allowed opacity-60`}
            />

            <span className="text-xs text-gray-500">
              Your email is managed by Neon Authentication.
            </span>

          </label>

        </div>

        <label className="mt-6 block space-y-2">

          <span className="text-sm text-gray-300">
            About Me
          </span>

          <textarea
            rows={5}
            maxLength={2000}
            value={profile.bio}
            disabled={busy}
            onChange={(event) =>
              updateField("bio", event.target.value)
            }
            placeholder="Write a short professional introduction..."
            className={`${inputClass} resize-y`}
          />

          <span className="block text-right text-xs text-gray-500">
            {profile.bio.length}/2000
          </span>

        </label>

      </section>

      {/* Professional Information */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <GraduationCap
            size={26}
            className="text-purple-400"
          />

          <h2 className="text-xl font-bold">
            Professional Information
          </h2>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          <label className="space-y-2">

            <span className="text-sm text-gray-300">
              Experience Level
            </span>

            <select
              value={profile.experience_level}
              disabled={busy}
              onChange={(event) =>
                updateField(
                  "experience_level",
                  event.target.value
                )
              }
              className={inputClass}
            >
              <option>Fresher</option>
              <option>Intermediate</option>
              <option>Experienced</option>
            </select>

          </label>

          <label className="space-y-2">

            <span className="text-sm text-gray-300">
              Education
            </span>

            <input
              value={profile.education}
              maxLength={1000}
              disabled={busy}
              onChange={(event) =>
                updateField(
                  "education",
                  event.target.value
                )
              }
              placeholder="B.Tech Computer Science"
              className={inputClass}
            />

          </label>

        </div>

        <label className="mt-6 block space-y-2">

          <span className="flex items-center gap-2 text-sm text-gray-300">
            <Code2 size={17} />
            Technical Skills
          </span>

          <textarea
            rows={4}
            maxLength={5000}
            value={profile.skills}
            disabled={busy}
            onChange={(event) =>
              updateField("skills", event.target.value)
            }
            placeholder="Python, Java, SQL, React, Git..."
            className={`${inputClass} resize-y`}
          />

        </label>

        <div className="mt-4 flex flex-wrap gap-2">

          {Array.from(
            new Set(
              profile.skills
                .split(/[,;\n]+/)
                .map((skill) => skill.trim())
                .filter(Boolean)
            )
          ).slice(0, 50).map((skill) => (
            <span
              key={skill}
              className="rounded-lg bg-indigo-500/10 px-3 py-2 text-xs text-indigo-300"
            >
              {skill}
            </span>
          ))}

        </div>

      </section>

      {/* Career Preferences */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <Target
            size={25}
            className="text-cyan-400"
          />

          <h2 className="text-xl font-bold">
            Career Preferences
          </h2>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          <label className="space-y-2">

            <span className="text-sm text-gray-300">
              Target Job Role
            </span>

            <input
              value={profile.target_role}
              maxLength={200}
              disabled={busy}
              onChange={(event) =>
                updateField(
                  "target_role",
                  event.target.value
                )
              }
              placeholder="Full Stack Developer"
              className={inputClass}
            />

          </label>

          <label className="space-y-2">

            <span className="text-sm text-gray-300">
              Preferred Job Location
            </span>

            <input
              value={profile.preferred_location}
              maxLength={200}
              disabled={busy}
              onChange={(event) =>
                updateField(
                  "preferred_location",
                  event.target.value
                )
              }
              placeholder="Hyderabad, Bengaluru, Remote"
              className={inputClass}
            />

          </label>

        </div>

      </section>

      {/* Social Links */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <Globe
            size={25}
            className="text-emerald-400"
          />

          <h2 className="text-xl font-bold">
            Social & Portfolio Links
          </h2>

        </div>

        <div className="space-y-5">

          {socialFields.map((field) => {
            const Icon = field.icon;

            const url = safeLink(profile[field.key]);

            return (
              <div key={field.key}>

                <label className="block space-y-2">

                  <span className="flex items-center gap-2 text-sm text-gray-300">
                    <Icon size={18} />
                    {field.label}
                  </span>

                  <input
                    type="url"
                    value={profile[field.key]}
                    maxLength={500}
                    disabled={busy}
                    onChange={(event) =>
                      updateField(
                        field.key,
                        event.target.value
                      )
                    }
                    placeholder={field.placeholder}
                    className={inputClass}
                  />

                </label>

                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300"
                  >
                    Open {field.label}
                    <ExternalLink size={13} />
                  </a>
                )}

              </div>
            );
          })}

        </div>

      </section>

      {/* Save Button */}

      <div className="flex justify-end">

        <button
          type="button"
          onClick={saveProfile}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {saving ? (
            <Loader2
              size={20}
              className="animate-spin"
            />
          ) : (
            <Save size={20} />
          )}

          {saving ? "Saving Profile..." : "Save Profile"}

        </button>

      </div>

      <footer className="border-t border-white/10 py-5 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} CareerPilot AI.
        All rights reserved.
      </footer>

    </div>
  );
}

