import { useTimer } from "@/hooks/use-timer";
import { useEffect } from "react";

interface TimerProps {
  timeLimit: number; // in seconds
  onTimeUp: () => void;
  isPaused?: boolean;
  autoStart?: boolean;
}

export default function Timer({ timeLimit, onTimeUp, isPaused = false, autoStart = true }: TimerProps) {
  const { timeRemaining, formattedTime, isRunning, isFinished, startTimer, pauseTimer, resetTimer } = useTimer({
    initialTime: timeLimit,
    onTimeUp,
    autoStart
  });

  // Handle pause/resume based on isPaused prop
  useEffect(() => {
    if (isPaused && isRunning) {
      pauseTimer();
    } else if (!isPaused && !isRunning && !isFinished && timeRemaining > 0) {
      startTimer();
    }
  }, [isPaused, isRunning, isFinished, timeRemaining, startTimer, pauseTimer]);

  const getTimerColor = () => {
    const percentageRemaining = (timeRemaining / timeLimit) * 100;
    if (percentageRemaining > 50) return "text-success";
    if (percentageRemaining > 20) return "text-warning";
    return "text-destructive";
  };

  const getTimerBgColor = () => {
    const percentageRemaining = (timeRemaining / timeLimit) * 100;
    if (percentageRemaining > 50) return "bg-success/10";
    if (percentageRemaining > 20) return "bg-warning/10";
    return "bg-destructive/10";
  };

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border ${getTimerBgColor()}`} data-testid="timer-display">
      <i className={`fas fa-clock ${getTimerColor()}`}></i>
      <span className={`font-mono font-semibold ${getTimerColor()}`} data-testid="timer-text">
        {formattedTime}
      </span>
      {isPaused && (
        <i className="fas fa-pause text-muted-foreground text-xs" title="Timer pausado"></i>
      )}
      {isFinished && (
        <i className="fas fa-exclamation-triangle text-destructive text-xs" title="Tempo esgotado"></i>
      )}
    </div>
  );
}