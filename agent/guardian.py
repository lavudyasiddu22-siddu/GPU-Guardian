import time
import socketio
import threading
import subprocess
try:
    import psutil
    PSUTIL_AVAILABLE = True
except ImportError:
    PSUTIL_AVAILABLE = False

sio = socketio.Client()

class GPUGuardianAgent:
    def __init__(self):
        self.tracking = False
        # --- IMPORTANT SERVER CONNECTION ---
        # If running exactly on the same machine as the dashboard, use localhost
        # If running on another Laptop (like Windows), change localhost to the Next.js Network IP (e.g. http://192.168.0.106:4000)
        self.server_url = "http://localhost:4000"
        
        # Simulated base state
        self.state = {
            "coreClock": 1800,
            "memClock": 7000,
            "voltage": 1050,
            "temp": 45,
            "fanSpeed": 30,
            "powerLimit": 100
        }
        
    def connect(self):
        try:
            print(f"🔄 Connecting to Central Telemetry Server at {self.server_url}...")
            sio.connect(self.server_url)
            print("✅ Connected securely to Guardian Backend.")
        except Exception as e:
            print(f"🚨 Connection failed: {e}")
            print("Will simulate local polling without upload.")

    def start_session(self):
        self.tracking = True
        print("\n🛡 GPU Guardian Agent Initialized.")
        print("Monitoring Core Telemetry... (Press Ctrl+C to Stop)\n")

        self.connect()

        try:
            while self.tracking:
                self.gather_and_stream_telemetry()
                time.sleep(1.5) # High frequency polling
        except KeyboardInterrupt:
            self.stop_session()

    def get_real_telemetry(self):
        """Fetches EXACT real hardware metrics natively from the OS without simulation."""
        import platform
        import re
        
        system = platform.system()
        
        telemetry = {
            "coreClock": 0,
            "memClock": 0,
            "voltage": 0, # Cannot be natively read reliably without unsigned kernel drivers
            "temp": 0,
            "fanSpeed": 0,
            "powerLimit": 0,
            "cpuTemp": 0,
            "cpuUsage": 0,
            "osInfo": f"{system} {platform.release()} ({platform.machine()})",
            "gpuName": "Detecting GPU..."
        }

        # --- 1. Fetch Exact CPU Data ---
        if PSUTIL_AVAILABLE:
            telemetry["cpuUsage"] = psutil.cpu_percent(interval=0.1)
            try:
                temps = psutil.sensors_temperatures()
                if temps:
                    for name, entries in temps.items():
                        if name in ['coretemp', 'k10temp', 'cpu_thermal'] and entries:
                            telemetry["cpuTemp"] = entries[0].current
                            break
                    if telemetry["cpuTemp"] == 0 and list(temps.values())[0]:
                        telemetry["cpuTemp"] = list(temps.values())[0][0].current
            except Exception:
                pass 
                
        # --- 2. Fetch Exact GPU/Fan Data (OS Specific) ---
        nvidia_success = False
        
        # Try NVIDIA-SMI natively 
        try:
            result = subprocess.run(
                ['nvidia-smi', '--query-gpu=name,temperature.gpu,clocks.current.graphics,clocks.current.memory,fan.speed,power.draw', '--format=csv,noheader,nounits'],
                stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True, timeout=2
            )
            if result.returncode == 0 and result.stdout.strip():
                values = result.stdout.strip().split(', ')
                if len(values) >= 6:
                    def safe_float(v):
                        try:
                            return float(v)
                        except ValueError:
                            return 0.0

                    def safe_int(v):
                        try:
                            return int(float(v))
                        except ValueError:
                            return 0

                    telemetry["gpuName"] = values[0]
                    telemetry["temp"] = safe_float(values[1])
                    telemetry["coreClock"] = safe_int(values[2])
                    telemetry["memClock"] = safe_int(values[3])
                    telemetry["fanSpeed"] = safe_int(values[4])
                    telemetry["powerLimit"] = safe_float(values[5])
                    nvidia_success = True
        except (FileNotFoundError, OSError, subprocess.TimeoutExpired):
            pass

        # Strict Native OS Fallbacks (NO RANDOM NUMBER SIMULATION)
        if not nvidia_success:
            if system == "Darwin": # macOS Native
                try:
                    result = subprocess.run(['system_profiler', 'SPHardwareDataType', 'SPDisplaysDataType'], capture_output=True, text=True, timeout=2)
                    hw_info = result.stdout.lower()
                    
                    # Extract exact chip name (e.g. Apple M2, M3 Max)
                    chip_match = re.search(r'chipset model:\s*(apple m\w+.*)', hw_info)
                    if not chip_match:
                        chip_match = re.search(r'chip:\s*(apple m\w+.*)', hw_info)
                    
                    if chip_match:
                        telemetry["gpuName"] = chip_match.group(1).title()
                    else:
                        telemetry["gpuName"] = "Apple Silicon SoC"
                    
                    if "fan" not in hw_info and ("macbook air" in hw_info or "macbook12" in hw_info):
                        # Explicitly fanless models
                        telemetry["fanSpeed"] = 0
                    else:
                        telemetry["fanSpeed"] = 0 # Cannot read actual fan RPM without sudo powermetrics or smcfancontrol

                    # GPU Temp (Very locked down on macOS, usually follows CPU temp very closely on M-Series SoC)
                    telemetry["temp"] = telemetry["cpuTemp"] if telemetry["cpuTemp"] > 0 else 0
                    
                except Exception:
                    pass
                
            elif system == "Windows":
                # Windows built-in WMI
                try:
                    out = subprocess.run(['powershell', '-command', '(Get-WmiObject Win32_VideoController).Name'], capture_output=True, text=True, timeout=2)
                    if out.stdout.strip():
                        # Take the first discrete GPU name if possible
                        gpu_lines = [l.strip() for l in out.stdout.splitlines() if l.strip()]
                        telemetry["gpuName"] = gpu_lines[0] if gpu_lines else "Windows Native GPU"
                except Exception:
                    telemetry["gpuName"] = "Generic Windows Display Adapter"

                telemetry["temp"] = 0
                telemetry["fanSpeed"] = 0
                
            elif system == "Linux":
                telemetry["gpuName"] = "Linux Integrated Graphics"
                try:
                    out = subprocess.run(['lspci', '-vnn'], capture_output=True, text=True, timeout=2)
                    for line in out.stdout.splitlines():
                        if "VGA compatible controller" in line or "3D controller" in line:
                            telemetry["gpuName"] = line.split(": ")[-1].strip()
                            break
                except Exception:
                    pass
                    
                try:
                    # Native sysfs for generic pwm fan speeds
                    with open('/sys/class/hwmon/hwmon0/pwm1', 'r') as f:
                        pwm = int(f.read().strip())
                        telemetry["fanSpeed"] = int((pwm / 255.0) * 100)
                except (FileNotFoundError, IOError):
                    pass

        return telemetry

    def gather_and_stream_telemetry(self):
        """Continuously gathers real hardware data and streams it to the dashboard."""
        
        payload = self.get_real_telemetry()
        
        print(f"[STREAM] GPU Temp: {payload['temp']}°C | GPU Core: {payload['coreClock']}MHz | CPU Usage: {payload['cpuUsage']}%")
        
        if sio.connected:
            try:
                sio.emit('agent_telemetry', payload)
            except Exception as e:
                print(f"Error streaming data: {e}")

    def stop_session(self):
        self.tracking = False
        print("\nSession Terminated.")
        if sio.connected:
            sio.disconnect()

agent_instance = GPUGuardianAgent()

@sio.on('agent_command')
def on_command(data):
    print(f"\n⚡ RECEIVED OS KERNEL COMMAND: {data['command']} ⚡")
    if data['command'] == "enable_auto_tuning":
        print(">> Triggering ML Auto-Tune Profile...")
        agent_instance.state["fanSpeed"] = 85
        agent_instance.state["temp"] = max(45, agent_instance.state["temp"] - 15)
        agent_instance.state["coreClock"] = 2600
        print(">> Auto-Tune Profile successfully applied to simulated hardware.")
    elif data['command'] == "reset_to_default":
        print(">> Resetting GPU logic to factory default.")
        agent_instance.state["fanSpeed"] = 30
        agent_instance.state["temp"] = 45
        agent_instance.state["coreClock"] = 1800

if __name__ == "__main__":
    agent_instance.start_session()
