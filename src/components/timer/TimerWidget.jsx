import React, { useState } from 'react';
import { Text, Title, Button, Stack, Group, ActionIcon, Paper } from '@mantine/core';
import { Maximize2, Minimize2, X, Coffee, TimerReset, CheckCircle2, Play, Brain, SkipForward } from 'lucide-react';
import { useTimer } from '../../context/useTimer';
import { formatClock, BREAK_MINUTES } from './shared/timerShared';
import ProgressStrip from './shared/ProgressStrip';
import LogInputForm from './shared/LogInputForm';

// ---- Decision screens: shared by Pomodoro (Timer Ladder skips these, since it auto-advances) ----
function BlockFinishedChoices() {
  const { takeBreak, chooseExtend, goToLogInput } = useTimer();
  return (
    <Stack gap="xs">
      <Text size="sm" fw={700} c="white">ブロックが終了しました！</Text>
      <Button leftSection={<Coffee size={14} />} variant="default" onClick={takeBreak}>
        休憩をとって続ける（{BREAK_MINUTES}分）
      </Button>
      <Button leftSection={<TimerReset size={14} />} variant="default" onClick={chooseExtend}>
        延長する
      </Button>
      <Button leftSection={<CheckCircle2 size={14} />} onClick={goToLogInput}>
        終了する
      </Button>
    </Stack>
  );
}

function BreakFinishedChoices() {
  const { resumeAfterBreak, goToLogInput } = useTimer();
  return (
    <Stack gap="xs">
      <Text size="sm" fw={700} c="white">休憩終了！</Text>
      <Button leftSection={<Play size={14} />} onClick={resumeAfterBreak}>作業を再開する</Button>
      <Button variant="default" onClick={goToLogInput}>終了する</Button>
    </Stack>
  );
}

function ExtendChoice() {
  const { extendWithMinutes, extendCountUp } = useTimer();
  return (
    <Stack gap="xs">
      <Text size="sm" fw={700} c="white">延長時間を選んでください</Text>
      <Group grow>
        <Button variant="default" onClick={() => extendWithMinutes(5)}>+5分</Button>
        <Button variant="default" onClick={() => extendWithMinutes(10)}>+10分</Button>
        <Button variant="default" onClick={() => extendWithMinutes(15)}>+15分</Button>
      </Group>
      <Button variant="light" onClick={extendCountUp}>止めるまでカウントアップ</Button>
    </Stack>
  );
}

// ---- Header row shared by both PiP and fullscreen ----
function WidgetHeader({ isFullscreen, canCancel }) {
  const { toggleDisplayMode, cancelWithoutLog } = useTimer();
  const [confirmClose, setConfirmClose] = useState(false);

  return (
    <Group justify="space-between">
      <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '1px' }}>TIMER</Text>
      <Group gap={4}>
        <ActionIcon variant="subtle" color="gray" onClick={toggleDisplayMode} title={isFullscreen ? 'ピクチャインピクチャ表示' : '全画面表示'}>
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </ActionIcon>
        {canCancel && (
          confirmClose ? (
            <Group gap={4}>
              <Button size="compact-xs" color="red" onClick={cancelWithoutLog}>中止確定</Button>
              <ActionIcon variant="subtle" color="gray" onClick={() => setConfirmClose(false)}><X size={14} /></ActionIcon>
            </Group>
          ) : (
            <ActionIcon variant="subtle" color="gray" onClick={() => setConfirmClose(true)} title="タイマーを中止">
              <X size={14} />
            </ActionIcon>
          )
        )}
      </Group>
    </Group>
  );
}

// Decision phases (blockFinished / breakFinished / extendChoice / logInput) share one compact layout
// regardless of display mode -- only the *running* countdown gets a distinct fullscreen treatment.
function DecisionBody() {
  const { phase, elapsedFocusSeconds, submitLog, cancelWithoutLog } = useTimer();
  if (phase === 'blockFinished') return <BlockFinishedChoices />;
  if (phase === 'breakFinished') return <BreakFinishedChoices />;
  if (phase === 'extendChoice') return <ExtendChoice />;
  if (phase === 'logInput') {
    return <LogInputForm elapsedFocusSeconds={elapsedFocusSeconds} onSubmit={submitLog} onCancel={cancelWithoutLog} />;
  }
  return null;
}

// ---- PiP (small floating card) ----
function PipView() {
  const { phase, blocks, currentIndex, currentBlock, secondsLeft, isCountUp, countUpSeconds, stopCountUp, skip } = useTimer();
  const totalInBlock = currentBlock ? currentBlock.duration * 60 : 0;
  const progressInCurrent = totalInBlock > 0 ? ((totalInBlock - secondsLeft) / totalInBlock) * 100 : 0;
  const Icon = currentBlock?.type === 'break' ? Coffee : Brain;

  return (
    <Paper
      withBorder p="md" radius="md"
      style={{
        position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, width: '280px',
        backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-6)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
      }}
    >
      <Stack gap="md">
        <WidgetHeader isFullscreen={false} canCancel={phase === 'running'} />
        {blocks.length > 0 && (
          <ProgressStrip blocks={blocks} currentIndex={currentIndex} progressInCurrent={progressInCurrent} compact />
        )}
        {phase === 'running' && currentBlock && (
          <Stack gap="xs" align="center">
            {blocks.length > 1 && (
              <Text size="10px" c="dimmed" style={{ letterSpacing: '1px' }}>{currentIndex + 1} / {blocks.length} ブロック目</Text>
            )}
            <Group gap={6}>
              <Icon size={14} style={{ color: currentBlock.type === 'break' ? 'var(--mantine-color-dark-3)' : 'var(--mantine-color-blue-6)' }} />
              <Text size="xs" c="dimmed" style={{ letterSpacing: '1px', textTransform: 'uppercase' }}>
                {currentBlock.type === 'break' ? '休憩中' : '集中中'}
              </Text>
            </Group>
            <Title order={1} style={{ fontFamily: 'monospace', fontSize: '40px', color: 'white' }}>
              {isCountUp ? formatClock(countUpSeconds) : formatClock(secondsLeft)}
            </Title>
            <Group gap="xs">
              {isCountUp
                ? <Button size="xs" onClick={stopCountUp}>ここで止める</Button>
                : <Button size="compact-xs" variant="subtle" color="gray" leftSection={<SkipForward size={12} />} onClick={skip}>スキップ</Button>}
            </Group>
          </Stack>
        )}
        <DecisionBody />
      </Stack>
    </Paper>
  );
}

// ---- Fullscreen: deliberately different from PiP -- full ladder strip pinned at top,
//      giant centered countdown, more breathing room. Used identically by Pomodoro and Timer Ladder. ----
function FullscreenView() {
  const { phase, blocks, currentIndex, currentBlock, secondsLeft, isCountUp, countUpSeconds, stopCountUp, skip } = useTimer();
  const totalInBlock = currentBlock ? currentBlock.duration * 60 : 0;
  const progressInCurrent = totalInBlock > 0 ? ((totalInBlock - secondsLeft) / totalInBlock) * 100 : 0;
  const Icon = currentBlock?.type === 'break' ? Coffee : Brain;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      backgroundColor: 'var(--mantine-color-dark-9)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: '40px', padding: '32px',
    }}>
      <div style={{ position: 'absolute', top: '32px', left: 0, right: 0, padding: '0 48px' }}>
        <Group justify="space-between" mb="xs" style={{ maxWidth: '760px', margin: '0 auto' }}>
          <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '2px' }}>
            LADDER PROGRESS {blocks.length > 0 ? `・ ${Math.min(currentIndex + 1, blocks.length)} / ${blocks.length}` : ''}
          </Text>
          <WidgetHeader isFullscreen canCancel={phase === 'running'} />
        </Group>
        {blocks.length > 0 && (
          <div style={{ maxWidth: '760px', margin: '0 auto' }}>
            <ProgressStrip blocks={blocks} currentIndex={currentIndex} progressInCurrent={progressInCurrent} />
          </div>
        )}
      </div>

      {phase === 'running' && currentBlock ? (
        <Stack align="center" gap="xs">
          <Group gap="xs">
            <Icon size={20} style={{ color: currentBlock.type === 'break' ? 'var(--mantine-color-dark-3)' : 'var(--mantine-color-blue-6)' }} />
            <Text size="sm" fw={700} c="dimmed" style={{ letterSpacing: '2px', textTransform: 'uppercase' }}>
              {currentBlock.type === 'break' ? '休憩中' : '集中中'}
            </Text>
          </Group>
          <Title order={1} style={{ fontFamily: 'monospace', fontSize: '104px', lineHeight: 1, color: 'white' }}>
            {isCountUp ? formatClock(countUpSeconds) : formatClock(secondsLeft)}
          </Title>
          <Group gap="xs" mt="md">
            {isCountUp ? (
              <Button leftSection={<CheckCircle2 size={14} />} onClick={stopCountUp}>ここで止める</Button>
            ) : (
              <Button variant="default" leftSection={<SkipForward size={14} />} onClick={skip}>次のブロックへ</Button>
            )}
          </Group>
        </Stack>
      ) : (
        <div style={{ width: '380px', maxWidth: '90vw' }}>
          <DecisionBody />
        </div>
      )}
    </div>
  );
}

export default function TimerWidget() {
  const { phase, displayMode } = useTimer();
  if (phase === 'idle') return null;
  return displayMode === 'fullscreen' ? <FullscreenView /> : <PipView />;
}