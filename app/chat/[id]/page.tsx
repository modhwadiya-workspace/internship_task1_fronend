"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@apollo/client/react";
import { CHAT } from "@/lib/graphql/queries";

/* -------------------------------
   Type definitions
-------------------------------- */

type ChatOption = {
  id: string;
  userMessage: string | null;
};

type ChatResponse = {
  chat?: {
    botReply: string;
    options: ChatOption[];
  };
};

type ChatVariables = {
  chatbotId: string;
  selectedNodeId?: string | null;
};

type Message = {
  sender: "bot" | "user";
  text: string;
};

export default function ChatPage() {
  const params = useParams();
  const chatbotId = params.id as string;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const { data, loading, refetch } = useQuery<
    ChatResponse,
    ChatVariables
  >(CHAT, {
    variables: {
      chatbotId,
      selectedNodeId,
    },
  });

  // ✅ SAFELY extract chat object
  const chat = data?.chat;

  /* --------------------------------
     Add bot reply when chat updates
  ---------------------------------- */
  useEffect(() => {
    if (!chat) return;

    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last?.sender === "bot") return prev;

      return [...prev, { sender: "bot", text: chat.botReply }];
    });
  }, [chat]);

  if (loading && messages.length === 0) {
    return <p className="p-4">Loading chat...</p>;
  }

  const options = chat?.options ?? [];

  function handleOptionClick(option: ChatOption) {
    const userText = option.userMessage;
    if (!userText) return;

    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userText },
    ]);

    setSelectedNodeId(option.id);

    refetch({
      chatbotId,
      selectedNodeId: option.id,
    });
  }

  return (
    <main className="max-w-md mx-auto p-4 flex flex-col h-screen">
      <h2 className="text-lg font-bold mb-2">Chatbot</h2>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 mb-4 flex flex-col">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-2 rounded max-w-[80%] ${
              msg.sender === "bot"
                ? "bg-gray-200 self-start"
                : "bg-blue-500 text-white self-end"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* Options */}
      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => handleOptionClick(opt)}
            className="w-full border p-2 rounded hover:bg-gray-100"
          >
            {opt.userMessage}
          </button>
        ))}
      </div>
    </main>
  );
}
