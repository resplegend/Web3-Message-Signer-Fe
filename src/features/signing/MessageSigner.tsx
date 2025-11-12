"use client";

import { FormEvent, useMemo, useState } from "react";
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";
import { useIsLoggedIn } from "@dynamic-labs/sdk-react-core";

import {
  postVerifySignature,
  type VerifySignatureResponse,
} from "@/lib/api/client";
import { useSignatureHistory } from "@/stores/signatureHistory";
import { cn } from "@/lib/utils/cn";

export function MessageSigner() {
  const isLoggedIn = useIsLoggedIn();
  const { primaryWallet } = useDynamicContext();

  const addHistoryEntry = useSignatureHistory((state) => state.addEntry);

  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "idle" | "signing" | "verifying" | "error" | "success"
  >("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifySignatureResponse | null>(null);

  const canSign = useMemo(
    () => Boolean(isLoggedIn && primaryWallet?.signMessage),
    [isLoggedIn, primaryWallet]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (!message.trim()) {
      setError("Enter a message to sign.");
      return;
    }

    if (!primaryWallet || !primaryWallet.signMessage) {
      setError("No wallet available to sign the message.");
      return;
    }

    let outcome: typeof status = "idle";
    try {
      setStatus("signing");
      const signature = await primaryWallet.signMessage(message.trim());

      if (!signature) {
        throw new Error("Failed to produce a signature.");
      }

      setStatus("verifying");
      const verification = await postVerifySignature({
        message: message.trim(),
        signature,
      });

      outcome = "success";
      setStatus("success");
      setResult(verification);

      addHistoryEntry({
        id: crypto.randomUUID(),
        message: message.trim(),
        signature,
        timestamp: new Date().toISOString(),
        verification,
      });

      setMessage("");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to sign message.";
      setError(message);
      outcome = "error";
      setStatus("error");
      return;
    } finally {
      if (outcome !== "error") {
        setTimeout(() => setStatus("idle"), 800);
      }
    }
  };

  return (
    <section className="w-full rounded-[28px] border border-[color:var(--card-border)] bg-[var(--card-bg)] p-6 shadow-[0_20px_60px_-35px_rgba(15,23,42,0.45)] transition-colors">
      <header className="space-y-3">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[color:var(--accent)]">
          Step two
        </p>
        <h2 className="text-[26px] font-semibold text-[color:var(--muted-strong)]">
          Sign a message
        </h2>
        <p className="text-sm leading-relaxed text-[color:var(--muted)]">
          Provide any message to sign with your embedded wallet. The signature is
          verified on the backend and saved locally for reference.
        </p>
      </header>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} autoComplete="off">
        <label className="flex flex-col gap-2 text-sm font-semibold text-[color:var(--muted-strong)]">
          <span>Message</span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type anything you'd like to sign..."
            rows={5}
            className="min-h-[150px] w-full resize-y rounded-2xl border border-[color:var(--card-border)] bg-[var(--card-bg)] px-4 py-3 text-sm text-[color:var(--muted-strong)]"
          />
        </label>

        <button
          type="submit"
          disabled={!canSign || status === "signing" || status === "verifying"}
          className={cn(
            "btn-base w-full",
            status === "success"
              ? "btn-success"
              : status === "signing" || status === "verifying"
              ? "btn-neutral"
              : "btn-primary"
          )}
        >
          {status === "signing" && "Signing..."}
          {status === "verifying" && "Verifying signature..."}
          {status === "success" && "Signature verified"}
          {status === "idle" && "Sign & verify"}
          {status === "error" && "Try again"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3 rounded-2xl border border-emerald-400/40 bg-emerald-50 p-4 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-100">
          <p className="font-semibold text-emerald-800 dark:text-emerald-100">
            {result.isValid ? "Signature is valid" : "Signature is invalid"}
          </p>
          <dl className="grid grid-cols-1 gap-2">
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-emerald-600 dark:text-emerald-200/70">
                Signer
              </dt>
              <dd className="mt-1 font-mono text-xs text-emerald-800 dark:text-emerald-50">
                {result.signer ?? "Unknown"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-wide text-emerald-600 dark:text-emerald-200/70">
                Original message
              </dt>
              <dd className="mt-1 font-mono text-xs text-emerald-800 dark:text-emerald-50">
                {result.originalMessage}
              </dd>
            </div>
          </dl>
          {result.reason && (
            <p className="text-xs text-emerald-600 dark:text-emerald-200/80">{result.reason}</p>
          )}
        </div>
      )}
    </section>
  );
}

