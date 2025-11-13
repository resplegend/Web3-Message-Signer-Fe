"use client";

import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

import { useHeadlessEmailAuth } from "./hooks/useHeadlessEmailAuth";

export function HeadlessEmailAuth() {
  const {
    isLoggedIn,
    user,
    step,
    status,
    info,
    error,
    isLoadingEmbeddedWallet,
    hasEmbeddedWallet,
    email,
    setEmail,
    code,
    setCode,
    sendEmail,
    verifyCode,
    resendCode,
    resetToEmailStep,
    signOut,
  } = useHeadlessEmailAuth();

  if (isLoggedIn) {
    return (
      <Card className="space-y-3 border-[color:var(--card-border)]/70 bg-[color:var(--card-bg)] px-6 py-7">
        <div className="space-y-2 text-sm text-[color:var(--muted)]">
          <p>
            Signed in as <span className="font-semibold text-[color:var(--muted-strong)]">{user?.email ?? user?.username ?? "wallet user"}</span>
          </p>
          <p className="text-xs text-[color:var(--muted)]">
            Embedded wallet status:{" "}
            {isLoadingEmbeddedWallet ? "Loading..." : hasEmbeddedWallet ? "Ready" : "Unavailable"}
          </p>
        </div>
        <Button variant="neutral" className="text-xs" onClick={signOut}>
          Sign in with a different email
        </Button>
      </Card>
    );
  }

  return (
    <Card className="space-y-7 px-6 py-8 sm:px-10">
      <header className="space-y-4">
        <span className="inline-flex items-center rounded-full border border-[color:var(--card-border)] bg-[color:var(--accent-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-[color:var(--accent)]">
          Step one
        </span>
        <div className="space-y-2">
          <h2 className="text-[26px] font-semibold text-[color:var(--muted-strong)] sm:text-[28px]">
            Connect your Dynamic embedded wallet
          </h2>
          <p className="text-sm leading-relaxed text-[color:var(--muted)] sm:text-[15px]">
            Enter your email to receive a verification code. This flow uses the
            headless Dynamic embedded wallet APIs—no out-of-the-box widget.
          </p>
        </div>
      </header>

      {step === "email" && (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            void sendEmail();
          }}
        >
          <label className="flex flex-col gap-2 text-sm font-semibold text-[color:var(--muted-strong)]">
            <span>Email</span>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <div className="space-y-3">
            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Sending..." : "Send verification code"}
            </Button>
            <p className="text-xs text-[color:var(--muted)] mt-3">
              We&apos;ll send a 6-digit OTP to this email address.
            </p>
          </div>
        </form>
      )}

      {step === "otp" && (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            void verifyCode();
          }}
        >
          <label className="flex flex-col gap-2 text-sm font-semibold text-[color:var(--muted-strong)]">
            <span>Verification code</span>
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\s/g, ""))}
              maxLength={8}
              inputMode="numeric"
              placeholder="000000"
              className="tracking-[0.3em] text-center"
            />
          </label>

          <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
            <button
              type="button"
              onClick={() => void resendCode()}
              className="font-semibold text-[color:var(--accent)] transition hover:opacity-80"
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={resetToEmailStep}
              className="font-semibold text-[color:var(--muted)] transition hover:opacity-80"
            >
              Start over
            </button>
          </div>

          <Button
            type="submit"
            variant="success"
            className="w-full"
            disabled={status === "verifying"}
          >
            {status === "verifying" ? "Verifying..." : "Verify & continue"}
          </Button>
        </form>
      )}

      {info && (
        <p className="rounded-2xl border border-[color:var(--card-border)] bg-[color:var(--accent-soft)] px-4 py-3 text-sm text-[color:var(--accent)]">
          {info}
        </p>
      )}

      {error && (
        <p className="rounded-2xl border border-rose-500/40 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-100">
          {error}
        </p>
      )}
    </Card>
  );
}

