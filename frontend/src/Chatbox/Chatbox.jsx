import React, { useEffect, useRef, useState } from "react";
import "./Chatbox.css";
import { io } from "socket.io-client";

const BACKEND_URL = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const Chatbox = () => {
    const [open, setOpen] = useState(false);
    const [connected, setConnected] = useState(false);
    const [messages, setMessages] = useState([]); // { _id, sender_name, message, timestamp }
    const [input, setInput] = useState("");
    const [canSend, setCanSend] = useState(false);
    const [warningMsg, setWarningMsg] = useState("");
    const socketRef = useRef(null);
    const listRef = useRef(null);

    const token = localStorage.getItem("token"); // your JWT from auth
    useEffect(() => {
        setCanSend(!!token);
    }, [token]);

    // fetch last messages on mount
    useEffect(() => {
        fetch(`${BACKEND_URL}/api/chat/history?limit=50`)
            .then((r) => r.json())
            .then((data) => setMessages(data.messages || []))
            .catch(() => { });
    }, []);

    // setup socket connection
    useEffect(() => {
        // connect even if not logged in (read-only); send token if available
        const socket = io(BACKEND_URL, {
            transports: ["websocket"],
            withCredentials: true,
            auth: token ? { token } : {},
            path: "/socket.io",
        });

        socketRef.current = socket;

        socket.on("connect", () => setConnected(true));
        socket.on("disconnect", () => setConnected(false));

        socket.on("chat:new_message", (msg) => {
            setMessages((prev) => [...prev, msg]);
            // autoscroll
            setTimeout(() => {
                if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
            }, 0);
        });

        socket.on("chat:warning", (payload) => {
            // only sent to the warned user
            setWarningMsg(payload?.message || "Please follow the community guidelines.");
            setTimeout(() => setWarningMsg(""), 6000);
        });

        return () => socket.disconnect();
    }, [token]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!canSend) return;
        if (!input.trim()) return;

        socketRef.current?.emit("chat:send_message", { message: input.trim(), token });
        setInput("");
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <button
                className="cv-chat-toggle"
                aria-label="Open Chat"
                onClick={() => setOpen((v) => !v)}
            >
                {open ? "×" : "Chat"}
            </button>

            {/* Panel */}
            <div className={`cv-chat-panel ${open ? "open" : ""}`}>
                <div className="cv-chat-header">
                    <div>
                        <strong>Community Chat</strong>
                        <div className={`cv-status ${connected ? "on" : "off"}`}>
                            {connected ? "Online" : "Offline"}
                        </div>
                    </div>
                    <button className="cv-close" onClick={() => setOpen(false)}>×</button>
                </div>

                <div className="cv-chat-body" ref={listRef}>
                    {messages.length === 0 && (
                        <div className="cv-empty">Be the first to say hello 👋</div>
                    )}
                    {messages.map((m) => (
                        <div className="cv-msg" key={m._id || Math.random()}>
                            <div className="cv-meta">
                                <span className="cv-name">{m.sender_name || "Unknown"}</span>
                                <span className="cv-time">
                                    {new Date(m.timestamp || Date.now()).toLocaleString()}
                                </span>
                            </div>
                            <div className="cv-text">{m.message}</div>
                        </div>
                    ))}
                </div>

                {!canSend ? (
                    <div className="cv-login-hint">
                        Login to participate in chat.
                    </div>
                ) : (
                    <form className="cv-input-row" onSubmit={handleSend}>
                        <input
                            className="cv-input"
                            placeholder="Type your message…"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            maxLength={500}
                        />
                        <button className="cv-send" type="submit">Send</button>
                    </form>
                )}

                {warningMsg && <div className="cv-warning">{warningMsg}</div>}
            </div>
        </>
    );
};

export default Chatbox;
