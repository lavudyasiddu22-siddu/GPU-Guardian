import Link from "next/link";
import DownloadButton from "@/components/DownloadButton";
import DownloadTable from "@/components/DownloadTable";
import AgentDownloadBtn from "@/components/AgentDownloadBtn";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.main}>
      <header className={styles.header}>
        <div className={styles.logo}>🛡 GPU Guardian</div>
        <nav className={styles.nav}>
          <Link href="/login" className={styles.loginBtn}>Access Layer</Link>
        </nav>
      </header>

      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>System V 1.0.0 Active</div>
          <h1 className={styles.title}>Predict. Prevent. <span>Optimize.</span></h1>
          <p className={styles.description}>
            The Predictive Intelligence Layer for consumer GPUs.
            Monitor behavior, analyze instability patterns, and prevent crashes before they happen.
          </p>
          <DownloadButton />
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.orb}></div>
          <div className={styles.glassPanel}>
            <div className={styles.pulseContainer}>
              <div className={styles.pulseBox}></div>
              <div className={styles.pulseBox}></div>
              <div className={styles.pulseBox}></div>
            </div>
            <div className={styles.mockChart}></div>
          </div>
        </div>
      </main>

      <section className={styles.downloadsSection} id="downloads">
        <h2 className={styles.sectionTitle}>Available for all platforms</h2>
        <DownloadTable />

        <div className={styles.agentInstructions}>
          <h3><span className={styles.stepDot} style={{ position: 'relative', display: 'inline-block' }}></span> Manual Engine Setup</h3>

          <div className={styles.instructionStep}>
            <h4>1. Download the Engine</h4>
            <p>Use the links above or the main <strong>Access Layer</strong> to download the pre-configured <code>guardian.py</code> script to this machine. Alternatively, you can download it directly here:</p>
            <AgentDownloadBtn />
          </div>

          <div className={styles.instructionStep}>
            <h4>2. Install Prerequisites</h4>
            <p>The engine requires Python 3. Open your terminal (Mac/Linux) or Command Prompt (Windows) and install the networking dependencies:</p>
            <pre className={styles.codeBlock}><code>pip install "python-socketio[client]" requests psutil</code></pre>
          </div>

          <div className={styles.instructionStep}>
            <h4>3. Run the Engine</h4>
            <p>Navigate to the folder where you downloaded the file and start the telemetry stream:</p>
            <pre className={styles.codeBlock}><code>python guardian.py</code></pre>
          </div>
        </div>
      </section>

      <section className={styles.aboutSection} id="about">
        <div className={styles.aboutHeader}>
          <div className={styles.badge}>Deployment Flow</div>
          <h2 className={styles.sectionTitle}>How Guardian Works</h2>
          <p className={styles.sectionSubtext}>A seamless zero-config integration that immediately begins protecting your hardware.</p>
        </div>

        <div className={styles.stepsContainer}>
          <div className={styles.connectingLine}></div>
          <div className={styles.stepsGrid}>
            <div className={styles.stepCard}>
              <div className={styles.stepIndicator}>
                <div className={styles.stepDot}></div>
              </div>
              <div className={styles.stepNumber}>01</div>
              <div className={styles.stepContent}>
                <h3>Install & Authenticate</h3>
                <p>Download the lightweight desktop agent. Launch the application and securely sign in using your Google account to link the agent to your cloud profile.</p>
              </div>
            </div>

            <div className={styles.stepCard}>
              <div className={styles.stepIndicator}>
                <div className={styles.stepDot}></div>
              </div>
              <div className={styles.stepNumber}>02</div>
              <div className={styles.stepContent}>
                <h3>Engage Guardian Mode</h3>
                <p>Click the large central toggle to activate. The agent runs silently in the background (using &lt;1% CPU), tracking hardware telemetry exactly like a VPN client.</p>
              </div>
            </div>

            <div className={styles.stepCard}>
              <div className={styles.stepIndicator}>
                <div className={styles.stepDot}></div>
              </div>
              <div className={styles.stepNumber}>03</div>
              <div className={styles.stepContent}>
                <h3>AI Stability Analysis</h3>
                <p>Upon session end, data is securely processed in the cloud. Our AI instantly analyzes voltage spikes, thermal throttling, and frame variance to score your crash risk.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          <div className={styles.footerCol}>
            <h4>Resources for</h4>
            <Link href="/login">Careers</Link>
            <Link href="/login">Developers</Link>
            <Link href="/login">Investors</Link>
            <Link href="/login">Partners</Link>
            <Link href="/login">Researchers</Link>
            <Link href="/login">Students and Educators</Link>
          </div>
          <div className={styles.footerCol}>
            <h4>Why Guardian</h4>
            <Link href="/login">Analyst Reports</Link>
            <Link href="/login">Best cloud-based AI</Link>
            <Link href="/login">Cloud Economics</Link>
            <Link href="/login">Social Impact</Link>
            <Link href="/login">Culture and Inclusion</Link>
            <Link href="/login">Security Practices</Link>
          </div>
          <div className={styles.footerCol}>
            <h4>Learn</h4>
            <Link href="/login">What is a sovereign cloud?</Link>
            <Link href="/login">What is zero trust security?</Link>
            <Link href="/login">How AI is transforming security?</Link>
            <Link href="/login">What is telemetry data?</Link>
            <Link href="/login">What is multicloud?</Link>
            <Link href="/login">What are AI agents?</Link>
          </div>
          <div className={styles.footerCol}>
            <h4>News and Events</h4>
            <Link href="/login">News</Link>
            <Link href="/login">Guardian AI World</Link>
            <Link href="/login">Tech Health Summit</Link>
            <Link href="/login">GuardianOne</Link>
            <Link href="/login">Events</Link>
          </div>
          <div className={styles.footerCol}>
            <h4>Contact us</h4>
            <Link href="/login">Sales: +1 800-371-3210</Link>
            <Link href="/login">How can we help?</Link>
            <Link href="/login">Subscribe to emails</Link>
            <Link href="/login">Integrity Helpline</Link>
            <Link href="/login">Accessibility</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
