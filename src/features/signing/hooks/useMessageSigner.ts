"use client";

import { useState, useMemo } from "react";
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";
import { useIsLoggedIn } from "@dynamic-labs/sdk-react-core";

import { postVerifySignature } from "@/lib/api/client";
import { useSignatureHistory } from "@/stores/signatureHistory";
import type { VerifySignatureResponse } from "@/lib/api/client";

export type MessageSignerStatus = "idle" | "signing" | "verifying" | "error" | "success";

export function useMessageSigner() {
  const isLoggedIn = useIsLoggedIn();
  const { primaryWallet } = useDynamicContext();
  const addHistoryEntry = useSignatureHistory((state) => state.addEntry);

  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<MessageSignerStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerifySignatureResponse | null>(null);

  const canSign = useMemo(
    () => Boolean(isLoggedIn && primaryWallet?.signMessage),
    [isLoggedIn, primaryWallet],
  );

  const submit = async () => {
    setError(null);
    setResult(null);

    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError("Enter a message to sign.");
      return;
    }

    if (!primaryWallet || !primaryWallet.signMessage) {
      setError("No wallet available to sign the message.");
      return;
    }

    let outcome: MessageSignerStatus = "idle";
    try {
      setStatus("signing");
      const signature = await primaryWallet.signMessage(trimmedMessage);

      if (!signature) {
        throw new Error("Failed to produce a signature.");
      }

      setStatus("verifying");
      const verification = await postVerifySignature({
        message: trimmedMessage,
        signature: signature as `0x${string}`,
      });

      outcome = "success";
      setStatus("success");
      setResult(verification);

      addHistoryEntry({
        id: crypto.randomUUID(),
        message: trimmedMessage,
        signature,
        timestamp: new Date().toISOString(),
        verification,
      });

      setMessage("");
    } catch (err) {
      const fallback = err instanceof Error ? err.message : "Failed to sign message.";
      setError(fallback);
      outcome = "error";
      setStatus("error");
      return;
    } finally {
      if (outcome !== "error") {
        setTimeout(() => setStatus("idle"), 800);
      }
    }
  };

  return {
    message,
    setMessage,
    status,
    error,
    result,
    canSign,
    submit,
  };
}
