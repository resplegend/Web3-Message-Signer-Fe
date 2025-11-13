"use client";

import { useMemo, useState } from "react";
import {
  useConnectWithOtp,
  useDynamicContext,
  useEmbeddedWallet,
  useIsLoggedIn,
} from "@dynamic-labs/sdk-react-core";
import { EmbeddedWalletChainEnum } from "@dynamic-labs/sdk-api-core";

export type HeadlessEmailStep = "email" | "otp";
export type HeadlessEmailStatus = "idle" | "sending" | "verifying";

export function useHeadlessEmailAuth() {
  const isLoggedIn = useIsLoggedIn();
  const { user, handleLogOut } = useDynamicContext();
  const { connectWithEmail, verifyOneTimePassword, retryOneTimePassword } = useConnectWithOtp();
  const {
    createOrRestoreSession,
    createEmbeddedWallet,
    createEmbeddedWalletAccount,
    userHasEmbeddedWallet,
    isLoadingEmbeddedWallet,
  } = useEmbeddedWallet();

  const preferredChain = useMemo(() => [EmbeddedWalletChainEnum.Evm], []);

  const [step, setStep] = useState<HeadlessEmailStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<HeadlessEmailStatus>("idle");
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetToEmailStep = () => {
    setStep("email");
    setCode("");
    setStatus("idle");
    setInfo(null);
    setError(null);
  };

  const sendEmail = async () => {
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }
    setStatus("sending");
    try {
      await connectWithEmail(email.trim());
      setStep("otp");
      setInfo(`We sent a verification code to ${email.trim()}.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to start email login.";
      setError(message);
    } finally {
      setStatus("idle");
    }
  };

  const verifyCode = async () => {
    setError(null);
    if (!code.trim()) {
      setError("Enter the 6-digit verification code.");
      return;
    }
    setStatus("verifying");
    try {
      await verifyOneTimePassword(code.trim());

      try {
        await createOrRestoreSession({ oneTimeCode: code.trim() });
      } catch {
        await createOrRestoreSession();
      }

      if (!userHasEmbeddedWallet()) {
        await createEmbeddedWallet(preferredChain);
        await createEmbeddedWalletAccount({ chain: EmbeddedWalletChainEnum.Evm });
      }

      setInfo("Verification successful. You're ready to sign messages.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Verification failed.";
      setError(message);
    } finally {
      setStatus("idle");
      setCode("");
    }
  };

  const resendCode = async () => {
    setError(null);
    try {
      await retryOneTimePassword();
      setInfo("A new verification code has been sent.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to resend the code.";
      setError(message);
    }
  };

  const signOut = () => {
    resetToEmailStep();
    void handleLogOut();
  };

  return {
    // status
    isLoggedIn,
    user,
    step,
    status,
    info,
    error,
    isLoadingEmbeddedWallet,
    hasEmbeddedWallet: userHasEmbeddedWallet(),
    // fields
    email,
    setEmail,
    code,
    setCode,
    // actions
    sendEmail,
    verifyCode,
    resendCode,
    resetToEmailStep,
    signOut,
  };
}
