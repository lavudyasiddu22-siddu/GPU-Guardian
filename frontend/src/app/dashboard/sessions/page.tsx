"use client";

import styles from "./sessions.module.css";
import { useState, useEffect } from "react";

export default function SessionsPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSession, setSelectedSession] = useState<any | null>(null);
    const [sessions, setSessions] = useState<any[]>([]);

    useEffect(() => {
        const fetchSessions = async () => {
            try {
                const res = await fetch("http://localhost:4000/api/sessions");
                if (res.ok) {
                    const data = await res.json();
                    setSessions(data);
                }
            } catch (e) {
                console.error("Failed to fetch sessions:", e);
            }
        };

        fetchSessions();
        const interval = setInterval(fetchSessions, 2000);
        return () => clearInterval(interval);
    }, []);

    const filteredSessions = sessions.filter(session =>
        session.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.date.includes(searchTerm) ||
        session.status.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusClass = (status: string) => {
        switch (status) {
            case "Completed": return styles.statusCompleted;
            case "Interrupted": return styles.statusInterrupted;
            case "Active": return styles.statusActive;
            default: return "";
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2>Session History</h2>
                    <p className={styles.subtitle}>Review past Guardian Agent operations and metrics.</p>
                </div>
                <div className={styles.controls}>
                    <input
                        type="text"
                        placeholder="Search sessions..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button className={styles.filterBtn}>
                        <span>⚙️</span> Filter
                    </button>
                </div>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.sessionsTable}>
                    <thead>
                        <tr>
                            <th>Session ID</th>
                            <th>Date & Time</th>
                            <th>Duration</th>
                            <th>Thermal Spikes Prevented</th>
                            <th>Power Saved</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSessions.map((session) => (
                            <tr key={session.id}>
                                <td className={styles.sessionId}>{session.id}</td>
                                <td className={styles.date}>{session.date} • {session.time}</td>
                                <td className={styles.duration}>{session.duration}</td>
                                <td className={styles.metricValue}>{session.thermalSpikes}</td>
                                <td className={styles.metricValue}>{session.powerSaved}</td>
                                <td>
                                    <span className={`${styles.statusBadge} ${getStatusClass(session.status)}`}>
                                        {session.status}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className={styles.actionBtn}
                                        title="View Details"
                                        onClick={() => setSelectedSession(session)}
                                    >
                                        📄
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredSessions.length === 0 && (
                            <tr>
                                <td colSpan={7} style={{ textAlign: "center", padding: "40px", color: "#a1a1aa" }}>
                                    No sessions found matching your criteria.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {selectedSession && (
                <div className={styles.modalOverlay} onClick={() => setSelectedSession(null)}>
                    <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h3>Session Details: {selectedSession.id}</h3>
                            <button className={styles.closeBtn} onClick={() => setSelectedSession(null)}>×</button>
                        </div>
                        <div className={styles.modalBody}>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Date & Time:</span>
                                <span className={styles.detailValue}>{selectedSession.date} at {selectedSession.time}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Total Duration:</span>
                                <span className={styles.detailValue}>{selectedSession.duration}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Thermal Spikes Prevented:</span>
                                <span className={styles.detailValue} style={{ color: '#ff3366' }}>{selectedSession.thermalSpikes} incidents</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Power Saved:</span>
                                <span className={styles.detailValue} style={{ color: '#00ff9d' }}>{selectedSession.powerSaved}</span>
                            </div>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Final Status:</span>
                                <span className={`${styles.statusBadge} ${getStatusClass(selectedSession.status)}`}>
                                    {selectedSession.status}
                                </span>
                            </div>

                            <div className={styles.logBox}>
                                <h4>Agent Telemetry Log</h4>
                                <code>
                                    {selectedSession.logs && selectedSession.logs.length > 0 ? (
                                        selectedSession.logs.map((log: string, i: number) => (
                                            <span key={i}>
                                                {log}<br />
                                            </span>
                                        ))
                                    ) : (
                                        <span style={{ color: '#a1a1aa' }}>Waiting for agent telemetry...<br /></span>
                                    )}
                                </code>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
