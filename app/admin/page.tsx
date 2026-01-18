"use client";

/* ==================================================
   Imports
================================================== */

import { useState } from "react";
import Link from "next/link";

import { useQuery, useMutation } from "@apollo/client/react";

import { LIST_CHATBOTS } from "@/lib/graphql/queries";
import {
  CREATE_CHATBOT,
  DELETE_CHATBOT,
} from "@/lib/graphql/mutations";

/* ==================================================
   Types
================================================== */

type Chatbot = {
  id: string;
  name: string;
};

type ListChatbotsResponse = {
  listChatbots: Chatbot[];
};

type CreateChatbotResponse = {
  createChatbot: Chatbot;
};

/* ==================================================
   Component
================================================== */

export default function AdminPage() {
  /* ---------- Local State ---------- */
  const [name, setName] = useState("");

  /* ---------- Queries ---------- */
  const { data, loading, refetch } = useQuery<ListChatbotsResponse>(
    LIST_CHATBOTS
  );

  /* ---------- Mutations ---------- */
  const [createChatbot] = useMutation<CreateChatbotResponse>(
    CREATE_CHATBOT
  );

  const [deleteChatbot] = useMutation(DELETE_CHATBOT);

  if (loading) return <p className="p-4">Loading...</p>;

  /* ==================================================
     Create Chatbot
  ================================================= */

  async function handleCreate() {
    if (!name.trim()) return;

    await createChatbot({ variables: { name } });
    setName("");
    refetch();
  }

  /* ==================================================
     Delete Chatbot
  ================================================= */

  async function handleDelete(chatbotId: string) {
    const ok = confirm(
      "Delete this chatbot?\n\nThis will delete all workflows and cannot be undone."
    );
    if (!ok) return;

    await deleteChatbot({
      variables: { chatbotId },
    });

    refetch();
  }

  /* ==================================================
     Render
  ================================================= */

  return (
    <main className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        Admin – Chatbots
      </h1>

      {/* ---------- Create Chatbot ---------- */}
      <div className="flex gap-2 mb-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New chatbot name"
          className="border p-2 flex-1 rounded"
        />
        <button
          onClick={handleCreate}
          className="border px-4 rounded hover:bg-gray-100"
        >
          Create
        </button>
      </div>

      {/* ---------- Chatbot List ---------- */}
      <ul className="space-y-3">
        {data?.listChatbots.map((bot) => (
          <li
            key={bot.id}
            className="border p-3 rounded flex justify-between items-center"
          >
            <span className="font-medium">{bot.name}</span>

            <div className="flex gap-3">
              <Link
                href={`/admin/workflow/${bot.id}`}
                className="text-blue-600"
              >
                Edit Workflow →
              </Link>

              <button
                onClick={() => handleDelete(bot.id)}
                className="text-red-600"
              >
                🗑 Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
