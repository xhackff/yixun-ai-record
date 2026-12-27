import type {
  IDancePractice,
  ICustomHabit,
  IExpressRecord,
  IFoodRecord,
  IDayLog,
  IHabitEntry,
} from '@/types/journal';
import { parseDecimal } from '@/lib/metrics';
import { getDayLiveMinutes, getDayLiveSessionCount, getDayLiveTotals } from '@/lib/liveSessions';
import { countDoneHabitsForDate } from '@/lib/habits';
import { minutesForPractices, practicesForDate, plansInRange, planCompletion } from '@/lib/dance';

export const METRIC_KEYS = [
  'calories',
  'liveMinutes',
  'liveSessions',
  'livePeak',
  'liveLikes',
  'liveComments',
  'liveGifts',
  'liveFollowers',
  'dogMinutes',
  'dogCount',
  'runningDistance',
  'expressCount',
  'danceMinutes',
  'danceCount',
  'habitDone',
] as const;

export type MetricKey = (typeof METRIC_KEYS)[number];

export interface IMetricPoint {
  date: string;
  label: string;
  calories: number;
  liveMinutes: number;
  liveSessions: number;
  livePeak: number;
  liveLikes: number;
  liveComments: number;
  liveGifts: number;
  liveFollowers: number;
  dogMinutes: number;
  dogCount: number;
  runningDistance: number;
  expressCount: number;
  danceMinutes: number;
  danceCount: number;
  habitDone: number;
}

export interface AggregateInputs {
  foods: IFoodRecord[];
  dayLogs: Record<string, IDayLog>;
  expresses: IExpressRecord[];
  practices: IDancePractice[];
  habits: ICustomHabit[];
  entries: IHabitEntry[];
}

export interface IPeriodSummary {
  points: IMetricPoint[];
  totals: Record<MetricKey, number>;
  activeDays: number;
  averageActive: Record<MetricKey, number>;
}

function emptyMetrics() {
  return {
    calories: 0,
    liveMinutes: 0,
    liveSessions: 0,
    livePeak: 0,
    liveLikes: 0,
    liveComments: 0,
    liveGifts: 0,
    liveFollowers: 0,
    dogMinutes: 0,
    dogCount: 0,
    runningDistance: 0,
    expressCount: 0,
    danceMinutes: 0,
    danceCount: 0,
    habitDone: 0,
  };
}

export function buildDayPoint(
  date: string,
  inputs: AggregateInputs,
  label?: string,
): IMetricPoint {
  const { foods, dayLogs, expresses, practices, habits, entries } = inputs;
  const dayFoods = foods.filter((item) => item.date === date);
  const dayExpresses = expresses.filter((item) => item.date === date);
  const dayPractices = practicesForDate(practices, date);
  const dayLog = dayLogs[date];
  const liveTotals = getDayLiveTotals(dayLog);

  return {
    date,
    label: label ?? date.slice(5).replace('-', '/'),
    calories: dayFoods.reduce((sum, item) => sum + item.calories, 0),
    liveMinutes: getDayLiveMinutes(dayLog),
    liveSessions: getDayLiveSessionCount(dayLog),
    livePeak: liveTotals.peak,
    liveLikes: liveTotals.likes,
    liveComments: liveTotals.comments,
    liveGifts: liveTotals.gifts,
    liveFollowers: liveTotals.newFollowers,
    dogMinutes: parseDecimal(dayLog?.dogWalkMinutes ?? ''),
    dogCount: parseDecimal(dayLog?.dogWalkCount ?? ''),
    runningDistance: parseDecimal(dayLog?.runningDistance ?? ''),
    expressCount: dayExpresses.length,
    danceMinutes: minutesForPractices(dayPractices),
    danceCount: dayPractices.length,
    habitDone: countDoneHabitsForDate(habits, entries, date),
  };
}

export function summarizePoints(points: IMetricPoint[]): IPeriodSummary {
  const totals = points.reduce((result, point) => {
    METRIC_KEYS.forEach((key) => {
      result[key] += point[key];
    });
    return result;
  }, emptyMetrics() as Record<MetricKey, number>);

  const activeDays = points.filter((point) =>
    METRIC_KEYS.some((key) => point[key] > 0),
  ).length;

  const averageActive = METRIC_KEYS.reduce((result, key) => {
    result[key] = activeDays > 0 ? totals[key] / activeDays : 0;
    return result;
  }, emptyMetrics() as Record<MetricKey, number>);

  return { points, totals, activeDays, averageActive };
}

export function aggregateDateRange(
  dates: string[],
  inputs: AggregateInputs,
  labelFor?: (date: string) => string,
) {
  const points = dates.map((date) =>
    buildDayPoint(date, inputs, labelFor?.(date)),
  );
  return summarizePoints(points);
}

export function aggregateGroups(
  groups: Array<{ key: string; label: string; dates: string[] }>,
  inputs: AggregateInputs,
) {
  const points = groups.map((group) => {
    const summary = aggregateDateRange(group.dates, inputs);
    return {
      date: group.key,
      label: group.label,
      ...summary.totals,
    } satisfies IMetricPoint;
  });
  return summarizePoints(points);
}

export { plansInRange, planCompletion };
