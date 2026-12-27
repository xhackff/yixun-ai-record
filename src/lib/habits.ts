import type { ICustomHabit, IHabitEntry } from '@/types/journal';
import { parseDecimal } from '@/lib/metrics';

export function habitEntryForDate(
  entries: IHabitEntry[],
  date: string,
  habitId: string,
): IHabitEntry | undefined {
  return entries.find((entry) => entry.date === date && entry.habitId === habitId);
}

export function isHabitDone(habit: ICustomHabit, entryValue: string): boolean {
  const value = entryValue.trim();
  if (habit.type === 'check') {
    return value === '1';
  }
  if (habit.type === 'text') {
    return value.length > 0;
  }
  const numeric = parseDecimal(value);
  if (habit.dailyGoal !== null && habit.dailyGoal > 0) {
    return numeric >= habit.dailyGoal;
  }
  return numeric > 0;
}

export function countDoneHabitsForDate(
  habits: ICustomHabit[],
  entries: IHabitEntry[],
  date: string,
): number {
  return habits.reduce((count, habit) => {
    const entry = habitEntryForDate(entries, date, habit.id);
    return count + (entry && isHabitDone(habit, entry.value) ? 1 : 0);
  }, 0);
}

export function habitValueForDate(
  habits: ICustomHabit[],
  entries: IHabitEntry[],
  date: string,
): Map<string, string> {
  const map = new Map<string, string>();
  for (const habit of habits) {
    const entry = habitEntryForDate(entries, date, habit.id);
    map.set(habit.id, entry?.value ?? '');
  }
  return map;
}
