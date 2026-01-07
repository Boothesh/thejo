import { useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ControlButtonProps {
  icon: string;
  label: string;
  tooltipText: string;
  variant: "power" | "confirm";
  isActive?: boolean;
  onPress: () => Promise<void>;
}

const ControlButton = ({
  icon,
  label,
  tooltipText,
  variant,
  isActive = false,
  onPress,
}: ControlButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);

  const handleClick = useCallback(async () => {
    if (isDisabled || isLoading) return;

    setIsLoading(true);
    setIsDisabled(true);

    try {
      await onPress();
    } catch (error) {
      console.error("Button action failed:", error);
    } finally {
      setIsLoading(false);
      // Keep disabled for 1 second debounce
      setTimeout(() => {
        setIsDisabled(false);
      }, 1000);
    }
  }, [isDisabled, isLoading, onPress]);

  const getButtonStyles = () => {
    if (variant === "power") {
      return isActive
        ? "border-success bg-success/20 text-success glow-power-on"
        : "border-destructive bg-destructive/20 text-destructive glow-power-off";
    }
    return "border-accent bg-accent/20 text-accent glow-confirm";
  };

  const getPulseColor = () => {
    if (variant === "power") {
      return isActive ? "bg-success/30" : "bg-destructive/30";
    }
    return "bg-accent/30";
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleClick}
            disabled={isDisabled}
            className={`control-button ${getButtonStyles()}`}
            aria-label={label}
          >
            {/* Pulse ring animation */}
            {!isDisabled && (
              <span className={`pulse-ring ${getPulseColor()}`} />
            )}

            {/* Button content */}
            <span className="relative z-10 flex items-center justify-center">
              {isLoading ? (
                <Loader2 className="w-12 h-12 animate-spin-slow" />
              ) : (
                <span className="text-5xl font-bold text-shadow-glow select-none">
                  {icon}
                </span>
              )}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent
          side="bottom"
          className="bg-card border-border text-foreground font-mono text-sm"
        >
          {tooltipText}
        </TooltipContent>
      </Tooltip>

      <span className="font-mono text-sm text-muted-foreground uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
};

export default ControlButton;
