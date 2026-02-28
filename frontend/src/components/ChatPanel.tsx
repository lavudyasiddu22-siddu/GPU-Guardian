"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./chat.module.css";
import { HardwareData } from "@/components/HardwareMonitor";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface ChatPanelProps {
    telemetry?: HardwareData | null;
}

export default function ChatPanel({ telemetry }: ChatPanelProps) {
    const [messages, setMessages] = useState<Message[]>([
        { role: "assistant", content: "I am the Guardian Intelligence Core. I am currently monitoring your system telemetry. How can I assist you with your hardware today?" }
    ]);
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input.trim();
        setMessages(prev => [...prev, { role: "user", content: userMessage }]);
        setInput("");

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMessage, telemetry })
            });
            const data = await res.json();

            setMessages(prev => [...prev, {
                role: "assistant",
                content: data.reply || "Analyzing..."
            }]);
        } catch (error) {
            setMessages(prev => [...prev, {
                role: "assistant",
                content: "Error communicating with Guardian Intelligence Core."
            }]);
        }
    };

    return (
        <div className={`glass-card ${styles.chatContainer}`}>
            <div className={styles.header}>
                <div className={styles.titleInfo}>
                    <span className={styles.aiIcon}>✨</span>
                    <h3>Guardian Intelligence Core</h3>
                </div>
                <div className={styles.status}>Online</div>
            </div>

            <div className={styles.messageScroll}>
                <div className={styles.messageList}>
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`${styles.messageWrapper} ${msg.role === 'user' ? styles.userWrapper : styles.aiWrapper}`}>
                            {msg.role === 'assistant' && <div className={styles.avatar}>✨</div>}
                            <div className={msg.role === 'user' ? styles.userBubble : styles.aiBubble}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.inputArea}>
                <div className={styles.inputWrapper}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about your hardware performance..."
                        className={styles.input}
                    />
                    <button type="submit" disabled={!input.trim()} className={styles.sendBtn}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M5 12l7-7 7 7" />
                        </svg>
                    </button>
                </div>
            </form>
        </div>
    );
}
