"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/app/page.module.css";

export default function DownloadButton() {
    const [os, setOs] = useState<"Windows" | "macOS" | "Linux" | "Unknown">("Unknown");

    useEffect(() => {
        // Basic OS detection logic
        const userAgent = window.navigator.userAgent.toLowerCase();
        if (userAgent.indexOf("win") !== -1) setOs("Windows");
        else if (userAgent.indexOf("mac") !== -1) setOs("macOS");
        else if (userAgent.indexOf("linux") !== -1 || userAgent.indexOf("x11") !== -1) setOs("Linux");
    }, []);

    const getDownloadLink = () => {
        switch (os) {
            case "Windows": return "/downloads/GPUGuardian-Setup.exe";
            case "macOS": return "/downloads/GPUGuardian-Installer.dmg";
            case "Linux": return "/downloads/GPUGuardian-Linux.AppImage";
            default: return "/download"; // Generic fallback
        }
    };

    const getButtonText = () => {
        switch (os) {
            case "Windows": return "Download for Windows";
            case "macOS": return "Download for macOS";
            case "Linux": return "Download for Linux";
            default: return "Download GPU Guardian";
        }
    };

    return (
        <div className={styles.ctaWrapper}>
            <Link href={getDownloadLink()} className={styles.primaryBtn} onClick={(e) => {
                // Prevent default navigation for the placeholder MVP
                e.preventDefault();
                alert(`Downloading ${os} installer... (Placeholder)`);
                window.location.href = '/login'; // Redirect to login as per flow requirement "App must require login before usage" -> We simulate the app opening
            }}>
                {getButtonText()}
            </Link>
            {os !== "Unknown" && (
                <p className={styles.osSubtext}>Automatically detected {os} version.</p>
            )}
        </div>
    );
}
