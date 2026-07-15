import React from 'react';
import { Text, TextInput, Select, Button, Stack, Group } from '@mantine/core';

const TAG_OPTIONS = ['数学', '英語', '国語', '理科', '社会', '集中タイマー', 'タイマーラダー'];

export default function LogInputForm({ elapsedFocusSeconds, defaultTag = '集中タイマー', onSubmit, onCancel }) {
  const minutes = Math.max(1, Math.round(elapsedFocusSeconds / 60));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const title = formData.get('title') || '集中セッション';
        const tag = formData.get('tag') || defaultTag;
        onSubmit(title, tag);
      }}
    >
      <Stack gap="xs">
        <Text size="sm" fw={700} c="white">お疲れさまでした！（集中 {minutes}分）</Text>
        <Text size="xs" c="dimmed">何を勉強しましたか？実績ログに自動で記録します。</Text>
        <TextInput
          name="title"
          placeholder="例：数学の宿題（第3章）"
          styles={{ input: { backgroundColor: 'var(--mantine-color-dark-9)', borderColor: 'var(--mantine-color-dark-6)', color: 'white' } }}
        />
        <Select
          name="tag"
          defaultValue={defaultTag}
          data={TAG_OPTIONS}
          styles={{ input: { backgroundColor: 'var(--mantine-color-dark-9)', borderColor: 'var(--mantine-color-dark-6)', color: 'white' } }}
        />
        <Group grow>
          <Button variant="default" type="button" onClick={onCancel}>記録せず閉じる</Button>
          <Button type="submit">記録して終了</Button>
        </Group>
      </Stack>
    </form>
  );
}