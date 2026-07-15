import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useHomeworkData } from '../../context/useHomeworkData';
import { Paper, SegmentedControl, Box, Stack, Title, Text, Group } from '@mantine/core';

export default function CalendarContainer() {
  const { myEvents, currentCalendarMode, setCurrentCalendarMode } = useHomeworkData();

  // Filter events based on current selection
  const filteredEvents = myEvents.filter(event => {
    if (currentCalendarMode === 'all') return true;
    return event.type === currentCalendarMode;
  });

  // Map events to FullCalendar format with clean minimalist styling properties
  const calendarEvents = filteredEvents.map(event => {
    let backgroundColor = 'transparent';
    let borderColor = 'var(--mantine-color-dark-4)';
    let textColor = 'var(--mantine-color-dark-0)';
    let borderStyle = 'solid';

    if (event.type === 'my') {
      backgroundColor = 'var(--mantine-color-dark-8)';
      borderColor = 'var(--mantine-color-dark-5)';
      textColor = 'var(--mantine-color-white)';
    } else if (event.type === 'class') {
      backgroundColor = 'var(--mantine-color-dark-7)';
      borderColor = 'var(--mantine-color-white)';
      textColor = 'var(--mantine-color-white)';
    } else if (event.type === 'log') {
      backgroundColor = 'transparent';
      borderColor = 'var(--mantine-color-dark-5)';
      textColor = 'var(--mantine-color-dark-3)';
      borderStyle = 'dashed';
    }

    // Add completed state styling override
    if (event.completed && event.type !== 'log') {
      textColor = 'var(--mantine-color-dark-4)';
      borderColor = 'var(--mantine-color-dark-7)';
      backgroundColor = 'var(--mantine-color-dark-9)';
    }

    return {
      id: event.id,
      title: event.title + (event.completed ? ' (完了)' : ''),
      start: event.start,
      end: event.end,
      extendedProps: {
        type: event.type,
        tag: event.tag,
        completed: event.completed
      },
      // Styling properties supported by FullCalendar standard themes
      backgroundColor,
      borderColor,
      textColor,
      classNames: [`fc-event-${event.type}`, event.completed ? 'fc-event-completed' : '']
    };
  });

  return (
    <Stack gap="md" style={{ height: 'calc(100vh - 60px - 40px)', width: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* 3面カレンダー切替メニュー */}
      <Group justify="space-between" align="center" wrap="wrap" gap="sm" style={{ flexShrink: 0 }}>
        <div>
          <Title order={2} size="h3" fw={700}>カレンダー</Title>
          <Text size="xs" c="dimmed" mt={4}>
            予定・クラス課題・実績ログをシームレスに重ね合わせて表示します。
          </Text>
        </div>
        <SegmentedControl
          value={currentCalendarMode}
          onChange={setCurrentCalendarMode}
          data={[
            { label: 'すべて', value: 'all' },
            { label: '予定', value: 'my' },
            { label: 'クラス共有', value: 'class' },
            { label: '学習実績', value: 'log' },
          ]}
          styles={{
            root: {
              backgroundColor: 'var(--mantine-color-dark-8)',
              border: '1px solid var(--mantine-color-dark-7)',
            },
            indicator: {
              backgroundColor: 'var(--mantine-color-dark-6)',
            },
            control: {
              border: '0 !important',
            }
          }}
        />
      </Group>

      {/* Calendar Wrapper Paper */}
      <Paper
        withBorder
        p="md"
        radius="sm"
        style={{
          backgroundColor: 'var(--mantine-color-dark-8)',
          borderColor: 'var(--mantine-color-dark-7)',
          overflow: 'auto',
          position: 'relative',
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0
        }}
      >
        <Box style={{ minWidth: '600px', flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
          <style>{`
            /* FullCalendar Minimalist Style Overrides */
            .fc {
              --fc-border-color: var(--mantine-color-dark-7);
              --fc-button-text-color: var(--mantine-color-white);
              --fc-button-bg-color: var(--mantine-color-dark-9);
              --fc-button-border-color: var(--mantine-color-dark-6);
              --fc-button-hover-bg-color: var(--mantine-color-dark-7);
              --fc-button-hover-border-color: var(--mantine-color-dark-5);
              --fc-button-active-bg-color: var(--mantine-color-dark-6);
              --fc-button-active-border-color: var(--mantine-color-dark-4);
              --fc-page-bg-color: transparent;
              font-family: inherit;
              flex: 1;
              height: 100%;
            }
            .fc .fc-view-harness {
              flex: 1;
              height: 100%;
            }
            .fc .fc-toolbar-title {
              font-size: 16px;
              font-weight: 700;
              color: var(--mantine-color-white);
            }
            .fc .fc-col-header-cell-cushion {
              color: var(--mantine-color-dark-3);
              font-size: 12px;
              font-weight: 600;
              padding: 8px 4px;
            }
            .fc .fc-daygrid-day-number {
              color: var(--mantine-color-dark-2);
              font-size: 11px;
              padding: 6px;
            }
            .fc .fc-daygrid-day.fc-day-today {
              background-color: var(--mantine-color-dark-9) !important;
            }
            .fc-theme-standard td, .fc-theme-standard th {
              border-color: var(--fc-border-color) !important;
            }
            /* Event Custom Overrides */
            .fc-event {
              font-size: 11px;
              padding: 2px 4px;
              border-radius: 3px;
              cursor: pointer;
              box-shadow: none !important;
            }
            .fc-event-log {
              border-style: dashed !important;
            }
            .fc-event-completed {
              text-decoration: line-through;
              opacity: 0.6;
            }
            .fc .fc-button-group > .fc-button {
              font-size: 11px;
              font-weight: 600;
              text-transform: uppercase;
            }
            .fc .fc-today-button {
              font-size: 11px;
              font-weight: 600;
            }
          `}</style>

          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay'
            }}
            events={calendarEvents}
            editable={true}
            selectable={true}
            height="100%"
          />
        </Box>
      </Paper>
    </Stack>
  );
}
