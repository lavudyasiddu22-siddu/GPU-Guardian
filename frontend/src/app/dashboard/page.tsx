"use client";

import styles from "./overview.module.css";
import { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { io, Socket } from 'socket.io-client';
import ChatPanel from "@/components/ChatPanel";
import GuardianToggle from "@/components/GuardianToggle";
import HardwareMonitor, { HardwareData } from "@/components/HardwareMonitor";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function DashboardOverview() {
    const [loading, setLoading] = useState(true);
    const [isActive, setIsActive] = useState(false); // State elevated from GuardianToggle

    const [isConnecting, setIsConnecting] = useState(false);
    const [telemetryRaw, setTelemetryRaw] = useState<HardwareData | null>({
        coreClock: 0,
        memClock: 0,
        voltage: 0,
        temp: 0,
        powerLimit: 0,
        tempLimit: 0,
        fanSpeed: 0,
        gpuName: "Connecting...",
        osInfo: ""
    });
    const [telemetryScores, setTelemetryScores] = useState<any>(null);
    const [socketRef, setSocketRef] = useState<Socket | null>(null);

    useEffect(() => {
        // Simulate fetching initial profile data
        setTimeout(() => setLoading(false), 800);
    }, []);

    // Fetch Live Telemetry when Guardian Mode is ACTIVE
    useEffect(() => {
        if (!isActive) {
            setIsConnecting(false);
            if (socketRef) {
                socketRef.disconnect();
                setSocketRef(null);
            }
            return;
        }

        setIsConnecting(true);
        const socket = io('http://localhost:4000');
        setSocketRef(socket);

        socket.on('telemetry_stream', (data) => {
            setIsConnecting(false);
            setTelemetryRaw({
                ...data,
                tempLimit: 85,
                osInfo: "darwin 25.3.0",
                gpuName: "Apple M2"
            });

            setTelemetryScores({
                stability: data.temp > 80 ? 76 : (data.temp > 60 ? 89 : 98),
                thermalHealth: data.temp > 80 ? 65 : (data.temp > 50 ? 88 : 99),
                efficiencyIndex: data.powerLimit === 100 ? 91 : 95,
                crashRisk: data.temp > 90 ? 40 : (data.temp > 75 ? 22 : 2)
            });
        });

        return () => {
            socket.disconnect();
        };
    }, [isActive]);

    const handleHardwareCommand = (command: string) => {
        if (socketRef) {
            socketRef.emit('ui_command', { command });
        }
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(26, 26, 36, 0.9)',
                titleColor: '#00ff9d',
                bodyColor: '#e2e8f0',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
            },
        },
        scales: {
            x: { grid: { color: 'rgba(255,255,255,0.02)' }, ticks: { color: '#a1a1aa' } },
            y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#a1a1aa' } },
        },
        elements: {
            line: { tension: 0.4 },
            point: { radius: 0, hitRadius: 10, hoverRadius: 4 }
        }
    };

    const tempChartData = {
        labels: ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30'],
        datasets: [
            {
                fill: true,
                label: 'GPU Temperature (°C)',
                data: [65, 68, 75, 82, 78, 85, 80],
                borderColor: '#ff3366',
                backgroundColor: 'rgba(255, 51, 102, 0.1)',
            },
        ],
    };

    const powerChartData = {
        labels: ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30'],
        datasets: [
            {
                fill: true,
                label: 'Power Draw (W)',
                data: [120, 250, 280, 310, 290, 320, 270],
                borderColor: '#00ff9d',
                backgroundColor: 'rgba(0, 255, 157, 0.1)',
            },
        ],
    };

    if (loading) {
        return <div className={styles.loader}>Aggregating Telemetry...</div>;
    }

    return (
        <div className={styles.container}>
            <GuardianToggle isActive={isActive} onToggle={() => setIsActive(!isActive)} />

            {/* Always show the top 4 status cards */}
            <section className={styles.metricsGrid}>
                <div className="glass-card">
                    <div className={styles.metricHeader}>
                        <span className={styles.metricIcon}>🟢</span>
                        <h3>Stability Score</h3>
                    </div>
                    <div className={styles.metricValue}>
                        {telemetryScores ? telemetryScores.stability : 94}<span className={styles.unit}>%</span>
                    </div>
                    <div className={styles.metricTrend}>
                        {isActive ? "Live Prediction" : "+2.4% from last session"}
                    </div>
                </div>

                <div className="glass-card">
                    <div className={styles.metricHeader}>
                        <span className={styles.metricIcon}>🔥</span>
                        <h3>Thermal Health</h3>
                    </div>
                    <div className={styles.metricValue}>
                        {telemetryScores ? telemetryScores.thermalHealth : 88}<span className={styles.unit}>%</span>
                    </div>
                    <div className={isActive && telemetryScores?.thermalHealth < 70 ? `${styles.metricTrend} ${styles.warning}` : styles.metricTrend}>
                        {isActive
                            ? (telemetryScores?.thermalHealth < 70 ? "Elevated spikes detected" : "Temps Optimal")
                            : "Idle"}
                    </div>
                </div>

                <div className="glass-card">
                    <div className={styles.metricHeader}>
                        <span className={styles.metricIcon}>⚡</span>
                        <h3>Efficiency Index</h3>
                    </div>
                    <div className={styles.metricValue}>
                        {telemetryScores ? Math.round(telemetryScores.efficiencyIndex) : 91}<span className={styles.unit}>%</span>
                    </div>
                    <div className={styles.metricTrend}>
                        {isActive ? "Computing Ratio..." : "Optimal curve"}
                    </div>
                </div>

                <div className="glass-card">
                    <div className={styles.metricHeader}>
                        <span className={styles.metricIcon}>⚠️</span>
                        <h3>Crash Risk</h3>
                    </div>
                    <div className={styles.metricValue}>
                        {telemetryScores ? telemetryScores.crashRisk : 12}<span className={styles.unit}>%</span>
                    </div>
                    <div className={isActive && telemetryScores?.crashRisk > 20 ? `${styles.metricTrend} ${styles.warning}` : styles.metricTrend}>
                        {isActive
                            ? (telemetryScores?.crashRisk > 20 ? "Risk Increasing" : "Low Probability")
                            : "Low Probability"}
                    </div>
                </div>
            </section>

            {/* Conditionally render the Afterburner-style monitor if Guardian is ON */}
            {isActive ? (
                <div style={{ marginTop: '24px', position: 'relative' }}>
                    {isConnecting && (
                        <div style={{
                            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                            background: 'rgba(10,10,15,0.8)', zIndex: 10,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            borderRadius: '16px', backdropFilter: 'blur(4px)',
                            color: '#00ff9d', fontFamily: 'var(--font-geist-mono)', letterSpacing: '2px'
                        }}>
                            Connecting to Edge Node...
                        </div>
                    )}
                    <HardwareMonitor isActive={isActive} data={telemetryRaw} onCommand={handleHardwareCommand} />
                </div>
            ) : (
                /* Otherwise, show nothing in the bottom half as requested ("there down will be nothing after we turn off") */
                <div style={{ padding: '40px', textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
                    Engage Guardian Mode to mount telemetry interface.
                </div>
            )}

        </div>
    );
}
