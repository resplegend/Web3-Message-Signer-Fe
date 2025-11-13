"use client";

import { useState } from "react";
import { ClipboardDocumentIcon, CheckIcon } from "@heroicons/react/24/outline";
import { useDynamicContext } from "@dynamic-labs/sdk-react-core";
import { useIsLoggedIn } from "@dynamic-labs/sdk-react-core";
import type { Wallet } from "@dynamic-labs/wallet-connector-core";

import { cn } from "@/lib/utils/cn";

type WalletSummaryProps = {
  onSignOut?: () => void;
  className?: string;
};

export function WalletSummary({ onSignOut, className }: WalletSummaryProps) {
  const { primaryWallet, user, handleLogOut, loadingNetwork } =
    useDynamicContext();
  const isLoggedIn = useIsLoggedIn();
  const [copied, setCopied] = useState(false);

  if (!isLoggedIn || !primaryWallet) {
    return null;
  }

  const address = primaryWallet.address;
  const networkLabel = getNetworkLabel(primaryWallet);

  const handleCopy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      className={cn(
        "w-full rounded-[28px] border border-[color:var(--card-border)] bg-[var(--card-bg)] p-6 shadow-[0_20px_60px_-35px_rgba(15,23,42,0.45)] transition-colors",
        className
      )}
    >
      <header className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-200/70">
            Connected wallet
          </p>

          <div className="flex items-center gap-3">
            <h3 className="text-xl font-semibold text-[color:var(--muted-strong)]">
              {address ? shortenAddress(address) : "Unknown address"}
            </h3>
            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                "inline-flex h-10 items-center rounded-full border border-[color:var(--card-border)] px-4 text-xs font-semibold transition hover:bg-[color:var(--accent-soft)]",
                copied
                  ? "text-emerald-600 dark:text-emerald-300"
                  : "text-[color:var(--muted-strong)]"
              )}
            >
              {/* <span className="sr-only">Copy wallet address</span> */}
              {copied ? (
                <CheckIcon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <ClipboardDocumentIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>          
          </div>
          <p className="text-sm leading-relaxed text-[color:var(--muted)]">
            Embedded wallet provisioned via Dynamic. Copy the address or switch
            accounts anytime.
          </p>



        </div>

      </header>

      <dl className="mt-6 grid grid-cols-1 gap-4 text-sm text-[color:var(--muted)] sm:grid-cols-2">
        <div className="space-y-2 rounded-2xl border border-[color:var(--card-border)] bg-[var(--card-bg)]/70 p-4 dark:bg-slate-900/60">
          <dt className="text-[11px] uppercase tracking-wide text-[color:var(--muted-light)]">
            Email
          </dt>
          <dd className="font-medium text-[color:var(--muted-strong)]">
            {user?.email ?? user?.username ?? "Not available"}
          </dd>
        </div>
        <div className="space-y-2 rounded-2xl border border-[color:var(--card-border)] bg-[var(--card-bg)]/70 p-4 dark:bg-slate-900/60">
          <dt className="text-[11px] uppercase tracking-wide text-[color:var(--muted-light)]">
            Chain
          </dt>
          <dd className="font-medium text-[color:var(--muted-strong)]">
            {loadingNetwork ? "Detecting..." : networkLabel}
          </dd>
        </div>
        <div className="space-y-2 rounded-2xl border border-[color:var(--card-border)] bg-[var(--card-bg)]/70 p-4 dark:bg-slate-900/60 sm:col-span-2">
          <dt className="text-[11px] uppercase tracking-wide text-[color:var(--muted-light)]">
            Wallet identifier
          </dt>
          <dd className="break-all font-mono text-xs text-[color:var(--muted)] dark:text-slate-200">
            {primaryWallet.id ?? "Unavailable"}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[color:var(--card-border)] bg-[var(--card-bg)]/70 px-5 py-4 text-xs text-[color:var(--muted)]">
        <p className="max-w-xs leading-relaxed">
          You&apos;re authenticated via Dynamic&apos;s embedded wallet headless flow.
        </p>
        <button
          type="button"
          onClick={() => {
            void handleLogOut();
            onSignOut?.();
          }}
          className="btn-base btn-neutral"
        >
          Sign out
        </button>
      </div>
    </section>
  );
}

const shortenAddress = (address: string | undefined) => {
  if (!address) return "";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
};

const getNetworkLabel = (wallet: Wallet) => {
  const maybeNetwork = wallet.network;
  return typeof maybeNetwork === "string" && maybeNetwork.trim().length > 0
    ? maybeNetwork
    : "EVM";
};

