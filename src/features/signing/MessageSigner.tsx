"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

import { useMessageSigner } from "./hooks/useMessageSigner";

export function MessageSigner() {
  const { message, setMessage, status, error, result, canSign, submit } = useMessageSigner();

  return (
    <Card className="px-6 py-7">
      <header className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[color:var(--accent)]">
          Step two
        </p>
        <h2 className="text-[26px] font-semibold text-[color:var(--muted-strong)]">
          Sign a message
        </h2>
        <p className="text-sm text-[color:var(--muted)]">
          Provide any message to sign with your embedded wallet. The signature is
          verified on the backend and saved locally for reference.
        </p>
      </header>

      <form
        className="mt-5 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        autoComplete="off"
      >
        <label className="flex flex-col gap-2 text-sm font-semibold text-[color:var(--muted-strong)]">
          <span>Message</span>
          <Textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type anything you'd like to sign..."
            className="min-h-[150px] resize-y"
          />
        </label>

        <Button
          type="submit"
          variant={status === "success" ? "success" : status === "signing" || status === "verifying" ? "neutral" : "primary"}
          className="w-full"
          disabled={!canSign || status === "signing" || status === "verifying"}
        >
          {status === "signing" && "Signing..."}
          {status === "verifying" && "Verifying signature..."}
          {status === "success" && "Signature verified"}
          {status === "idle" && "Sign & verify"}
          {status === "error" && "Try again"}
        </Button>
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
    </Card>
  );
}

