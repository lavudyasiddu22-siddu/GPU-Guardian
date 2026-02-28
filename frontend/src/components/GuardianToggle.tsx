"use client";

import styles from "./GuardianToggle.module.css";

interface GuardianToggleProps {
    isActive: boolean;
    onToggle: () => void;
}

export default function GuardianToggle({ isActive, onToggle }: GuardianToggleProps) {
    const handleToggle = () => {
        onToggle();
        // Future integration: Call Electron IPC to start/stop python daemon
    };

    return (
        <div className={`${styles.toggleContainer} ${isActive ? styles.active : styles.inactive}`}>
            <div className={styles.statusDisplay}>
                <div className={styles.statusDot}></div>
                <h2 className={styles.statusText}>
                    {isActive ? "GUARDIAN ON" : "GUARDIAN OFF"}
                </h2>
                <p className={styles.statusSubtext}>
                    {isActive
                        ? "Real-time hardware telemetry and prediction engine active."
                        : "System unprotected. Telemetry aggregation paused."}
                </p>
            </div>

            <button
                className={`${styles.toggleSwitch} ${isActive ? styles.switchOn : styles.switchOff}`}
                onClick={handleToggle}
            >
                <div className={styles.toggleThumb}></div>
            </button>

            <div className={styles.ringContainer}>
                <div className={styles.pulseRing}></div>
                <div className={styles.pulseRingDelayed}></div>
            </div>
        </div>
    );
}
