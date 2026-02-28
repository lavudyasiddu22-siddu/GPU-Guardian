"use client";

import styles from "./HardwareMonitor.module.css";

export interface HardwareData {
    coreClock: number;
    memClock: number;
    voltage: number;
    temp: number;
    powerLimit: number;
    tempLimit: number;
    fanSpeed: number;
    gpuName?: string;
    osInfo?: string;
}

interface HardwareMonitorProps {
    isActive: boolean;
    data: HardwareData | null;
    onCommand?: (cmd: string) => void;
}

export default function HardwareMonitor({ isActive, data, onCommand }: HardwareMonitorProps) {
    if (!isActive || !data) return null;

    const { coreClock, memClock, voltage, temp, powerLimit, tempLimit, fanSpeed } = data;

    if (!isActive) return null;

    return (
        <div className={styles.monitorContainer}>
            <div className={styles.monitorHeader}>
                <div className={styles.brand}>GUARDIAN TELEMETRY ENGINE</div>
                <div className={styles.gpuModel}>
                    {data.gpuName || "Unknown GPU"} <span style={{ fontSize: '0.8em', opacity: 0.7, marginLeft: '8px' }}>{data.osInfo || ""}</span>
                </div>
            </div>

            <div className={styles.monitorBody}>
                {/* Left Side: Sliders & Meters */}
                <div className={styles.leftPanel}>

                    <div className={styles.meterRow}>
                        <div className={styles.meterLabel}>CORE CLOCK</div>
                        <div className={styles.meterBarContainer}>
                            <div className={styles.meterBar} style={{ width: `${(coreClock / 3000) * 100}%` }}></div>
                            <div className={styles.meterTicks}></div>
                        </div>
                        <div className={styles.meterValue}>{coreClock} <span>MHz</span></div>
                    </div>

                    <div className={styles.meterRow}>
                        <div className={styles.meterLabel}>MEM CLOCK</div>
                        <div className={styles.meterBarContainer}>
                            <div className={styles.meterBar} style={{ width: `${(memClock / 12000) * 100}%`, background: 'linear-gradient(90deg, #9d00ff, #e100ff)' }}></div>
                            <div className={styles.meterTicks}></div>
                        </div>
                        <div className={styles.meterValue}>{memClock} <span>MHz</span></div>
                    </div>

                    <div className={styles.meterRow}>
                        <div className={styles.meterLabel}>VOLT</div>
                        <div className={styles.meterBarContainer}>
                            <div className={styles.meterBar} style={{ width: `${(voltage / 1200) * 100}%`, background: 'var(--primary)' }}></div>
                            <div className={styles.meterTicks}></div>
                        </div>
                        <div className={styles.meterValue}>{voltage} <span>mV</span></div>
                    </div>

                    <div className={styles.meterRow}>
                        <div className={styles.meterLabel}>TEMP</div>
                        <div className={styles.meterBarContainer}>
                            <div className={styles.meterBar} style={{ width: `${(temp / 100) * 100}%`, background: temp > 80 ? '#ff3366' : 'var(--primary-glow)' }}></div>
                            <div className={styles.meterTicks}></div>
                        </div>
                        <div className={styles.meterValue}>{temp} <span>°C</span></div>
                    </div>

                </div>

                {/* Right Side: Control Dials/Values (Display Only for MVP) */}
                <div className={styles.rightPanel}>
                    <div className={styles.controlGroup}>
                        <div className={styles.controlTitle}>⚡ VOLTAGE</div>
                        <div className={styles.controlRow}>
                            <span>CORE VOLTAGE (MV)</span>
                            <div className={styles.sliderMock}>
                                <div className={styles.sliderTrack}></div>
                                <div className={styles.sliderThumb} style={{ left: '80%' }}></div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.controlGroup}>
                        <div className={styles.controlTitle}>🚀 CLOCK</div>
                        <div className={styles.controlRow}>
                            <span>CORE CLOCK (MHz)</span>
                            <span className={styles.offsetValue}>+0</span>
                        </div>
                        <div className={styles.controlRow}>
                            <span>MEMORY CLOCK (MHz)</span>
                            <span className={styles.offsetValue}>+0</span>
                        </div>
                    </div>

                    <div className={styles.controlGroup}>
                        <div className={styles.controlTitle}>❄️ FAN</div>
                        <div className={styles.controlRow}>
                            <span>POWER LIMIT (%)</span>
                            <span className={styles.limitValue}>{powerLimit}</span>
                        </div>
                        <div className={styles.controlRow}>
                            <span>TEMP LIMIT (°C)</span>
                            <span className={styles.limitValue}>{tempLimit}</span>
                        </div>
                        <div className={styles.controlRow}>
                            <span>FAN SPEED (%)</span>
                            <span className={styles.limitValue}>{fanSpeed}</span>
                        </div>
                    </div>

                </div>
            </div>

            <div className={styles.monitorFooter}>
                <div className={styles.driverVersion}>Driver: 551.86</div>
                <div className={styles.actionButtons}>
                    <button className={styles.iconBtn} onClick={() => onCommand?.('reset_to_default')} title="Reset Default Profile">↺</button>
                    <button className={styles.iconBtn} onClick={() => onCommand?.('save_profile')} title="Save Profile">💾</button>
                    <button className={`${styles.iconBtn} ${styles.autoBtn}`} onClick={() => onCommand?.('enable_auto_tuning')}>⚙️ AUTO</button>
                </div>
            </div>

        </div>
    );
}
