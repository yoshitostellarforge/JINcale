import React from 'react';
import { useHomeworkData } from '../../context/useHomeworkData';
import { Calendar, CheckSquare, LayoutGrid, Cpu, TrendingUp, Settings2, ListTree } from 'lucide-react';
import { Stack, Text, UnstyledButton, Group, Tooltip } from '@mantine/core';
import { motion, AnimatePresence } from 'framer-motion';

const JINCALE_NAVY = '#1D2B4F';
const JINCALE_NAVY_SOFT = 'rgba(29, 43, 79, 0.08)';

const COLOR = {
  accent: JINCALE_NAVY,
  accentSoft: JINCALE_NAVY_SOFT,
  textDimmed: 'var(--mantine-color-gray-6)',
  textPrimary: 'var(--mantine-color-black)',
};

export default function Sidebar() {
  const { activeTab, setActiveTab, unlockedDLCs, navState } = useHomeworkData();
  const isFull = navState === 'full';

  const coreNavItems = [
    { id: 'calendar', name: 'カレンダー', icon: Calendar },
    { id: 'todo', name: 'ToDoリスト', icon: CheckSquare },
    { id: 'ladder', name: 'タイマーラダー', icon: ListTree },
  ];

  const dlcNavItems = [
    { id: 'ai', name: 'AI宿題相談室', icon: Cpu, label: 'AI' },
    { id: 'gantt', name: '進捗プロセス管理', icon: TrendingUp, label: 'Gantt' },
    { id: 'thinking', name: 'シンキングツール', icon: Settings2, label: 'Tools' },
  ];

  const renderButton = (item, isDlc = false) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;

    const buttonElement = (
      <UnstyledButton
        onClick={() => setActiveTab(item.id)}
        aria-label={item.name}
        style={{
          display: 'block',
          width: '100%',
          padding: isFull ? '8px 12px' : '10px 0',
          borderRadius: '8px',
          transition: 'all 0.15s ease',
          backgroundColor: isActive ? COLOR.accentSoft : 'transparent',
          color: isActive ? COLOR.accent : 'var(--mantine-color-dark-3)',
          borderLeft: isActive ? `3px solid ${COLOR.accent}` : '3px solid transparent',
          textAlign: isFull ? 'left' : 'center',
        }}
      >
        <Group justify={isFull ? 'space-between' : 'center'} gap="xs" wrap="nowrap">
          <Group gap="xs" wrap="nowrap" style={{ width: isFull ? 'auto' : '100%', justifyContent: isFull ? 'flex-start' : 'center' }}>
            <Icon size={16} strokeWidth={isActive ? 2.4 : 1.8} style={{ flexShrink: 0 }} />
            {isFull && (
              <Text size="sm" fw={isActive ? 700 : 500} c="inherit">
                {item.name}
              </Text>
            )}
          </Group>
          {isFull && isDlc && (
            <Text size="9px" c="dimmed" style={{
              border: '1px solid var(--mantine-color-dark-6)',
              padding: '1px 4px',
              borderRadius: '3px',
              textTransform: 'uppercase',
              fontWeight: 700,
              flexShrink: 0
            }}>
              {item.label}
            </Text>
          )}
        </Group>
      </UnstyledButton>
    );

    return isFull ? (
      buttonElement
    ) : (
      <Tooltip key={item.id} label={item.name} position="right" withArrow>
        {buttonElement}
      </Tooltip>
    );
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '100%',
      padding: isFull ? 'var(--mantine-spacing-md)' : 'var(--mantine-spacing-xs)',
      backgroundColor: 'var(--mantine-color-dark-9)',
      borderRight: '1px solid var(--mantine-color-dark-8)',
      boxSizing: 'border-box'
    }}>
      {/* Top and Middle Navigation */}
      <Stack gap="xl" style={{ flexGrow: 1 }}>
        {/* Core Features */}
        <div>
          {isFull && (
            <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px', paddingLeft: '8px' }}>
              CORE FEATURES
            </Text>
          )}
          <Stack gap={4}>
            {coreNavItems.map(item => renderButton(item))}
          </Stack>
        </div>

        {/* Dynamic DLC Area */}
        <div>
          {isFull && (
            <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px', paddingLeft: '8px' }}>
              EXTENSIONS (DLCs)
            </Text>
          )}
          <Stack gap={4} style={{ position: 'relative', minHeight: isFull ? '40px' : 'auto', alignItems: isFull ? 'stretch' : 'center' }}>
            <AnimatePresence initial={false}>
              {dlcNavItems
                .filter(dlc => unlockedDLCs[dlc.id])
                .map(item => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    style={{ width: '100%' }}
                  >
                    {renderButton(item, true)}
                  </motion.div>
                ))}
            </AnimatePresence>

            {isFull && Object.values(unlockedDLCs).every(val => !val) && (
              <Text size="xs" c="dimmed" style={{ fontStyle: 'italic', paddingLeft: '12px' }}>
                有効化済みの機能はありません
              </Text>
            )}
          </Stack>
        </div>
      </Stack>

      {/* Bottom DLC Store Area */}
      <div style={{ paddingTop: 'var(--mantine-spacing-md)', borderTop: '1px solid var(--mantine-color-dark-8)' }}>
        {isFull ? (
          <UnstyledButton
            onClick={() => setActiveTab('dlc')}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              border: activeTab === 'dlc' ? `1px solid ${COLOR.accent}` : '1px solid var(--mantine-color-dark-8)',
              backgroundColor: activeTab === 'dlc' ? COLOR.accentSoft : 'transparent',
              color: activeTab === 'dlc' ? COLOR.accent : 'var(--mantine-color-dark-3)',
              transition: 'all 0.15s ease'
            }}
          >
            <Group gap="xs" wrap="nowrap">
              <LayoutGrid size={14} />
              <Text size="sm">🔌 DLC機能の追加</Text>
            </Group>
          </UnstyledButton>
        ) : (
          <Tooltip label="🔌 DLC機能の追加" position="right" withArrow>
            <UnstyledButton
              onClick={() => setActiveTab('dlc')}
              style={{
                width: '100%',
                padding: '12px 0',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'center',
                border: activeTab === 'dlc' ? `1px solid ${COLOR.accent}` : '1px solid transparent',
                backgroundColor: activeTab === 'dlc' ? COLOR.accentSoft : 'transparent',
                color: activeTab === 'dlc' ? COLOR.accent : 'var(--mantine-color-dark-3)',
                transition: 'all 0.15s ease'
              }}
            >
              <LayoutGrid size={16} />
            </UnstyledButton>
          </Tooltip>
        )}
      </div>
    </div>
  );
}