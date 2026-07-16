import React, { createContext, useContext, useState, useEffect } from 'react';

const HomeworkDataContext = createContext(null);

const DUMMY_EVENTS = [
  {
    id: '1',
    title: '数学の宿題 (第3章の練習問題)',
    start: new Date(new Date().setHours(10, 0, 0, 0)).toISOString(),
    end: new Date(new Date().setHours(12, 0, 0, 0)).toISOString(),
    completed: false,
    type: 'my',
    tag: '数学'
  },
  {
    id: '2',
    title: '英語のスピーチ準備 (クラス共通課題)',
    start: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(),
    end: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString(), // All-day style or same day
    completed: false,
    type: 'class',
    tag: '英語'
  },
  {
    id: '3',
    title: '英単語 50個暗記',
    start: new Date(new Date().setHours(14, 0, 0, 0)).toISOString(),
    end: new Date(new Date().setHours(15, 0, 0, 0)).toISOString(),
    completed: true,
    type: 'my',
    tag: '英語'
  },
  {
    id: '4',
    title: '過去の集中セッション (実績)',
    start: new Date(new Date().getTime() - 2 * 3600000).toISOString(),
    end: new Date(new Date().getTime() - 3600000).toISOString(),
    completed: true,
    type: 'log',
    tag: '集中タイマー'
  }
];

const DUMMY_SUBJECTS = ['数学', '英語', '理科', '社会', '国語', '情報'];
const DUMMY_TEACHERS = ['田中', '佐藤', '鈴木', '高橋', '伊藤', '渡辺'];

function simulateClassLookup(code) {
  const seed = code.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const subject = DUMMY_SUBJECTS[seed % DUMMY_SUBJECTS.length];
  const teacher = DUMMY_TEACHERS[(seed * 7) % DUMMY_TEACHERS.length];
  return `${subject}（${teacher}先生）`;
}

export function HomeworkDataProvider({ children }) {
  // 1. myEvents: State & Persistence
  const [myEvents, setMyEvents] = useState(() => {
    const saved = localStorage.getItem('jincale_events');
    return saved ? JSON.parse(saved) : DUMMY_EVENTS;
  });

  // 2. currentCalendarMode: State & Persistence
  const [currentCalendarMode, setCurrentCalendarMode] = useState(() => {
    return localStorage.getItem('jincale_calendar_mode') || 'all';
  });

  // 3. activeTab: State
  const [activeTab, setActiveTab] = useState('calendar');

  // 4. unlockedDLCs: State & Persistence
  const [unlockedDLCs, setUnlockedDLCs] = useState(() => {
    const saved = localStorage.getItem('jincale_unlocked_dlcs');
    return saved ? JSON.parse(saved) : { ai: false, gantt: false, thinking: false };
  });

  // 5. joinedClasses: State & Persistence
  const [joinedClasses, setJoinedClasses] = useState(() => {
    try {
      const saved = localStorage.getItem('jincale_joined_classes');
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      return [];
    }
  });

  // 6. selectedClassIds: State
  const [selectedClassIds, setSelectedClassIds] = useState([]);

  // 7. navState: State ('full' | 'mini' | 'collapsed')
  const [navState, setNavState] = useState('full');

  // 8. asideFolded: State
  const [asideFolded, setAsideFolded] = useState(false);

  // Save to LocalStorage when changed
  useEffect(() => {
    localStorage.setItem('jincale_events', JSON.stringify(myEvents));
  }, [myEvents]);

  useEffect(() => {
    localStorage.setItem('jincale_calendar_mode', currentCalendarMode);
  }, [currentCalendarMode]);

  useEffect(() => {
    localStorage.setItem('jincale_unlocked_dlcs', JSON.stringify(unlockedDLCs));
  }, [unlockedDLCs]);

  useEffect(() => {
    localStorage.setItem('jincale_joined_classes', JSON.stringify(joinedClasses));
  }, [joinedClasses]);

  // Functions
  const addEvent = (title, tag, customProps = {}) => {
    const newEvent = {
      id: Date.now().toString(),
      title,
      start: customProps.start || new Date().toISOString(),
      end: customProps.end || new Date(new Date().getTime() + 3600000).toISOString(), // +1 hour
      completed: false,
      type: 'my',
      tag: tag || 'その他',
      ...customProps
    };
    setMyEvents(prev => [...prev, newEvent]);
  };

  const deleteEvent = (id) => {
    setMyEvents(prev => prev.filter(event => event.id !== id));
  };

  const toggleTodo = (id) => {
    setMyEvents(prev =>
      prev.map(event =>
        event.id === id ? { ...event, completed: !event.completed } : event
      )
    );
  };

  const addStudyLog = (title, durationMinutes, tag) => {
    const now = new Date();
    const start = new Date(now.getTime() - durationMinutes * 60 * 1000);
    const newLog = {
      id: Date.now().toString(),
      title: title || '集中セッション',
      start: start.toISOString(),
      end: now.toISOString(),
      completed: true,
      type: 'log',
      tag: tag || '集中タイマー'
    };
    setMyEvents(prev => [...prev, newLog]);
  };

  const toggleDLC = (dlcId) => {
    setUnlockedDLCs(prev => ({
      ...prev,
      [dlcId]: !prev[dlcId]
    }));
  };

  const handleJoinClass = (code) => {
    const newClass = {
      id: `cls_${code}_${Date.now()}`,
      code,
      name: simulateClassLookup(code),
    };
    setJoinedClasses((prev) => [...prev, newClass]);
    // 参加直後は表示対象に自動で含める
    setSelectedClassIds((prev) => [...prev, newClass.id]);
  };

  return (
    <HomeworkDataContext.Provider value={{
      myEvents,
      currentCalendarMode,
      setCurrentCalendarMode,
      activeTab,
      setActiveTab,
      unlockedDLCs,
      toggleDLC,
      addEvent,
      deleteEvent,
      toggleTodo,
      addStudyLog,
      joinedClasses,
      setJoinedClasses,
      selectedClassIds,
      setSelectedClassIds,
      navState,
      setNavState,
      asideFolded,
      setAsideFolded,
      handleJoinClass
    }}>
      {children}
    </HomeworkDataContext.Provider>
  );
}

export function useHomeworkData() {
  const context = useContext(HomeworkDataContext);
  if (!context) {
    throw new Error('useHomeworkData must be used within a HomeworkDataProvider');
  }
  return context;
}
