"use client";

import { useMemo, useState } from "react";
import {
  useConnectWithOtp,
  useDynamicContext,
  useEmbeddedWallet,
  useIsLoggedIn,
} from "@dynamic-labs/sdk-react-core";
import { EmbeddedWalletChainEnum } from "@dynamic-labs/sdk-api-core";

type Step = "email" | "otp";

export function HeadlessEmailAuth() {
  const isLoggedIn = useIsLoggedIn();
  const { user, handleLogOut } = useDynamicContext();
  const { connectWithEmail, verifyOneTimePassword, retryOneTimePassword } =
    useConnectWithOtp();
  const {
    createOrRestoreSession,
    createEmbeddedWallet,
    createEmbeddedWalletAccount,
    userHasEmbeddedWallet,
    isLoadingEmbeddedWallet,
  } = useEmbeddedWallet();

  const preferredChain = useMemo(
    () => [EmbeddedWalletChainEnum.Evm],
    []
  );

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "verifying">(
    "idle"
  );
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setStep("email");
    setCode("");
    setStatus("idle");
    setInfo(null);
    setError(null);
  };

  const handleSendEmail = async () => {
    setError(null);
    if (!email) {
      setError("Please enter your email.");
      return;
    }
    setStatus("sending");
    try {
      await connectWithEmail(email);
      setStep("otp");
      setInfo(`We sent a verification code to ${email}.`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to start email login.";
      setError(message);
    } finally {
      setStatus("idle");
    }
  };

  const handleVerifyCode = async () => {
    setError(null);
    if (!code) {
      setError("Enter the 6-digit verification code.");
      return;
    }
    setStatus("verifying");
    try {
      await verifyOneTimePassword(code);

      try {
        await createOrRestoreSession({ oneTimeCode: code });
      } catch {
        await createOrRestoreSession();
      }

      if (!userHasEmbeddedWallet()) {
        await createEmbeddedWallet(preferredChain);
        await createEmbeddedWalletAccount({ chain: EmbeddedWalletChainEnum.Evm });
      }

      setInfo("Verification successful. You're ready to sign messages.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Verification failed.";
      setError(message);
    } finally {
      setStatus("idle");
      setCode("");
    }
  };

  const handleResend = async () => {
    setError(null);
    try {
      await retryOneTimePassword();
      setInfo("A new verification code has been sent.");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to resend the code.";
      setError(message);
    }
  };

  if (isLoggedIn) {
    return (
      <div className="rounded-[26px] border border-[color:var(--card-border)] bg-[var(--card-bg)] p-6 shadow-[0_15px_45px_-28px_rgba(15,23,42,0.4)] transition-colors">
        <p className="text-sm text-[color:var(--muted)]">
          Signed in as{" "}
          <span className="font-semibold text-[color:var(--muted-strong)]">
            {user?.email ?? user?.username ?? "wallet user"}
          </span>
        </p>
        <p className="mt-2 text-xs text-[color:var(--muted-light)]">
          Embedded wallet status:{" "}
          {isLoadingEmbeddedWallet
            ? "Loading..."
            : userHasEmbeddedWallet()
            ? "Ready"
            : "Unavailable"}
        </p>
        <button
          type="button"
          className="mt-4 text-sm font-medium text-[color:var(--accent)] transition hover:opacity-80"
          onClick={() => {
            reset();
            void handleLogOut();
          }}
        >
          Sign in with a different email
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl space-y-8 rounded-[28px] border border-[color:var(--card-border)] bg-[var(--card-bg)] px-8 py-10 shadow-[0_25px_70px_-38px_rgba(15,23,42,0.45)] transition-colors sm:px-12">
      <div className="space-y-5">
        <span className="inline-flex items-center rounded-full border border-[color:var(--card-border)] bg-[color:var(--accent-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-[color:var(--accent)]">
          Step one
        </span>
        <h2 className="text-[27px] font-semibold leading-snug text-[color:var(--muted-strong)] sm:text-[30px]">
          Connect your Dynamic embedded wallet
        </h2>
        <p className="text-sm leading-relaxed text-[color:var(--muted)] sm:text-[15px]">
          Enter your email to receive a verification code. This flow uses the
          headless Dynamic embedded wallet APIs—no out-of-the-box widget.
        </p>
      </div>

      {step === "email" && (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSendEmail();
          }}
        >
          <label className="flex flex-col gap-2 text-sm font-semibold text-[color:var(--muted-strong)]">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <div>
            <button
              type="submit"
              className="btn-base btn-primary w-full"
              disabled={status === "sending"}
            >
              {status === "sending" ? "Sending..." : "Send verification code"}
            </button>
            <p className="mt-2 text-xs text-[color:var(--muted)]">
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
            void handleVerifyCode();
          }}
        >
          <label className="flex flex-col gap-2 text-sm font-semibold text-[color:var(--muted-strong)]">
            <span>Verification code</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={8}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\s/g, ""))}
              placeholder="000000"
            />
          </label>

          <div className="flex items-center justify-between text-xs text-[color:var(--muted)]">
            <button
              type="button"
              onClick={handleResend}
              className="font-semibold text-[color:var(--accent)] transition hover:opacity-80"
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={reset}
              className="font-semibold text-[color:var(--muted)] transition hover:opacity-80"
            >
              Start over
            </button>
          </div>

          <button
            type="submit"
            className="btn-base btn-success w-full"
            disabled={status === "verifying"}
          >
            {status === "verifying" ? "Verifying..." : "Verify & continue"}
          </button>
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
    </div>
  );
}

