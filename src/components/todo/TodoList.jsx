import React from 'react';
import { Card, Title, Text, TextInput, Select, Button, Stack, Group, CloseButton } from '@mantine/core';
import { Plus, Check } from 'lucide-react';
import { useHomeworkData } from '../../context/useHomeworkData';

export default function TodoList() {
  const { myEvents, addEvent, deleteEvent, toggleTodo } = useHomeworkData();

  return (
    <Stack gap="xl" style={{ maxWidth: '640px', margin: '0 auto' }}>
      <div>
        <Title order={2} size="h3" fw={700}>宿題ToDoリスト</Title>
        <Text size="xs" c="dimmed" mt={4}>カレンダーとリアルタイム同期するタスクリストです。</Text>
      </div>

      <Card withBorder padding="md" radius="sm" style={{ backgroundColor: 'var(--mantine-color-dark-8)', borderColor: 'var(--mantine-color-dark-7)' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            const title = formData.get('title');
            const tag = formData.get('tag') || '宿題';
            if (title) {
              addEvent(title, tag);
              e.currentTarget.reset();
            }
          }}
        >
          <Group gap="xs" align="flex-end">
            <TextInput
              name="title"
              placeholder="新しい宿題を入力..."
              style={{ flexGrow: 1 }}
              styles={{ input: { backgroundColor: 'var(--mantine-color-dark-9)', borderColor: 'var(--mantine-color-dark-6)', color: 'var(--mantine-color-white)' } }}
              required
            />
            <Select
              name="tag"
              defaultValue="数学"
              data={['数学', '英語', '国語', '理科', '社会']}
              style={{ width: '100px' }}
              styles={{ input: { backgroundColor: 'var(--mantine-color-dark-9)', borderColor: 'var(--mantine-color-dark-6)', color: 'var(--mantine-color-white)' } }}
            />
            <Button type="submit" variant="default" style={{ borderColor: 'var(--mantine-color-dark-6)' }}>
              <Plus size={16} />
            </Button>
          </Group>
        </form>

        <Stack gap="xs" mt="md" style={{ borderTop: '1px solid var(--mantine-color-dark-7)', paddingTop: '16px' }}>
          {myEvents.filter(e => e.type !== 'log').map(event => (
            <Group key={event.id} justify="space-between" style={{ padding: '4px 0' }}>
              <Group gap="xs">
                <Button
                  size="xs"
                  variant="transparent"
                  p={0}
                  onClick={() => toggleTodo(event.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '20px',
                    height: '20px',
                    border: '1px solid var(--mantine-color-dark-5)',
                    borderRadius: '4px',
                    backgroundColor: event.completed ? 'var(--mantine-color-white)' : 'transparent',
                    color: event.completed ? 'var(--mantine-color-black)' : 'transparent'
                  }}
                >
                  <Check size={12} strokeWidth={3} />
                </Button>
                <Text size="sm" style={{
                  color: event.completed ? 'var(--mantine-color-dark-4)' : 'var(--mantine-color-white)',
                  textDecoration: event.completed ? 'line-through' : 'none'
                }}>
                  {event.title}
                </Text>
              </Group>
              <Group gap="xs">
                <Text size="10px" style={{ border: '1px solid var(--mantine-color-dark-6)', padding: '1px 6px', borderRadius: '3px', color: 'var(--mantine-color-dark-3)' }}>
                  {event.tag}
                </Text>
                <CloseButton size="xs" onClick={() => deleteEvent(event.id)} style={{ color: 'var(--mantine-color-dark-4)' }} />
              </Group>
            </Group>
          ))}
        </Stack>
      </Card>
    </Stack>
  );
}