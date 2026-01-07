import { useState, useCallback, useEffect } from "react";
import ControlButton from "@/components/ControlButton";
import StatusDisplay from "@/components/StatusDisplay";

type StatusType = "idle" | "power-on" | "power-off" | "confirmed";

const Index = () => {
  const [isPowerOn, setIsPowerOn] = useState(false);
  const [status, setStatus] = useState("Standby");
  const [statusType, setStatusType] = useState<StatusType>("idle");
  const [piUrl, setPiUrl] = useState("http://192.168.1.100:5000");
  const [isConfiguring, setIsConfiguring] = useState(false);

  // Load saved URL from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem("piControlUrl");
    if (savedUrl) {
      setPiUrl(savedUrl);
    }
  }, []);

  const sendCommand = async (value: number, label: string) => {
    const url = `${piUrl}/control?value=${value}`;

    try {
      const response = await fetch(url, { method: "GET" });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      setStatus(`${label}: Value ${value} sent successfully`);
      return data;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`Failed to send ${label} command:`, message);

      // Fallback for browser CORS blocks: fire-and-forget without reading response
      if (message.toLowerCase().includes("failed to fetch") || message.toLowerCase().includes("cors")) {
        try {
          await fetch(url, { method: "GET", mode: "no-cors" });
          setStatus(`${label}: Value ${value} sent (no-cors fallback)`);
          return { status: "fallback" } as const;
        } catch (fallbackError) {
          console.error("Fallback fetch failed:", fallbackError);
        }
      }

      setStatus(`Error: Unable to reach Pi at ${piUrl}`);
      setStatusType("idle");
      throw error;
    }
  };

  const handlePowerPress = useCallback(async () => {
    try {
      // Send value 1 for power ON
      await sendCommand(1, "Power");

      // Toggle power state
      const newPowerState = !isPowerOn;
      setIsPowerOn(newPowerState);

      if (newPowerState) {
        setStatus("Power: Value 1 sent → Solenoid ACTIVATED");
        setStatusType("power-on");
      } else {
        setStatus("Power: Value 1 sent → Solenoid ACTIVATED");
        setStatusType("power-on");
      }
    } catch (error) {
      console.error("Power action failed:", error);
      setStatusType("idle");
    }
  }, [isPowerOn, piUrl]);

  const handleOkPress = useCallback(async () => {
    try {
      // Send value 0 for confirm
      await sendCommand(0, "Confirm");

      setStatus("Confirm: Value 0 sent → Solenoid DEACTIVATED");
      setStatusType("confirmed");
    } catch (error) {
      console.error("OK action failed:", error);
      setStatusType("idle");
    }
  }, [piUrl]);

  return (
    <div className="min-h-screen bg-background industrial-grid flex flex-col items-center justify-center p-6">
      {/* Header */}
      <header className="absolute top-6 left-6 right-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">
            Solenoid Control Panel
          </span>
        </div>
        <button
          onClick={() => setIsConfiguring(!isConfiguring)}
          className="font-mono text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          ⚙️ Config
        </button>
      </header>

      {/* Configuration Panel */}
      {isConfiguring && (
        <div className="absolute top-20 left-6 right-6 max-w-md mx-auto bg-card border border-border rounded-lg p-4 shadow-lg z-50">
          <h3 className="font-mono text-sm font-bold mb-3 text-foreground">
            Pi Configuration
          </h3>
          <div className="flex flex-col gap-2">
            <label className="font-mono text-xs text-muted-foreground">
              Target URL:
            </label>
            <input
              type="text"
              value={piUrl}
              onChange={(e) => setPiUrl(e.target.value)}
              placeholder="http://192.168.1.100:5000"
              className="w-full px-3 py-2 bg-background border border-border rounded text-sm font-mono text-foreground focus:outline-none focus:border-accent"
            />
            <button
              onClick={() => {
                localStorage.setItem("piControlUrl", piUrl);
                setIsConfiguring(false);
                setStatus("Configuration saved!");
              }}
              className="mt-2 px-3 py-1 bg-accent text-accent-foreground rounded text-xs font-mono hover:bg-accent/90 transition-colors cursor-pointer"
            >
              Save & Close
            </button>
          </div>
        </div>
      )}

      {/* Main control area */}
      <main className="flex flex-col items-center gap-12">
        {/* Control buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-8 sm:gap-16">
          <ControlButton
            icon="⏻"
            label="Power"
            tooltipText="Send Value: 1 (Activate Solenoid)"
            variant="power"
            isActive={isPowerOn}
            onPress={handlePowerPress}
          />

          <ControlButton
            icon="✔"
            label="Confirm"
            tooltipText="Send Value: 0 (Deactivate Solenoid)"
            variant="confirm"
            onPress={handleOkPress}
          />
        </div>

        {/* Status display */}
        <StatusDisplay status={status} statusType={statusType} />

        {/* Info Panel */}
        <div className="mt-8 bg-card border border-border rounded-lg p-4 max-w-md text-center">
          <p className="font-mono text-xs text-muted-foreground mb-2">
            Current Target:
          </p>
          <p className="font-mono text-sm text-accent break-all">
            {piUrl}
          </p>
          <p className="font-mono text-xs text-muted-foreground mt-3">
            ⏻ Power → sends value: 1<br/>
            ✔ Confirm → sends value: 0
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-6 left-6 right-6 flex justify-center">
        <span className="font-mono text-xs text-muted-foreground/50">
          DC Solenoid Control Dashboard via URL
        </span>
      </footer>
    </div>
  );
};

export default Index;
