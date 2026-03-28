# 🛡️ GPU Guardian

<p align="center">
  <b>The ultimate AI-driven hardware telemetry and performance optimization platform.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-active-success.svg" alt="Status">
  <img src="https://img.shields.io/badge/version-1.0.0-blue.svg" alt="Version">
  <img src="https://img.shields.io/github/license/lavudyasiddu22-siddu/GPU-Guardian?color=red" alt="License">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg" alt="Platform">
</p>

---

## 🚀 Overview

**GPU Guardian** is a high-performance, AI-driven telemetry and hardware optimization platform. It provides real-time monitoring and intelligent tuning for GPUs and other hardware components, ensuring peak performance while maintaining thermal efficiency.

By combining low-level hardware polling with modern web technologies and AI models (Gemini), GPU Guardian offers a seamless desktop experience for power users and developers who need granular control over their system's telemetry.

## ✨ Core Features

*   **📡 Precision Telemetry**: Real-time polling of GPU Temp, Core/Memory Clocks, Fan Speed, and Power Draw.
*   **🤖 AI Auto-Tuning**: Integration with Gemini AI to generate and apply intelligent performance profiles.
*   **💻 Cross-Platform**: Native support for **WMI** (Windows), **system_profiler** (macOS), and **sysfs** (Linux).
*   **📊 Dynamic Visualizations**: Beautiful, real-time charts using React-Chartjs-2 for deep performance analysis.
*   **🔋 Efficiency Tracking**: Monitor thermal spikes and calculate estimated power savings in real-time.
*   **🛠️ Session History**: Comprehensive logging of hardware performance over time.

## 🏗️ Architecture

GPU Guardian is built as a distributed telemetry system:

1.  **Next.js & Electron Frontend**: The visual control center, delivering a premium desktop application experience.
2.  **Node.js Backend**: A central Socket.io server that aggregates data from multiple agents and handles AI integrations.
3.  **Python Telemetry Agent**: A lightweight background daemon (`guardian.py`) that performs high-frequency hardware polling with minimal system overhead.

---

## 🛠️ Quick Start

### 1. Backend Server
```bash
cd backend
npm install
node server.js
```

### 2. Telemetry Agent
```bash
cd agent
# Recommended: Create a virtual environment
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python guardian.py
```

### 3. Frontend Dashboard
```bash
cd frontend
npm install
npm run dev # or npm run electron-dev for the desktop app
```

---

## 🧪 Tech Stack

| Layer | Tools |
| :--- | :--- |
| **Frontend** | React 19, Next.js 16, Electron, TailwindCSS, Chart.js |
| **Backend** | Node.js, Express, Socket.io, Firebase |
| **Telemetry Agent** | Python, psutil, python-socketio |
| **AI Insights** | Google Gemini (Generative AI) |

---

<p align="center">
  Developed with ❤️ by <a href="https://github.com/lavudyasiddu22-siddu">lavudyasiddu22-siddu</a>
</p>

<p align="center">
  <a href="https://github.com/lavudyasiddu22-siddu/GPU-Guardian/stargazers">⭐ Star us on GitHub!</a>
</p>
