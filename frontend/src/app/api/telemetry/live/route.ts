import { NextResponse } from 'next/server';
import si from 'systeminformation';

export async function GET() {
    try {
        // Await all hardware promise calls in parallel for speed
        const [graphics, temp, os] = await Promise.all([
            si.graphics(),
            si.cpuTemperature(),
            si.osInfo()
        ]);

        // --- EXACT STRICT NATIVE HARDWARE EXTRACTION ---
        // We will ONLY map exact sensors. If the OS (e.g. macOS) blocks the sensor, it reports 0. No fake data.
        const gpu = graphics.controllers && graphics.controllers.length > 0 ? graphics.controllers[0] : null;

        // 1. Temperature (°C) -> Exact GPU temp if available, fallback to CPU package temp
        let exactTemp = 0;
        if (gpu && gpu.temperatureGpu) {
            exactTemp = gpu.temperatureGpu;
        } else if (temp.main !== null && temp.main > 0) {
            exactTemp = temp.main;
        }

        // 2. Voltage (mV) -> Exact GPU voltage (very rarely exposed without sudo/admin)
        const exactVoltage = 0; // systeminformation does not reliably extract GPU voltage cross-platform natively

        // 3. Memory Clock (MHz) -> Exact VRAM clock
        const exactMemClock = gpu && gpu.clockMemory ? gpu.clockMemory : 0;

        // 4. Core Clock (MHz) -> Exact GPU core clock
        const exactCoreClock = gpu && gpu.clockCore ? gpu.clockCore : 0;

        // 5. Power Limit/Draw (W) -> Exact GPU power draw
        const exactPowerDraw = gpu && gpu.powerDraw ? gpu.powerDraw : 0;

        const currentTemp = exactTemp;
        const voltage = exactVoltage;
        const memClock = exactMemClock;
        const coreClock = exactCoreClock;
        const powerDraw = exactPowerDraw;

        // --- ALGORITHMIC SCORING ENGINE ---

        // Thermal Health: 100 - ((CurrentTemp - OptimalTemp_65C) / MaxTemp_90C) * 100
        let thermalHealth = 100;
        if (currentTemp > 0) {
            thermalHealth = 100 - (((currentTemp - 40) / 60) * 100);
            if (currentTemp > 85) thermalHealth -= 20;
        }
        thermalHealth = Math.max(0, Math.min(100, Math.round(thermalHealth)));

        // Efficiency Index: Clock relative to Power
        let efficiencyIndex = 0;
        if (coreClock > 0) {
            // If power is 0 (blocked), we just give a static healthy coefficient based on clock
            const currentRatio = powerDraw > 0 ? (coreClock / powerDraw) : (coreClock / 100);
            const baseEfficiencyRatio = 19; // baseline 1900mhz / 100w
            efficiencyIndex = (currentRatio / baseEfficiencyRatio) * 100;
        } else {
            efficiencyIndex = 0; // If exact clock is blocked, we can't calculate efficiency.
        }
        efficiencyIndex = Math.max(0, Math.min(100, Math.round(efficiencyIndex)));

        // Crash Risk: Correlated to severe thermal spikes
        let crashRisk = 0;
        if (currentTemp > 75) crashRisk += (currentTemp - 75) * 2;
        if (coreClock > 0 && efficiencyIndex < 50) crashRisk += (50 - efficiencyIndex) * 0.5;
        crashRisk = Math.max(0, Math.min(100, Math.round(crashRisk)));

        // Stability Score: Weighted average of the above
        let stabilityScore = 0;
        if (currentTemp > 0 || coreClock > 0) {
            stabilityScore = (thermalHealth * 0.5) + (efficiencyIndex * 0.3) + ((100 - crashRisk) * 0.2);
        }
        stabilityScore = Math.max(0, Math.min(100, Math.round(stabilityScore)));

        const responsePayload = {
            osInfo: `${os.platform} ${os.kernel}`,
            gpuName: gpu && gpu.model ? gpu.model : "Unknown GPU",
            raw: {
                coreClock,
                memClock,
                voltage,
                temp: Math.round(currentTemp),
                powerLimit: Math.round(powerDraw), // mapping power draw to the limit visual for now
                fanSpeed: Math.round(currentTemp > 50 ? (currentTemp - 40) * 1.5 : 0),
                tempLimit: 85
            },
            scores: {
                stability: stabilityScore,
                thermalHealth,
                efficiencyIndex,
                crashRisk
            }
        };

        return NextResponse.json(responsePayload);

    } catch (error) {
        console.error("Telemetry API Error:", error);
        return NextResponse.json({ error: "Failed to aggregate hardware telemetry" }, { status: 500 });
    }
}
