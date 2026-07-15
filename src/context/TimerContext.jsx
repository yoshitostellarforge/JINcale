import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useHomeworkData } from './useHomeworkData';
import { WORK_MINUTES, BREAK_MINUTES, genId } from '../components/timer/shared/timerShared';

const TimerContext = createContext(null);

export { WORK_MINUTES, BREAK_MINUTES };

/**
 * Unified timer engine shared by Pomodoro (Header shortcut / TimerWidget) and
 * Timer Ladder. Both are modeled as the same thing: a sequence of blocks
 * ({ id, type: 'focus' | 'break', duration }) with a running index.
 *
 * - Pomodoro = a ladder that starts with a single block and grows one block
 *   at a time, because the user is asked to choose 休憩/延長/終了 after each
 *   block finishes (autoAdvance: false).
 * - Timer Ladder = a ladder that is fully pre-built by the user and advances
 *   through its blocks automatically (autoAdvance: true).
 *
 * phase: 'idle' | 'running' | 'blockFinished' | 'breakFinished' | 'extendChoice' | 'logInput'
 */
export function TimerProvider({ children }) {
  const { addStudyLog } = useHomeworkData();

  const [blocks, setBlocks] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isCountUp, setIsCountUp] = useState(false);
  const [countUpSeconds, setCountUpSeconds] = useState(0);
  const [phase, setPhase] = useState('idle');
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [displayMode, setDisplayMode] = useState('pip'); // 'pip' | 'fullscreen'
  const [elapsedFocusSeconds, setElapsedFocusSeconds] = useState(0);

  const currentBlock = blocks[currentIndex] || null;
  const isRunning = phase === 'running';

  // Countdown / count-up tick
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      if (isCountUp) setCountUpSeconds((s) => s + 1);
      else setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, isCountUp]);

  // Accumulate "focus" time only (used for the study log duration)
  useEffect(() => {
    if (!isRunning || currentBlock?.type !== 'focus') return;
    const id = setInterval(() => setElapsedFocusSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning, currentBlock]);

  const completeCurrentBlock = useCallback(() => {
    setIsCountUp(false);
    setBlocks((prevBlocks) => {
      setCurrentIndex((prevIndex) => {
        const finishedType = prevBlocks[prevIndex]?.type;
        if (autoAdvance) {
          const nextIndex = prevIndex + 1;
          if (nextIndex < prevBlocks.length) {
            setSecondsLeft(prevBlocks[nextIndex].duration * 60);
            setPhase('running');
            return nextIndex;
          }
          // Ladder fully completed
          setPhase('logInput');
          return prevIndex;
        }
        // Pomodoro-style: wait for the user's decision
        setPhase(finishedType === 'break' ? 'breakFinished' : 'blockFinished');
        return prevIndex;
      });
      return prevBlocks;
    });
  }, [autoAdvance]);

  // Detect a countdown block reaching zero
  useEffect(() => {
    if (!isRunning || isCountUp || secondsLeft !== 0) return;
    completeCurrentBlock();
  }, [isRunning, isCountUp, secondsLeft, completeCurrentBlock]);

  const resetTimer = useCallback(() => {
    setPhase('idle');
    setBlocks([]);
    setCurrentIndex(0);
    setSecondsLeft(0);
    setIsCountUp(false);
    setCountUpSeconds(0);
    setElapsedFocusSeconds(0);
  }, []);

  // ---- Entry points ----
  const startPomodoro = useCallback((minutes = WORK_MINUTES, mode = 'pip') => {
    setBlocks([{ id: genId(), type: 'focus', duration: minutes }]);
    setCurrentIndex(0);
    setSecondsLeft(minutes * 60);
    setIsCountUp(false);
    setCountUpSeconds(0);
    setElapsedFocusSeconds(0);
    setAutoAdvance(false);
    setDisplayMode(mode);
    setPhase('running');
  }, []);

  const startLadder = useCallback((ladderBlocks, mode = 'fullscreen') => {
    if (!ladderBlocks || ladderBlocks.length === 0) return;
    setBlocks(ladderBlocks.map((b) => ({ id: b.id || genId(), type: b.type, duration: b.duration })));
    setCurrentIndex(0);
    setSecondsLeft(ladderBlocks[0].duration * 60);
    setIsCountUp(false);
    setCountUpSeconds(0);
    setElapsedFocusSeconds(0);
    setAutoAdvance(true);
    setDisplayMode(mode);
    setPhase('running');
  }, []);

  // ---- Pomodoro decision handlers (append the next block dynamically) ----
  const appendBlockAndAdvance = useCallback((partialBlock) => {
    setBlocks((prev) => {
      const newBlocks = [...prev, { id: genId(), ...partialBlock }];
      setCurrentIndex(newBlocks.length - 1);
      return newBlocks;
    });
    setSecondsLeft(partialBlock.duration * 60);
    setIsCountUp(false);
    setPhase('running');
  }, []);

  const takeBreak = useCallback(
    () => appendBlockAndAdvance({ type: 'break', duration: BREAK_MINUTES }),
    [appendBlockAndAdvance]
  );
  const resumeAfterBreak = useCallback(
    () => appendBlockAndAdvance({ type: 'focus', duration: WORK_MINUTES }),
    [appendBlockAndAdvance]
  );
  const chooseExtend = useCallback(() => setPhase('extendChoice'), []);
  const extendWithMinutes = useCallback(
    (minutes) => appendBlockAndAdvance({ type: 'focus', duration: minutes }),
    [appendBlockAndAdvance]
  );

  const extendCountUp = useCallback(() => {
    setBlocks((prev) => {
      const newBlocks = [...prev, { id: genId(), type: 'focus', duration: 1 }];
      setCurrentIndex(newBlocks.length - 1);
      return newBlocks;
    });
    setIsCountUp(true);
    setCountUpSeconds(0);
    setPhase('running');
  }, []);

  const stopCountUp = useCallback(() => {
    completeCurrentBlock();
  }, [completeCurrentBlock]);

  const skip = useCallback(() => completeCurrentBlock(), [completeCurrentBlock]);

  const goToLogInput = useCallback(() => setPhase('logInput'), []);

  const submitLog = useCallback((title, tag) => {
    const minutes = Math.max(1, Math.round(elapsedFocusSeconds / 60));
    addStudyLog(title, minutes, tag);
    resetTimer();
  }, [elapsedFocusSeconds, addStudyLog, resetTimer]);

  const cancelWithoutLog = useCallback(() => resetTimer(), [resetTimer]);

  const setMode = useCallback((mode) => setDisplayMode(mode), []);
  const toggleDisplayMode = useCallback(() => {
    setDisplayMode((m) => (m === 'pip' ? 'fullscreen' : 'pip'));
  }, []);

  const value = {
    phase, blocks, currentIndex, currentBlock, secondsLeft, isCountUp, countUpSeconds,
    displayMode, elapsedFocusSeconds, autoAdvance,
    startPomodoro, startLadder,
    takeBreak, resumeAfterBreak, chooseExtend, extendWithMinutes, extendCountUp, stopCountUp,
    skip, goToLogInput, submitLog, cancelWithoutLog, resetTimer, setMode, toggleDisplayMode,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export function useTimer() {
  const ctx = useContext(TimerContext);
  if (!ctx) throw new Error('useTimer must be used within a TimerProvider');
  return ctx;
}