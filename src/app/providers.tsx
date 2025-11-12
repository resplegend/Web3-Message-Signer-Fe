"use client";

import { DynamicContextProvider } from "@dynamic-labs/sdk-react-core";
import { EthereumWalletConnectors } from "@dynamic-labs/ethereum";
import { ThemeProvider } from "next-themes";
import { ReactNode, useMemo } from "react";

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  const environmentId = useMemo(
    () => process.env.NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID,
    []
  );

  if (!environmentId && process.env.NODE_ENV === "development") {
    console.warn(
      "Missing NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID. Dynamic headless flows will fail."
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <DynamicContextProvider
        settings={{
          environmentId: environmentId ?? "",
          walletConnectors: [EthereumWalletConnectors],
          shadowDOMEnabled: false,
        }}
      >
        {children}
      </DynamicContextProvider>
    </ThemeProvider>
  );
}

