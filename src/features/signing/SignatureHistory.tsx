"use client";

import { useMemo } from "react";

import { cn } from "@/lib/utils/cn";
import { useSignatureHistory } from "@/stores/signatureHistory";

export function SignatureHistory() {
  const entries = useSignatureHistory((state) => state.entries);
  const clear = useSignatureHistory((state) => state.clear);

  const hasEntries = useMemo(() => entries.length > 0, [entries]);

  if (!hasEntries) {
    return (
      <section className="w-full rounded-[28px] border border-[color:var(--card-border)] bg-[var(--card-bg)] p-6 text-sm text-[color:var(--muted)] shadow-[0_20px_60px_-35px_rgba(15,23,42,0.45)] transition-colors">
        <h3 className="text-lg font-semibold text-[color:var(--muted-strong)]">
          Signing activity
        </h3>
        <p className="mt-2 text-[color:var(--muted)]">
          Sign a message to see its verification details appear here.
        </p>
      </section>
    );
  }

  return (
    <section className="w-full rounded-[28px] border border-[color:var(--card-border)] bg-[var(--card-bg)] p-6 shadow-[0_20px_60px_-35px_rgba(15,23,42,0.45)] transition-colors">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[color:var(--muted-strong)]">
          Signing history
        </h3>
        <button
          type="button"
          onClick={clear}
          className="rounded-full border border-rose-500/40 bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:bg-transparent dark:text-rose-200 dark:hover:border-rose-400 dark:hover:text-white"
        >
          Clear history
        </button>
      </div>

      <ul className="mt-5 space-y-5">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className={cn(
              "rounded-2xl border px-4 py-3 text-xs font-mono",
              entry.verification.isValid
                ? "border-emerald-500/25 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100"
                : "border-rose-500/25 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-wide text-[color:var(--muted-light)] dark:text-slate-300/70">
              <span>{formatDate(entry.timestamp)}</span>
              <span>
                {entry.verification.isValid ? "Valid" : "Invalid"} signature
              </span>
            </div>
            <dl className="mt-3 space-y-2 text-left text-[color:var(--muted-strong)] dark:text-slate-100">
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-[color:var(--muted-light)] dark:text-slate-200/60">
                  Message
                </dt>
                <dd className="mt-1 break-words text-[color:var(--muted-strong)] dark:text-slate-100">
                  {entry.message}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-[color:var(--muted-light)] dark:text-slate-200/60">
                  Signature
                </dt>
                <dd className="mt-1 break-all text-[color:var(--muted-strong)] dark:text-slate-100">
                  {entry.signature}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-[color:var(--muted-light)] dark:text-slate-200/60">
                  Signer
                </dt>
                <dd className="mt-1 break-all text-[color:var(--muted-strong)] dark:text-slate-100">
                  {entry.verification.signer ?? "Unknown"}
                </dd>
              </div>
              {entry.verification.reason && (
                <div>
                  <dt className="text-[10px] uppercase tracking-wide text-[color:var(--muted-light)] dark:text-slate-200/60">
                    Reason
                  </dt>
                  <dd className="mt-1 break-words text-[color:var(--muted-strong)] dark:text-slate-100">
                    {entry.verification.reason}
                  </dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}

const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleString();
};
