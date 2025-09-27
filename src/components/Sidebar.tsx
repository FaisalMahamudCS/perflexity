"use client";
import React, { useState, useEffect, useRef } from "react";

// Sidebar Component
type SidebarProps = {
    sources: { [key: string]: boolean };
    setSources: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>;
    channels: { [key: string]: boolean };
    setChannels: React.Dispatch<React.SetStateAction<{ [key: string]: boolean }>>;
};

export function Sidebar({ sources, setSources, channels, setChannels }: SidebarProps) {
    return (
        <div className="w-64 bg-white border-r p-4">
            <h2 className="font-bold mb-2">Data Sources</h2>
            {Object.keys(sources).map((key) => (
                <label key={key} className="block text-sm">
                    <input
                        type="checkbox"
                        checked={sources[key]}
                        onChange={() => setSources({ ...sources, [key]: !sources[key] })}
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
                        onChange={() => setChannels({ ...channels, [key]: !channels[key] })}
                        className="mr-2"
                    />
                    {key}
                </label>
            ))}
        </div>
    );
}
