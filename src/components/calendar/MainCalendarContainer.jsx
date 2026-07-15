import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  AppShell,
  Accordion,
  ActionIcon,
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
  UnstyledButton,
} from '@mantine/core';
import {
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronsLeft,
  ChevronsRight,
  ListTree,
  Menu,
  Plus,
  Inbox,
} from 'lucide-react';
import { AgendaView, Schedule } from '@mantine/schedule';
import { useHomeworkData } from '../../context/useHomeworkData';
import TodoList from '../todo/TodoList';
import TimerLadderPage from '../timer/TimerLadderPage';

// @mantine/schedule のスタイルは core / dates の後に読み込む必要がある。
// アプリ全体で1回読み込めば十分なため、本来は main.jsx / App.jsx などの
// エントリーポイントに移動することを推奨する。
import '@mantine/dates/styles.css';
import '@mantine/schedule/styles.css';

/**
 * ============================================================================
 * JINcale MainCalendarContainer
 * ----------------------------------------------------------------------------
 * 画面全体のレイアウトの土台となるコンポーネント。
 * ・AppShell を用いた「左メインサイドバー / 右オプションサイドバー」の
 *   動的な開閉レイアウトを実装する。
 * ・認証コードによる複数クラス参加のロジック（状態管理のみ）を実装する。
 * ・中央メインエリアに @mantine/schedule の Schedule / AgendaView を統合し、
 *   MultiSelect の選択状態と連動する動的フィルターを実装する。
 *
 * 【@mantine/schedule の view と 'agenda' の扱いについて】
 * 公式 API の ScheduleViewLevel は 'day' | 'week' | 'month' | 'year' であり、
 * 'agenda' は Schedule / DayView / WeekView / MonthView の view 値には含まれない
 * （'agenda' はヘッダーの withAgenda ボタンから開くオーバーレイとして提供される）。
 * 本コンポーネントでは、外部の SegmentedControl から見て自然な
 * 'day' | 'week' | 'month' | 'agenda' の4値を独自の scheduleView state として保持し、
 * 'agenda' が選択された場合のみ公式の AgendaView を直接描画することで、
 * 実際の API 仕様に完全準拠しつつ要求されたビュー切り替えを実現している。
 * ============================================================================
 */

// ---------------------------------------------------------------------------
// デザイントークン
// モノトーン（白・グレー・黒）+ アクセントカラー1色（JINcale Navy）
// Mantine 標準の gray スケール（0=最も明るい 〜 9=最も暗い）はカラースキームに
// 依存せず一定なので、常にライトな「ノート」の見た目を保てる。
// ---------------------------------------------------------------------------
const JINCALE_NAVY = '#1D2B4F';
const JINCALE_NAVY_SOFT = 'rgba(29, 43, 79, 0.08)';

const COLOR = {
  bg: 'var(--mantine-color-white)',
  paper: 'var(--mantine-color-white)',
  border: 'var(--mantine-color-gray-3)',
  borderSoft: 'var(--mantine-color-gray-2)',
  textPrimary: 'var(--mantine-color-black)',
  textDimmed: 'var(--mantine-color-gray-6)',
  hoverBg: 'var(--mantine-color-gray-1)',
  accent: JINCALE_NAVY,
  accentSoft: JINCALE_NAVY_SOFT,
};

// ---------------------------------------------------------------------------
// @mantine/schedule イベントの配色（ScheduleEventBase.color は
// 「theme.colors のキー、または任意の有効な CSS カラー」を受け付けるため、
// JINcale Navy を直接 hex で指定できる）
// トーンを抑えるため、彩度の高い色は使わず淡いグレー〜ネイビーの範囲でまとめる。
// ---------------------------------------------------------------------------
const EVENT_PALETTE = {
  // マイ予定（私用のプラン）: JINcale Navy をそのまま使用
  planPrivate: JINCALE_NAVY,
  // 学習実績（達成ログ）: 落ち着いたグレー
  achievementPrivate: '#9AA0AC',
  // クラス共有予定（任意）: 淡いネイビーグレー
  classShared: '#B7BFD4',
  // クラス共有予定（isFixed: true = 固定・必須）: ややコントラストの強いネイビー
  classSharedFixed: '#3B4C78',
};

// ---------------------------------------------------------------------------
// イベントデータの骨組み（モック）
// ScheduleEventData の基本属性（id / title / start / end / color）に加え、
// JINcale 独自の拡張データとして type / tag / classId / isFixed を持たせる。
// start / end は 'YYYY-MM-DD HH:mm:ss' 形式の文字列で統一する。
// ---------------------------------------------------------------------------
function buildPrivateMockEvents() {
  const today = dayjs().format('YYYY-MM-DD');
  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');

  return [
    {
      id: 'private-plan-1',
      title: '数学A 課題提出',
      start: `${today} 19:00:00`,
      end: `${today} 20:00:00`,
      type: 'plan',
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
      type: 'plan',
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
      type: 'achievement',
      tag: 'private',
      classId: null,
      isFixed: false,
      color: EVENT_PALETTE.achievementPrivate,
      variant: 'light',
    },
  ];
}

// 参加中クラスごとに、クラス共有予定（固定/任意それぞれ1件）を生成する。
// classId には joinedClasses の code（例: 'MATH1'）をそのまま利用する。
function buildClassSharedMockEvents(joinedClasses) {
  return joinedClasses.flatMap((cls, index) => {
    const day = dayjs().add(index % 5, 'day').format('YYYY-MM-DD');
    return [
      {
        id: `class-${cls.code}-fixed`,
        title: `${cls.name} 定期テスト対策`,
        start: `${day} 10:00:00`,
        end: `${day} 11:30:00`,
        type: 'plan',
        tag: 'class_shared',
        classId: cls.code,
        isFixed: true,
        color: EVENT_PALETTE.classSharedFixed,
        variant: 'filled',
      },
      {
        id: `class-${cls.code}-optional`,
        title: `${cls.name} 課題提出`,
        start: `${day} 15:00:00`,
        end: `${day} 16:00:00`,
        type: 'plan',
        tag: 'class_shared',
        classId: cls.code,
        isFixed: false,
        color: EVENT_PALETTE.classShared,
        variant: 'light',
      },
    ];
  });
}

// ---------------------------------------------------------------------------
// 左サイドバー: メニュー定義（ダミー / ルーティングは未実装）
// ---------------------------------------------------------------------------
const NAV_ITEMS = [
  { id: 'calendar', label: 'カレンダー', icon: CalendarIcon },
  { id: 'todo', label: 'Todo', icon: CheckSquare },
  { id: 'ladder', label: 'タイマーラダー', icon: ListTree },
];

// ---------------------------------------------------------------------------
// クラス参加ロジック関連
// ---------------------------------------------------------------------------
const STORAGE_KEY = 'jincale_joined_classes';
const CLASS_CODE_PATTERN = /^[A-Za-z0-9]{5}$/;

// 認証コードからクラス情報を割り当てるダミーのシミュレーションDB。
// 本実装では、ここをサーバーへの認証コード照会APIに置き換える想定。
const DUMMY_SUBJECTS = ['数学', '英語', '理科', '社会', '国語', '情報'];
const DUMMY_TEACHERS = ['田中', '佐藤', '鈴木', '高橋', '伊藤', '渡辺'];

function simulateClassLookup(code) {
  const seed = code.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const subject = DUMMY_SUBJECTS[seed % DUMMY_SUBJECTS.length];
  const teacher = DUMMY_TEACHERS[(seed * 7) % DUMMY_TEACHERS.length];
  return `${subject}（${teacher}先生）`;
}

function loadJoinedClassesFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    console.warn('joinedClasses の読み込みに失敗しました:', err);
    return [];
  }
}

// ---------------------------------------------------------------------------
// 左メインサイドバー中身
// navState: 'full'（アイコン+ラベル） / 'mini'（アイコンのみ） の表示を切り替える。
// 'collapsed' のときはヘッダー側のトグルで幅0になるため、この中身は描画されなくてよい。
// ---------------------------------------------------------------------------
function MainNavbarContent({ navState, activeNav, onSelectNav }) {
  const isFull = navState === 'full';

  return (
    <Stack gap={4} p="xs" align={isFull ? 'stretch' : 'center'}>
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeNav === item.id;

        const button = (
          <UnstyledButton
            key={item.id}
            onClick={() => onSelectNav(item.id)}
            aria-label={item.label}
            style={{
              width: isFull ? '100%' : 48,
              height: 48,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: isFull ? 'flex-start' : 'center',
              gap: 10,
              padding: isFull ? '0 12px' : 0,
              backgroundColor: isActive ? COLOR.accentSoft : 'transparent',
              border: isActive ? `1px solid ${COLOR.accent}` : '1px solid transparent',
              color: isActive ? COLOR.accent : COLOR.textDimmed,
              transition: 'all 0.15s ease',
            }}
          >
            <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} style={{ flexShrink: 0 }} />
            {isFull && (
              <Text size="sm" fw={isActive ? 700 : 500} c="inherit" lineClamp={1}>
                {item.label}
              </Text>
            )}
          </UnstyledButton>
        );

        // full 表示時はラベルが見えているので Tooltip は不要にする
        return isFull ? (
          button
        ) : (
          <Tooltip key={item.id} label={item.label} position="right" withArrow>
            {button}
          </Tooltip>
        );
      })}
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// クラス参加コントロール（5桁認証コード入力）
// ---------------------------------------------------------------------------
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
              borderColor: COLOR.accent,
              color: COLOR.accent,
            },
          }}
        >
          クラスに参加
        </Button>
      </Popover.Target>

      <Popover.Dropdown style={{ width: 260 }}>
        <Stack gap="xs">
          <Text size="sm" fw={600}>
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
            styles={{ input: { fontFamily: 'monospace', letterSpacing: '2px' } }}
          />
          <Button
            fullWidth
            size="xs"
            onClick={handleSubmit}
            styles={{ root: { backgroundColor: COLOR.accent } }}
          >
            参加する
          </Button>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

// ---------------------------------------------------------------------------
// 右オプションサイドバー中身
// ---------------------------------------------------------------------------
function AsideOptionTray({ selectedClasses, folded, onToggleFold }) {
  return (
    <Stack gap={0} h="100%">
      {/* 開閉スイッチ（このスイッチはユーザーが自由に畳み込むためのもの） */}
      <Group
        justify={folded ? 'center' : 'space-between'}
        p="sm"
        style={{ borderBottom: `1px solid ${COLOR.borderSoft}`, flexShrink: 0 }}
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
              track: { backgroundColor: folded ? undefined : COLOR.accent, borderColor: folded ? undefined : COLOR.accent },
            }}
          />
        </Tooltip>
      </Group>

      {/* 畳まれている場合は中身を描画せず、スイッチのみ表示する */}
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
                    backgroundColor: COLOR.paper,
                    border: `1px solid ${COLOR.borderSoft}`,
                  },
                  control: { padding: '10px 12px' },
                }}
              >
                {selectedClasses.map((cls) => (
                  <Accordion.Item key={cls.id} value={cls.id}>
                    <Accordion.Control>
                      <Group gap={8} wrap="nowrap">
                        <Text size="sm" fw={600} lineClamp={1}>
                          {cls.name}
                        </Text>
                        <Badge size="xs" variant="light" color="gray">
                          {cls.code}
                        </Badge>
                      </Group>
                    </Accordion.Control>
                    <Accordion.Panel>
                      {/* option（任意）予定のプールをここに描画する骨組み */}
                      <Text size="xs" c="dimmed">
                        このクラスの option 予定はまだありません。
                      </Text>
                    </Accordion.Panel>
                  </Accordion.Item>
                ))}
              </Accordion>
            )}
          </Box>
        </ScrollArea>
      )}
    </Stack>
  );
}

// ---------------------------------------------------------------------------
// メインコンポーネント
// ---------------------------------------------------------------------------
export default function MainCalendarContainer() {
  // ---- 左サイドバー: 開閉状態 ----
  // 'full'      : アイコン+ラベルの通常表示
  // 'mini'      : アイコンのみの最小化状態
  // 'collapsed' : 完全に折りたたまれた状態（幅0で非表示）
  // トグルボタンを押すたびに full → mini → collapsed → full と循環する。
  const [navState, setNavState] = useState('full');

  // ナビゲーションの選択状態は HomeworkDataContext の activeTab と共有し、
  // カレンダー/Todo/タイマーラダーの実際の画面切り替えに使う。
  const { activeTab: activeNav, setActiveTab: setActiveNav } = useHomeworkData();

  const toggleNav = () => {
    setNavState((prev) => {
      if (prev === 'full') return 'mini';
      if (prev === 'mini') return 'collapsed';
      return 'full';
    });
  };

  // ---- クラス参加状態（永続化） ----
  const [joinedClasses, setJoinedClasses] = useState(loadJoinedClassesFromStorage);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(joinedClasses));
  }, [joinedClasses]);

  // ---- 表示切り替え用 MultiSelect の選択状態 ----
  const [selectedClassIds, setSelectedClassIds] = useState([]);

  const handleJoinClass = (code) => {
    const newClass = {
      id: `cls_${code}_${Date.now()}`,
      code,
      name: simulateClassLookup(code),
    };
    setJoinedClasses((prev) => [...prev, newClass]);
    // 参加直後は表示対象（プルダウン選択）に自動で含める
    setSelectedClassIds((prev) => [...prev, newClass.id]);
  };

  const multiSelectData = useMemo(
    () => joinedClasses.map((c) => ({ value: c.id, label: `${c.name}（${c.code}）` })),
    [joinedClasses]
  );

  const selectedClasses = useMemo(
    () => joinedClasses.filter((c) => selectedClassIds.includes(c.id)),
    [joinedClasses, selectedClassIds]
  );

  // ---- 右サイドバー: 表示条件 & 開閉スイッチ ----
  // 「MultiSelect で1つ以上選択されている時」のみ出現させる
  const isAsideVisible = selectedClassIds.length > 0;
  const [asideFolded, setAsideFolded] = useState(false);

  // ---- カレンダー（@mantine/schedule）: イベントデータ ----
  // ・private mock は常に一定（骨組みのため静的に生成）
  // ・class_shared mock は参加中クラスから動的に生成し、参加/選択操作と
  //   連動していることを分かりやすくする
  const allEvents = useMemo(() => {
    return [...buildPrivateMockEvents(), ...buildClassSharedMockEvents(joinedClasses)];
  }, [joinedClasses]);

  // ---- 動的フィルター ----
  // ルールA: tag === 'private' は無条件で表示
  // ルールB: tag === 'class_shared' は selectedClasses の classId(=code) のみ表示
  const visibleEvents = useMemo(() => {
    const selectedCodes = new Set(selectedClasses.map((c) => c.code));
    return allEvents.filter((event) => {
      if (event.tag === 'private') return true;
      if (event.tag === 'class_shared') return selectedCodes.has(event.classId);
      return false;
    });
  }, [allEvents, selectedClasses]);

  // ---- カレンダー: ビュー状態（外部 SegmentedControl と接続） ----
  // 'day' | 'week' | 'month' | 'agenda'。defaultView は 'week'。
  const [scheduleView, setScheduleView] = useState('week');
  const [scheduleDate, setScheduleDate] = useState(dayjs().format('YYYY-MM-DD'));

  // AgendaView 用の表示範囲（現在の月全体を縦並びで表示する）
  const agendaRangeStart = dayjs(scheduleDate).startOf('month').format('YYYY-MM-DD');
  const agendaRangeEnd = dayjs(scheduleDate).endOf('month').format('YYYY-MM-DD');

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
        main: { backgroundColor: COLOR.bg },
        header: { backgroundColor: COLOR.bg, borderColor: COLOR.borderSoft },
        navbar: { backgroundColor: COLOR.bg, borderColor: COLOR.borderSoft },
        aside: { backgroundColor: COLOR.bg, borderColor: COLOR.borderSoft },
      }}
    >
      {/* ===================== ヘッダー ===================== */}
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            {/* 左サイドバーの開閉トグルボタン（full → mini → collapsed → full と循環）
                Navbar が collapsed 状態でも常に押せるよう、Header 側に常設する */}
            <Tooltip
              label={
                navState === 'full'
                  ? 'アイコンのみに折りたたむ'
                  : navState === 'mini'
                    ? 'サイドバーを完全に隠す'
                    : 'サイドバーを開く'
              }
            >
              <ActionIcon
                variant="subtle"
                color="dark"
                onClick={toggleNav}
                aria-label="サイドバー開閉"
              >
                <Menu size={18} />
              </ActionIcon>
            </Tooltip>
            <Title order={4} fw={800} style={{ color: COLOR.accent, letterSpacing: '0.5px' }}>
              JINcale
            </Title>
          </Group>
        </Group>
      </AppShell.Header>

      {/* ===================== 左メインサイドバー ===================== */}
      <AppShell.Navbar>
        <MainNavbarContent navState={navState} activeNav={activeNav} onSelectNav={setActiveNav} />
      </AppShell.Navbar>

      {/* ===================== 中央メインエリア ===================== */}
      <AppShell.Main>
        {activeNav === 'todo' && <TodoList />}
        {activeNav === 'ladder' && <TimerLadderPage />}
        {activeNav === 'calendar' && (
        <Stack gap="md" style={{ height: 'calc(100vh - 60px - 32px)' }}>
          {/* 中央上部エリア: クラス表示切り替え用 MultiSelect + ビュー切替 + クラス参加 */}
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
                  input: { borderColor: COLOR.border },
                }}
              />
            </Box>

            <SegmentedControl
              value={scheduleView}
              onChange={setScheduleView}
              data={[
                { label: '日', value: 'day' },
                { label: '週', value: 'week' },
                { label: '月', value: 'month' },
                { label: 'アジェンダ', value: 'agenda' },
              ]}
              styles={{
                root: { backgroundColor: 'var(--mantine-color-gray-0)', border: `1px solid ${COLOR.border}` },
                indicator: { backgroundColor: COLOR.accent },
                label: { fontFamily: 'var(--mantine-font-family-monospace)' },
              }}
            />

            <JoinClassControl joinedClasses={joinedClasses} onJoinClass={handleJoinClass} />
          </Group>

          {/* 配色の凡例（予定タイプの区別を一目で分かるようにする） */}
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

          <Divider color={COLOR.borderSoft} />

          {/* カレンダー本体（@mantine/schedule） */}
          <Box className="jincale-schedule" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            {/*
              数字・時刻を等幅フォント（Mantine の monospace）で統一表示するための
              スコープ付きスタイル上書き。公式ドキュメントで明記されている
              aria-label（"Time slot ...", "Weekday ...", "All day ...")を
              安全なセレクタとして利用している。
              MonthView / YearView の日付ボタンの aria-label は
              "July 15, 2026" のような可変フォーマットのため固定プレフィックスで
              選択できない。内部の CSS Modules クラス名はビルドごとにハッシュ化
              されるため、日付セル個別に上書きしたい場合は、利用中バージョンの
              「Styles API」タブで正確な要素名を確認したうえで classNames /
              styles props を使って拡張すること。
            */}
            <style>{`
              .jincale-schedule [aria-label^="Time slot"],
              .jincale-schedule [aria-label^="Weekday"],
              .jincale-schedule [aria-label^="All day"],
              .jincale-schedule time {
                font-family: var(--mantine-font-family-monospace);
                font-variant-numeric: tabular-nums;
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
                borderColor: COLOR.border,
                backgroundColor: COLOR.paper,
              }}
            >
              {scheduleView === 'agenda' ? (
                <Box p="md">
                  <AgendaView
                    rangeStart={agendaRangeStart}
                    rangeEnd={agendaRangeEnd}
                    events={visibleEvents}
                    labels={{ noEvents: '表示できる予定がありません' }}
                  />
                </Box>
              ) : (
                <Schedule
                  view={scheduleView}
                  onViewChange={setScheduleView}
                  date={scheduleDate}
                  onDateChange={setScheduleDate}
                  defaultView="week"
                  events={visibleEvents}
                  radius={0}
                  dayViewProps={{ startTime: '07:00:00', endTime: '22:00:00' }}
                  weekViewProps={{ startTime: '07:00:00', endTime: '22:00:00' }}
                />
              )}
            </Paper>
          </Box>
        </Stack>
        )}
      </AppShell.Main>

      {/* ===================== 右オプションサイドバー ===================== */}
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