"use client";
import React, { useState, useEffect, useRef } from "react";

// --- TYPE DEFINITIONS for better type-safety ---

// Defines the structure for a single channel's configuration
interface ChannelConfig {
  channel: string;
  message: {
    subject?: string;
    body: string;
  };
  scheduling: {
    sendWindow: string;
    timezone: string;
    priority: "normal" | "high";
  };
  targeting: {
    audience: string;
    filters: AudienceFilters;
  };
  estimatedReach: number;
}

// Defines the structure of the main campaign payload
interface CampaignPayload {
  campaignId: string;
  createdAt: string;
  dataSources: string[];
  channels: ChannelConfig[];
  strategy: {
    objective: string;
    tactic: string;
    notes: string;
  };
}

// Defines the types for audience filters and message templates
type AudienceFilters = {
  geo: string;
  ageRange: string;
  interest: string;
};

type MessageTemplates = {
  [key: string]: {
    subject?: string;
    body: string;
  };
};

// Props for the ChatConsole component
interface ChatConsoleProps {
  isStreaming: boolean;
  streamedChunks: string[];
  onRun: () => void;
  onDownload: () => void;
  finalPayload: CampaignPayload | null;
}


// --- MAIN COMPONENT ---

export default function PerplexityLikeChat() {
  // --- CONSTANTS ---
  const AVAILABLE_SOURCES: string[] = [
    "Website", "Shopify", "Google Ads Tag", "GTM", "Facebook Pixel",
    "Facebook Page", "CRMs", "Twitter Page", "Review Sites", "Ad Managers",
  ];

  const AVAILABLE_CHANNELS: string[] = [
    "Email", "SMS", "Push", "WhatsApp", "Voice", "Messenger", "Ads",
  ];

  const PRESET_SOURCES: string[] = ["Website", "Shopify", "Google Ads Tag"];
  const PRESET_CHANNELS: string[] = ["Email", "SMS", "Push", "WhatsApp"];

  // --- STATE MANAGEMENT ---
  const [connectedSources, setConnectedSources] = useState<string[]>(() => PRESET_SOURCES);
  const [enabledChannels, setEnabledChannels] = useState<string[]>(() => PRESET_CHANNELS);
  const [audienceName, setAudienceName] = useState<string>("Fresh Leads - Last 7d");
  const [audienceFilters, setAudienceFilters] = useState<AudienceFilters>({
    geo: "Bangladesh",
    ageRange: "18-40",
    interest: "Agriculture",
  });
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplates>({
    Email: {
      subject: "Sell your tomatoes at best price this week",
      body: "Hi {{name}}, quick tip: prices for tomatoes are trending up. Consider listing now on Agent.",
    },
    SMS: { body: "Tomato prices up — sell now. Visit Agent to post an offer." },
    Push: { body: "Tomato price alert: consider selling today!" },
    WhatsApp: { body: "Hi {{name}} — quick market update: tomato prices are favorable today. Want help listing?" },
  });

  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [streamedChunks, setStreamedChunks] = useState<string[]>([]);
  const [finalPayload, setFinalPayload] = useState<CampaignPayload | null>(null);
  const streamRef = useRef<NodeJS.Timeout | null>(null);

  // --- HELPER FUNCTIONS ---

  // A generic, type-safe helper to toggle an item in a string array
  function toggleItem(
    arr: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    item: string
  ) {
    setter((prev) => (prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]));
  }

  // Resets the component to its initial preset state
  function connectAllPreset() {
    setConnectedSources(PRESET_SOURCES);
    setEnabledChannels(PRESET_CHANNELS);
  }

  // Clears the streaming state and any running intervals
  function reset() {
    setIsStreaming(false);
    setStreamedChunks([]);
    setFinalPayload(null);
    if (streamRef.current) {
      clearInterval(streamRef.current);
      streamRef.current = null;
    }
  }

  // --- CORE LOGIC ---

  // Builds the final campaign payload object with strong typing
  function buildCampaignPayload(): CampaignPayload {
    const channels: ChannelConfig[] = enabledChannels.map((ch) => ({
      channel: ch,
      message: messageTemplates[ch] || { body: "[No template]" },
      scheduling: {
        sendWindow: "2025-09-28T08:00:00+06:00/2025-09-28T20:00:00+06:00",
        timezone: "Asia/Dhaka",
        priority: ch === "Email" ? "normal" : "high",
      },
      targeting: {
        audience: audienceName,
        filters: audienceFilters,
      },
      estimatedReach: Math.floor(Math.random() * 10000) + 100,
    }));

    const payload: CampaignPayload = {
      campaignId: "cmp_" + Math.random().toString(36).slice(2, 9),
      createdAt: new Date().toISOString(),
      dataSources: connectedSources,
      channels,
      strategy: {
        objective: "Sell produce at optimal time",
        tactic: "Right time, right channel, right message, right audience",
        notes: "This payload is simulated and can be transformed into channel-executable actions by your campaign engine.",
      },
    };
    return payload;
  }

  // Simulates streaming the JSON payload as token chunks
  function startStreamingSimulation() {
    reset();
    const payload = buildCampaignPayload();
    setIsStreaming(true);

    const jsonString = JSON.stringify(payload, null, 2);
    const tokens = jsonString.split(/(\n|\s(?=\")|(?<=\,)|[\[\]{}" ,:])/g).filter(Boolean);

    let idx = 0;
    streamRef.current = setInterval(() => {
      if (idx >= tokens.length) {
        if (streamRef.current) clearInterval(streamRef.current);
        streamRef.current = null;
        setIsStreaming(false);
        setFinalPayload(payload);
        return;
      }
      setStreamedChunks((prev) => [...prev, tokens[idx]]);
      idx += Math.max(1, Math.floor(Math.random() * 4));
    }, 40);
  }

  // Triggers a download of the final JSON file
  function downloadJSON() {
    const data = finalPayload || buildCampaignPayload();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (data.campaignId || "campaign") + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
          <h1 className="text-3xl font-bold text-slate-900">Campaign Studio</h1>
          <div className="text-sm text-slate-500">Digital Campaign</div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* --- LEFT PANE: Settings --- */}
          <section className="col-span-1 bg-white p-5 rounded-xl shadow-md shadow-slate-200/50">
            <h2 className="font-semibold text-lg text-slate-900 mb-3">Connections & Audience</h2>

            <div className="space-y-5">
              <div>
                <h3 className="font-medium">Data Sources</h3>
                <p className="text-xs text-slate-500 mb-3">Select data sources to connect (simulated).</p>
                <div className="space-y-2 max-h-40 overflow-auto pr-2">
                  {AVAILABLE_SOURCES.map((s) => (
                    <label key={s} className="flex items-center gap-3 text-sm cursor-pointer hover:text-indigo-600">
                      <input
                        type="checkbox"
                        checked={connectedSources.includes(s)}
                        onChange={() => toggleItem(connectedSources, setConnectedSources, s)}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{s}</span>
                    </label>
                  ))}
                </div>
              </div>

              <hr />

              <div>
                <h3 className="font-medium">Channels</h3>
                <p className="text-xs text-slate-500 mb-3">Enable channels for this campaign.</p>
                <div className="space-y-2 max-h-40 overflow-auto pr-2">
                  {AVAILABLE_CHANNELS.map((c) => (
                    <label key={c} className="flex items-center gap-3 text-sm cursor-pointer hover:text-indigo-600">
                      <input
                        type="checkbox"
                        checked={enabledChannels.includes(c)}
                        onChange={() => toggleItem(enabledChannels, setEnabledChannels, c)}
                        className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{c}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                className="flex-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-md text-sm font-medium transition-colors"
                onClick={connectAllPreset}
              >
                Use Preset
              </button>
              <button
                className="flex-1 px-3 py-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-md text-sm font-medium transition-colors"
                onClick={reset}
              >
                Reset Stream
              </button>
            </div>

            <hr className="my-6" />

            <div className="space-y-4">
              <div>
                <h3 className="font-medium">Audience Name</h3>
                <input
                  className="w-full mt-2 p-2 border border-slate-300 rounded-md text-sm focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                  value={audienceName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAudienceName(e.target.value)}
                />
              </div>
              <div>
                <h3 className="font-medium">Audience Filters</h3>
                <div className="grid grid-cols-1 gap-2 mt-2 text-sm">
                  <input
                    className="p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                    value={audienceFilters.geo}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAudienceFilters((s) => ({ ...s, geo: e.target.value }))}
                    placeholder="Geography (e.g., Bangladesh)"
                  />
                  <input
                    className="p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                    value={audienceFilters.ageRange}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAudienceFilters((s) => ({ ...s, ageRange: e.target.value }))}
                    placeholder="Age Range (e.g., 18-40)"
                  />
                  <input
                    className="p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none"
                    value={audienceFilters.interest}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAudienceFilters((s) => ({ ...s, interest: e.target.value }))}
                    placeholder="Interest (e.g., Agriculture)"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* --- RIGHT PANE: Chat & Output --- */}
          <section className="col-span-1 lg:col-span-2 bg-white p-5 rounded-xl shadow-md shadow-slate-200/50 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-lg text-slate-900">Campaign Builder</h2>
                <p className="text-xs text-slate-500">Generate a campaign payload based on your settings.</p>
              </div>
              <div className="text-xs text-slate-500 mt-2 sm:mt-0 font-medium bg-slate-100 px-2 py-1 rounded-full">
                Sources: {connectedSources.length}
              </div>
            </div>

            <ChatConsole
              isStreaming={isStreaming}
              streamedChunks={streamedChunks}
              onRun={startStreamingSimulation}
              onDownload={downloadJSON}
              finalPayload={finalPayload}
            />
          </section>
        </main>

        <footer className="mt-8 text-center text-xs text-slate-400">
          This UI demonstrates simulated streaming of a campaign payload.
          The final JSON can be integrated with a real campaign execution engine.
        </footer>
      </div>
    </div>
  );
}

// --- SUB-COMPONENT: Chat Console ---
function ChatConsole({ isStreaming, streamedChunks, onRun, onDownload, finalPayload }: ChatConsoleProps) {
  const consoleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [streamedChunks]);

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button
          className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg shadow-md hover:shadow-lg hover:opacity-90 font-semibold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={onRun}
          disabled={isStreaming}
        >
          {isStreaming ? "Generating..." : "▶︎ Generate Campaign"}
        </button>
        <button
          className="px-4 py-2 bg-slate-700 text-white rounded-lg shadow-md hover:bg-slate-800 font-semibold text-sm transition-colors"
          onClick={onDownload}
        >
          Download JSON
        </button>
        <div className="ml-auto flex items-center gap-2 text-sm text-slate-500">
          <span className={`w-2.5 h-2.5 rounded-full ${isStreaming ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></span>
          {isStreaming ? "Streaming LIVE" : "Idle"}
        </div>
      </div>

      <div className="flex-1 bg-gray-900 text-cyan-300 rounded-lg p-4 overflow-auto font-mono text-sm border border-slate-700" ref={consoleRef}>
        {streamedChunks.length === 0 && (
          <div className="text-slate-500"> Console will stream JSON tokens here when you run the simulation...</div>
        )}
        <pre><code>{streamedChunks.join('')}</code></pre>
      </div>

      <div>
        <h4 className="font-medium text-slate-900">Final Payload Preview</h4>
        <div className="mt-2 p-4 border border-slate-200 rounded-lg bg-slate-50 min-h-[120px] max-h-[240px] overflow-auto text-xs font-mono">
          {finalPayload ? <pre className="leading-relaxed">{JSON.stringify(finalPayload, null, 2)}</pre> : <div className="text-slate-400">Run generation to see the final payload.</div>}
        </div>
      </div>
    </div>
  );
}
