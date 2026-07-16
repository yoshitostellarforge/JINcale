import React, { useMemo } from 'react';
import '@mantine/core/styles.css';
import { MantineProvider, AppShell, Grid, Card, Title, Text, Button, Stack } from '@mantine/core';
import { theme } from './theme';
import { HomeworkDataProvider, useHomeworkData } from './context/HomeworkDataContext';
import { TimerProvider } from './context/TimerContext';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import MainCalendarContainer, { AsideOptionTray } from './components/calendar/MainCalendarContainer';
import TodoList from './components/todo/TodoList';
import TimerWidget from './components/timer/TimerWidget';
import TimerLadderPage from './components/timer/TimerLadderPage';

function MainContent() {
  const { activeTab, unlockedDLCs, toggleDLC } = useHomeworkData();

  switch (activeTab) {
    case 'calendar':
      return <MainCalendarContainer />;

    case 'todo':
      return <TodoList />;

    case 'ladder':
      return <TimerLadderPage />;

    case 'dlc':
      return (
        <Stack gap="xl">
          <div>
            <Title order={2} size="h3" fw={700}>🔌 DLC拡張機能ストア</Title>
            <Text size="xs" c="dimmed" mt={4}>必要な機能だけをいつでも追加・有効化できます。</Text>
          </div>

          <Grid gutter="lg">
            {[
              { id: 'ai', code: 'AI', name: 'AI宿題相談室', desc: '宿題が解けない時のヒントや、記述式回答のアドバイスを行うAIコンシェルジュを追加します。' },
              { id: 'gantt', code: 'GNT', name: '進捗プロセス管理', desc: '宿題や試験範囲のロードマップをガントチャートやタイムライン形式でビジュアル管理できます。' },
              { id: 'thinking', code: 'TLS', name: 'シンキングツール', desc: 'マインドマップや発想法など、学習整理に使えるロジカル思考ツール群を追加します。' }
            ].map(dlc => (
              <Grid.Col key={dlc.id} span={{ base: 12, md: 4 }}>
                <Card withBorder padding="lg" radius="sm" style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: '100%',
                  backgroundColor: 'var(--mantine-color-dark-8)',
                  borderColor: 'var(--mantine-color-dark-7)'
                }}>
                  <div>
                    <Text size="xs" fw={900} style={{
                      display: 'inline-block',
                      border: '1px solid var(--mantine-color-dark-6)',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontFamily: 'monospace',
                      marginBottom: '16px',
                      color: 'var(--mantine-color-white)'
                    }}>
                      {dlc.code}
                    </Text>
                    <Text fw={700} size="md" mb="xs" style={{ color: 'var(--mantine-color-white)' }}>{dlc.name}</Text>
                    <Text size="xs" c="dimmed" style={{ lineHeight: 1.6 }}>{dlc.desc}</Text>
                  </div>
                  <Button
                    mt="xl"
                    fullWidth
                    variant={unlockedDLCs[dlc.id] ? 'default' : 'white'}
                    color={unlockedDLCs[dlc.id] ? 'dark' : 'black'}
                    styles={{
                      root: {
                        borderColor: 'var(--mantine-color-dark-6)',
                        color: unlockedDLCs[dlc.id] ? 'var(--mantine-color-dark-3)' : 'var(--mantine-color-black)',
                        fontWeight: 600,
                        fontSize: '12px'
                      }
                    }}
                    onClick={() => toggleDLC(dlc.id)}
                  >
                    {unlockedDLCs[dlc.id] ? '無効化する' : '有効化する'}
                  </Button>
                </Card>
              </Grid.Col>
            ))}
          </Grid>
        </Stack>
      );

    case 'ai':
      return (
        <Stack gap="md">
          <Title order={2} size="h3" fw={700}>🤖 AI宿題相談室</Title>
          <Card withBorder padding="md" radius="sm" style={{ backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-7)' }}>
            <Text size="sm" style={{ color: 'var(--mantine-color-white)' }}>（DLC機能）ここにAIとの対話用UIが描画されます。</Text>
          </Card>
        </Stack>
      );

    case 'gantt':
      return (
        <Stack gap="md">
          <Title order={2} size="h3" fw={700}>📈 進捗プロセス管理</Title>
          <Card withBorder padding="md" radius="sm" style={{ backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-7)' }}>
            <Text size="sm" style={{ color: 'var(--mantine-color-white)' }}>（DLC機能）ここにタイムライン・ロードマップUIが描画されます。</Text>
          </Card>
        </Stack>
      );

    case 'thinking':
      return (
        <Stack gap="md">
          <Title order={2} size="h3" fw={700}>💡 シンキングツール</Title>
          <Card withBorder padding="md" radius="sm" style={{ backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-7)' }}>
            <Text size="sm" style={{ color: 'var(--mantine-color-white)' }}>（DLC機能）思考整理ツールの選択画面が表示されます。</Text>
          </Card>
        </Stack>
      );

    default:
      return <Text>ページが見つかりません。</Text>;
  }
}

function AppShellLayout() {
  const {
    activeTab,
    navState,
    asideFolded,
    setAsideFolded,
    selectedClassIds,
    joinedClasses
  } = useHomeworkData();

  const isAsideVisible = activeTab === 'calendar' && selectedClassIds.length > 0;

  const selectedClasses = useMemo(
    () => joinedClasses.filter((c) => selectedClassIds.includes(c.id)),
    [joinedClasses, selectedClassIds]
  );

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: navState === 'full' ? 232 : 76,
        breakpoint: 'sm',
        collapsed: { mobile: navState === 'collapsed', desktop: navState === 'collapsed' },
      }}
      aside={{
        width: asideFolded ? 56 : 320,
        breakpoint: 'sm',
        collapsed: { mobile: !isAsideVisible, desktop: !isAsideVisible },
      }}
      padding="md"
      styles={{
        root: { backgroundColor: 'var(--mantine-color-dark-9)' },
        main: { backgroundColor: 'var(--mantine-color-dark-9)' },
        header: { backgroundColor: 'var(--mantine-color-dark-9)', borderBottom: '1px solid var(--mantine-color-dark-8)' },
        navbar: { backgroundColor: 'var(--mantine-color-dark-9)', borderRight: '1px solid var(--mantine-color-dark-8)' },
        aside: { backgroundColor: 'var(--mantine-color-dark-9)', borderLeft: '1px solid var(--mantine-color-dark-8)' },
      }}
    >
      <AppShell.Header>
        <Header />
      </AppShell.Header>

      <AppShell.Navbar>
        <Sidebar />
      </AppShell.Navbar>

      <AppShell.Main>
        <MainContent />
      </AppShell.Main>

      <AppShell.Aside>
        <AsideOptionTray
          selectedClasses={selectedClasses}
          folded={asideFolded}
          onToggleFold={() => setAsideFolded((f) => !f)}
        />
      </AppShell.Aside>
    </AppShell>
  );
}

export default function App() {
  return (
    <MantineProvider theme={theme} defaultColorScheme="dark">
      <HomeworkDataProvider>
        <TimerProvider>
          <AppShellLayout />
          <TimerWidget />
        </TimerProvider>
      </HomeworkDataProvider>
    </MantineProvider>
  );
}