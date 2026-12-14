
"use client";

import { Sparkles, Loader2 } from "lucide-react";

type AIButtonProps = {
  label: string;
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

export default function AIButton({
  label,
  loading = false,
  disabled = false,
  onClick,
}: AIButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading || disabled}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-sm font-semibold text-indigo-300 transition hover:bg-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? (
        <Loader2
          size={17}
          className="animate-spin"
        />
      ) : (
        <Sparkles size={17} />
      )}

      {loading ? "Generating..." : label}
    </button>
  );
}
