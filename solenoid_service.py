#!/usr/bin/env python3
"""
Solenoid Control Service for Raspberry Pi
Receives commands from dashboard and controls DC solenoids via relay
"""

from flask import Flask, request, jsonify
from datetime import datetime
import sys
import os

# Try to import GPIO - will work on Raspberry Pi, fallback for testing
try:
    import RPi.GPIO as GPIO
    GPIO_AVAILABLE = True
except (ImportError, RuntimeError):
    GPIO_AVAILABLE = False
    print("⚠️  GPIO not available - running in TEST MODE (no relay control)")

app = Flask(__name__)

# Configuration
RELAY_PIN_1 = 17  # GPIO17 - First solenoid
RELAY_PIN_2 = 27  # GPIO27 - Second solenoid (if using two)
LOG_FILE = "solenoid_control.log"

# Setup GPIO if available
if GPIO_AVAILABLE:
    GPIO.setmode(GPIO.BCM)
    GPIO.setwarnings(False)
    GPIO.setup(RELAY_PIN_1, GPIO.OUT)
    GPIO.setup(RELAY_PIN_2, GPIO.OUT)
    # Start with relays OFF
    GPIO.output(RELAY_PIN_1, GPIO.LOW)
    GPIO.output(RELAY_PIN_2, GPIO.LOW)


def log_message(message):
    """Log message to both console and file"""
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    log_entry = f"[{timestamp}] {message}"
    print(log_entry)
    with open(LOG_FILE, "a") as f:
        f.write(log_entry + "\n")


def control_relay(value):
    """Control relay based on value (1=ON, 0=OFF)"""
    if not GPIO_AVAILABLE:
        return None
    
    try:
        if value == "1":
            GPIO.output(RELAY_PIN_1, GPIO.HIGH)
            log_message("✓ Solenoid ACTIVATED (GPIO HIGH)")
            return True
        elif value == "0":
            GPIO.output(RELAY_PIN_1, GPIO.LOW)
            log_message("✓ Solenoid DEACTIVATED (GPIO LOW)")
            return True
        else:
            log_message("❌ Invalid value received (expected 0 or 1)")
            return False
    except Exception as e:
        log_message(f"❌ GPIO Error: {str(e)}")
        return False


@app.route("/control", methods=["GET"])
def control():
    """
    Main control endpoint
    Expected: GET /control?value=1 or /control?value=0
    """
    value = request.args.get("value", "NONE")
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    log_message(f"📥 Command received from {request.remote_addr} → value={value}")
    
    # Attempt to control relay
    success = control_relay(value)
    
    return jsonify(
        status="OK" if success else "ERROR",
        received_value=value,
        time=timestamp,
        gpio_available=GPIO_AVAILABLE,
        relay_pin=RELAY_PIN_1,
        message="Command successfully processed"
    )


@app.route("/status", methods=["GET"])
def status():
    """Check service status and GPIO state"""
    gpio_state = None
    if GPIO_AVAILABLE:
        try:
            gpio_state = GPIO.input(RELAY_PIN_1)
        except:
            pass
    
    return jsonify(
        service="Running",
        gpio_available=GPIO_AVAILABLE,
        relay_pin=RELAY_PIN_1,
        relay_state="HIGH" if gpio_state else "LOW" if gpio_state is not None else "UNKNOWN",
        uptime_logs=LOG_FILE,
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    )


@app.route("/", methods=["GET"])
def home():
    """Service info"""
    status_text = "✓ GPIO Control" if GPIO_AVAILABLE else "⚠ TEST MODE (No GPIO)"
    return f"""
    <html>
        <head><title>Solenoid Control Service</title></head>
        <style>
            body {{ font-family: monospace; background: #1e1e1e; color: #00ff00; padding: 20px; }}
            .status {{ margin: 20px 0; padding: 10px; border: 1px solid #00ff00; }}
            .ok {{ color: #00ff00; }}
            .error {{ color: #ff4444; }}
            .warning {{ color: #ffaa00; }}
        </style>
        <body>
            <h1>Solenoid Control Service 🔌</h1>
            <div class="status">
                <p class="ok">✓ Service Running</p>
                <p class="{('ok' if GPIO_AVAILABLE else 'warning')}">Status: {status_text}</p>
                <p>Relay Pin: GPIO{RELAY_PIN_1}</p>
            </div>
            <h2>Endpoints</h2>
            <p>/control?value=1 → Activate solenoid</p>
            <p>/control?value=0 → Deactivate solenoid</p>
            <p>/status → Check service status</p>
            <p>/logs → View control logs</p>
            <h2>Example Commands</h2>
            <p>curl "http://localhost:5000/control?value=1"</p>
            <p>curl "http://localhost:5000/control?value=0"</p>
        </body>
    </html>
    """


@app.route("/logs", methods=["GET"])
def view_logs():
    """View recent logs"""
    try:
        with open(LOG_FILE, "r") as f:
            logs = f.readlines()[-50:]  # Last 50 lines
        
        log_text = "".join(logs)
        return f"""
        <html>
            <head><title>Solenoid Control Logs</title></head>
            <style>
                body {{ font-family: monospace; background: #1e1e1e; color: #00ff00; padding: 20px; }}
                pre {{ overflow-x: auto; border: 1px solid #00ff00; padding: 10px; }}
            </style>
            <body>
                <h1>📋 Recent Logs</h1>
                <pre>{log_text}</pre>
                <p><a href="/">← Back</a></p>
            </body>
        </html>
        """
    except FileNotFoundError:
        return "No logs yet"


@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify(error="Endpoint not found", available_endpoints=[
        "/control?value=1",
        "/control?value=0",
        "/status",
        "/logs"
    ]), 404


if __name__ == "__main__":
    log_message("🚀 Solenoid Control Service Starting...")
    log_message(f"GPIO Available: {GPIO_AVAILABLE}")
    if GPIO_AVAILABLE:
        log_message(f"Relay Pin: GPIO{RELAY_PIN_1}")
    
    # Run Flask
    app.run(host="0.0.0.0", port=5000, debug=False)
