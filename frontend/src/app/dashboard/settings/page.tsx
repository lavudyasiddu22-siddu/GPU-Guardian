"use client";

import styles from "./settings.module.css";
import { useAuth } from "@/components/AuthProvider";
import { useState, useEffect } from "react";
import { updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function SettingsPage() {
    const { user } = useAuth();
    const [apiKey] = useState("sk-gpu-guardian-" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15));
    const [copied, setCopied] = useState(false);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editName, setEditName] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [saveText, setSaveText] = useState("Save Changes");

    useEffect(() => {
        if (user) {
            setEditName(user.displayName || "Guardian Agent");
        }
    }, [user]);

    const handleCopy = () => {
        navigator.clipboard.writeText(apiKey);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleProfileSave = async () => {
        if (isEditingProfile) {
            if (auth.currentUser) {
                try {
                    await updateProfile(auth.currentUser, { displayName: editName });
                    // Force a reload of the window to reflect the new auth context cleanly,
                    // or just rely on state. Next.js router.refresh() works too but window.location.reload() is easy here.
                } catch (e) {
                    console.error("Failed to update profile", e);
                }
            }
        }
        setIsEditingProfile(!isEditingProfile);
    };

    const handleGlobalSave = () => {
        setIsSaving(true);
        setSaveText("Saving...");
        // Mock API call
        setTimeout(() => {
            setIsSaving(false);
            setSaveText("Settings Saved!");
            setTimeout(() => setSaveText("Save Changes"), 2500);
        }, 800);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2>Configuration & Settings</h2>
                <p className={styles.subtitle}>Manage your Guardian preferences and system integrations.</p>
            </div>

            <section className={styles.settingsSection}>
                <h3 className={styles.sectionTitle}>
                    <span>👤</span> Profile Identity
                </h3>
                <div className={styles.profileRow}>
                    <div className={styles.avatar}>
                        {user?.email?.charAt(0).toUpperCase() || "A"}
                    </div>
                    <div className={styles.profileDetails}>
                        {isEditingProfile ? (
                            <input
                                type="text"
                                value={editName}
                                onChange={e => setEditName(e.target.value)}
                                className={styles.nameInput}
                                autoFocus
                            />
                        ) : (
                            <h3>{user?.displayName || "Guardian Agent"}</h3>
                        )}
                        <p>{user?.email || "agent@gpu-guardian.local"}</p>
                        <button className={isEditingProfile ? styles.saveProfileBtn : styles.editBtn} onClick={handleProfileSave}>
                            {isEditingProfile ? "Done" : "Edit Profile"}
                        </button>
                    </div>
                </div>
            </section>

            <section className={styles.settingsSection}>
                <h3 className={styles.sectionTitle}>
                    <span>🧠</span> Predictive Intelligence
                </h3>

                <div className={styles.settingItem}>
                    <div className={styles.settingInfo}>
                        <h4>Aggressive Thermal Throttling</h4>
                        <p>Engage cooling protocols 10°C earlier than manufacturer spec.</p>
                    </div>
                    <label className={styles.switch}>
                        <input type="checkbox" defaultChecked />
                        <span className={styles.slider}></span>
                    </label>
                </div>

                <div className={styles.settingItem}>
                    <div className={styles.settingInfo}>
                        <h4>Auto-Engage on Startup</h4>
                        <p>Automatically mount the telemetry interface on system boot.</p>
                    </div>
                    <label className={styles.switch}>
                        <input type="checkbox" />
                        <span className={styles.slider}></span>
                    </label>
                </div>

                <div className={styles.settingItem}>
                    <div className={styles.settingInfo}>
                        <h4>Telemetry Data Residency</h4>
                        <p>Upload anonymous local thermal models to the global network.</p>
                    </div>
                    <label className={styles.switch}>
                        <input type="checkbox" defaultChecked />
                        <span className={styles.slider}></span>
                    </label>
                </div>
            </section>

            <section className={styles.settingsSection}>
                <h3 className={styles.sectionTitle}>
                    <span>🔔</span> Alerting & Notifications
                </h3>

                <div className={styles.settingItem}>
                    <div className={styles.settingInfo}>
                        <h4>Critical Thermal Alerts</h4>
                        <p>Push notifications when GPU exceeds 90°C.</p>
                    </div>
                    <label className={styles.switch}>
                        <input type="checkbox" defaultChecked />
                        <span className={styles.slider}></span>
                    </label>
                </div>

                <div className={styles.settingItem}>
                    <div className={styles.settingInfo}>
                        <h4>Weekly Efficiency Report</h4>
                        <p>Email a summary of power saved and thermal stress prevented.</p>
                    </div>
                    <label className={styles.switch}>
                        <input type="checkbox" />
                        <span className={styles.slider}></span>
                    </label>
                </div>
            </section>

            <section className={styles.settingsSection}>
                <h3 className={styles.sectionTitle}>
                    <span>🔑</span> Developer Access
                </h3>
                <p style={{ color: '#a1a1aa', fontSize: '14px', marginBottom: '16px' }}>
                    Use this API key to authenticate your headless Guardian instances.
                </p>
                <div className={styles.inputGroup}>
                    <label>Master API Key</label>
                    <div className={styles.apiKeyInput}>
                        <input type="password" value={apiKey} readOnly />
                        <button className={styles.copyBtn} onClick={handleCopy}>
                            {copied ? "Copied!" : "Copy"}
                        </button>
                    </div>
                </div>
            </section>

            <button
                className={`${styles.saveBtn} ${isSaving ? styles.savingBtn : ''} ${saveText === "Settings Saved!" ? styles.savedBtn : ''}`}
                onClick={handleGlobalSave}
                disabled={isSaving}
            >
                {saveText}
            </button>
        </div>
    );
}
