
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { authClient } from "@/lib/auth/client";

import {
  Settings,
  User,
  Mail,
  Bell,
  Shield,
  LockKeyhole,
  BriefcaseBusiness,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowUpRight,
  Sparkles,
  X,
} from "lucide-react";

type Preferences = {
  email_notifications: boolean;
  job_reminders: boolean;
  career_tips: boolean;
  weekly_summary: boolean;
  preferred_job_type: string;
};

type NotificationKey =
  | "email_notifications"
  | "job_reminders"
  | "career_tips"
  | "weekly_summary";

const initialSettings: Preferences = {
  email_notifications: true,
  job_reminders: true,
  career_tips: true,
  weekly_summary: false,
  preferred_job_type: "Full Time",
};

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500 disabled:opacity-50";

const notificationOptions: {
  key: NotificationKey;
  title: string;
  description: string;
}[] = [
  {
    key: "email_notifications",
    title: "Email Notifications",
    description:
      "Preference for receiving account and platform updates.",
  },
  {
    key: "job_reminders",
    title: "Job Application Reminders",
    description:
      "Preference for interview and application reminders.",
  },
  {
    key: "career_tips",
    title: "Career Tips",
    description:
      "Preference for career development recommendations.",
  },
  {
    key: "weekly_summary",
    title: "Weekly Progress Summary",
    description:
      "Preference for weekly career progress reports.",
  },
];

export default function SettingsPage() {
  const router = useRouter();

  const [settings, setSettings] =
    useState<Preferences>(initialSettings);

  const [account, setAccount] = useState({
    name: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const [changingPassword, setChangingPassword] =
    useState(false);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const busy = saving || changingPassword || loadFailed;

  // Load settings

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/settings", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load settings.");
        }

        const data = await response.json();

        setSettings({
          ...initialSettings,
          ...data.settings,
        });

        setAccount(data.account);

      } catch (error) {
        setLoadFailed(true);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load settings."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [router]);

  // Toggle notification preference

  function toggleSetting(key: NotificationKey) {
    setSettings((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  }

  // Save settings

  async function saveSettings() {
    if (busy) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/settings", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save settings."
        );
      }

      setSettings({
        ...initialSettings,
        ...data.settings,
      });

      setMessage("Settings saved successfully!");

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Settings update failed."
      );
    } finally {
      setSaving(false);
    }
  }

  // Change password using Neon Auth

  async function changePassword() {
    if (busy) return;

    setError("");
    setMessage("");

    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }

    if (newPassword.length < 8) {
      setError(
        "New password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword.length > 128) {
      setError(
        "Password must not exceed 128 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "Choose a password different from your current password."
      );
      return;
    }

    setChangingPassword(true);

    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (result.error) {
        throw new Error(
          result.error.message ||
            "Password change failed."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage(
        "Password changed successfully. Other sessions have been revoked."
      );

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  const passwordFields = [
    {
      id: "current-password",
      label: "Current Password",
      value: currentPassword,
      setter: setCurrentPassword,
      autoComplete: "current-password",
    },
    {
      id: "new-password",
      label: "New Password",
      value: newPassword,
      setter: setNewPassword,
      autoComplete: "new-password",
    },
    {
      id: "confirm-password",
      label: "Confirm New Password",
      value: confirmPassword,
      setter: setConfirmPassword,
      autoComplete: "new-password",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">

        <Loader2
          size={40}
          className="animate-spin text-indigo-400"
        />

        <p className="text-gray-400">
          Loading settings...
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
            Settings
          </h1>

          <p className="mt-2 text-gray-400">
            Manage your account, security and preferences.
          </p>

        </div>

        <button
          type="button"
          onClick={saveSettings}
          disabled={busy}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500 disabled:opacity-50"
        >
          {saving ? (
            <Loader2
              size={18}
              className="animate-spin"
            />
          ) : (
            <Save size={18} />
          )}

          {saving ? "Saving..." : "Save Settings"}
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

      {/* Account Information */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-indigo-500/10 p-3">

            <User
              size={25}
              className="text-indigo-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Account Information
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Your registered account details.
            </p>

          </div>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          <div className="rounded-xl border border-white/5 bg-[#080b14] p-5">

            <User
              size={20}
              className="text-indigo-400"
            />

            <p className="mt-3 text-xs text-gray-500">
              Account Name
            </p>

            <p className="mt-2 break-words font-semibold">
              {account.name || "User"}
            </p>

          </div>

          <div className="rounded-xl border border-white/5 bg-[#080b14] p-5">

            <Mail
              size={20}
              className="text-cyan-400"
            />

            <p className="mt-3 text-xs text-gray-500">
              Registered Email
            </p>

            <p className="mt-2 break-all font-semibold">
              {account.email}
            </p>

          </div>

        </div>

        <Link
          href="/dashboard/profile"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-500/10 px-4 py-3 text-sm text-indigo-300 hover:bg-indigo-500/20"
        >
          Edit Professional Profile
          <ArrowUpRight size={16} />
        </Link>

      </section>

      {/* Notification Preferences */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-amber-500/10 p-3">

            <Bell
              size={25}
              className="text-amber-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Notification Preferences
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Choose which updates you would like to receive.
            </p>

          </div>

        </div>

        <div className="space-y-4">

          {notificationOptions.map((option) => (
            <div
              key={option.key}
              className="flex items-center justify-between gap-4 rounded-xl border border-white/5 bg-[#080b14] p-5"
            >

              <div>

                <h3 className="text-sm font-semibold">
                  {option.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-gray-400">
                  {option.description}
                </p>

              </div>

              <button
                type="button"
                role="switch"
                aria-label={option.title}
                aria-checked={settings[option.key]}
                disabled={busy}
                onClick={() => toggleSetting(option.key)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${
                  settings[option.key]
                    ? "bg-indigo-600"
                    : "bg-gray-700"
                }`}
              >

                <span
                  className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                    settings[option.key]
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />

              </button>

            </div>
          ))}

        </div>

        <p className="mt-4 text-xs text-gray-500">
          Notification preferences are saved to your account.
          Automatic email delivery and scheduled reminders
          are not enabled yet.
        </p>

      </section>

      {/* Career Preferences */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-cyan-500/10 p-3">

            <BriefcaseBusiness
              size={25}
              className="text-cyan-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Career Preferences
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Customize your job preferences.
            </p>

          </div>

        </div>

        <label className="block space-y-2">

          <span className="text-sm text-gray-300">
            Preferred Job Type
          </span>

          <select
            value={settings.preferred_job_type}
            disabled={busy}
            onChange={(event) =>
              setSettings((previous) => ({
                ...previous,
                preferred_job_type: event.target.value,
              }))
            }
            className={inputClass}
          >

            <option>Full Time</option>
            <option>Part Time</option>
            <option>Internship</option>
            <option>Contract</option>
            <option>Freelance</option>

          </select>

        </label>

        <button
          type="button"
          disabled={busy}
          onClick={saveSettings}
          className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
        >

          {saving ? (
            <Loader2
              size={18}
              className="animate-spin"
            />
          ) : (
            <Save size={18} />
          )}

          Save Preferences

        </button>

      </section>

      {/* Security Settings */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-xl bg-emerald-500/10 p-3">

            <Shield
              size={25}
              className="text-emerald-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              Security Settings
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Manage your account password.
            </p>

          </div>

        </div>

        <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">

          <div className="flex items-center gap-3">

            <Shield
              size={22}
              className="text-emerald-400"
            />

            <div>

              <h3 className="text-sm font-semibold text-emerald-400">
                Neon Authentication
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                Password management is handled by Neon Auth.
              </p>

            </div>

          </div>

        </div>

        <div className="mt-6 flex items-center justify-between gap-3">

          <h3 className="font-semibold">
            Change Password
          </h3>

          <button
            type="button"
            onClick={() =>
              setShowPassword(!showPassword)
            }
            aria-label={
              showPassword
                ? "Hide passwords"
                : "Show passwords"
            }
            className="flex items-center gap-2 text-xs text-gray-400 hover:text-white"
          >

            {showPassword ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}

            {showPassword ? "Hide" : "Show"}

          </button>

        </div>

        <form
          className="mt-5 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void changePassword();
          }}
        >

          {passwordFields.map((field) => (
            <label
              key={field.id}
              htmlFor={field.id}
              className="block space-y-2"
            >

              <span className="text-sm text-gray-300">
                {field.label}
              </span>

              <input
                id={field.id}
                type={showPassword ? "text" : "password"}
                value={field.value}
                autoComplete={field.autoComplete}
                disabled={busy}
                required
                onChange={(event) =>
                  field.setter(event.target.value)
                }
                placeholder={`Enter ${field.label.toLowerCase()}`}
                className={inputClass}
              />

            </label>
          ))}

          <p className="text-xs leading-relaxed text-gray-500">
            Choose a strong, unique password containing at
            least 8 characters. Changing your password will
            revoke other sessions. This feature requires
            an existing email/password credential.
          </p>

          <button
            type="submit"
            disabled={busy}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold transition hover:bg-emerald-500 disabled:opacity-50"
          >

            {changingPassword ? (
              <Loader2
                size={18}
                className="animate-spin"
              />
            ) : (
              <LockKeyhole size={18} />
            )}

            {changingPassword
              ? "Updating Password..."
              : "Change Password"}

          </button>

        </form>

      </section>

      {/* About Application */}

      <section className={cardClass}>

        <div className="flex items-start gap-4">

          <div className="rounded-xl bg-purple-500/10 p-4">

            <Sparkles
              size={28}
              className="text-purple-400"
            />

          </div>

          <div>

            <h2 className="text-xl font-bold">
              About CareerPilot AI
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-400">
              An AI-powered career development platform
              designed to help users build resumes, track
              applications, practice interviews and plan
              their professional growth.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">

              {[
                "Next.js",
                "TypeScript",
                "Neon PostgreSQL",
                "Google Gemini",
                "Tailwind CSS",
              ].map((technology) => (
                <span
                  key={technology}
                  className="rounded-lg bg-indigo-500/10 px-3 py-2 text-xs text-indigo-300"
                >
                  {technology}
                </span>
              ))}

            </div>

          </div>

        </div>

      </section>

      <footer className="border-t border-white/10 py-5 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} CareerPilot AI.
        All rights reserved.
      </footer>

    </div>
  );
}
