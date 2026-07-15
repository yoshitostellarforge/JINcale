import React from 'react';
import { Text, Group } from '@mantine/core';
import { TYPE_META, ACCENT } from './timerShared';

/**
 * Renders a horizontal Gantt-style strip of timer blocks.
 * Shared by the Pomodoro widget (PiP/fullscreen) and the Timer Ladder editor/runner,
 * since both are ultimately "a sequence of focus/break blocks".
 */
export default function ProgressStrip({ blocks, currentIndex, progressInCurrent, compact = false }) {
  const height = compact ? '22px' : '40px';

  return (
    <Group gap={2} wrap="nowrap" style={{ width: '100%' }}>
      {blocks.map((block, i) => {
        const meta = TYPE_META[block.type];
        const isDone = i < currentIndex;
        const isCurrent = i === currentIndex;
        const fillPct = isDone ? 100 : isCurrent ? progressInCurrent : 0;

        return (
          <div
            key={block.id}
            style={{
              position: 'relative',
              flexGrow: Math.max(1, block.duration),
              flexBasis: 0,
              height,
              borderRadius: '3px',
              overflow: 'hidden',
              border: `1px solid ${isCurrent ? meta.color : 'var(--mantine-color-dark-6)'}`,
              backgroundColor: 'var(--mantine-color-dark-8)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                width: `${fillPct}%`,
                backgroundColor: block.type === 'focus' ? ACCENT : 'var(--mantine-color-dark-4)',
                transition: 'width 0.4s linear',
              }}
            />
            {!compact && (
              <div style={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Text size="9px" fw={700} style={{ color: fillPct > 45 ? 'white' : 'var(--mantine-color-dark-2)', letterSpacing: '0.5px' }}>
                  {meta.label[0]}・{block.duration}分
                </Text>
              </div>
            )}
          </div>
        );
      })}
    </Group>
  );
}