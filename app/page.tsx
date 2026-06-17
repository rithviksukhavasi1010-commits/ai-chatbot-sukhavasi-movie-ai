"use client";

import { useState } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [chats, setChats] = useState([
    {
      role: "ai",
      text: "🎬 Hi! I am Sukhavasi Movie AI. Ask me anything about movies.",
    },
  ]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const currentMessage = message;

    setChats((prev) => [
      ...prev,
      {
        role: "user",
        text: currentMessage,
      },
    ]);

    setMessage("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: currentMessage,
        }),
      });

      const data = await res.json();

      setChats((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.reply,
        },
      ]);
    } catch (error) {
      setChats((prev) => [
        ...prev,
        {
          role: "ai",
          text: "❌ Could not connect to Llama 3.2.",
        },
      ]);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center px-4 py-8">
      <h1 className="text-5xl font-bold mb-2">
        🎬 Sukhavasi Movie AI
      </h1>

      <p className="text-gray-400 mb-8">
        Your personal movie assistant
      </p>

      <div className="w-full max-w-4xl bg-zinc-900 rounded-2xl p-5 flex flex-col h-[650px]">
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {chats.map((chat, index) => (
            <div
              key={index}
              className={`flex ${
                chat.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-3 text-lg ${
                  chat.role === "user"
                    ? "bg-green-600"
                    : "bg-zinc-800"
                }`}
              >
                {chat.text}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <input
            className="flex-1 p-4 rounded-xl bg-zinc-800 text-white outline-none"
            placeholder="Ask about movies..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSend();
              }
            }}
          />

          <button
            onClick={handleSend}
            className="bg-green-600 hover:bg-green-700 px-6 py-4 rounded-xl font-semibold"
          >
            Send
          </button>
        </div>
      </div>
    </main>
  );
}