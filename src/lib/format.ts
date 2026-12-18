/** 125 -> "02:05" */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** 125 -> "2m 5s", 40 -> "40s" */
export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

export function performanceLabel(accuracy: number): { title: string; message: string } {
  if (accuracy >= 90) return { title: "Outstanding", message: "You have a gem-quality command of these words." };
  if (accuracy >= 75) return { title: "Great job", message: "Strong result – a little polishing and you're there." };
  if (accuracy >= 60) return { title: "Good progress", message: "You're on the right track. Review the misses below." };
  if (accuracy >= 40) return { title: "Keep practising", message: "Revisit the words you missed and try again." };
  return { title: "Let's rebuild", message: "Study the cards first, then retake the test." };
}
