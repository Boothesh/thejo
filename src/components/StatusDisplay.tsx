interface StatusDisplayProps {
  status: string;
  statusType: "idle" | "power-on" | "power-off" | "confirmed";
}

const StatusDisplay = ({ status, statusType }: StatusDisplayProps) => {
  const getStatusColor = () => {
    switch (statusType) {
      case "power-on":
        return "text-success";
      case "power-off":
        return "text-destructive";
      case "confirmed":
        return "text-accent";
      default:
        return "text-muted-foreground";
    }
  };

  const getIndicatorColor = () => {
    switch (statusType) {
      case "power-on":
        return "bg-success";
      case "power-off":
        return "bg-destructive";
      case "confirmed":
        return "bg-accent";
      default:
        return "bg-muted-foreground";
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 p-6 rounded-xl bg-card/50 border border-border backdrop-blur-sm">
      <span className="font-mono text-xs text-muted-foreground uppercase tracking-widest">
        Machine Status
      </span>
      <div className="flex items-center gap-2">
        <span className={`status-indicator ${getIndicatorColor()}`} />
        <span className={`font-mono text-lg font-semibold ${getStatusColor()}`}>
          {status}
        </span>
      </div>
    </div>
  );
};

export default StatusDisplay;
