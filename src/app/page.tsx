"use client";
import React, { useState, useEffect } from "react";

export default function App() {
  const [messages, setMessages] = useState([
    { role: "system", content: "Hi 👋 Ask me to generate a campaign!" },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);

  const [sources, setSources] = useState({
    website: true,
    shopify: true,
    googleAds: true,
  });

  const [channels, setChannels] = useState({
    email: true,
    sms: true,
    push: true,
    whatsapp: true,
  });

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", content: input };
    setMessages((m) => [...m, userMsg]);

    // Simulate streaming JSON
    const payload = {
      audience: {
        source: Object.keys(sources).filter((k) => sources[k]),
        segment: "High intent shoppers",
      },
      campaign: {
        objective: "Recover abandoned carts",
        timing: "Within 24h of cart abandonment",
        channels: Object.keys(channels)
          .filter((k) => channels[k])
          .map((ch) => ({
            channel: ch,
            message: `Personalized ${ch} reminder: 'Complete your purchase now and get 10% off!'`,
          })),
      },
    };

    setStreaming(true);
    let jsonStr = JSON.stringify(payload, null, 2);
    let streamed = "";
    let idx = 0;

    const interval = setInterval(() => {
      streamed += jsonStr[idx];
      idx++;
      setMessages((m) => {
        let copy = [...m];
        if (copy[copy.length - 1].role === "assistant") {
          copy[copy.length - 1].content = streamed;
        } else {
          copy.push({ role: "assistant", content: streamed });
        }
        return copy;
      });
      if (idx >= jsonStr.length) {
        clearInterval(interval);
        setStreaming(false);
      }
    }, 15);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r p-4">
        <h2 className="font-bold mb-2">Data Sources</h2>
        {Object.keys(sources).map((key) => (
          <label key={key} className="block text-sm">
            <input
              type="checkbox"
              checked={sources[key]}
              onChange={() =>
                setSources({ ...sources, [key]: !sources[key] })
              }
              className="mr-2"
            />
            {key}
          </label>
        ))}

        <h2 className="font-bold mt-4 mb-2">Channels</h2>
        {Object.keys(channels).map((key) => (
          <label key={key} className="block text-sm">
            <input
              type="checkbox"
              checked={channels[key]}
              onChange={() =>
                setChannels({ ...channels, [key]: !channels[key] })
              }
              className="mr-2"
            />
            {key}
          </label>
        ))}
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg max-w-xl ${msg.role === "user"
                  ? "bg-blue-500 text-white ml-auto"
                  : "bg-gray-200 text-gray-800"
                }`}
            >
              <pre className="whitespace-pre-wrap">{msg.content}</pre>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t bg-white">
          <div className="flex space-x-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 border rounded p-2"
              placeholder="Type your campaign request..."
              disabled={streaming}
            />
            <button
              onClick={handleSend}
              disabled={streaming}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
