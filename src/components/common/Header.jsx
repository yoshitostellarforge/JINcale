import React from 'react';
import { Group, Text, Button, UnstyledButton } from '@mantine/core';
import { Clock } from 'lucide-react';
import { useTimer, formatTime, WORK_MINUTES } from '../../context/useTimer';

export default function Header() {
  const { phase, secondsLeft, isCountUp, countUpSeconds, startPomodoro, setMode } = useTimer();

  const isIdle = phase === 'idle';
  const timeStr = isIdle
    ? `${WORK_MINUTES}:00`
    : (isCountUp ? formatTime(countUpSeconds) : formatTime(secondsLeft));

  const handleClick = () => {
    if (isIdle) {
      startPomodoro(WORK_MINUTES, 'pip');
    } else {
      // Timer already running: bring the widget to the foreground in fullscreen
      setMode('fullscreen');
    }
  };

  return (
    <Group justify="space-between" h="100%" px="md">
      <Group gap="xs">
        <div style={{
          width: '28px',
          height: '28px',
          backgroundColor: 'var(--mantine-color-black)',
          color: 'var(--mantine-color-white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '900',
          fontSize: '14px',
          borderRadius: '4px'
        }}>
          J
        </div>
        <div>
          <Text size="sm" fw={700} c="bright" style={{ letterSpacing: '0.5px' }}>
            JINcale
          </Text>
          <Text size="9px" c="dimmed" style={{ letterSpacing: '1px', textTransform: 'uppercase' }}>
            AI Homework & Focus Hub
          </Text>
        </div>
      </Group>

      {/* Pomodoro-linked Timer Shortcut */}
      <UnstyledButton onClick={handleClick}>
        <Group
          gap="xs"
          style={{
            border: '1px solid var(--mantine-color-dark-6)',
            borderRadius: '6px',
            padding: '4px 12px',
            backgroundColor: 'var(--mantine-color-dark-8)'
          }}
        >
          <Clock size={14} style={{ color: isIdle ? 'var(--mantine-color-blue-5)' : 'var(--mantine-color-red-5)' }} />
          <Text size="xs" ff="monospace" fw={700} style={{ color: 'var(--mantine-color-dark-0)' }}>
            {timeStr}
          </Text>
          <Text
            size="xs"
            fw={700}
            style={{
              color: 'var(--mantine-color-blue-5)',
            }}
          >
            {isIdle ? 'START' : '表示'}
          </Text>
        </Group>
      </UnstyledButton>
    </Group>
  );
}