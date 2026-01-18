"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { LIST_CHATBOTS } from "@/lib/graphql/queries";

/* -------------------------------
   Type definitions (IMPORTANT)
-------------------------------- */

type Chatbot = {
  id: string;
  name: string;
};

type ListChatbotsResponse = {
  listChatbots: Chatbot[];
};

export default function HomePage() {
  const { data, loading, error } = useQuery<ListChatbotsResponse>(
    LIST_CHATBOTS
  );

  if (loading) return <p className="p-4">Loading...</p>;
  if (error) return <p className="p-4">Error: {error.message}</p>;

  // Extra safety check (good habit)
  if (!data) return null;

  return (
    <main className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Select a Chatbot</h1>

      {data.listChatbots.length === 0 && (
        <p>No chatbots available.</p>
      )}

      <ul className="space-y-3">
        {data.listChatbots.map((bot) => (
          <li key={bot.id}>
            <Link
              href={`/chat/${bot.id}`}
              className="block border p-3 rounded hover:bg-gray-100"
            >
              {bot.name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
