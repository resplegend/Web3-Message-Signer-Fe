"use client";

import { useMemo } from "react";
import { useDynamicContext, useIsLoggedIn } from "@dynamic-labs/sdk-react-core";

import { HeadlessEmailAuth } from "@/features/auth/HeadlessEmailAuth";
import { MessageSigner } from "@/features/signing/MessageSigner";
import { SignatureHistory } from "@/features/signing/SignatureHistory";
import { WalletSummary } from "@/features/wallet/WalletSummary";
import { ThemeToggle } from "@/components/ThemeToggle";

export function HomePage() {
  const { primaryWallet } = useDynamicContext();
  const isLoggedIn = useIsLoggedIn();

  const walletReady = useMemo(
    () => Boolean(isLoggedIn && primaryWallet),
    [isLoggedIn, primaryWallet]
  );

  return (
    <div className="flex min-h-screen flex-col gap-12 px-4 py-16 sm:px-8 lg:px-20">
      <div className="fixed right-6 top-6 z-10">
        <ThemeToggle />
      </div>

      <header className="mx-auto flex w-full max-w-6xl flex-col gap-6 rounded-[28px] border border-[color:var(--card-border)] bg-[var(--card-bg)] px-8 py-12 shadow-[0_28px_80px_-36px_rgba(15,23,42,0.35)] transition-colors sm:px-14">
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[color:var(--card-border)] bg-[color:var(--accent-soft)] px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[color:var(--accent)]">
          Web3
        </div>
        <h1 className="text-3xl font-semibold leading-snug text-[color:var(--muted-strong)] sm:text-[2.5rem]">
          Headless wallet message signer
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[color:var(--muted)] sm:text-lg">
          Authenticate with Dynamic&apos;s headless embedded wallet, sign custom payloads,
          and confirm them against a straightforward viem-powered Express API.
        </p>
      </header>

      <main className="mx-auto w-full max-w-6xl space-y-10">
        {!walletReady ? (
          <HeadlessEmailAuth />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-8">
              <MessageSigner />
              <SignatureHistory />
            </div>
            <div className="space-y-8">
              <WalletSummary />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

