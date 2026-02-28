"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import styles from "./dashboard.module.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, signOut } = useAuth();
    const pathname = usePathname();

    return (
        <ProtectedRoute>
            <div className={styles.layout}>
                <aside className={styles.sidebar}>
                    <div className={styles.brand}>
                        <span className={styles.logo}>🛡</span>
                        <h2>Guardian</h2>
                    </div>
                    <nav className={styles.nav}>
                        <Link href="/dashboard" className={`${styles.navItem} ${pathname === '/dashboard' ? styles.active : ''}`}>
                            <span className={styles.icon}>📊</span>
                            Overview
                        </Link>
                        <Link href="/dashboard/agent" className={`${styles.navItem} ${pathname === '/dashboard/agent' ? styles.active : ''}`}>
                            <span className={styles.icon}>✨</span>
                            AI Agent
                        </Link>
                        <Link href="/dashboard/sessions" className={`${styles.navItem} ${pathname === '/dashboard/sessions' ? styles.active : ''}`}>
                            <span className={styles.icon}>⏱️</span>
                            Sessions
                        </Link>
                        <Link href="/dashboard/settings" className={`${styles.navItem} ${pathname === '/dashboard/settings' ? styles.active : ''}`}>
                            <span className={styles.icon}>⚙️</span>
                            Settings
                        </Link>
                    </nav>

                    <div className={styles.userSection}>
                        <div className={styles.userInfo}>
                            <div className={styles.avatar}>{user?.email?.charAt(0).toUpperCase()}</div>
                            <div className={styles.userDetails}>
                                <span className={styles.userName}>{user?.displayName || "Agent"}</span>
                                <span className={styles.userStatus}>Online</span>
                            </div>
                        </div>
                        <button onClick={signOut} className={styles.logoutBtn}>Disconnect</button>
                    </div>
                </aside>

                <main className={styles.mainContent}>
                    <header className={styles.topbar}>
                        <h1>Predictive Intelligence Central</h1>
                        <div className={styles.systemStatus}>
                            <span className={styles.statusIndicator}></span>
                            System Stable
                        </div>
                    </header>
                    <div className={styles.contentArea}>
                        {children}
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}
