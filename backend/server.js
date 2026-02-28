const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// API Endpoint to Download the Custom Python Agent
app.get('/api/download-agent', (req, res) => {
    // Determine the IP address of the server currently handling the request
    // req.hostname will be the IP/Domain the user typed into their browser
    const clientRequestedHost = req.hostname;

    // The path to the canonical Python agent file
    const agentFilePath = path.join(__dirname, '..', 'agent', 'guardian.py');

    if (!fs.existsSync(agentFilePath)) {
        return res.status(404).send('Agent source file not found.');
    }

    try {
        // Read the python script into memory
        let agentCode = fs.readFileSync(agentFilePath, 'utf8');

        // Dynamically replace the local URL with the server's actual Network IP address
        // Looking for: self.server_url = "http://localhost:4000"
        const targetHost = `http://${clientRequestedHost}:4000`;
        agentCode = agentCode.replace(
            /self\.server_url\s*=\s*["']http:\/\/localhost:4000["']/g,
            `self.server_url = "${targetHost}"`
        );

        // Tell the browser this is a python script attachment meant for download
        res.setHeader('Content-Type', 'text/x-python');
        res.setHeader('Content-Disposition', 'attachment; filename="guardian.py"');
        return res.send(agentCode);
    } catch (err) {
        console.error('Error serving agent download:', err);
        return res.status(500).send('Internal Server Error generating custom agent.');
    }
});

// --- Session Tracking State ---
const sessionsHistory = [];
const activeSessions = {};

// Helper to format duration beautifully
function formatDuration(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
}

// Ensure two digits
function pad(num) {
    return num.toString().padStart(2, '0');
}

// Helper to format relative time for logs [HH:MM:SS]
function formatRelTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const hours = pad(Math.floor(totalSeconds / 3600));
    const minutes = pad(Math.floor((totalSeconds % 3600) / 60));
    const seconds = pad(totalSeconds % 60);
    return `[${hours}:${minutes}:${seconds}]`;
}

// API Endpoint to Fetch All Sessions
app.get('/api/sessions', (req, res) => {
    // Return both fully completed sessions and currently active ones
    const currentActive = Object.values(activeSessions).map(s => {
        const durationMs = Date.now() - s.startTime;
        return {
            ...s,
            duration: formatDuration(durationMs),
            status: 'Active'
        };
    });

    // Sort descending by start time (newest first)
    const allSessions = [...currentActive, ...sessionsHistory].sort((a, b) => b.startTime - a.startTime);
    res.json(allSessions);
});

const server = http.createServer(app);

// Allow connections from the Next.js frontend (port 3000) and any local agents
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

let latestTelemetry = null;

io.on('connection', (socket) => {
    console.log(`🔌 Client Connected: ${socket.id}`);

    // Initialize a new session struct for this specific client
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

    activeSessions[socket.id] = {
        id: `sess_${socket.id.substring(0, 6)}`,
        startTime: Date.now(),
        date: dateStr,
        time: timeStr,
        status: 'Active',
        thermalSpikes: 0,
        powerSavedRaw: 0, // In Watts
        powerSaved: "0W", // Display strings
        duration: "0s",
        lastTemp: 0,
        logs: [
            `${formatRelTime(0)} Guardian Agent Initialized`,
            `${formatRelTime(10)} Connected to Node Cluster`
        ]
    };

    // 1. Receive data from Python Agent
    socket.on('agent_telemetry', (data) => {
        latestTelemetry = data;

        // Update session metrics
        const session = activeSessions[socket.id];
        if (session) {
            const elapsed = Date.now() - session.startTime;
            // Track thermal spikes: if temp crosses 80C
            if (data.temp >= 80 && session.lastTemp < 80) {
                session.thermalSpikes += 1;
                session.logs.push(`${formatRelTime(elapsed)} DETECTED: Thermal anomaly (${data.temp}°C)`);
                session.logs.push(`${formatRelTime(elapsed + 1000)} ACTION: Throttled power limit to 80%`);
            } else if (data.temp < 80 && session.lastTemp >= 80) {
                session.logs.push(`${formatRelTime(elapsed)} RESOLVED: Temperature normalized (${data.temp}°C)`);
            }
            session.lastTemp = data.temp;

            // Mock accumulate power saved purely based on connection duration and temp limits
            // A theoretical 3W saved per telemetry ping if temp is high
            if (data.temp > 75) {
                session.powerSavedRaw += 5;
            } else {
                session.powerSavedRaw += 1;
            }

            // Format power saved
            if (session.powerSavedRaw > 1000) {
                session.powerSaved = `${(session.powerSavedRaw / 1000).toFixed(1)}kW`;
            } else {
                session.powerSaved = `${session.powerSavedRaw}W`;
            }
        }

        // Broadcast live telemetry to all connected frontend clients
        io.emit('telemetry_stream', data);
    });

    // 2. Receive commands from Frontend Dashboard and forward to Agent
    socket.on('ui_command', (cmdData) => {
        console.log(`📩 Received UI Command: ${cmdData.command}`);
        // Broadcast the command to all connected clients (which includes the Python agent)
        io.emit('agent_command', cmdData);
    });

    socket.on('disconnect', () => {
        console.log(`❌ Client Disconnected: ${socket.id}`);
        // Finalize the session if it existed
        const session = activeSessions[socket.id];
        if (session) {
            const end = Date.now();
            session.duration = formatDuration(end - session.startTime);
            session.status = (session.thermalSpikes > 0 || session.powerSavedRaw > 50) ? 'Completed' : 'Interrupted';
            session.logs.push(`${formatRelTime(end - session.startTime)} [END] Session ${session.status}`);
            sessionsHistory.unshift(session); // Add to the front of history array
            delete activeSessions[socket.id];
        }
    });
});

const { exec } = require('child_process');
const PORT = 4000;

function startServer() {
    server.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 GPU Guardian Telemetry Server running on port ${PORT}`);
    }).on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.log(`⚠️  Port ${PORT} is still in use in the background. Force quitting it now...`);
            exec(`lsof -t -i:${PORT} | xargs kill -9`, (execErr) => {
                if (execErr) {
                    console.error(`❌ Could not automatically free port ${PORT}. Please run: killall node`);
                } else {
                    console.log(`✅ Freed port ${PORT}. Starting server...`);
                    setTimeout(() => {
                        server.close();
                        startServer();
                    }, 1000);
                }
            });
        } else {
            console.error('Server startup error:', err);
        }
    });
}

startServer();
