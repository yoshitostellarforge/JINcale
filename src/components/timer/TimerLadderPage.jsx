import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Title, Text, Stack, Group, Button, ActionIcon, Paper } from '@mantine/core';
import { Plus, X } from 'lucide-react';
import { useTimer } from '../../context/useTimer';
import { TYPE_META, ACCENT, PX_PER_MIN, STEP_MIN, MIN_DURATION, MAX_DURATION, formatTotal, genId } from './shared/timerShared';

function defaultLadder() {
  return [
    { id: genId(), type: 'focus', duration: 25 },
    { id: genId(), type: 'break', duration: 5 },
    { id: genId(), type: 'focus', duration: 45 },
  ];
}

// A single draggable block in the ladder editor.
// Note: this editor-specific block UI is intentionally separate from the
// shared <ProgressStrip>, which is the *read-only* execution visualization
// reused by both Pomodoro and Timer Ladder once a run is in progress.
function LadderBlock({ block, onResize, onRemove }) {
  const meta = TYPE_META[block.type];
  const Icon = meta.icon;
  const dragRef = useRef({ startX: 0, startDuration: block.duration });

  const handlePointerDown = useCallback((e) => {
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startDuration: block.duration };

    const handleMove = (moveEvent) => {
      const deltaPx = moveEvent.clientX - dragRef.current.startX;
      const deltaMin = Math.round(deltaPx / PX_PER_MIN / STEP_MIN) * STEP_MIN;
      const next = Math.min(MAX_DURATION, Math.max(MIN_DURATION, dragRef.current.startDuration + deltaMin));
      onResize(block.id, next);
    };
    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  }, [block.id, block.duration, onResize]);

  return (
    <div
      style={{
        position: 'relative',
        width: `${Math.max(56, block.duration * PX_PER_MIN)}px`,
        minWidth: '56px',
        height: '64px',
        flexShrink: 0,
        border: `1px solid ${block.type === 'focus' ? ACCENT : 'var(--mantine-color-dark-5)'}`,
        backgroundColor: meta.soft,
        borderRadius: '4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '2px',
        userSelect: 'none',
        transition: 'width 0.05s linear',
      }}
    >
      <ActionIcon
        size="xs" variant="subtle" color="gray"
        onClick={() => onRemove(block.id)}
        style={{ position: 'absolute', top: '2px', right: '2px', opacity: 0.5 }}
      >
        <X size={10} />
      </ActionIcon>

      <Icon size={14} style={{ color: meta.color }} />
      <Text size="10px" fw={700} style={{ color: 'var(--mantine-color-dark-1)', letterSpacing: '0.5px' }}>
        {meta.label}
      </Text>
      <Text size="11px" ff="monospace" fw={700} style={{ color: 'var(--mantine-color-white)' }}>
        {block.duration}分
      </Text>

      <div
        onPointerDown={handlePointerDown}
        title="ドラッグして時間を変更"
        style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: '10px',
          cursor: 'ew-resize', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >
        <div style={{ width: '2px', height: '20px', backgroundColor: 'var(--mantine-color-dark-4)', borderRadius: '1px' }} />
      </div>
    </div>
  );
}

export default function TimerLadderPage() {
  const [blocks, setBlocks] = useState(defaultLadder);
  const { phase, startLadder } = useTimer();
  const timerBusy = phase !== 'idle';

  const totalMinutes = useMemo(() => blocks.reduce((sum, b) => sum + b.duration, 0), [blocks]);

  const handleResize = useCallback((id, duration) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, duration } : b)));
  }, []);

  const handleRemove = useCallback((id) => {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const addBlock = (type) => {
    setBlocks((prev) => [...prev, { id: genId(), type, duration: type === 'focus' ? 25 : 5 }]);
  };

  return (
    <Stack gap="xl">
      <div>
        <Title order={2} size="h3" fw={700}>タイマーラダー</Title>
        <Text size="xs" c="dimmed" mt={4}>
          「集中」「休憩」ブロックを数珠つなぎにして、オリジナルの集中セットを組み立てます。ブロック右端をドラッグすると5分単位で長さを変更できます。
          ショートカットのポモドーロタイマーと同じ実行エンジン・進捗表示を共有しています。
        </Text>
      </div>

      <Paper withBorder radius="sm" p="lg" style={{ backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-7)' }}>
        <Group justify="space-between" mb="lg">
          <Group gap="xs">
            <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '1px' }}>TOTAL</Text>
            <Text size="xl" fw={900} ff="monospace" style={{ color: 'var(--mantine-color-white)' }}>
              {formatTotal(totalMinutes)}
            </Text>
          </Group>
          <Group gap="xs">
            <Button size="xs" variant="default" leftSection={<Plus size={12} />} onClick={() => addBlock('focus')} style={{ borderColor: ACCENT, color: ACCENT }}>
              集中を追加
            </Button>
            <Button size="xs" variant="default" leftSection={<Plus size={12} />} onClick={() => addBlock('break')}>
              休憩を追加
            </Button>
          </Group>
        </Group>

        <div style={{ width: '100%', overflowX: 'auto', paddingBottom: '8px' }}>
          <Group gap={2} wrap="nowrap" style={{ minHeight: '64px' }}>
            {blocks.map((block) => (
              <LadderBlock key={block.id} block={block} onResize={handleResize} onRemove={handleRemove} />
            ))}
            {blocks.length === 0 && (
              <Text size="xs" c="dimmed" style={{ fontStyle: 'italic' }}>
                ブロックを追加してラダーを組み立ててください
              </Text>
            )}
          </Group>
        </div>
      </Paper>

      {timerBusy ? (
        <Text size="xs" c="dimmed" ta="center">
          現在ほかのタイマーが実行中です。終了してから新しいラダーを開始できます。
        </Text>
      ) : (
        <Button
          size="md"
          fullWidth
          disabled={blocks.length === 0}
          onClick={() => startLadder(blocks, 'fullscreen')}
          styles={{ root: { backgroundColor: ACCENT, fontWeight: 700 } }}
        >
          このラダーを開始（合計 {formatTotal(totalMinutes)}）
        </Button>
      )}
    </Stack>
  );
}