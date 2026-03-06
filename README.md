# 🛡️ GPU Guardian

An AI-driven telemetry and performance optimization platform for your GPU and hardware. GPU Guardian monitors your hardware components in real-time, visualizes the telemetry data on a beautiful dashboard, and allows you to apply ML-driven auto-tuning profiles to optimize thermals and power consumption.

## 🌟 Features

- **Real-Time Hardware Telemetry**: Monitors native OS hardware metrics including GPU Temperature, Core Clock, Memory Clock, Fan Speed, Power Limit, and CPU Usage.
- **Cross-Platform Compatibility**: Supports native hardware polling on Windows (WMI), macOS (Apple Silicon / system_profiler), and Linux (sysfs/lspci), as well as NVIDIA GPUs via `nvidia-smi`.
- **Beautiful Dashboard**: Designed with Next.js and Tailwind, packaged as a cross-platform desktop app using Electron. Real-time graphs powered by Chart.js.
- **AI-Driven Auto-Tuning**: Includes Gemini API integration and an automated ML tuning profile that adjusts fan speeds and core clocks to prevent thermal throttling.
- **Session Tracking**: Tracks thermal spikes, calculates estimated power savings in Watts, and maintains a comprehensive history of monitoring sessions.

## 🏗️ Architecture

GPU Guardian is divided into three main components:

### 1. 🖥️ Frontend (Electron + Next.js)
The visual dashboard where you can monitor your hardware stats.
- Built with **Next.js 16**, **React 19**, and **Electron**.
- Uses **Socket.io-client** to stream data from the backend.
- Incorporates **Firebase** and **Google Generative AI**.
- Charts rendered beautifully using **React-Chartjs-2**.

### 2. 📡 Backend (Node.js + Express)
The central telemetry server that bridges the Python Agent & the Frontend.
- Built with **Express** and **Socket.io**.
- Runs a WebSocket server on port `4000` to stream real-time telemetry natively to connected clients.
- Maintains session tracking, logs thermal anomalies, and coordinates agent commands.

### 3. 🤖 Python Agent (`guardian.py`)
A lightweight background daemon designed to read hardware data with minimal overhead.
- Utilizes `psutil` and native OS subprocesses (`nvidia-smi`, `system_profiler`, WMI).
- Connects to the backend via `python-socketio`.
- Dynamically responds to commands (like `enable_auto_tuning`) to simulate or apply cooling profiles.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Python 3.8+](https://www.python.org/)
- Optional: NVIDIA Drivers & `nvidia-smi` (if using an NVIDIA GPU on Windows/Linux)

### 1. Start the Backend Server
```bash
cd backend
npm install
node server.js
```
*The backend will run on `http://localhost:4000`.*

### 2. Run the Telemetry Agent
In a new terminal:
```bash
cd agent
python3 -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt # Or install python-socketio psutil manually
python guardian.py
```
*The agent will immediately start streaming your local hardware metrics to the backend.*

### 3. Launch the Frontend Dashboard
In another terminal:
```bash
cd frontend
npm install
npm run dev
# Or to run as an Electron Desktop App:
npm run electron-dev
```
*Open `http://localhost:3000` in your browser, or let the Electron app launch automatically.*

## 💻 Tech Stack
- **Frontend**: Next.js, React, Electron, Chart.js, TailwindCSS
- **Backend**: Node.js, Express.js, Socket.io
- **Agent**: Python (Socket.io, psutil)
- **AI Integration**: Google Generative AI (Gemini)
- **Database**: Firebase

## 📜 License
This project is open-source and available under the MIT License.
