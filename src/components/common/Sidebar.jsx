import React from 'react';
import { useHomeworkData } from '../../context/useHomeworkData';
import { Calendar, CheckSquare, LayoutGrid, Cpu, TrendingUp, Settings2, ListTree } from 'lucide-react';
import { Stack, Text, UnstyledButton, Group } from '@mantine/core';
import { motion, AnimatePresence } from 'framer-motion';

export default function Sidebar() {
    const { activeTab, setActiveTab, unlockedDLCs } = useHomeworkData();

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

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'between',
            height: '100%',
            padding: 'var(--mantine-spacing-md)',
            backgroundColor: 'var(--mantine-color-dark-9)',
            borderRight: '1px solid var(--mantine-color-dark-8)'
        }}>
            {/* Top and Middle Navigation */}
            <Stack gap="xl" style={{ flexGrow: 1 }}>
                {/* Core Features */}
                <div>
                    <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>
                        CORE FEATURES
                    </Text>
                    <Stack gap={4}>
                        {coreNavItems.map(item => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <UnstyledButton
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    style={{
                                        display: 'block',
                                        width: '100%',
                                        padding: '8px 12px',
                                        borderRadius: '4px',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        transition: 'all 0.15s ease',
                                        backgroundColor: isActive ? 'var(--mantine-color-dark-7)' : 'transparent',
                                        color: isActive ? 'var(--mantine-color-white)' : 'var(--mantine-color-dark-3)',
                                        borderLeft: isActive ? '2px solid var(--mantine-color-white)' : '2px solid transparent'
                                    }}
                                >
                                    <Group gap="xs">
                                        <Icon size={14} />
                                        <Text size="sm">{item.name}</Text>
                                    </Group>
                                </UnstyledButton>
                            );
                        })}
                    </Stack>
                </div>

                {/* Dynamic DLC Area */}
                <div>
                    <Text size="10px" fw={700} c="dimmed" style={{ letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>
                        EXTENSIONS (DLCs)
                    </Text>
                    <Stack gap={4} style={{ position: 'relative', minHeight: '40px' }}>
                        <AnimatePresence initial={false}>
                            {dlcNavItems
                                .filter(dlc => unlockedDLCs[dlc.id])
                                .map(item => {
                                    const Icon = item.icon;
                                    const isActive = activeTab === item.id;
                                    return (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: -5 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -5 }}
                                            transition={{ duration: 0.15 }}
                                        >
                                            <UnstyledButton
                                                onClick={() => setActiveTab(item.id)}
                                                style={{
                                                    display: 'block',
                                                    width: '100%',
                                                    padding: '8px 12px',
                                                    borderRadius: '4px',
                                                    fontSize: '13px',
                                                    fontWeight: 500,
                                                    transition: 'all 0.15s ease',
                                                    backgroundColor: isActive ? 'var(--mantine-color-dark-7)' : 'transparent',
                                                    color: isActive ? 'var(--mantine-color-white)' : 'var(--mantine-color-dark-3)',
                                                    borderLeft: isActive ? '2px solid var(--mantine-color-white)' : '2px solid transparent'
                                                }}
                                            >
                                                <Group justify="space-between" gap="xs">
                                                    <Group gap="xs">
                                                        <Icon size={14} />
                                                        <Text size="sm">{item.name}</Text>
                                                    </Group>
                                                    <Text size="9px" c="dimmed" style={{
                                                        border: '1px solid var(--mantine-color-dark-6)',
                                                        padding: '1px 4px',
                                                        borderRadius: '3px',
                                                        textTransform: 'uppercase',
                                                        fontWeight: 700
                                                    }}>
                                                        {item.label}
                                                    </Text>
                                                </Group>
                                            </UnstyledButton>
                                        </motion.div>
                                    );
                                })}
                        </AnimatePresence>

                        {Object.values(unlockedDLCs).every(val => !val) && (
                            <Text size="xs" c="dimmed" style={{ fontStyle: 'italic', paddingLeft: '12px' }}>
                                有効化済みの機能はありません
                            </Text>
                        )}
                    </Stack>
                </div>
            </Stack>

            {/* Bottom DLC Store Area */}
            <div style={{ paddingTop: 'var(--mantine-spacing-md)', borderTop: '1px solid var(--mantine-color-dark-8)' }}>
                <UnstyledButton
                    onClick={() => setActiveTab('dlc')}
                    style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '4px',
                        fontSize: '13px',
                        fontWeight: 600,
                        border: activeTab === 'dlc' ? '1px solid var(--mantine-color-white)' : '1px solid var(--mantine-color-dark-6)',
                        backgroundColor: activeTab === 'dlc' ? 'var(--mantine-color-dark-8)' : 'transparent',
                        color: activeTab === 'dlc' ? 'var(--mantine-color-white)' : 'var(--mantine-color-dark-3)',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <Group gap="xs">
                        <LayoutGrid size={14} />
                        <Text size="sm">🔌 DLC機能の追加</Text>
                    </Group>
                </UnstyledButton>
            </div>
        </div>
    );
}