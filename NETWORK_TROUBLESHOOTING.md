# Network Troubleshooting Guide

## Current Situation

Your PC:
- **Wi-Fi IP**: `10.55.226.10`
- **Dashboard**: Running on `http://localhost:8081/`

Raspberry Pi:
- **Configured IP**: `10.190.222.31`
- **Status**: ❌ Not responding to ping

---

## Solution: Find Your Raspberry Pi's Current IP

### Step 1: Check Pi's IP on the Raspberry Pi Console

**While SSH'd into or physically at your Raspberry Pi terminal, run:**

```bash
hostname -I
```

This will show output like:
```
192.168.1.100 172.17.0.1
```

The first IP is your Pi's IP address.

### Step 2: Verify Same Network

Check if Pi's first octet matches your PC's:
- Your PC: `10.55.226.10` → First octet = `10`
- Pi shown: `10.190.222.31` → First octet = `10` ✓ (Same network class, but different subnet)

**This suggests they might be on different Wi-Fi networks or subnets.**

---

## Common Issues & Solutions

### Issue 1: Pi is on Different Network
**Solution**: Connect Pi to same Wi-Fi as your PC

**On Raspberry Pi:**
```bash
sudo nano /etc/wpa_supplicant/wpa_supplicant.conf
```

Add your Wi-Fi network:
```
network={
    ssid="YOUR_WIFI_NETWORK"
    psk="YOUR_PASSWORD"
}
```

Then restart:
```bash
sudo systemctl restart dhcpcd
hostname -I
```

---

### Issue 2: Firewall Blocking Port 5000

**On Windows (check firewall):**
```powershell
# Check if port 5000 is blocked
netsh advfirewall firewall show rule name="all" | findstr 5000
```

**On Raspberry Pi (allow port):**
```bash
sudo ufw allow 5000
sudo ufw reload
```

---

### Issue 3: Flask Service Not Running

**On Raspberry Pi:**
```bash
# Check if Flask is running
ps aux | grep flask

# If not running, start it:
python3 dashboard_test_service.py

# Or with nohup to keep running:
nohup python3 dashboard_test_service.py > flask.log 2>&1 &
```

---

## Step-by-Step Verification

### 1️⃣ **Get Correct Pi IP**
```bash
# Run on Raspberry Pi
hostname -I
```
→ Copy the first IP address

### 2️⃣ **Test Connectivity**
```powershell
# Run on Windows PC
ping <CORRECT_PI_IP>
```
→ Should see successful replies

### 3️⃣ **Test Flask Service**
```powershell
# Run on Windows PC
curl "http://<CORRECT_PI_IP>:5000/"
```
→ Should see HTML response

### 4️⃣ **Update Dashboard URL**
1. Open dashboard: `http://localhost:8081/`
2. Click **⚙️ Config**
3. Enter: `http://<CORRECT_PI_IP>:5000`
4. Click **Save & Close**

### 5️⃣ **Test Command**
1. Click **⏻ Power** button
2. Should see "successfully sent" message
3. Check Pi terminal for log output

---

## Quick Reference

| Network | IP Range |
|---------|----------|
| 10.x.x.x | Class A Private |
| 192.168.x.x | Class C Private (Home WiFi) |
| 172.16-31.x.x | Class B Private |

Your PC `10.55.226.10` and Pi `10.190.222.31` are both Class A but likely **different subnets** → Need to be on same network.

---

## Need Help?

1. **SSH into Pi**: `ssh pi@10.190.222.31` (might fail if on different network)
2. **Check Pi's SSID**: At Pi console, run `iwconfig`
3. **Restart Pi**: Unplug power for 10 seconds, plug back in
4. **Check Flask log**: `tail -f flask.log` on Pi

Once you get the **correct Pi IP**, update it in the dashboard config! 🎯
