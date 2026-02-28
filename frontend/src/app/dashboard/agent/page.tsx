"use client";

import { useEffect, useState } from "react";
import { io, Socket } from 'socket.io-client';
import ChatPanel from "@/components/ChatPanel";
import { HardwareData } from "@/components/HardwareMonitor";

export default function AgentPage() {
    const [telemetryRaw, setTelemetryRaw] = useState<HardwareData | null>(null);

    useEffect(() => {
        const socket = io('http://localhost:4000');

        socket.on('telemetry_stream', (data) => {
            setTelemetryRaw({
                ...data, // Pass through the exact OS info and GPU name provided by the stream
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <div style={{ height: 'calc(100vh - 140px)', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '24px', margin: '0 0 8px 0' }}>Dedicated Intelligence Core</h2>
                <p style={{ color: '#a1a1aa', margin: 0 }}>
                    The AI Agent is actively listening to your hardware data stream from the backend server.
                    Ask any questions regarding thermal variances, load spikes, or predictive crashing.
                </p>
            </div>
            <div style={{ height: 'calc(100% - 80px)' }}>
                <ChatPanel telemetry={telemetryRaw} />
            </div>
        </div>
    );
}
