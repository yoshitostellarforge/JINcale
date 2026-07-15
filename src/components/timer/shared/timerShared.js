import { Brain, Coffee } from 'lucide-react';

// ---- Shared visual language: monotone + single accent ----
export const ACCENT = 'var(--mantine-color-blue-6)';
export const ACCENT_SOFT_FOCUS = 'rgba(51,111,222,0.12)';
export const ACCENT_SOFT_BREAK = 'rgba(255,255,255,0.05)';

// ---- Editor / block geometry ----
export const PX_PER_MIN = 6;
export const STEP_MIN = 5;
export const MIN_DURATION = 5;
export const MAX_DURATION = 180;

// ---- Pomodoro defaults ----
export const WORK_MINUTES = 25;
export const BREAK_MINUTES = 5;

// A "block" is the smallest shared unit between Pomodoro and Timer Ladder:
// { id, type: 'focus' | 'break', duration (minutes) }
export const TYPE_META = {
  focus: { label: '集中', icon: Brain, color: ACCENT, soft: ACCENT_SOFT_FOCUS },
  break: { label: '休憩', icon: Coffee, color: 'var(--mantine-color-dark-3)', soft: ACCENT_SOFT_BREAK },
};

let idCounter = 1;
export const genId = () => `blk-${idCounter++}`;

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}
// Backward-compatible alias used by earlier Pomodoro code
export const formatTime = formatClock;

export function formatTotal(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}分`;
  if (m === 0) return `${h}時間`;
  return `${h}時間${m}分`;
}