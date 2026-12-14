
"use client";

import { useEffect, useState } from "react";
import {
  MessagesSquare,
  Sparkles,
  Target,
  Trophy,
  CheckCircle2,
  Loader2,
  ArrowRight,
  History,
  Brain,
  RotateCcw,
  BriefcaseBusiness,
  AlertCircle,
} from "lucide-react";

type Evaluation = {
  score: number;
  feedback: string;
  strengths: string;
  improvements: string;
  ideal_answer: string;
};

type Interview = {
  id: string;
  job_role: string;
  experience_level: string;
  interview_type: string;
  total_questions: number;
  questions: string[];
  answers: string[];
  feedback: Evaluation[];
  score: number;
  status: string;
  created_at: string;
};

const cardClass =
  "rounded-2xl border border-white/10 bg-[#111625] p-6";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#080b14] px-4 py-3 text-sm text-white outline-none focus:border-indigo-500";

const buttonClass =
  "flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50";

export default function InterviewPage() {
  const [jobRole, setJobRole] = useState("");
  const [experience, setExperience] =
    useState("Fresher");

  const [interviewType, setInterviewType] =
    useState("Technical");

  const [questionCount, setQuestionCount] =
    useState(5);

  const [history, setHistory] =
    useState<Interview[]>([]);

  const [interview, setInterview] =
    useState<Interview | null>(null);

  const [answer, setAnswer] = useState("");

  const [evaluation, setEvaluation] =
    useState<Evaluation | null>(null);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  // Load interview history

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch(
          "/api/interview",
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to load interview history."
          );
        }

        const data = await response.json();

        setHistory(data);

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
  }, []);

  function updateHistory(item: Interview) {
    setHistory((previous) => [
      item,
      ...previous.filter(
        (entry) => entry.id !== item.id
      ),
    ]);
  }

  // Start interview

  async function startInterview() {
    setError("");

    if (jobRole.trim().length < 2) {
      setError("Please enter your target job role.");
      return;
    }

    setStarting(true);

    try {
      const response = await fetch("/api/interview", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          action: "start",
          job_role: jobRole,
          experience_level: experience,
          interview_type: interviewType,
          total_questions: questionCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to start interview."
        );
      }

      setInterview(data.interview);
      setEvaluation(null);
      setAnswer("");

      updateHistory(data.interview);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to start interview."
      );
    } finally {
      setStarting(false);
    }
  }

  // Submit answer

  async function submitAnswer() {
    if (!interview || submitting || evaluation) {
      return;
    }

    setError("");

    if (!answer.trim()) {
      setError("Please enter your answer.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/interview", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          action: "answer",
          interview_id: interview.id,
          answer,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to evaluate answer."
        );
      }

      setInterview(data.interview);
      setEvaluation(data.evaluation);

      updateHistory(data.interview);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to evaluate answer."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function nextQuestion() {
    setEvaluation(null);
    setAnswer("");
    setError("");
  }

  function resetInterview() {
    setInterview(null);
    setEvaluation(null);
    setAnswer("");
    setError("");
  }

  function openInterview(item: Interview) {
    setInterview(item);
    setEvaluation(null);
    setAnswer("");
    setError("");
  }

  // Calculate statistics

  const completedInterviews = history.filter(
    (item) => item.status === "Completed"
  );

  const averageScore =
    completedInterviews.length > 0
      ? Math.round(
          completedInterviews.reduce(
            (sum, item) => sum + item.score,
            0
          ) / completedInterviews.length
        )
      : 0;

  const bestScore = Math.max(
    0,
    ...completedInterviews.map(
      (item) => item.score
    )
  );

  const totalAnswers = history.reduce(
    (sum, item) => sum + item.answers.length,
    0
  );

  const stats = [
    {
      title: "Interviews Completed",
      value: completedInterviews.length,
      icon: MessagesSquare,
      color: "text-indigo-400",
    },
    {
      title: "Average Score",
      value: `${averageScore}%`,
      icon: Target,
      color: "text-emerald-400",
    },
    {
      title: "Best Score",
      value: `${bestScore}%`,
      icon: Trophy,
      color: "text-amber-400",
    },
    {
      title: "Questions Answered",
      value: totalAnswers,
      icon: CheckCircle2,
      color: "text-purple-400",
    },
  ];

  const currentIndex =
    interview?.answers.length ?? 0;

  const displayedIndex = evaluation
    ? Math.max(0, currentIndex - 1)
    : currentIndex;

  const isCompleted =
    interview?.status === "Completed";

  if (loading) {
    return (
      <div className="flex justify-center py-24">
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
            AI Mock Interview
          </h1>

          <p className="mt-2 text-gray-400">
            Practice interviews and improve your confidence.
          </p>

        </div>

        {interview && (
          <button
            onClick={resetInterview}
            disabled={submitting}
            className={buttonClass}
          >
            <RotateCcw size={18} />
            New Interview
          </button>
        )}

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
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Interview Setup */}

      {!interview && (
        <section className={cardClass}>

          <div className="mb-6 flex items-center gap-3">

            <div className="rounded-xl bg-indigo-500/10 p-3">
              <Brain
                size={28}
                className="text-indigo-400"
              />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Start a New Interview
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                Customize your interview session.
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
                maxLength={150}
                onChange={(e) =>
                  setJobRole(e.target.value)
                }
                placeholder="Software Developer"
                disabled={starting}
                className={inputClass}
              />

            </label>

            <label className="space-y-2">

              <span className="text-sm text-gray-300">
                Experience Level
              </span>

              <select
                value={experience}
                onChange={(e) =>
                  setExperience(e.target.value)
                }
                disabled={starting}
                className={inputClass}
              >
                <option>Fresher</option>
                <option>Intermediate</option>
                <option>Experienced</option>
              </select>

            </label>

            <label className="space-y-2">

              <span className="text-sm text-gray-300">
                Interview Type
              </span>

              <select
                value={interviewType}
                onChange={(e) =>
                  setInterviewType(e.target.value)
                }
                disabled={starting}
                className={inputClass}
              >
                <option>Technical</option>
                <option>HR</option>
                <option>Behavioral</option>
                <option>Mixed</option>
              </select>

            </label>

            <label className="space-y-2">

              <span className="text-sm text-gray-300">
                Number of Questions
              </span>

              <select
                value={questionCount}
                onChange={(e) =>
                  setQuestionCount(
                    Number(e.target.value)
                  )
                }
                disabled={starting}
                className={inputClass}
              >
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
              </select>

            </label>

          </div>

          <p className="mt-5 text-xs text-gray-500">
            Your job preferences and interview answers
            are processed by Google Gemini.
            Avoid sharing confidential information.
          </p>

          <button
            onClick={startInterview}
            disabled={starting}
            className={`${buttonClass} mt-6 w-full`}
          >

            {starting ? (
              <Loader2
                size={20}
                className="animate-spin"
              />
            ) : (
              <Sparkles size={20} />
            )}

            {starting
              ? "Generating Interview..."
              : "Start AI Interview"}

          </button>

        </section>
      )}

      {/* Active Interview */}

      {interview && (!isCompleted || evaluation) && (
        <section className={cardClass}>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <div>

              <h2 className="text-xl font-bold">
                {interview.job_role}
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                {interview.experience_level}
                {" · "}
                {interview.interview_type}
              </p>

            </div>

            <span className="rounded-full bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
              Question {displayedIndex + 1} of{" "}
              {interview.total_questions}
            </span>

          </div>

          {/* Progress Bar */}

          <div className="mb-8 h-2.5 overflow-hidden rounded-full bg-white/5">

            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{
                width: `${
                  (currentIndex /
                    interview.total_questions) *
                  100
                }%`,
              }}
            />

          </div>

          {/* Interview Question */}

          <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5">

            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-indigo-400">
              AI Interviewer
            </p>

            <h3 className="text-xl font-semibold leading-relaxed">
              {interview.questions[displayedIndex]}
            </h3>

          </div>

          {/* Answer Input */}

          {!evaluation && (
            <div className="mt-6 space-y-4">

              <label className="text-sm text-gray-300">
                Your Answer
              </label>

              <textarea
                aria-label="Your Answer"
                rows={7}
                maxLength={10000}
                value={answer}
                disabled={submitting}
                onChange={(e) =>
                  setAnswer(e.target.value)
                }
                placeholder="Explain your answer clearly..."
                className={`${inputClass} resize-y`}
              />

              <button
                onClick={submitAnswer}
                disabled={
                  submitting || !answer.trim()
                }
                className={`${buttonClass} w-full`}
              >

                {submitting ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <ArrowRight size={18} />
                )}

                {submitting
                  ? "Evaluating Answer..."
                  : "Submit Answer"}

              </button>

            </div>
          )}

          {/* AI Evaluation */}

          {evaluation && (
            <div className="mt-6 space-y-5">

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-6">

                <div className="flex flex-wrap items-center gap-5">

                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-emerald-500">

                    <span className="text-2xl font-bold text-emerald-400">
                      {evaluation.score}%
                    </span>

                  </div>

                  <div className="flex-1">

                    <h3 className="text-xl font-bold">
                      AI Evaluation
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-gray-300">
                      {evaluation.feedback}
                    </p>

                  </div>

                </div>

              </div>

              <div className="rounded-xl bg-white/5 p-5">

                <h3 className="font-semibold">
                  Your Answer
                </h3>

                <p className="mt-3 whitespace-pre-wrap text-sm text-gray-300">
                  {interview.answers[displayedIndex]}
                </p>

              </div>

              <div className="grid gap-4 md:grid-cols-2">

                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">

                  <h3 className="font-semibold text-emerald-400">
                    Strengths
                  </h3>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                    {evaluation.strengths}
                  </p>

                </div>

                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">

                  <h3 className="font-semibold text-amber-400">
                    Areas for Improvement
                  </h3>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                    {evaluation.improvements}
                  </p>

                </div>

              </div>

              <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5">

                <h3 className="flex items-center gap-2 font-semibold text-indigo-300">
                  <Sparkles size={18} />
                  Suggested Ideal Answer
                </h3>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-gray-300">
                  {evaluation.ideal_answer}
                </p>

              </div>

              <button
                onClick={nextQuestion}
                className={`${buttonClass} w-full`}
              >
                {isCompleted
                  ? "View Final Results"
                  : "Next Question"}

                <ArrowRight size={18} />

              </button>

            </div>
          )}

        </section>
      )}

      {/* Final Interview Results */}

      {interview && isCompleted && !evaluation && (
        <section className={cardClass}>

          <div className="py-6 text-center">

            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10">

              <Trophy
                size={40}
                className="text-amber-400"
              />

            </div>

            <h2 className="mt-5 text-3xl font-bold">
              Interview Completed!
            </h2>

            <p className="mt-2 text-gray-400">
              {interview.job_role} Interview
            </p>

            <div className="mx-auto mt-7 flex h-36 w-36 items-center justify-center rounded-full border-8 border-indigo-500">

              <div>

                <h3 className="text-4xl font-bold">
                  {interview.score}%
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Final Score
                </p>

              </div>

            </div>

            <p className="mt-5 text-lg font-semibold text-indigo-300">

              {interview.score >= 85
                ? "Excellent Performance!"
                : interview.score >= 70
                ? "Good Performance!"
                : interview.score >= 50
                ? "Keep Practicing!"
                : "More Preparation Recommended"}

            </p>

            <p className="mt-2 text-sm text-gray-500">
              AI scores are practice estimates,
              not hiring decisions.
            </p>

          </div>

          {/* Individual Question Results */}

          <div className="mt-5 space-y-4">

            <h3 className="text-xl font-semibold">
              Detailed Performance
            </h3>

            {interview.feedback.map((item, index) => (

              <details
                key={index}
                className="rounded-xl border border-white/10 bg-[#080b14] p-5"
              >

                <summary className="cursor-pointer">

                  <span className="font-semibold">
                    Question {index + 1}
                  </span>

                  <span className="ml-3 text-emerald-400">
                    {item.score}%
                  </span>

                </summary>

                <div className="mt-4 space-y-4">

                  <p className="text-sm font-medium">
                    {interview.questions[index]}
                  </p>

                  <p className="whitespace-pre-wrap text-sm text-gray-400">
                    {interview.answers[index]}
                  </p>

                  <p className="text-sm text-gray-300">
                    {item.feedback}
                  </p>

                  <p className="text-sm text-emerald-400">
                    Strengths: {item.strengths}
                  </p>

                  <p className="text-sm text-amber-400">
                    Improvements: {item.improvements}
                  </p>

                  <p className="whitespace-pre-wrap text-sm text-indigo-300">
                    Suggested Answer: {item.ideal_answer}
                  </p>

                </div>

              </details>

            ))}

          </div>

          <button
            onClick={resetInterview}
            className={`${buttonClass} mt-6 w-full`}
          >
            <RotateCcw size={18} />
            Practice Again
          </button>

        </section>
      )}

      {/* Interview History */}

      <section className={cardClass}>

        <div className="mb-6 flex items-center gap-3">

          <History
            size={24}
            className="text-indigo-400"
          />

          <div>

            <h2 className="text-xl font-bold">
              Interview History
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Review your previous interview sessions.
            </p>

          </div>

        </div>

        {history.length === 0 ? (

          <div className="py-12 text-center">

            <MessagesSquare
              size={40}
              className="mx-auto text-gray-600"
            />

            <h3 className="mt-4 font-semibold">
              No interviews yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Start your first AI mock interview.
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

                  <BriefcaseBusiness
                    size={22}
                    className="text-indigo-400"
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="font-semibold">
                    {item.job_role}
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    {item.interview_type}
                    {" · "}
                    {item.experience_level}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(
                      item.created_at
                    ).toLocaleDateString("en-IN")}
                  </p>

                </div>

                <div className="text-right">

                  <p className="font-bold text-emerald-400">
                    {item.score}%
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {item.status}
                  </p>

                </div>

                <button
                  onClick={() => openInterview(item)}
                  disabled={starting || submitting}
                  className="rounded-lg bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-50"
                >
                  {item.status === "Completed"
                    ? "View Results"
                    : "Resume"}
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
