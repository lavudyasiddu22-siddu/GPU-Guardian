"use client";

import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./login.module.css";

export default function LoginPage() {
    const { user, signInWithGoogle, signInWithEmail, signUpWithEmail, loading } = useAuth();
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isEmailLoading, setIsEmailLoading] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);

    useEffect(() => {
        if (user) {
            router.push("/dashboard");
        }
    }, [user, router]);

    const handleGoogleLogin = async () => {
        await signInWithGoogle();
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsEmailLoading(true);

        try {
            if (isSignUp) {
                await signUpWithEmail(email, password);
            } else {
                await signInWithEmail(email, password);
            }
            // Router redirect handled by useEffect
        } catch (err: any) {
            console.error(err);
            if (isSignUp) {
                setError(err.message || "Failed to create account. Email may already be in use.");
            } else {
                setError("Invalid email or password.");
            }
        } finally {
            setIsEmailLoading(false);
        }
    };

    if (loading) return <div className="loading-screen">Authenticating...</div>;

    return (
        <div className={styles.container}>
            <div className={`glass-card ${styles.loginCard}`}>
                <div className={styles.brand}>
                    <div className={styles.logo}>🛡</div>
                    <h1>GPU Guardian</h1>
                </div>
                <p className={styles.subtitle}>
                    {isSignUp ? "Create a new account" : "Predictive Intelligence Layer Access"}
                </p>

                <form className={styles.formGroup} onSubmit={handleEmailSubmit}>
                    <div style={{ position: "relative" }}>
                        <input
                            type="email"
                            placeholder="Email Address"
                            className={styles.inputField}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div style={{ position: "relative" }}>
                        <input
                            type="password"
                            placeholder="Password"
                            className={styles.inputField}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    {error && <div className={styles.errorText}>{error}</div>}
                    <button type="submit" className={styles.signInBtn} disabled={isEmailLoading}>
                        {isEmailLoading ? "Authenticating..." : isSignUp ? "Create Account" : "Sign In"}
                    </button>

                    <div className={styles.toggleModeText}>
                        {isSignUp ? "Already have an account? " : "Don't have an account? "}
                        <button
                            type="button"
                            className={styles.toggleModeLink}
                            onClick={() => {
                                setIsSignUp(!isSignUp);
                                setError("");
                            }}
                        >
                            {isSignUp ? "Sign In" : "Sign Up"}
                        </button>
                    </div>
                </form>

                <div className={styles.divider}>OR</div>

                <button type="button" className={styles.googleBtn} onClick={handleGoogleLogin}>
                    <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
                        <g transform="matrix(1, 0, 0, 1, 27.009001, -39.238998)">
                            <path fill="#4285F4" d="M -3.264 51.509 C -3.264 50.719 -3.334 49.969 -3.454 49.239 L -14.754 49.239 L -14.754 53.749 L -8.284 53.749 C -8.574 55.229 -9.424 56.479 -10.684 57.329 L -10.684 60.329 L -6.824 60.329 C -4.564 58.239 -3.264 55.159 -3.264 51.509 Z" />
                            <path fill="#34A853" d="M -14.754 63.239 C -11.514 63.239 -8.804 62.159 -6.824 60.329 L -10.684 57.329 C -11.764 58.049 -13.134 58.489 -14.754 58.489 C -17.884 58.489 -20.534 56.379 -21.484 53.529 L -25.464 53.529 L -25.464 56.619 C -23.494 60.539 -19.444 63.239 -14.754 63.239 Z" />
                            <path fill="#FBBC05" d="M -21.484 53.529 C -21.734 52.809 -21.864 52.039 -21.864 51.239 C -21.864 50.439 -21.724 49.669 -21.484 48.949 L -21.484 45.859 L -25.464 45.859 C -26.284 47.479 -26.754 49.299 -26.754 51.239 C -26.754 53.179 -26.284 54.999 -25.464 56.619 L -21.484 53.529 Z" />
                            <path fill="#EA4335" d="M -14.754 43.989 C -12.984 43.989 -11.404 44.599 -10.154 45.789 L -6.734 42.369 C -8.804 40.429 -11.514 39.239 -14.754 39.239 C -19.444 39.239 -23.494 41.939 -25.464 45.859 L -21.484 48.949 C -20.534 46.099 -17.884 43.989 -14.754 43.989 Z" />
                        </g>
                    </svg>
                    <span className={styles.btnText}>Authenticate with Google</span>
                </button>
            </div>
        </div>
    );
}
