# Solenoid Control Dashboard - Setup Guide

## Current Status ✅

### Your Raspberry Pi
- **Flask Service Running**: Yes
- **IP Address**: `10.190.222.31:5000`
- **Service URL**: `http://10.190.222.31:5000/control`

### Your Dashboard
- **Running On**: `http://localhost:8081/` (Local)
- **Network Accessible**: `http://10.55.226.10:8081/` or `http://172.27.128.1:8081/`

---

## Step 1: Configure Dashboard with Pi IP

1. Open your dashboard: `http://localhost:8081/`
2. Click the **⚙️ Config** button (top-right)
3. Enter your Pi URL: `http://10.190.222.31:5000`
4. Click **Save & Close**

---

## Step 2: Test the Connection

### Option A: Test from Command Line on Pi
```bash
# SSH into your Pi
ssh pi@10.190.222.31

# Test the endpoint manually
curl "http://localhost:5000/control?value=1"
curl "http://localhost:5000/control?value=0"
```

### Option B: Test from Dashboard
1. Click the **⏻ Power** button
2. Check the status display for confirmation
3. Check your Pi terminal for the output log

---

## Step 3: View Output on Raspberry Pi

### Option A: Watch Live Logs (Recommended)
Keep your Flask terminal open. Each button press will show:
```
[2025-01-06 15:30:45] Dashboard command received → value=1
[2025-01-06 15:30:50] Dashboard command received → value=0
```

### Option B: Save Logs to File
Modify your Flask app to log to a file:
```python
# Add this to your dashboard_test_service.py
import sys

# Log to file
log_file = open("control_log.txt", "a")
sys.stdout = log_file
sys.stderr = log_file
```

Then view with:
```bash
tail -f control_log.txt
```

---

## Step 4: Connect Real Hardware

Once testing works, connect your solenoid to the relay:

### Your Hardware
- **2x Solenoid**: XCLUMA JF-0530B DC 12V
- **Power Supply**: 12V DC
- **Relay Module**: Connected to Raspberry Pi GPIO

### GPIO Connection Example (modify based on your relay)
```python
import RPi.GPIO as GPIO
import time

# Setup GPIO
GPIO.setmode(GPIO.BCM)
RELAY_PIN = 17  # Change to your GPIO pin

GPIO.setup(RELAY_PIN, GPIO.OUT)

@app.route("/control", methods=["GET"])
def control():
    value = request.args.get("value", "NONE")
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    print(f"[{timestamp}] Dashboard command received → value={value}")
    
    # Control relay based on value
    if value == "1":
        GPIO.output(RELAY_PIN, GPIO.HIGH)  # Activate solenoid
        print(f"[{timestamp}] ✓ Solenoid ACTIVATED")
    elif value == "0":
        GPIO.output(RELAY_PIN, GPIO.LOW)   # Deactivate solenoid
        print(f"[{timestamp}] ✓ Solenoid DEACTIVATED")
    
    return jsonify(
        status="OK",
        received_value=value,
        time=timestamp,
        message="Command successfully reached Raspberry Pi"
    )
```

---

## Troubleshooting

### Dashboard can't reach Pi
- Check Pi IP address: `hostname -I`
- Ping from PC: `ping 10.190.222.31`
- Verify Flask is running on Pi

### GPIO Control not working
- Check GPIO pin number matches your relay
- Verify relay is powered
- Test relay with: `gpio write 17 1` / `gpio write 17 0`

### Cross-Network Issues
- If on different networks, check firewall rules
- Add firewall exception for port 5000 on Pi

---

## Testing Checklist

- [ ] Dashboard accessible at `http://localhost:8081/`
- [ ] Pi service running on `http://10.190.222.31:5000`
- [ ] Config URL saved in dashboard
- [ ] Click Power button → See log on Pi
- [ ] Click Confirm button → See log on Pi
- [ ] Relay responding to commands
- [ ] Solenoids activating/deactivating

---

## Files Location

```
Dashboard: C:\Users\booth\OneDrive\Desktop\simple-command-hub-main\
Pi Service: /home/pi/dashboard_test_service.py
```
