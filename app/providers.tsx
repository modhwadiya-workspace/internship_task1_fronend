"use client";

import { ApolloProvider } from "@apollo/client/react"; // ✅ FIX HERE
import { apolloClient } from "@/lib/apollo";
import type { ReactNode } from "react";

export default function Providers({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ApolloProvider client={apolloClient}>
      {children}
    </ApolloProvider>
  );
}
