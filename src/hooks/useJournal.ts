import { useMemo } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { normalizeDayLog } from '@/lib/dayLog';
import type {
  CustomHabitInput,
  DancePlanInput,
  DancePracticeInput,
  ExpressInput,
  FoodRecordInput,
  ICustomHabit,
  IDancePlan,
  IDancePractice,
  IDayLog,
  IFoodRecord,
  IExpressRecord,
  IHabitEntry,
  IJournalSettings,
  INote,
  NoteInput,
} from '@/types/journal';

function createRecordId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const DEFAULT_SETTINGS: IJournalSettings = {
  restWeekday: null,
  dailyLiveGoalMinutes: null,
  weeklyLiveGoalMinutes: null,
  reminderTime: '',
  reminderEnabled: false,
};

export function useJournal() {
  const [foodRecords, setFoodRecords] = useLocalStorage<IFoodRecord[]>(
    'food-records-v1',
    [],
  );
  const [dayLogs, setDayLogs] = useLocalStorage<Record<string, IDayLog>>(
    'day-logs-v1',
    {},
  );
  const [expressRecords, setExpressRecords] = useLocalStorage<IExpressRecord[]>(
    'express-records-v1',
    [],
  );
  const [notes, setNotes] = useLocalStorage<INote[]>('notes-v1', []);
  const [settings, setSettings] = useLocalStorage<IJournalSettings>('settings-v1', {
    restWeekday: null,
    dailyLiveGoalMinutes: null,
    weeklyLiveGoalMinutes: null,
    reminderTime: '',
    reminderEnabled: false,
  });

  const [dancePlans, setDancePlans] = useLocalStorage<IDancePlan[]>(
    'dance-plans-v1',
    [],
  );
  const [dancePractices, setDancePractices] = useLocalStorage<IDancePractice[]>(
    'dance-practices-v1',
    [],
  );
  const [customHabits, setCustomHabits] = useLocalStorage<ICustomHabit[]>(
    'custom-habits-v1',
    [],
  );
  const [habitEntries, setHabitEntries] = useLocalStorage<IHabitEntry[]>(
    'habit-entries-v1',
    [],
  );

  function addFoodRecord(input: FoodRecordInput) {
    const now = new Date().toISOString();
    const record: IFoodRecord = {
      ...input,
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
    };
    setFoodRecords((previous) => [record, ...previous]);
  }

  function updateFoodRecord(id: string, input: FoodRecordInput) {
    setFoodRecords((previous) =>
      previous.map((record) =>
        record.id === id
          ? { ...record, ...input, updatedAt: new Date().toISOString() }
          : record,
      ),
    );
  }

  function deleteFoodRecord(id: string) {
    setFoodRecords((previous) => previous.filter((record) => record.id !== id));
  }

  function addExpressRecord(input: ExpressInput) {
    const now = new Date().toISOString();
    const record: IExpressRecord = {
      ...input,
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
    };
    setExpressRecords((previous) => [record, ...previous]);
  }

  function updateExpressRecord(id: string, input: ExpressInput) {
    setExpressRecords((previous) =>
      previous.map((record) =>
        record.id === id
          ? { ...record, ...input, updatedAt: new Date().toISOString() }
          : record,
      ),
    );
  }

  function deleteExpressRecord(id: string) {
    setExpressRecords((previous) => previous.filter((record) => record.id !== id));
  }

  function addNote(input: NoteInput) {
    const now = new Date().toISOString();
    const note: INote = {
      ...input,
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
    };
    setNotes((previous) => [note, ...previous]);
  }

  function updateNote(id: string, input: NoteInput) {
    setNotes((previous) =>
      previous.map((note) =>
        note.id === id ? { ...note, ...input, updatedAt: new Date().toISOString() } : note,
      ),
    );
  }

  function deleteNote(id: string) {
    setNotes((previous) => previous.filter((note) => note.id !== id));
  }

  function updateDayLog(
    date: string,
    patch: Partial<Omit<IDayLog, 'date' | 'updatedAt'>>,
  ) {
    setDayLogs((previous) => {
      const current = normalizeDayLog(date, previous[date]);
      return {
        ...previous,
        [date]: {
          ...current,
          ...patch,
          date,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }

  /* ── 学舞 ──────────────────────────────────────────────────────────── */

  function addDancePlan(input: DancePlanInput) {
    const now = new Date().toISOString();
    const record: IDancePlan = {
      ...input,
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
    };
    setDancePlans((previous) => [record, ...previous]);
  }

  function updateDancePlan(id: string, input: DancePlanInput) {
    setDancePlans((previous) =>
      previous.map((plan) =>
        plan.id === id
          ? { ...plan, ...input, updatedAt: new Date().toISOString() }
          : plan,
      ),
    );
  }

  function deleteDancePlan(id: string) {
    setDancePlans((previous) => previous.filter((plan) => plan.id !== id));
  }

  function addDancePractice(input: DancePracticeInput) {
    const now = new Date().toISOString();
    const record: IDancePractice = {
      ...input,
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
    };
    setDancePractices((previous) => [record, ...previous]);
  }

  function updateDancePractice(id: string, input: DancePracticeInput) {
    setDancePractices((previous) =>
      previous.map((practice) =>
        practice.id === id
          ? { ...practice, ...input, updatedAt: new Date().toISOString() }
          : practice,
      ),
    );
  }

  function deleteDancePractice(id: string) {
    setDancePractices((previous) =>
      previous.filter((practice) => practice.id !== id),
    );
  }

  /* ── 自定义习惯 ───────────────────────────────────────────────────── */

  function addCustomHabit(input: CustomHabitInput) {
    const now = new Date().toISOString();
    const record: ICustomHabit = {
      ...input,
      id: createRecordId(),
      createdAt: now,
      updatedAt: now,
    };
    setCustomHabits((previous) => [record, ...previous]);
  }

  function updateCustomHabit(id: string, input: CustomHabitInput) {
    setCustomHabits((previous) =>
      previous.map((habit) =>
        habit.id === id
          ? { ...habit, ...input, updatedAt: new Date().toISOString() }
          : habit,
      ),
    );
  }

  function deleteCustomHabit(id: string) {
    setCustomHabits((previous) => previous.filter((habit) => habit.id !== id));
    setHabitEntries((previous) => previous.filter((entry) => entry.habitId !== id));
  }

  function saveHabitEntry(date: string, habitId: string, value: string) {
    const updatedAt = new Date().toISOString();
    setHabitEntries((previous) => {
      const existingIndex = previous.findIndex(
        (entry) => entry.date === date && entry.habitId === habitId,
      );
      if (existingIndex >= 0) {
        const next = [...previous];
        next[existingIndex] = { ...next[existingIndex], value, updatedAt };
        return next;
      }
      return [...previous, { date, habitId, value, updatedAt }];
    });
  }

  const normalizedDayLogs = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(dayLogs).map(([date, log]) => [date, normalizeDayLog(date, log)]),
      ) as Record<string, IDayLog>,
    [dayLogs],
  );

  function updateSettings(patch: Partial<IJournalSettings>) {
    setSettings((previous) => ({ ...DEFAULT_SETTINGS, ...previous, ...patch }));
  }

  const safeSettings = { ...DEFAULT_SETTINGS, ...settings };

  return {
    foodRecords,
    dayLogs: normalizedDayLogs,
    expressRecords,
    notes,
    settings: safeSettings,
    dancePlans,
    dancePractices,
    customHabits,
    habitEntries,
    addFoodRecord,
    updateFoodRecord,
    deleteFoodRecord,
    addExpressRecord,
    updateExpressRecord,
    deleteExpressRecord,
    addNote,
    updateNote,
    deleteNote,
    updateDayLog,
    updateSettings,
    addDancePlan,
    updateDancePlan,
    deleteDancePlan,
    addDancePractice,
    updateDancePractice,
    deleteDancePractice,
    addCustomHabit,
    updateCustomHabit,
    deleteCustomHabit,
    saveHabitEntry,
  };
}
