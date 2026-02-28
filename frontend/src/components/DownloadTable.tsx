"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./DownloadTable.module.css";

type OS = "Linux" | "macOS" | "Windows";

interface DownloadItem {
    id: string;
    description: string;
    size: string;
    url: string;
    sha?: string;
}

const downloads: Record<OS, DownloadItem[]> = {
    Linux: [
        { id: "lin-app", description: "x64 AppImage", size: "115.8 MB", url: "/login" },
        { id: "lin-deb", description: "x64 Debian Package", size: "98.4 MB", url: "/login" },
        { id: "lin-rpm", description: "x64 RPM Package", size: "102.1 MB", url: "/login" },
    ],
    macOS: [
        { id: "mac-arm", description: "ARM64 DMG Installer (Apple Silicon)", size: "95.2 MB", url: "/login" },
        { id: "mac-x64", description: "x64 DMG Installer (Intel)", size: "105.1 MB", url: "/login" },
    ],
    Windows: [
        { id: "win-x64", description: "x64 Installer", size: "120.5 MB", url: "/login" },
        { id: "win-port", description: "x64 Portable Archive", size: "85.0 MB", url: "/login" },
    ]
};

export default function DownloadTable() {
    const [activeTab, setActiveTab] = useState<OS>("macOS");

    return (
        <div className={styles.tableContainer}>
            <h3 className={styles.tableTitle}>GPU Guardian Desktop Agent Downloads</h3>
            <p className={styles.tableSubtext}>
                The desktop agent is free to use but requires authenticating with a valid Google account tied to your workspace.
            </p>

            <div className={styles.tabBar}>
                {(["Linux", "macOS", "Windows"] as OS[]).map((os) => (
                    <button
                        key={os}
                        className={`${styles.tabBtn} ${activeTab === os ? styles.activeTab : ""}`}
                        onClick={() => setActiveTab(os)}
                    >
                        {os}
                    </button>
                ))}
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.downloadTable}>
                    <thead>
                        <tr>
                            <th>Product/file description</th>
                            <th>File size</th>
                            <th>Download</th>
                        </tr>
                    </thead>
                    <tbody>
                        {downloads[activeTab].map((item) => (
                            <tr key={item.id}>
                                <td>{item.description}</td>
                                <td>{item.size}</td>
                                <td>
                                    <Link href={item.url} className={styles.downloadLink}>
                                        https://download.gpuguardian.local/{item.id}
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
