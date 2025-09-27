// Chat Bubble Component
"use client";
export function ChatBubble({ role, content }) {
    return (
        <div
            className={`p-3 rounded-2xl max-w-xl break-words ${role === "user"
                    ? "bg-blue-500 text-white ml-auto shadow"
                    : "bg-gray-100 text-gray-800 mr-auto shadow-sm"
                }`}
        >
            <pre className="whitespace-pre-wrap font-mono text-sm">{content}</pre>
        </div>
    );
}

// Chat Window Component
function ChatWindow({ messages, streaming, input, setInput, handleSend }) {
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages]);

    return (
        <div className="flex-1 flex flex-col bg-gray-50">
            <div className="flex-1 overflow-y-auto p-6 space-y-4" ref={scrollRef}>
                {messages.map((msg, i) => (
                    <ChatBubble key={i} role={msg.role} content={msg.content} />
                ))}
            </div>
            <div className="p-4 border-t bg-white flex space-x-3 items-center">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 border rounded-full px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder="Type your campaign request..."
                    disabled={streaming}
                />
                <button
                    onClick={handleSend}
                    disabled={streaming}
                    className="bg-blue-600 text-white px-6 py-2 rounded-full shadow hover:bg-blue-700 transition"
                >
                    {streaming ? "Streaming..." : "Send"}
                </button>
            </div>
        </div>
    );
}
