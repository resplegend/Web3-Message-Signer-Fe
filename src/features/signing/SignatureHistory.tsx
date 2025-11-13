"use client";

import { useMemo } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import { useSignatureHistory } from "@/stores/signatureHistory";

export function SignatureHistory() {
  const entries = useSignatureHistory((state) => state.entries);
  const clear = useSignatureHistory((state) => state.clear);

  const hasEntries = useMemo(() => entries.length > 0, [entries]);

  if (!hasEntries) {
    return (
      <Card className="px-6 py-7 text-sm text-[color:var(--muted)]">
        <h3 className="text-lg font-semibold text-[color:var(--muted-strong)]">Signing activity</h3>
        <p className="mt-2 text-[color:var(--muted)]">
          Sign a message to see its verification details appear here.
        </p>
      </Card>
    );
  }

  return (
    <Card className="px-6 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <h3 className="text-lg font-semibold text-[color:var(--muted-strong)]">Signing history</h3>
        <Button variant="neutral" className="px-4 py-1.5 text-xs" onClick={clear}>
          Clear history
        </Button>
      </div>

      <ul className="mt-5 space-y-5">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className={cn(
              "relative overflow-hidden rounded-2xl border border-[color:var(--card-border)] bg-[color:var(--card-bg)]/95 px-5 py-4 text-xs font-mono text-[color:var(--muted-strong)] shadow-[0_18px_40px_-32px_rgba(15,23,42,0.35)] transition",
              entry.verification.isValid
                ? "before:pointer-events-none before:absolute before:-right-16 before:-top-16 before:h-32 before:w-32 before:rounded-full before:bg-emerald-500/8"
                : "before:pointer-events-none before:absolute before:-right-16 before:-top-16 before:h-32 before:w-32 before:rounded-full before:bg-rose-500/8"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-wide text-[color:var(--muted-light)] dark:text-slate-300/70">
              <span>{formatDate(entry.timestamp)}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-2 py-1 text-[0.6rem] font-semibold",
                  entry.verification.isValid
                    ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-200"
                    : "bg-rose-500/15 text-rose-600 dark:bg-rose-500/15 dark:text-rose-200",
                )}
              >
                {entry.verification.isValid ? "Valid signature" : "Invalid signature"}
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
    </Card>
  );
}

const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleString();
};
