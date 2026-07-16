import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  Accordion,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  MultiSelect,
  Paper,
  Popover,
  ScrollArea,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import {
  ChevronsLeft,
  ChevronsRight,
  Plus,
  Inbox,
} from 'lucide-react';
import { Schedule } from '@mantine/schedule';
import { useHomeworkData } from '../../context/useHomeworkData';

// Styles for @mantine/schedule
import '@mantine/dates/styles.css';
import '@mantine/schedule/styles.css';

const JINCALE_NAVY = '#1D2B4F';
const JINCALE_NAVY_SOFT = 'rgba(29, 43, 79, 0.08)';

export const COLOR = {
  bg: 'var(--mantine-color-dark-9)',
  paper: 'var(--mantine-color-dark-8)',
  border: 'var(--mantine-color-dark-7)',
  borderSoft: 'var(--mantine-color-dark-8)',
  textPrimary: 'var(--mantine-color-white)',
  textDimmed: 'var(--mantine-color-dark-3)',
  hoverBg: 'var(--mantine-color-dark-7)',
  accent: JINCALE_NAVY,
  accentSoft: JINCALE_NAVY_SOFT,
};

export const EVENT_PALETTE = {
  planPrivate: JINCALE_NAVY,
  achievementPrivate: '#9AA0AC',
  classShared: '#B7BFD4',
  classSharedFixed: '#3B4C78',
};

function buildPrivateMockEvents() {
  const today = dayjs().format('YYYY-MM-DD');
  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');

  return [
    {
      id: 'private-plan-1',
      title: '数学A 課題提出',
      start: `${today} 19:00:00`,
      end: `${today} 20:00:00`,
      type: 'my',
      tag: 'private',
      classId: null,
      isFixed: false,
      color: EVENT_PALETTE.planPrivate,
      variant: 'light',
    },
    {
      id: 'private-plan-2',
      title: '定期テスト対策（自習）',
      start: `${dayjs().add(2, 'day').format('YYYY-MM-DD')} 09:00:00`,
      end: `${dayjs().add(2, 'day').format('YYYY-MM-DD')} 10:30:00`,
      type: 'my',
      tag: 'private',
      classId: null,
      isFixed: false,
      color: EVENT_PALETTE.planPrivate,
      variant: 'light',
    },
    {
      id: 'private-achievement-1',
      title: '英単語 50個暗記（学習実績）',
      start: `${yesterday} 21:00:00`,
      end: `${yesterday} 22:00:00`,
      type: 'log',
      tag: 'private',
      classId: null,
      isFixed: false,
      color: EVENT_PALETTE.achievementPrivate,
      variant: 'light',
    },
  ];
}

function buildClassSharedMockEvents(joinedClasses) {
  return joinedClasses.flatMap((cls, index) => {
    const day = dayjs().add(index % 5, 'day').format('YYYY-MM-DD');
    return [
      {
        id: `class-${cls.code}-fixed`,
        title: `${cls.name} 定期テスト対策`,
        start: `${day} 10:00:00`,
        end: `${day} 11:30:00`,
        type: 'class',
        tag: 'class_shared',
        classId: cls.code,
        isFixed: true,
        color: EVENT_PALETTE.classSharedFixed,
        variant: 'filled',
      },
      {
        id: `class-${cls.code}-optional`,
        title: `${cls.name} 課題提出 (任意)`,
        start: `${day} 15:00:00`,
        end: `${day} 16:00:00`,
        type: 'class',
        tag: 'class_shared',
        classId: cls.code,
        isFixed: false,
        color: EVENT_PALETTE.classShared,
        variant: 'light',
      },
    ];
  });
}

const CLASS_CODE_PATTERN = /^[A-Za-z0-9]{5}$/;

function JoinClassControl({ joinedClasses, onJoinClass }) {
  const [opened, setOpened] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState(null);

  const handleSubmit = () => {
    const code = codeInput.trim().toUpperCase();

    if (!CLASS_CODE_PATTERN.test(code)) {
      setError('5桁の英数字コードを入力してください（例: A79X2）');
      return;
    }
    if (joinedClasses.some((c) => c.code === code)) {
      setError('このクラスにはすでに参加しています');
      return;
    }

    onJoinClass(code);
    setCodeInput('');
    setError(null);
    setOpened(false);
  };

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-start"
      shadow="md"
      withArrow
    >
      <Popover.Target>
        <Button
          leftSection={<Plus size={14} />}
          variant="outline"
          size="xs"
          onClick={() => setOpened((o) => !o)}
          styles={{
            root: {
              borderColor: 'var(--mantine-color-dark-4)',
              color: 'var(--mantine-color-white)',
            },
          }}
        >
          クラスに参加
        </Button>
      </Popover.Target>

      <Popover.Dropdown style={{ width: 260, backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-7)' }}>
        <Stack gap="xs">
          <Text size="sm" fw={600} c="white">
            認証コードでクラスに参加
          </Text>
          <TextInput
            placeholder="例: A79X2"
            value={codeInput}
            maxLength={5}
            onChange={(e) => {
              setCodeInput(e.currentTarget.value.toUpperCase());
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            error={error}
            styles={{ input: { fontFamily: 'monospace', letterSpacing: '2px', backgroundColor: 'var(--mantine-color-dark-9)', color: 'white', borderColor: 'var(--mantine-color-dark-6)' } }}
          />
          <Button
            fullWidth
            size="xs"
            onClick={handleSubmit}
            styles={{ root: { backgroundColor: 'var(--mantine-color-dark-6)' } }}
          >
            参加する
          </Button>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

export function AsideOptionTray({ selectedClasses, folded, onToggleFold }) {
  // Build optional mock items (option予定) for active tray display
  const optionalMockEvents = useMemo(() => {
    return buildClassSharedMockEvents(selectedClasses).filter(e => !e.isFixed);
  }, [selectedClasses]);

  return (
    <Stack gap={0} h="100%">
      <Group
        justify={folded ? 'center' : 'space-between'}
        p="sm"
        style={{ borderBottom: '1px solid var(--mantine-color-dark-8)', flexShrink: 0 }}
      >
        {!folded && (
          <Text size="xs" fw={700} c="dimmed" tt="uppercase" style={{ letterSpacing: '0.5px' }}>
            option予定
          </Text>
        )}
        <Tooltip label={folded ? 'トレイを開く' : 'トレイを畳む'} position="left">
          <Switch
            size="sm"
            checked={!folded}
            onChange={onToggleFold}
            onLabel={<ChevronsRight size={12} />}
            offLabel={<ChevronsLeft size={12} />}
            color="dark"
            styles={{
              track: { backgroundColor: folded ? undefined : 'var(--mantine-color-dark-6)', borderColor: folded ? undefined : 'var(--mantine-color-dark-6)' },
            }}
          />
        </Tooltip>
      </Group>

      {!folded && (
        <ScrollArea style={{ flex: 1 }}>
          <Box p="sm">
            {selectedClasses.length === 0 ? (
              <Stack align="center" gap={6} py="xl" c="dimmed">
                <Inbox size={22} />
                <Text size="xs" ta="center">
                  表示中のクラスがありません
                </Text>
              </Stack>
            ) : (
              <Accordion
                multiple
                defaultValue={selectedClasses.map((c) => c.id)}
                variant="separated"
                styles={{
                  item: {
                    backgroundColor: 'var(--mantine-color-dark-8)',
                    borderColor: 'var(--mantine-color-dark-7)',
                  },
                  control: { padding: '10px 12px' },
                }}
              >
                {selectedClasses.map((cls) => {
                  const classOptions = optionalMockEvents.filter(e => e.classId === cls.code);
                  return (
                    <Accordion.Item key={cls.id} value={cls.id}>
                      <Accordion.Control>
                        <Group gap={8} wrap="nowrap">
                          <Text size="sm" fw={600} lineClamp={1} c="white">
                            {cls.name}
                          </Text>
                          <Badge size="xs" variant="light" color="gray">
                            {cls.code}
                          </Badge>
                        </Group>
                      </Accordion.Control>
                      <Accordion.Panel>
                        {classOptions.length === 0 ? (
                          <Text size="xs" c="dimmed">
                            このクラスの option 予定はまだありません。
                          </Text>
                        ) : (
                          <Stack gap={6}>
                            {classOptions.map(opt => (
                              <Group key={opt.id} justify="space-between" style={{ padding: '6px 8px', border: '1px solid var(--mantine-color-dark-7)', borderRadius: '4px', backgroundColor: 'var(--mantine-color-dark-9)' }}>
                                <Text size="xs" c="white" fw={500}>{opt.title}</Text>
                                <Badge size="9px" variant="dot" color="blue">任意</Badge>
                              </Group>
                            ))}
                          </Stack>
                        )}
                      </Accordion.Panel>
                    </Accordion.Item>
                  );
                })}
              </Accordion>
            )}
          </Box>
        </ScrollArea>
      )}
    </Stack>
  );
}

export default function MainCalendarContainer() {
  const {
    myEvents,
    joinedClasses,
    selectedClassIds,
    setSelectedClassIds,
    handleJoinClass,
    currentCalendarMode,
    setCurrentCalendarMode,
  } = useHomeworkData();

  const multiSelectData = useMemo(
    () => joinedClasses.map((c) => ({ value: c.id, label: `${c.name}（${c.code}）` })),
    [joinedClasses]
  );

  const selectedClasses = useMemo(
    () => joinedClasses.filter((c) => selectedClassIds.includes(c.id)),
    [joinedClasses, selectedClassIds]
  );

  // Combine mock data and state events
  const allEvents = useMemo(() => {
    const contextEventsFormatted = myEvents.map(e => ({
      id: e.id,
      title: e.title,
      start: dayjs(e.start).format('YYYY-MM-DD HH:mm:ss'),
      end: dayjs(e.end).format('YYYY-MM-DD HH:mm:ss'),
      type: e.type,
      tag: 'private',
      classId: null,
      isFixed: false,
      color: e.type === 'my' ? EVENT_PALETTE.planPrivate : (e.type === 'log' ? EVENT_PALETTE.achievementPrivate : EVENT_PALETTE.classShared),
      variant: e.completed ? 'light' : 'filled'
    }));

    return [...contextEventsFormatted, ...buildPrivateMockEvents(), ...buildClassSharedMockEvents(joinedClasses)];
  }, [joinedClasses, myEvents]);

  // Dynamic filter based on selected class codes and currentCalendarMode
  const visibleEvents = useMemo(() => {
    const selectedCodes = new Set(selectedClasses.map((c) => c.code));
    return allEvents.filter((event) => {
      // Filter by calendar view mode (all / my / class / log)
      if (currentCalendarMode !== 'all' && event.type !== currentCalendarMode) {
        return false;
      }
      
      // Filter by selected classes multi-select
      if (event.tag === 'private') return true;
      if (event.tag === 'class_shared') return selectedCodes.has(event.classId);
      return false;
    });
  }, [allEvents, selectedClasses, currentCalendarMode]);

  const [scheduleView, setScheduleView] = useState('week');
  const [scheduleDate, setScheduleDate] = useState(dayjs().format('YYYY-MM-DD'));

  return (
    <Stack gap="md" style={{ height: 'calc(100vh - 60px - 32px)' }}>
      {/* Upper Area: Class selection, Filter selection, Class join control */}
      <Group justify="space-between" align="flex-end" wrap="wrap" gap="sm">
        <Box style={{ flex: 1, minWidth: 260, maxWidth: 480 }}>
          <MultiSelect
            label="表示するクラス"
            placeholder={joinedClasses.length === 0 ? '参加中のクラスはありません' : 'クラスを選択'}
            data={multiSelectData}
            value={selectedClassIds}
            onChange={setSelectedClassIds}
            searchable
            clearable
            disabled={joinedClasses.length === 0}
            styles={{
              input: { borderColor: 'var(--mantine-color-dark-7)', backgroundColor: 'var(--mantine-color-dark-8)', color: 'white' },
              label: { color: 'var(--mantine-color-dark-2)' }
            }}
          />
        </Box>

        {/* Display mode filters (すべて, 予定, クラス, 実績) placed in the main view area */}
        <SegmentedControl
          value={currentCalendarMode}
          onChange={setCurrentCalendarMode}
          data={[
            { label: 'すべて', value: 'all' },
            { label: '予定', value: 'my' },
            { label: 'クラス', value: 'class' },
            { label: '実績', value: 'log' },
          ]}
          styles={{
            root: { backgroundColor: 'var(--mantine-color-dark-8)', border: '1px solid var(--mantine-color-dark-7)' },
            indicator: { backgroundColor: 'var(--mantine-color-dark-6)' },
            label: { fontFamily: 'var(--mantine-font-family-monospace)', color: 'white' },
          }}
        />

        <JoinClassControl joinedClasses={joinedClasses} onJoinClass={handleJoinClass} />
      </Group>

      {/* Badges Legend */}
      <Group gap="lg" wrap="wrap">
        {[
          { label: 'マイ予定', color: EVENT_PALETTE.planPrivate },
          { label: '学習実績', color: EVENT_PALETTE.achievementPrivate },
          { label: 'クラス共有（任意）', color: EVENT_PALETTE.classShared },
          { label: 'クラス共有（固定・必須）', color: EVENT_PALETTE.classSharedFixed },
        ].map((item) => (
          <Group key={item.label} gap={6} wrap="nowrap">
            <Box style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: item.color, flexShrink: 0 }} />
            <Text size="xs" c="dimmed">
              {item.label}
            </Text>
          </Group>
        ))}
      </Group>

      <Divider color="var(--mantine-color-dark-8)" />

      {/* Calendar Area (@mantine/schedule) */}
      <Box className="jincale-schedule" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <style>{`
          .jincale-schedule [aria-label^="Time slot"],
          .jincale-schedule [aria-label^="Weekday"],
          .jincale-schedule [aria-label^="All day"],
          .jincale-schedule time {
            font-family: var(--mantine-font-family-monospace);
            font-variant-numeric: tabular-nums;
          }
          /* Custom overrides for dark mode Schedule components */
          .jincale-schedule .fc {
            --fc-border-color: var(--mantine-color-dark-7);
          }
        `}</style>

        <Paper
          withBorder
          radius="sm"
          p={0}
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            borderColor: 'var(--mantine-color-dark-7)',
            backgroundColor: 'var(--mantine-color-dark-9)',
          }}
        >
          <Schedule
            view={scheduleView}
            onViewChange={setScheduleView}
            date={scheduleDate}
            onDateChange={setScheduleDate}
            defaultView="week"
            events={visibleEvents}
            radius={0}
            withAgenda={true}
            dayViewProps={{ startTime: '07:00:00', endTime: '22:00:00' }}
            weekViewProps={{ startTime: '07:00:00', endTime: '22:00:00' }}
          />
        </Paper>
      </Box>
    </Stack>
  );
}